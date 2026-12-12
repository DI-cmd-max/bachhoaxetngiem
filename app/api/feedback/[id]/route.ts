import {feedbackFailure,FeedbackError,updateFeedback} from '@/lib/feedback-http';
import {feedbackStore,feedbackModerator} from '@/lib/feedback-server';
export async function PATCH(request:Request,{params}:{params:Promise<{id:string}>}){
  try{
    if(!(await feedbackModerator()))throw new FeedbackError('Chỉ người quản trị được xử lý góp ý.',403);
    return await updateFeedback(request,(await params).id,feedbackStore(),true);
  }catch(error){return feedbackFailure(error);}
}
