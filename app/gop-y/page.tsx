import FeedbackForm from '@/components/feedback-form';
import {feedbackConfigured,feedbackModerator} from '@/lib/feedback-server';
export const dynamic='force-dynamic';
export const metadata={title:'Góp ý website — Bách Hoá Xét Nghiệm',description:'Gửi góp ý, báo lỗi hoặc đề xuất tài liệu cho Bách hoá xét nghiệm.'};
export default async function FeedbackPage(){return <FeedbackForm enabled={feedbackConfigured()} canReview={await feedbackModerator()}/>;}
