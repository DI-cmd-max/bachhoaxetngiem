'use client';
import AnimatedHeading from './animated-heading';
import SiteHeader from '@/components/site-header';
import { MAX_IMAGE_BYTES, MAX_IMAGE_LABEL } from '@/lib/contribution-limits';
import { useEffect, useRef, useState, type ReactNode, type FormEvent } from 'react';
import { ArrowLeft, ArrowUpRight, Camera, Check, Clock3, FileText, ImagePlus, LoaderCircle, Send, ShieldCheck, X } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { contributionCategories, type Contribution } from '@/lib/contribution-types';
import { instrumentRecords } from '@/lib/knowledge-data';

type Viewer = { name: string; canReview: boolean } | null;
const statusNames = { pending: 'Chờ duyệt', approved: 'Đã đăng', rejected: 'Chưa được duyệt' };

function ContributionCard({ item, canReview, onReviewed }: { item: Contribution; canReview: boolean; onReviewed: () => void }) {
  const [note, setNote] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState('');
  async function review(status: 'approved' | 'rejected') {
    setBusy(true); setError('');
    try {
      const response = await fetch(`/api/contributions/${item.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status, note }) });
      const data = await response.json() as {error?:string;items:Contribution[];next:string|null}; if (!response.ok) throw new Error(data.error || 'Chưa thể duyệt nội dung.');
      onReviewed();
    } catch (problem) { setError(problem instanceof Error ? problem.message : 'Chưa thể kết nối. Hãy thử lại.'); }
    finally { setBusy(false); }
  }
  return <article className="contribution-card">
    {item.imageUrl && <a className="contribution-photo" href={item.imageUrl} target="_blank" rel="noreferrer" aria-label={`Mở ảnh ${item.title}`}><img src={item.imageUrl} alt={item.title} loading="lazy"/><span><ArrowUpRight size={16}/> Xem ảnh</span></a>}
    <div className="contribution-card-body"><div className="contribution-meta"><span>{item.contentType === 'image' ? 'Hình ảnh' : 'Bài viết'} · {item.category}</span><span className={`contribution-status ${item.status}`}>{statusNames[item.status]}</span></div>
      <h3>{item.title}</h3><p className="contribution-byline">{item.authorName} · {new Date(item.createdAt).toLocaleDateString('vi-VN')}</p>
      {item.body && <p className="contribution-copy">{item.body}</p>}
      {item.instrumentId && <a className="text-link" href={`/thiet-bi/${item.instrumentId}`}>Hồ sơ {instrumentRecords.find(record => record.id === item.instrumentId)?.title}<ArrowUpRight size={15}/></a>}
      {item.reviewNote && <p className="contribution-review-note"><strong>Ghi chú của người duyệt:</strong> {item.reviewNote}</p>}
      {canReview && item.status === 'pending' && <div className="contribution-review"><label htmlFor={`note-${item.id}`}>Ghi chú phản hồi (nếu có)</label><Textarea id={`note-${item.id}`} value={note} maxLength={500} onChange={event => setNote(event.target.value)} placeholder="Ví dụ: ảnh chưa thể hiện rõ model máy…"/><div><Button disabled={busy} onClick={() => review('approved')}><Check size={16}/>Duyệt và đăng</Button><Button variant="outline" disabled={busy} onClick={() => review('rejected')}><X size={16}/>Chưa duyệt</Button></div></div>}
      {error && <p role="alert" className="contribution-error">{error}</p>}
    </div>
  </article>;
}

export default function ContributionHub({ viewer, initialInstrument = '', enabled = true, initialType = 'image', authAction, signInHref }: { viewer: Viewer; initialInstrument?: string; enabled?: boolean; initialType?: 'image'|'article'; authAction?: ReactNode; signInHref?: string }) {
  const [contentType,setContentType]=useState<'image'|'article'>(initialType),[filter,setFilter]=useState('all');
  const sendingRef=useRef(false),feedRequest=useRef(0);
  useEffect(()=>{const params=new URLSearchParams(window.location.search);if(params.get('loai')==='bai-viet')setContentType('article');else if(params.get('loai')==='anh')setContentType('image');if(window.location.hash==='#gui-noi-dung')requestAnimationFrame(()=>document.getElementById('gui-noi-dung')?.scrollIntoView());},[]);
  const [scope, setScope] = useState('published'), [items, setItems] = useState<Contribution[]>([]), [next, setNext] = useState<string | null>(null);
  const [refresh, setRefresh] = useState(0), [loading, setLoading] = useState(enabled), [loadError, setLoadError] = useState('');
  const [category, setCategory] = useState(initialInstrument ? 'Thiết bị' : 'Khác'), [instrument, setInstrument] = useState(initialInstrument || 'none');
  const [file, setFile] = useState<File | null>(null), [preview, setPreview] = useState(''), [rights, setRights] = useState(false), [sending, setSending] = useState(false), [sendError, setSendError] = useState(''), [success, setSuccess] = useState('');
  const formRef = useRef<HTMLFormElement>(null), fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (!file) { setPreview(''); return; } const url = URL.createObjectURL(file); setPreview(url); return () => URL.revokeObjectURL(url); }, [file]);
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController(); const generation=++feedRequest.current; setLoading(true); setLoadError(''); setItems([]); setNext(null);
    fetch(`/api/contributions?scope=${scope}&type=${filter}`, { signal: controller.signal }).then(async response => { const data = await response.json() as {error?:string;items:Contribution[];next:string|null}; if (!response.ok) throw new Error(data.error); return data; }).then(data => { if(controller.signal.aborted||generation!==feedRequest.current)return;setItems(data.items); setNext(data.next); }).catch(error => { if (!controller.signal.aborted) setLoadError(error.message || 'Chưa tải được danh sách.'); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => {controller.abort();feedRequest.current++;};
  }, [scope, filter, refresh, enabled]);
  async function loadMore() {
    if (!next||loading) return; const generation=feedRequest.current;setLoading(true); setLoadError('');
    try { const response = await fetch(`/api/contributions?scope=${scope}&type=${filter}&before=${encodeURIComponent(next)}`); const data = await response.json() as {error?:string;items:Contribution[];next:string|null}; if (!response.ok) throw new Error(data.error); if(generation!==feedRequest.current)return;setItems(previous => [...previous, ...data.items]); setNext(data.next); }
    catch (error) { if(generation===feedRequest.current)setLoadError(error instanceof Error ? error.message : 'Chưa tải được danh sách.'); }
    finally { if(generation===feedRequest.current)setLoading(false); }
  }
  function selectFile(selected: File | undefined) {
    setSendError(''); setSuccess('');
    if (selected && (!['image/jpeg','image/png','image/webp'].includes(selected.type) || selected.size > MAX_IMAGE_BYTES)) {
      setSendError(`Chọn ảnh JPG, PNG hoặc WebP không quá ${MAX_IMAGE_LABEL}.`); setFile(null); if (fileRef.current) fileRef.current.value = ''; return;
    }
    setFile(selected || null);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (sendingRef.current) return;
    if(contentType==='image'&&!file){setSendError('Bạn chọn một ảnh để chia sẻ nhé.');return;}
    if(contentType==='article'&&String(new FormData(event.currentTarget).get('body')||'').trim().length<20){setSendError('Bài viết cần có ít nhất 20 ký tự.');return;}
    sendingRef.current=true;setSending(true); setSendError(''); setSuccess('');
    const form = new FormData(event.currentTarget); form.set('contentType',contentType); form.set('category', category); form.set('instrumentId', category === 'Thiết bị' && instrument !== 'none' ? instrument : ''); form.set('rights', rights ? 'yes' : 'no');
    if (file) form.set('image', file); else form.delete('image');
    try {
      const response = await fetch('/api/contributions', { method: 'POST', body: form }); const data = await response.json() as {error?:string;items:Contribution[];next:string|null}; if (!response.ok) throw new Error(data.error || 'Chưa thể gửi nội dung.');
      if(!('id' in data))throw new Error('Chưa xác nhận được nội dung. Bạn thử gửi lại nhé.');
      formRef.current?.reset(); setFile(null); setRights(false); setInstrument('none'); setSuccess('Đã nhận nội dung của bạn. Nội dung sẽ hiển thị sau khi được duyệt.'); setScope('mine'); setFilter('all'); setRefresh(value => value + 1);
    } catch (error) { setSendError(error instanceof Error ? error.message : 'Chưa thể kết nối. Hãy thử lại.'); }
    finally { sendingRef.current=false;setSending(false); }
  }
  return <>
    <SiteHeader/>
    <main id="main" className="container contribution-page"><a className="text-link" href="/"><ArrowLeft size={16}/>Về Bách hoá</a><div className="contribution-heading"><div><span className="eyebrow">GÓC ĐÓNG GÓP</span><h1>Góc chia sẻ từ phòng lab.</h1><p>Ảnh do bạn chụp, kiến thức và kinh nghiệm bạn muốn chia sẻ.</p><span className="contribution-workflow"><Send size={18}/>Gửi<Clock3 size={18}/>Chờ duyệt<ShieldCheck size={18}/>Hiển thị</span></div><AnimatedHeading section="dong-gop"/></div>
      <div className="contribution-quick-actions"><a href="#gui-noi-dung" onClick={()=>setContentType('image')}><ImagePlus size={20}/><span><strong>Chia sẻ hình ảnh</strong><small>Thiết bị, tiêu bản, góc làm việc</small></span></a><a href="#gui-noi-dung" onClick={()=>setContentType('article')}><FileText size={20}/><span><strong>Chia sẻ bài viết</strong><small>Kiến thức, kinh nghiệm, câu chuyện</small></span></a><a href="/gop-y"><Send size={20}/><span><strong>Góp ý website</strong><small>Báo lỗi và đề xuất cải thiện</small></span></a></div>
      <section className="contribution-feedback-link"><div><strong>Bạn muốn góp ý cho website?</strong><p>Báo lỗi, đề xuất tài liệu hoặc chia sẻ điều cần cải thiện.</p></div><a href="/gop-y">Gửi góp ý</a>{viewer?.canReview && <a href="/quan-tri/gop-y">Quản lý góp ý</a>}</section>
      <div className="contribution-layout"><section className="contribution-feed" aria-label="Nội dung đóng góp"><Tabs value={scope} onValueChange={setScope}><TabsList><TabsTrigger value="published">Đã đăng</TabsTrigger>{viewer && <TabsTrigger value="mine">Bài của tôi</TabsTrigger>}{viewer?.canReview && <TabsTrigger value="review">Chờ duyệt</TabsTrigger>}</TabsList></Tabs><div className="contribution-filter" role="group" aria-label="Lọc loại nội dung">{[['all','Tất cả'],['image','Hình ảnh'],['article','Bài viết']].map(([value,label])=><button key={value} type="button" aria-pressed={filter===value} onClick={()=>setFilter(value)}>{label}</button>)}</div>
        {loading && !items.length && <p className="contribution-empty" role="status"><LoaderCircle className="animate-spin" size={22}/>Đang tải nội dung…</p>}
        {loadError && <div className="contribution-error" role="alert">{loadError} <Button variant="outline" onClick={() => setRefresh(value => value + 1)}>Thử lại</Button></div>}
        {enabled && !loading && !loadError && !items.length && <div className="contribution-empty"><FileText size={32}/><h2>{scope === 'review' ? 'Chưa có nội dung chờ duyệt' : filter!=='all'?'Chưa có nội dung thuộc loại này':scope === 'mine' ? 'Bạn chưa gửi nội dung nào' : 'Chờ câu chuyện đầu tiên từ bạn'}</h2><p>{scope === 'review' ? 'Ảnh và bài viết mới sẽ xuất hiện tại đây.' : 'Gửi ảnh hoặc bài viết ở biểu mẫu bên cạnh.'}</p></div>}
        {!enabled && <div className="contribution-empty" role="status"><Clock3 size={28}/><h2>Góc đóng góp sắp mở</h2><p>Chức năng gửi ảnh và bài viết đang được thiết lập. Bạn vẫn có thể xem các chuyên mục trên website.</p></div>}
        <div className="contribution-list">{items.map(item => <ContributionCard key={item.id} item={item} canReview={!!viewer?.canReview && scope === 'review'} onReviewed={() => setRefresh(value => value + 1)}/>)}</div>
        {next && <Button variant="outline" disabled={loading} onClick={loadMore}>Xem thêm</Button>}
      </section><aside className="contribution-form-panel" id="gui-noi-dung"><div className="contribution-form-title"><Camera size={24}/><div><h2>{contentType==='image'?'Chia sẻ hình ảnh':'Chia sẻ bài viết'}</h2><p>Nội dung sẽ hiển thị sau khi được duyệt.</p></div></div>
        {!enabled ? <p className="contribution-hint">Biểu mẫu sẽ mở khi chức năng đóng góp sẵn sàng.</p> : !viewer ? <div className="contribution-signin"><p>Đăng nhập để gửi nội dung và theo dõi phản hồi.</p><a className="button primary" href={signInHref || `/dang-nhap?redirect_url=${encodeURIComponent(`/dong-gop${initialInstrument ? `?may=${initialInstrument}` : ""}`)}`}>Đăng nhập / tạo tài khoản<ArrowUpRight size={16}/></a></div> : <form ref={formRef} onSubmit={submit} className="contribution-form">
          <div className="contribution-composer-type" role="group" aria-label="Loại nội dung chia sẻ"><button type="button" aria-pressed={contentType==='image'} onClick={()=>setContentType('image')}><ImagePlus size={17}/>Hình ảnh</button><button type="button" aria-pressed={contentType==='article'} onClick={()=>setContentType('article')}><FileText size={17}/>Bài viết</button></div>{authAction&&<div className="contribution-account">{authAction}</div>}
          <label htmlFor="authorName">Tên hiển thị công khai<Input id="authorName" name="authorName" defaultValue={viewer.name} placeholder="Tên hoặc bút danh của bạn" minLength={2} maxLength={60} required/></label>
          <label htmlFor="postTitle">Tiêu đề<Input id="postTitle" name="title" placeholder={contentType==='image'?'Ví dụ: Góc máy AU680 tại phòng lab':'Điều bạn muốn chia sẻ với đồng nghiệp'} minLength={3} maxLength={140} required/></label>
          <div><label id="category-label">Chuyên mục</label><Select value={category} onValueChange={setCategory}><SelectTrigger aria-labelledby="category-label"><SelectValue/></SelectTrigger><SelectContent>{contributionCategories.map(value => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent></Select></div>
          {category === 'Thiết bị' && <div><label id="instrument-label">Thiết bị liên quan</label><Select value={instrument} onValueChange={setInstrument}><SelectTrigger aria-labelledby="instrument-label"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="none">Thiết bị khác / chưa xác định</SelectItem>{instrumentRecords.map(value => <SelectItem key={value.id} value={value.id}>{value.title}</SelectItem>)}</SelectContent></Select><p className="contribution-hint">Chọn đúng model để ảnh được duyệt xuất hiện trong hồ sơ máy.</p></div>}
          <label htmlFor="postBody">{contentType==='article'?'Nội dung bài viết':'Chú thích ảnh (tuỳ chọn)'}<Textarea id="postBody" name="body" rows={contentType==='article'?9:4} maxLength={10000} required={contentType==='article'} minLength={contentType==='article'?20:undefined} placeholder="Mô tả ảnh, điều bạn muốn chia sẻ và nguồn tham khảo nếu có…"/></label>
          <label htmlFor="postImage" className="contribution-upload"><ImagePlus size={24}/><span>{contentType==='image'?'Chọn ảnh để chia sẻ':'Thêm ảnh minh hoạ (tuỳ chọn)'}</span><small>JPG, PNG hoặc WebP · tối đa {MAX_IMAGE_LABEL}</small><Input ref={fileRef} id="postImage" type="file" name="image" accept="image/jpeg,image/png,image/webp" onChange={event => selectFile(event.target.files?.[0])}/></label>
          {preview && <div className="contribution-preview"><img src={preview} alt="Xem trước ảnh chuẩn bị gửi"/><Button type="button" variant="outline" onClick={() => { setFile(null); if (fileRef.current) fileRef.current.value = ''; }}>Bỏ ảnh</Button></div>}
          <p className="contribution-hint">Dùng ảnh do bạn chụp; không để lộ tên, mã người bệnh hoặc thông tin riêng tư trong ảnh.</p>
          <div className="contribution-consent"><Checkbox id="postRights" checked={rights} onCheckedChange={value => setRights(value === true)} required/><label htmlFor="postRights">Tôi là tác giả hoặc có quyền chia sẻ nội dung và đồng ý hiển thị nội dung sau khi được duyệt.</label></div>
          {sendError && <p role="alert" className="contribution-error">{sendError}</p>}{success && <p role="status" className="contribution-success"><Check size={19}/>{success}</p>}
          <Button type="submit" disabled={sending || !rights} className="contribution-submit">{sending ? <LoaderCircle size={18} className="animate-spin"/> : <Send size={18}/>} {sending ? 'Đang gửi…' : contentType==='image'?'Gửi ảnh để duyệt':'Gửi bài viết để duyệt'}</Button>
        </form>}
      </aside></div>
    </main><footer className="contribution-footer">Bách Hoá Xét Nghiệm · Nội dung cộng đồng được kiểm tra trước khi hiển thị.</footer>
  </>;
}
