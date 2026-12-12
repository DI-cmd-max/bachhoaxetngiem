import FeedbackInbox from '@/components/feedback-inbox';
import {feedbackModerator} from '@/lib/feedback-server';
export const dynamic='force-dynamic';
export const metadata={title:'Quản lý góp ý — Bách Hoá Xét Nghiệm',robots:{index:false,follow:false}};
export default async function FeedbackReview(){
  if(!(await feedbackModerator()))return <main className="feedback-page wrap"><a className="brand" href="/">Bách Hoá Xét Nghiệm</a><h1>Góp ý gửi về</h1><p>Mục này chỉ dành cho người quản trị website.</p><a className="button" href="/dang-nhap">Đăng nhập quản trị</a><a className="text-link" href="/gop-y">Gửi góp ý</a></main>;
  return <FeedbackInbox/>;
}
