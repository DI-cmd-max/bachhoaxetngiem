import {FeedbackError, feedbackBody, feedbackJson, feedbackSameOrigin} from '@/lib/feedback-http';
import {isPrayerRoom} from '@/lib/prayers';
import {prayerSender, prayerStore, prayerFailure} from '@/lib/prayers-server';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    feedbackSameOrigin(request);
    const {room} = await feedbackBody(request);
    if (!isPrayerRoom(room)) throw new FeedbackError('Không tìm thấy phòng này.', 404);
    const litToday = await prayerStore.light(room, prayerSender(request), Date.now());
    if (litToday === null) throw new FeedbackError('Bạn đã thắp rất nhiều rồi. Lòng thành là đủ, nghỉ một chút nhé.', 429);
    return feedbackJson({litToday});
  } catch (error) { return prayerFailure(error); }
}
