import { ContributionError, contributionSql, contributionFailure, moderator, requireContributor, sameOrigin } from '@/lib/contributions-server';

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    sameOrigin(request); const user = await requireContributor();
    if (!moderator(user)) throw new ContributionError('Chỉ người quản trị được duyệt nội dung.', 403);
    const { id } = await context.params;
    const input = await request.text(); if (input.length > 3000) throw new ContributionError('Ghi chú quá dài.');
    let data: { status?: string; note?: string }; try { data = JSON.parse(input); } catch { throw new ContributionError('Nội dung gửi không hợp lệ.'); }
    if (!['approved','rejected'].includes(data.status || '') || (data.note !== undefined && typeof data.note !== 'string') || (data.note?.length || 0) > 500) throw new ContributionError('Trạng thái hoặc ghi chú không hợp lệ.');
    const changed = await contributionSql().query("UPDATE contributions SET status=$1, review_note=$2, reviewed_at=$3, reviewed_by=$4 WHERE id=$5 AND status='pending' RETURNING id", [data.status!,data.note?.trim() || '',Date.now(),user.userId,id]);
    if (!changed.length) throw new ContributionError('Nội dung đã được xử lý hoặc không còn tồn tại. Hãy tải lại danh sách.', 409);
    return Response.json({ status: data.status }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return contributionFailure(error); }
}
