import { getCurrentUser } from '@/lib/site-auth';
import { ContributionError, contributionSql, contributionFailure, moderator, readContributionImage } from '@/lib/contributions-server';

export const dynamic = 'force-dynamic';
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const [row] = await contributionSql().query('SELECT author_id,status,image_key,image_type FROM contributions WHERE id=$1', [id]);
    if (!row?.image_key) throw new ContributionError('Không tìm thấy ảnh.', 404);
    const user = await getCurrentUser();
    if (row.status !== 'approved' && user?.userId !== row.author_id && !moderator(user)) throw new ContributionError('Không tìm thấy ảnh.', 404);
    const stream = await readContributionImage(row.image_key); if (!stream) throw new ContributionError('Ảnh chưa sẵn sàng.', 404);
    return new Response(stream, { headers: { 'Content-Type': row.image_type!, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Disposition': 'inline', 'Content-Security-Policy': "default-src 'none'; sandbox" } });
  } catch (error) { return contributionFailure(error); }
}
