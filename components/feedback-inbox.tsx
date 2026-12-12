'use client';
import SiteHeader from '@/components/site-header';
import {useCallback,useEffect,useState} from 'react';
import {LoaderCircle,MessageSquare,RefreshCw} from 'lucide-react';
import {feedbackKinds,feedbackReference,feedbackStatuses,safeFeedbackSource,type FeedbackItem,type FeedbackStatus} from '@/lib/feedback';

export default function FeedbackInbox(){
  const [filter,setFilter]=useState('new'),[items,setItems]=useState<FeedbackItem[]>([]),[next,setNext]=useState<string|null>(null),[loading,setLoading]=useState(false),[error,setError]=useState(''),[saving,setSaving]=useState<string|null>(null);
  const load=useCallback(async(cursor?:string,signal?:AbortSignal)=>{
    setLoading(true);setError('');
    try{
      const response=await fetch('/api/feedback?status='+filter+(cursor?'&before='+encodeURIComponent(cursor):''),{cache:'no-store',signal});
      const data=await response.json();if(!response.ok)throw new Error(data.error||'Chưa tải được góp ý.');
      if(!Array.isArray(data.items))throw new Error('Chưa tải được góp ý.');
      if(!signal?.aborted){setItems(previous=>cursor?[...previous,...data.items]:data.items);setNext(data.next);}
    }catch(problem){if(!signal?.aborted)setError(problem instanceof Error?problem.message:'Chưa tải được góp ý.');}
    finally{if(!signal?.aborted)setLoading(false);}
  },[filter]);
  useEffect(()=>{const controller=new AbortController();setItems([]);setNext(null);void load(undefined,controller.signal);return()=>controller.abort();},[load]);
  async function update(id:string,status:FeedbackStatus){
    setSaving(id);setError('');
    try{
      const response=await fetch('/api/feedback/'+id,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status})});
      const data=await response.json();if(!response.ok)throw new Error(data.error||'Chưa cập nhật được.');
      setItems(previous=>previous.map(item=>item.id===id?{...item,status}:item).filter(item=>filter==='all'||item.status===filter));
    }catch(problem){setError(problem instanceof Error?problem.message:'Chưa cập nhật được.');}
    finally{setSaving(null);}
  }
  return <><SiteHeader/><main id="main" className="feedback-page feedback-inbox wrap"><div className="feedback-heading"><span className="eyebrow">DÀNH CHO QUẢN TRỊ</span><h1>Góp ý gửi về</h1><p>Nội dung và thông tin liên hệ trong mục này không hiển thị công khai.</p></div><div className="feedback-inbox-toolbar"><label htmlFor="feedback-filter">Trạng thái</label><select id="feedback-filter" value={filter} onChange={event=>setFilter(event.target.value)}><option value="all">Tất cả</option>{Object.entries(feedbackStatuses).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select><button className="button secondary" type="button" disabled={loading} onClick={()=>void load()}><RefreshCw size={17}/>Tải lại</button><a className="text-link" href="/gop-y">Mở biểu mẫu góp ý</a></div>
    {error&&<p className="feedback-error" role="alert">{error}</p>}
    <div aria-live="polite">{loading&&!items.length?<p className="feedback-empty"><LoaderCircle size={22} className="animate-spin"/>Đang tải góp ý…</p>:!error&&!items.length?<div className="feedback-empty"><MessageSquare size={28}/><h2>Chưa có góp ý ở trạng thái này</h2><p>Các ý kiến mới sẽ xuất hiện sau khi được gửi thành công.</p></div>:null}</div>
    <div className="feedback-inbox-list">{items.map(item=><article className="feedback-card" key={item.id}><div className="feedback-item-top"><span>{feedbackKinds.find(kind=>kind.value===item.kind)?.label}</span><small>{new Date(item.createdAt).toLocaleString('vi-VN')}</small></div><h2>{feedbackReference(item.id)}</h2><p className="feedback-message">{item.message}</p>{safeFeedbackSource(item.source)&&<a className="text-link feedback-source-link" href={item.source} target="_blank" rel="noopener noreferrer">{item.source}</a>}<div className="feedback-item-bottom"><p><strong>{item.name||'Người góp ý ẩn danh'}</strong>{item.email&&<span>{item.email}</span>}</p><label>Trạng thái<select aria-label={'Trạng thái '+feedbackReference(item.id)} value={item.status} disabled={saving===item.id} onChange={event=>void update(item.id,event.target.value as FeedbackStatus)}>{Object.entries(feedbackStatuses).map(([value,label])=><option value={value} key={value}>{label}</option>)}</select></label></div></article>)}</div>
    {next&&<button type="button" className="button secondary" disabled={loading} onClick={()=>void load(next)}>{loading?'Đang tải…':'Xem thêm góp ý'}</button>}
  </main></>;
}
