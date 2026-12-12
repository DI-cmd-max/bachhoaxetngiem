import { getCurrentUser } from '@/lib/site-auth';
import {ContributionError,contributionColumns,contributionView,contributionCursor,contributionNext,validateContribution,sameOrigin} from '@/lib/contribution-input';
import {contributionSql,contributionsConfigured,contributionFailure,deleteContributionImage,moderator,requireContributor,saveContributionImage} from '@/lib/contributions-server';

export const dynamic = 'force-dynamic';
export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    const scope = params.get('scope') || 'published';
    const user = await getCurrentUser();
    let predicate = "status = 'approved'"; const bindings: (string | number)[] = [];
    if (scope === 'mine') { if (!user) throw new ContributionError('Bạn cần đăng nhập.', 401); predicate = 'author_id = $1'; bindings.push(user.userId); }
    else if (scope === 'review') { if (!moderator(user)) throw new ContributionError('Chỉ người quản trị được duyệt nội dung.', 403); predicate = "status = 'pending'"; }
    else if (scope === 'photos') predicate = "status = 'approved' AND image_key IS NOT NULL AND instrument_id IS NOT NULL";
    else if (scope !== 'published') throw new ContributionError('Danh mục không hợp lệ.');
    const type=params.get('type')||'all';
    if(!['all','image','article'].includes(type))throw new ContributionError('Loại nội dung không hợp lệ.');
    if(type!=='all'){bindings.push(type);predicate+=` AND content_type=$${bindings.length}`;}
    const before=contributionCursor(params.get('before'));
    if(before){bindings.push(before.time);const timeIndex=bindings.length;if(before.id){bindings.push(before.id);predicate+=` AND (created_at,id)<($${timeIndex},$${bindings.length})`;}else predicate+=` AND created_at<$${timeIndex}`;}
    const result = await contributionSql().query(`SELECT ${contributionColumns} FROM contributions WHERE ${predicate} ORDER BY created_at DESC,id DESC LIMIT 51`, bindings);
    const rows = result.slice(0,50);
    return Response.json({ items: rows.map(contributionView), next: contributionNext(result) }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return contributionFailure(error); }
}
export async function POST(request: Request) {
  try {
    sameOrigin(request); const user = await requireContributor();
    if (!contributionsConfigured()) throw new ContributionError('Chức năng gửi nội dung đang được thiết lập. Bạn hãy quay lại sau nhé.', 503);
    const sql = contributionSql();
    const {title,body,authorName,category,instrumentId,contentType,bytes,mime}=await validateContribution(request);
    const [recent] = await sql.query('SELECT COUNT(*) AS total FROM contributions WHERE author_id = $1 AND created_at > $2', [user.userId, Date.now() - 86400000]);
    if (Number(recent?.total || 0) >= 20) throw new ContributionError('Bạn đã gửi 20 nội dung trong 24 giờ. Hãy quay lại sau.', 429);
    const id = crypto.randomUUID();
    const key = bytes ? await saveContributionImage(id, bytes, mime!) : null;
    try {
      await sql.query("INSERT INTO contributions (id,author_id,author_name,title,body,category,instrument_id,image_key,image_type,status,review_note,created_at,content_type) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'pending','',$10,$11)", [id,user.userId,authorName,title,body,category,instrumentId || null,key,mime,Date.now(),contentType]);
    } catch (error) { if (key) await deleteContributionImage(key).catch(() => {}); throw error; }
    return Response.json({ id, status: 'pending' }, { status: 201, headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return contributionFailure(error); }
}
