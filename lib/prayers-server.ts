import 'server-only';
import {createHmac, timingSafeEqual} from 'node:crypto';
import {neon} from '@neondatabase/serverless';
import {FeedbackError, feedbackJson} from './feedback-http';
import {feedbackModerator} from './feedback-server';
import {vietnamDay, type AdminPrayer, type PrayerRoom, type PrayerStatus, type PublicPrayer, type RoomSnapshot} from './prayers';

export const prayersConfigured = () => !!process.env.DATABASE_URL?.trim();

function db() {
  if (!prayersConfigured()) throw new FeedbackError('Phòng cầu nguyện đang được chuẩn bị. Bạn quay lại sau ít phút nhé.', 503);
  return neon(process.env.DATABASE_URL!);
}

export function prayerSender(request: Request) {
  const address = process.env.VERCEL ? request.headers.get('x-vercel-forwarded-for') || request.headers.get('x-forwarded-for') || 'unknown' : 'local-development';
  // Store an application-specific digest, never the visitor's raw IP address.
  return createHmac('sha256', process.env.DATABASE_URL || 'unconfigured').update('prayer-v1:' + address.split(',')[0].trim()).digest('hex');
}

/** Moderators: the site's Clerk moderator, or anyone holding PRAYER_ADMIN_KEY. */
export async function prayerModerator(request?: Request) {
  const expected = process.env.PRAYER_ADMIN_KEY?.trim();
  const given = request?.headers.get('x-admin-key')?.trim();
  if (expected && given && expected.length >= 12) {
    const a = Buffer.from(given), b = Buffer.from(expected);
    if (a.length === b.length && timingSafeEqual(a, b)) return true;
  }
  return feedbackModerator();
}

const LIMITS = {light: 40, prayer: 5};
const BUCKET_MS = 600_000;

export const prayerStore = {
  async snapshot(room: PrayerRoom, now: number): Promise<RoomSnapshot> {
    const sql = db();
    const [rows, today, total] = await sql.transaction([
      sql.query("SELECT id,name,message,created_at FROM prayers WHERE room=$1 AND status='approved' ORDER BY created_at DESC,id DESC LIMIT 40", [room]),
      sql.query('SELECT lit FROM prayer_offerings WHERE room=$1 AND day=$2', [room, vietnamDay(now)]),
      sql.query('SELECT COALESCE(SUM(lit),0)::int AS lit FROM prayer_offerings WHERE room=$1', [room]),
    ]);
    return {
      prayers: rows.map(row => ({id: row.id, name: row.name, message: row.message, createdAt: Number(row.created_at)})) as PublicPrayer[],
      litToday: Number(today[0]?.lit || 0),
      litTotal: Number(total[0]?.lit || 0),
    };
  },
  /** Returns false when the sender has reached the rate limit. */
  async light(room: PrayerRoom, sender: string, now: number) {
    const sql = db(), bucket = Math.floor(now / BUCKET_MS);
    const results = await sql.transaction([
      sql.query("INSERT INTO prayer_limits (sender_key,kind,bucket,attempts) VALUES ($1,'light',$2,1) ON CONFLICT (sender_key,kind,bucket) DO UPDATE SET attempts=prayer_limits.attempts+1", [sender, bucket]),
      sql.query("INSERT INTO prayer_offerings (room,day,lit) SELECT $1,$2,1 FROM prayer_limits WHERE sender_key=$3 AND kind='light' AND bucket=$4 AND attempts<=$5 ON CONFLICT (room,day) DO UPDATE SET lit=prayer_offerings.lit+1 RETURNING lit", [room, vietnamDay(now), sender, bucket, LIMITS.light]),
      sql.query('DELETE FROM prayer_limits WHERE bucket<$1', [bucket - 144]),
    ]);
    return results[1].length > 0 ? Number(results[1][0].lit) : null;
  },
  async create(input: {id: string; room: PrayerRoom; name: string; message: string}, sender: string, now: number) {
    const sql = db(), bucket = Math.floor(now / BUCKET_MS);
    const results = await sql.transaction([
      sql.query("INSERT INTO prayer_limits (sender_key,kind,bucket,attempts) VALUES ($1,'prayer',$2,1) ON CONFLICT (sender_key,kind,bucket) DO UPDATE SET attempts=prayer_limits.attempts+1", [sender, bucket]),
      sql.query("INSERT INTO prayers (id,room,name,message,status,sender_key,created_at) SELECT $1,$2,$3,$4,'pending',$5,$6 FROM prayer_limits WHERE sender_key=$5 AND kind='prayer' AND bucket=$7 AND attempts<=$8 ON CONFLICT (id) DO NOTHING RETURNING id", [input.id, input.room, input.name, input.message, sender, now, bucket, LIMITS.prayer]),
      sql.query('SELECT id FROM prayers WHERE id=$1 AND sender_key=$2', [input.id, sender]),
    ]);
    // A retry of the same submission counts as success.
    return results[1].length > 0 || results[2].length > 0;
  },
  async list(status: PrayerStatus, before: number | null): Promise<AdminPrayer[]> {
    const sql = db();
    const rows = await sql.query('SELECT id,room,name,message,status,created_at FROM prayers WHERE status=$1 AND ($2::bigint IS NULL OR created_at<$2) ORDER BY created_at DESC,id DESC LIMIT 50', [status, before]);
    return rows.map(row => ({id: row.id, room: row.room, name: row.name, message: row.message, status: row.status, createdAt: Number(row.created_at)})) as AdminPrayer[];
  },
  async review(id: string, status: PrayerStatus, now: number) {
    const sql = db();
    return (await sql.query('UPDATE prayers SET status=$1,reviewed_at=$2 WHERE id=$3 RETURNING id', [status, now, id])).length > 0;
  },
};

export function prayerFailure(error: unknown) {
  if (error instanceof FeedbackError) return feedbackJson({error: error.message}, error.status);
  console.error('Prayer service unavailable:', error instanceof Error ? error.name : 'unknown');
  return feedbackJson({error: 'Phòng đang hơi đông, chưa ghi nhận được. Bạn thử lại sau giây lát nhé.'}, 503);
}
