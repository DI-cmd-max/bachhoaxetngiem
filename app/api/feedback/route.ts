import {feedbackFailure,FeedbackError,submitFeedback,listFeedback} from '@/lib/feedback-http';
import {feedbackStore,feedbackSender,feedbackModerator} from '@/lib/feedback-server';
export const dynamic='force-dynamic';
export async function POST(request:Request){
  try{return await submitFeedback(request,feedbackStore(),feedbackSender(request));}catch(error){return feedbackFailure(error);}
}
export async function GET(request:Request){
  try{
    if(!(await feedbackModerator()))throw new FeedbackError('Chỉ người quản trị được xem góp ý.',403);
    return await listFeedback(request,feedbackStore(),true);
  }catch(error){return feedbackFailure(error);}
}
