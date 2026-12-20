'use client';

import {useEffect, useState} from 'react';
import {ArrowDownToLine, ArrowUpRight, BookOpen, CalendarDays, FileText, Search, ShieldCheck, X} from 'lucide-react';
import {feedbackLink} from '@/lib/feedback';
import {Tabs, TabsContent, TabsList, TabsTrigger} from '@/components/ui/tabs';
import {documentCategories, documentUpdateDate, medicalDocuments, matchesMedicalDocument, sopGuides, sopTemplates, type DocumentAttachment, type DocumentCategory, type MedicalDocument} from '@/lib/medical-documents';

function AttachmentLink({file}: {file: DocumentAttachment}) {
  return <a className="medical-file" href={file.href} download={file.local ? true : undefined} target={file.local ? undefined : '_blank'} rel={file.local ? undefined : 'noopener noreferrer'}>
    {file.local ? <ArrowDownToLine size={16} aria-hidden="true"/> : <ArrowUpRight size={16} aria-hidden="true"/>}
    <span>{file.local ? 'Tải ' : ''}{file.label}</span><small>{file.format}</small>
  </a>;
}

function DocumentCard({doc, openDocument}: {doc: MedicalDocument; openDocument: (id: string) => void}) {
  return <article className="medical-doc" id={doc.id}>
    <div className="medical-doc-top"><span className="medical-code">{doc.code}</span><span className="medical-category">{doc.category}</span></div>
    <h2>{doc.title}</h2>
    <div className="medical-date"><CalendarDays size={15} aria-hidden="true"/>Ban hành: {doc.issued}<span>· Bộ Y tế</span></div>
    <p>{doc.summary}</p>
    <p className="medical-use"><strong>Dùng khi viết quy trình:</strong> {doc.use}</p>
    {doc.note && <div className={`medical-note ${doc.status || ''}`}>
      {doc.status && <strong>{doc.status === 'future' ? 'Mốc áp dụng / hiệu lực: 01/01/2028' : doc.status === 'amended' ? 'Có văn bản sửa đổi' : 'Nội dung cần đối chiếu'}</strong>}
      <p>{doc.note}</p>
      {doc.related?.map(id => {const related = medicalDocuments.find(item => item.id === id); return related && <button key={id} type="button" onClick={() => openDocument(id)}>Xem {related.code} <ArrowUpRight size={14}/></button>;})}
    </div>}
    <div className="medical-doc-bottom">
      <div className="medical-files">{doc.attachments.map(file => <AttachmentLink key={file.href} file={file}/>)}</div>
      <a className="medical-source" href={doc.sourceUrl} target="_blank" rel="noopener noreferrer"><ShieldCheck size={16} aria-hidden="true"/><span>Xem nguồn gốc<small>{doc.source}</small></span><ArrowUpRight size={16} aria-hidden="true"/></a>
    </div>
    <a className="medical-feedback-link" href={feedbackLink("/van-ban-bo-y-te#"+doc.id)}>Góp ý về văn bản này</a>
  </article>;
}

export default function MedicalDocuments() {
  const [tab, setTab] = useState('documents');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<DocumentCategory>('Tất cả');
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [onlyDownloads, setOnlyDownloads] = useState(false);
  const rows = medicalDocuments.filter(doc =>
    (category === 'Tất cả' || doc.category === category) &&
    (!onlyDownloads || doc.attachments.some(file => file.local)) &&
    matchesMedicalDocument(doc, query)
  );
  function resetFilters() {
    setCategory('Tất cả'); setQuery(''); setOnlyDownloads(false);
  }
  function openDocument(id: string) {
    setTab('documents'); resetFilters(); setPendingId(id);
    window.history.replaceState(null, '', `#${id}`);
  }
  useEffect(() => {
    const sync = () => {
      const hash = window.location.hash.slice(1);
      if (hash === 'viet-sop') setTab('sop');
      else if (medicalDocuments.some(doc => doc.id === hash)) {
        setTab('documents'); resetFilters(); setPendingId(hash);
      }
    };
    sync(); window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  useEffect(() => {
    if (!pendingId || tab !== 'documents') return;
    const frame = requestAnimationFrame(() => {
      const node = document.getElementById(pendingId);
      if (node) {node.scrollIntoView({block: 'start'}); node.setAttribute('tabindex', '-1'); node.focus({preventScroll: true});}
      setPendingId(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [pendingId, tab, query, category, onlyDownloads]);

  return <div className="medical-library">
    <div className="medical-overview"><span><ShieldCheck size={17}/>{medicalDocuments.length} văn bản · {medicalDocuments.reduce((sum, doc) => sum + doc.attachments.filter(file => file.local).length, 0)} tệp tải trực tiếp</span><span>Cập nhật danh mục: {documentUpdateDate}</span></div>
    <Tabs value={tab} onValueChange={value => {setTab(value); window.history.replaceState(null, '', value === 'sop' ? '#viet-sop' : window.location.pathname);}}>
      <TabsList className="medical-tabs"><TabsTrigger value="documents"><FileText size={17}/>Tra cứu văn bản</TabsTrigger><TabsTrigger value="sop"><BookOpen size={17}/>Tham khảo viết SOP</TabsTrigger></TabsList>
      <TabsContent value="documents">
        <div className="medical-toolbar">
          <label className="medical-search"><Search size={19} aria-hidden="true"/><input aria-label="Tìm văn bản Bộ Y tế" placeholder="Tìm số hiệu, tên văn bản, nội kiểm, an toàn…" value={query} onChange={event => setQuery(event.target.value)}/>{query && <button type="button" aria-label="Xoá từ khoá" onClick={() => setQuery('')}><X size={18}/></button>}</label>
          <div className="medical-filters" aria-label="Lọc văn bản theo chuyên ngành">{documentCategories.map(item => <button type="button" key={item} aria-pressed={item === category} onClick={() => setCategory(item)}>{item}</button>)}</div>
          <label className="medical-direct"><input type="checkbox" checked={onlyDownloads} onChange={event => setOnlyDownloads(event.target.checked)}/>Chỉ hiện văn bản có tệp tải trực tiếp</label>
        </div>
        <div className="medical-update"><CalendarDays size={21} aria-hidden="true"/><div><strong>Đọc đúng phiên bản, kiểm tra thời điểm áp dụng</strong><p>Thông tư 01/2013 có sửa đổi năm 2026. Một số bộ quy trình mới có mốc áp dụng hoặc hiệu lực từ 01/01/2028.</p><button type="button" onClick={() => openDocument('qd-1986-2026')}>Xem quyết định điều chỉnh thời điểm <ArrowUpRight size={14}/></button></div></div>
        <div className="medical-result-count" role="status" aria-live="polite">{rows.length} văn bản{category !== 'Tất cả' ? ` · ${category}` : ''}{query && ` · “${query}”`}</div>
        {rows.length ? <div className="medical-grid">{rows.map(doc => <DocumentCard key={doc.id} doc={doc} openDocument={openDocument}/>)}</div> : <div className="medical-empty"><Search size={26}/><h2>Chưa tìm thấy văn bản phù hợp</h2><p>Thử số hiệu ngắn hơn, tên chuyên ngành hoặc từ khoá không dấu.</p><button type="button" className="button" onClick={resetFilters}>Xem tất cả văn bản</button></div>}
      </TabsContent>
      <TabsContent value="sop">
        <section className="medical-sop-start"><div><span className="eyebrow">BẮT ĐẦU VỚI MẪU CỦA BỘ Y TẾ</span><h2>Chọn khung SOP, rồi bổ sung đúng kỹ thuật.</h2><p>Hướng dẫn và mẫu dưới đây được đăng kèm Quyết định 5530/QĐ-BYT. Tệp giữ nguyên nội dung từ nguồn để bạn tải về và tham khảo.</p><button className="text-link" type="button" onClick={() => openDocument('qd-5530-2015')}>Xem văn bản và nguồn <ArrowUpRight size={16}/></button></div><div className="medical-template-list">{sopTemplates.map(file => <AttachmentLink key={file.href} file={file}/>)}</div></section>
        <div className="medical-sop-heading"><h2>Tham khảo theo chuyên ngành</h2><p>Các điểm gợi ý dưới đây do Bách hoá xét nghiệm biên soạn. Hoàn thiện theo tài liệu Bộ Y tế, hướng dẫn nhà sản xuất (IFU) và điều kiện thực tế của đơn vị.</p></div>
        <div className="medical-sop-grid">{sopGuides.map((guide, index) => <section key={guide.category} className="medical-sop-card"><span className="medical-sop-number">0{index + 1}</span><h3>{guide.category}</h3><p className="medical-sop-short">{guide.short}</p><h4>Nguồn nên mở</h4><div className="medical-reference-buttons">{guide.documents.map(id => {const doc = medicalDocuments.find(item => item.id === id)!; return <button key={id} type="button" onClick={() => openDocument(id)}>{doc.code}<small>{doc.issued.slice(-4)}{doc.status === 'future' ? ' · mốc 2028' : ''}</small><ArrowUpRight size={15}/></button>;})}</div><h4>Nội dung cần làm rõ</h4><ul>{guide.topics.map(topic => <li key={topic}>{topic}</li>)}</ul><p className="medical-sop-example">{guide.example}</p></section>)}</div>
        <section className="medical-sop-review"><div><BookOpen size={24}/><h2>Trước khi trình phê duyệt</h2></div><ol><li>Ghi đúng tên, mã quy trình, phiên bản và ngày dự kiến áp dụng.</li><li>Nêu rõ mục đích, phạm vi, người thực hiện và trách nhiệm kiểm tra.</li><li>Điền thông số theo thiết bị, thuốc thử và phương pháp đã được đơn vị xác nhận.</li><li>Quy định cách kiểm soát chất lượng, xử lý sai lệch và lưu hồ sơ.</li><li>Liệt kê tài liệu tham khảo, số hiệu, năm ban hành và văn bản sửa đổi liên quan.</li><li>Rà soát chuyên môn, phê duyệt, đào tạo và quản lý bản phân phối theo quy định của đơn vị.</li></ol><p>Đối chiếu thêm <button type="button" onClick={() => openDocument('qd-2429-2017')}>Quyết định 2429/QĐ-BYT</button> và <button type="button" onClick={() => openDocument('tt-01-2013')}>Thông tư 01/2013 cùng văn bản sửa đổi</button>.</p></section>
      </TabsContent>
    </Tabs>
    <a className="medical-feedback-link" href={feedbackLink("/van-ban-bo-y-te#viet-sop")}>Đề xuất tài liệu hoặc góp ý phần SOP</a>
    <p className="medical-footnote">Danh mục phục vụ tham khảo, không phải danh mục pháp lý đầy đủ hoặc hệ thống cập nhật tự động. Trước khi áp dụng, đọc bản gốc và các văn bản sửa đổi tại cơ quan công bố. Tệp tại nguồn bên ngoài có thể mở trong một thẻ mới.</p>
  </div>;
}
