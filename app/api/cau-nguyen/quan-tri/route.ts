import {FeedbackError, feedbackBody, feedbackJson, feedbackSameOrigin} from '@/lib/feedback-http';
import {prayerIdPattern, prayerStatuses, type PrayerStatus} from '@/lib/prayers';
import {prayerModerator, prayerStore, prayerFailure} from '@/lib/prayers-server';
export const dynamic = 'force-dynamic';
const isStatus = (value: unknown): value is PrayerStatus => typeof value === 'string' && value in prayerStatuses;

export async function GET(request: Request) {
  try {
    if (!(await prayerModerator(request))) throw new FeedbackError('Mã quản trị chưa đúng.', 403);
    const params = new URL(request.url).searchParams, status = params.get('trang-thai') || 'pending', before = Number(params.get('truoc')) || null;
    if (!isStatus(status)) throw new FeedbackError('Trạng thái không hợp lệ.');
    return feedbackJson({prayers: await prayerStore.list(status, before)});
  } catch (error) { return prayerFailure(error); }
}

export async function PATCH(request: Request) {
  try {
    feedbackSameOrigin(request);
    if (!(await prayerModerator(request))) throw new FeedbackError('Mã quản trị chưa đúng.', 403);
    const {id, status} = await feedbackBody(request);
    if (typeof id !== 'string' || !prayerIdPattern.test(id) || !isStatus(status)) throw new FeedbackError('Yêu cầu không hợp lệ.');
    if (!(await prayerStore.review(id, status, Date.now()))) throw new FeedbackError('Không tìm thấy lời nguyện này.', 404);
    return feedbackJson({ok: true});
  } catch (error) { return prayerFailure(error); }
}
