'use client';
import AnimatedHeading from './animated-heading';
import SiteHeader from '@/components/site-header';
import {useEffect,useRef,useState,type FormEvent} from 'react';
import {CheckCircle2,FileText,LoaderCircle,MessageSquare,Microscope,Send,ShieldCheck} from 'lucide-react';
import {feedbackKinds,safeFeedbackSource,type FeedbackKind} from '@/lib/feedback';

export default function FeedbackForm({enabled=true,canReview=false}:{enabled?:boolean;canReview?:boolean}){
  const [kind,setKind]=useState<FeedbackKind>('noi-dung'),[source,setSource]=useState(''),[message,setMessage]=useState(''),[name,setName]=useState(''),[email,setEmail]=useState('');
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[reference,setReference]=useState('');
  const pending=useRef<{payload:string;id:string}|null>(null),sending=useRef(false),successRef=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const params=new URLSearchParams(window.location.search),category=params.get('loai');
    if(feedbackKinds.some(item=>item.value===category))setKind(category as FeedbackKind);
    setSource(safeFeedbackSource(params.get('trang')||''));
  },[]);
  useEffect(()=>{if(reference)successRef.current?.focus();},[reference]);
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();if(sending.current||!enabled)return;
    const form=event.currentTarget,payload={kind,source,message:message.trim(),name:name.trim(),email:email.trim(),website:String(new FormData(form).get('website')||'')};
    if(payload.message.length<20){setError('Bạn mô tả cụ thể hơn nhé, ít nhất 20 ký tự.');form.querySelector<HTMLTextAreaElement>('textarea')?.focus();return;}
    const serialized=JSON.stringify(payload);
    if(pending.current?.payload!==serialized)pending.current={payload:serialized,id:crypto.randomUUID()};
    sending.current=true;setBusy(true);setError('');
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
    try{
      const response=await fetch('/api/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...payload,id:pending.current.id}),signal:controller.signal});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||'Chưa gửi được góp ý. Bạn thử lại nhé.');
      if(typeof data.reference!=='string')throw new Error('Chưa xác nhận được góp ý. Nội dung vẫn được giữ; bạn thử lại nhé.');
      setReference(data.reference);pending.current=null;
    }catch(problem){
      setError(problem instanceof Error&&problem.name==='AbortError'?'Kết nối đang chậm. Nội dung vẫn được giữ; bạn có thể nhấn gửi lại.':problem instanceof Error?problem.message:'Chưa gửi được góp ý. Bạn thử lại nhé.');
    }finally{clearTimeout(timer);sending.current=false;setBusy(false);}
  }
  return <>
    <SiteHeader/>
    <main id="main" className="feedback-page wrap">
      <div className="feedback-heading"><div><span className="eyebrow">CÙNG LÀM BÁCH HOÁ TỐT HƠN</span><h1>Góp ý từ bạn.</h1><p>Một lỗi nhỏ, một tài liệu cần cập nhật hay một ý tưởng mới — mình đều muốn lắng nghe.</p></div><AnimatedHeading section="gop-y"/></div>
      <div className="feedback-layout"><section className="feedback-card" aria-label="Biểu mẫu góp ý">
        {reference?<div className="feedback-success" ref={successRef} tabIndex={-1}><CheckCircle2 size={42}/><h2>Đã nhận góp ý của bạn!</h2><p>Cảm ơn bạn đã dành thời gian giúp Bách hoá xét nghiệm hoàn thiện hơn.</p><p className="feedback-receipt">Mã tiếp nhận: <strong>{reference}</strong></p><div><a className="button" href={safeFeedbackSource(source)||'/'}>Quay lại website</a><button className="button secondary" type="button" onClick={()=>{setReference('');setMessage('');setError('');}}>Gửi góp ý khác</button></div></div>:
        <form onSubmit={submit} aria-busy={busy}>
          <fieldset disabled={busy} className="feedback-fields">
            <div className="feedback-field"><label htmlFor="feedback-kind">Bạn muốn góp ý về điều gì?</label><select id="feedback-kind" value={kind} onChange={event=>setKind(event.target.value as FeedbackKind)}>{feedbackKinds.map(item=><option key={item.value} value={item.value}>{item.label}</option>)}</select></div>
            <div className="feedback-field"><label htmlFor="feedback-source">Trang hoặc tài liệu liên quan <span>(không bắt buộc)</span></label><input id="feedback-source" value={source} onChange={event=>setSource(event.target.value)} maxLength={500} placeholder="/van-ban-bo-y-te" aria-describedby="feedback-source-help"/><small id="feedback-source-help">Nếu góp ý chung cho website, bạn có thể để trống.</small></div>
            <div className="feedback-field"><label htmlFor="feedback-message">Nội dung góp ý <span aria-hidden="true">*</span></label><textarea id="feedback-message" name="message" required minLength={20} maxLength={3000} rows={7} value={message} onChange={event=>setMessage(event.target.value)} placeholder={kind==='bao-loi'?'Bạn đang mở trang nào, gặp lỗi gì và mong đợi điều gì xảy ra?':'Bạn thấy phần nào cần điều chỉnh? Nếu góp ý tài liệu, bạn có thể ghi số hiệu văn bản và nguồn đối chiếu.'} aria-describedby="feedback-message-help feedback-error"/><div className="feedback-hints"><small id="feedback-message-help">Từ 20 đến 3.000 ký tự.</small><small>{message.length.toLocaleString('vi-VN')}/3.000</small></div></div>
            <div className="feedback-contact"><div className="feedback-field"><label htmlFor="feedback-name">Tên của bạn <span>(tuỳ chọn)</span></label><input id="feedback-name" autoComplete="name" value={name} maxLength={60} onChange={event=>setName(event.target.value)} placeholder="Bạn có thể để trống"/></div><div className="feedback-field"><label htmlFor="feedback-email">Email <span>(tuỳ chọn)</span></label><input id="feedback-email" type="email" autoComplete="email" value={email} maxLength={254} onChange={event=>setEmail(event.target.value)} placeholder="Để lại nếu muốn được liên hệ"/></div></div>
            <div className="feedback-honeypot" aria-hidden="true"><label htmlFor="feedback-website">Website cá nhân</label><input id="feedback-website" name="website" type="text" tabIndex={-1} autoComplete="off"/></div>
          </fieldset>
          <p className="feedback-privacy"><ShieldCheck size={17}/>Góp ý chỉ gửi đến quản trị website. Bạn không cần đăng nhập và có thể để trống tên, email.</p>
          {!enabled&&<div className="feedback-unavailable" role="status">Mục góp ý đang được thiết lập. Bạn có thể soạn nội dung, nhưng hiện chưa gửi được.</div>}
          {error&&<p className="feedback-error" id="feedback-error" role="alert">{error}</p>}
          <div className="feedback-submit"><button className="button" type="submit" disabled={!enabled||busy}>{busy?<LoaderCircle size={18} className="animate-spin"/>:<Send size={18}/>} {busy?'Đang gửi…':'Gửi góp ý'}</button><span>Thông tin có dấu * là bắt buộc.</span></div>
        </form>}
      </section>
      <aside className="feedback-aside"><section><MessageSquare size={24}/><h2>Góp ý càng cụ thể,<br/>càng dễ cải thiện.</h2><ul><li>Ghi rõ chuyên mục, tên bài hoặc số hiệu văn bản.</li><li>Nếu phát hiện nội dung chưa chính xác, gửi kèm nguồn đối chiếu trong phần góp ý.</li><li>Nếu gặp lỗi, mô tả thao tác và thiết bị bạn đang dùng.</li></ul><p>Vui lòng không ghi thông tin nhận diện người bệnh, mật khẩu hoặc mã truy cập.</p></section><section className="feedback-contribute"><FileText size={23}/><h2>Bạn muốn chia sẻ ảnh hoặc bài viết?</h2><p>Gửi nội dung chuyên môn vào mục Đóng góp để được xem xét trước khi đăng.</p><a className="text-link" href="/dong-gop">Gửi ảnh / bài viết</a></section>{canReview&&<a className="feedback-admin-link" href="/quan-tri/gop-y">Quản lý góp ý gửi về</a>}</aside></div>
    </main>
  </>;
}
