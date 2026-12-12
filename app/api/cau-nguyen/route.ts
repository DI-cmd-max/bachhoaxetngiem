import {FeedbackError, feedbackBody, feedbackJson, feedbackSameOrigin} from '@/lib/feedback-http';
import {isPrayerRoom, prayerIdPattern, prayerProblem} from '@/lib/prayers';
import {prayerSender, prayerStore, prayerFailure} from '@/lib/prayers-server';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const room = new URL(request.url).searchParams.get('phong');
    if (!isPrayerRoom(room)) throw new FeedbackError('Không tìm thấy phòng này.', 404);
    return feedbackJson(await prayerStore.snapshot(room, Date.now()));
  } catch (error) { return prayerFailure(error); }
}

export async function POST(request: Request) {
  try {
    feedbackSameOrigin(request);
    const data = await feedbackBody(request);
    const text = (key: string) => typeof data[key] === 'string' ? (data[key] as string).replace(/\s+/g, ' ').trim() : '';
    const id = text('id'), room = data.room, name = text('name'), message = text('message');
    if (text('website')) throw new FeedbackError('Chưa thể xác nhận biểu mẫu này. Bạn tải lại trang nhé.');
    if (!prayerIdPattern.test(id)) throw new FeedbackError('Phiên gửi đã hết hạn. Bạn tải lại trang nhé.');
    if (!isPrayerRoom(room)) throw new FeedbackError('Không tìm thấy phòng này.', 404);
    const problem = prayerProblem(message, name);
    if (problem) throw new FeedbackError(problem);
    const saved = await prayerStore.create({id, room, name, message}, prayerSender(request), Date.now());
    if (!saved) throw new FeedbackError('Bạn vừa gửi khá nhiều lời nguyện. Nghỉ một chút rồi gửi tiếp nhé.', 429);
    return feedbackJson({ok: true}, 201);
  } catch (error) { return prayerFailure(error); }
}
