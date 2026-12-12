'use client';
import {useEffect} from 'react';
import PathologyLearning from '@/components/pathology-learning';
import {stainWorkflows} from '@/lib/pathology-learning';
import {BookOpen,ChevronDown,Layers,Microscope,ShieldCheck} from 'lucide-react';
import {pathologyGroups,pathologyStains,pathologyQuality,pathologyReviewedAt,type PathologyStain} from '@/lib/pathology-data';

function StainCard({stain}:{stain:PathologyStain}){
  const workflow=stainWorkflows[stain.id];
  return <details className="pathology-stain" id={stain.id} open={stain.id==='he'?true:undefined}>
    <summary><div><span className="pathology-stain-focus">{stain.focus}</span><h3>{stain.name}</h3><span className="pathology-english">{stain.english}</span></div><ChevronDown size={20} aria-hidden="true"/></summary>
    <div className="pathology-stain-content">
      <dl className="pathology-facts"><div><dt>Nguyên lý</dt><dd>{stain.principle}</dd></div><div><dt>Bệnh phẩm / cách chuẩn bị</dt><dd>{stain.sample}</dd></div><div><dt>Ứng dụng</dt><dd>{stain.application}</dd></div></dl>
      {workflow&&<section className="pathology-workflow" aria-labelledby={stain.id+'-workflow-title'}><h4 id={stain.id+'-workflow-title'}>Trình tự nhuộm · học nhanh</h4><ol>{workflow.steps.map(([title,text])=><li key={title}><strong>{title}</strong><p>{text}</p></li>)}</ol><p><strong>Mẫu chứng</strong>{workflow.control}</p><p><strong>Điểm kiểm soát</strong>{workflow.critical}</p>{workflow.source&&<a href={workflow.source.url} target="_blank" rel="noreferrer">{workflow.source.name} ↗</a>}</section>}
      <div className="pathology-colors"><h4>Kết quả điển hình</h4>{stain.colors.map(item=><div key={item.structure}>{item.color&&<span className="pathology-swatch" style={{backgroundColor:item.color}} aria-hidden="true"/>}<div><strong>{item.structure}</strong><span>{item.appearance}</span></div></div>)}</div>
      <p className="pathology-caution"><strong>Khi đọc tiêu bản</strong>{stain.caution}</p>
      <div className="pathology-sources"><span>Nguồn đọc thêm</span>{stain.sources.map(source=><a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.name}</a>)}</div>
    </div>
  </details>;
}
export default function PathologyHub(){
  useEffect(()=>{
    let frame=0;
    const reveal=()=>{const id=window.location.hash.slice(1);if(!pathologyStains.some(stain=>stain.id===id))return;const element=document.getElementById(id);if(element instanceof HTMLDetailsElement){element.open=true;frame=requestAnimationFrame(()=>element.scrollIntoView({block:'start'}));}};
    reveal();window.addEventListener('hashchange',reveal);return()=>{cancelAnimationFrame(frame);window.removeEventListener('hashchange',reveal);};
  },[]);
  return <div className="pathology-hub">
    <div className="pathology-overview"><section><Layers size={24}/><h2>Mô bệnh học</h2><p>Quan sát cấu trúc mô và mối liên hệ giữa các tế bào trên lát cắt. H&E thường là điểm khởi đầu để đọc hình thái.</p></section><section><Microscope size={24}/><h2>Tế bào học</h2><p>Tập trung vào tế bào, chi tiết nhân, bào tương và nền tiêu bản. Cách chuẩn bị mẫu cần phù hợp với phép nhuộm.</p></section></div>
    <nav className="pathology-jump" aria-label="Nội dung Giải phẫu bệnh"><a href="#quy-trinh-nhuom">Quy trình nhuộm</a><a href="#te-bao-co-ban">Tế bào cơ bản</a><a href="#anh-mo-co-ban">Hình đối chiếu</a><a href="#cach-doc-tieu-ban">Cách đọc tiêu bản</a>{pathologyGroups.map(group=><a key={group.id} href={'#'+group.id}>{group.title}</a>)}<a href="#chat-luong-tieu-ban">Chất lượng tiêu bản</a></nav>
    <div id="quy-trinh-nhuom" className="pathology-directory-heading pathology-anchor"><div><span className="eyebrow">TỪ NGUYÊN LÝ ĐẾN MÀU NHUỘM</span><h2>Các phương pháp thường gặp</h2></div><span>{pathologyStains.length} mục kiến thức</span></div>
    <p className="pathology-reading-note">Mở từng phương pháp để xem nguyên lý, trình tự, mẫu chứng và cách đọc. Các bước dưới đây là khung học tập; thời gian, nồng độ, nhiệt độ và dung dịch cụ thể phải theo đúng biến thể, IFU của kit và SOP đã xác nhận. Màu hiển thị là gợi ý nhận biết.</p>
    {pathologyGroups.map(group=><section key={group.id} id={group.id} className="pathology-group" aria-labelledby={'heading-'+group.id}><div className="pathology-group-heading"><h2 id={'heading-'+group.id}>{group.title}</h2><p>{group.description}</p></div><div className="pathology-stain-grid">{pathologyStains.filter(stain=>stain.group===group.id).map(stain=><StainCard key={stain.id} stain={stain}/>)}</div></section>)}
    <PathologyLearning/>
    <section className="pathology-process" aria-labelledby="pathology-process-title"><div><BookOpen size={24}/><h2 id="pathology-process-title">Trước màu nhuộm là chất lượng mẫu</h2><p>Với mô vùi paraffin, chất lượng tiêu bản hình thành từ nhiều công đoạn liên tiếp.</p></div><ol>{[['Tiếp nhận & định danh','Đối chiếu bệnh phẩm, vị trí lấy mẫu và thông tin đi kèm.'],['Cố định & xử lý mô','Bảo tồn cấu trúc; xử lý mô phù hợp trước khi vùi paraffin.'],['Đúc khối & cắt lát','Định hướng mô, kiểm soát độ dày và nếp gấp lát cắt.'],['Nhuộm & kiểm tra','Khử paraffin, nhuộm, hoàn thiện tiêu bản và đánh giá chất lượng.']].map(([title,text],index)=><li key={title}><span>{String(index+1).padStart(2,'0')}</span><div><h3>{title}</h3><p>{text}</p></div></li>)}</ol><a href="https://webpath.med.utah.edu/HISTHTML/HISTOTCH/HISTOTCH.html" target="_blank" rel="noreferrer">Đọc về xử lý mô tại University of Utah</a></section>
    <section className="pathology-quality" id="chat-luong-tieu-ban" aria-labelledby="pathology-quality-title"><div className="pathology-group-heading"><h2 id="pathology-quality-title"><ShieldCheck size={24}/>Chất lượng tiêu bản</h2><p>Những điểm cần đối chiếu khi màu nhuộm hoặc hình thái chưa đạt.</p></div><div className="pathology-quality-grid">{pathologyQuality.map(item=><article key={item.title}><h3>{item.title}</h3><p>{item.text}</p></article>)}</div><div className="pathology-quality-sources"><a href="https://www.leicabiosystems.com/en-au/knowledge-pathway/he-basics-part-4-troubleshooting-he/" target="_blank" rel="noreferrer">Leica Biosystems · Lỗi thường gặp khi nhuộm H&E</a><a href="https://www.cap.org/education/practice-hubs/immunohistochemistry-topic-center/" target="_blank" rel="noreferrer">CAP · Kiểm soát chất lượng IHC</a></div></section>
    <div className="pathology-endnote"><p>Nội dung tổng quan phục vụ học tập. Khi xây dựng quy trình thực hành, đối chiếu hướng dẫn thuốc nhuộm, thiết bị và quy trình đã phê duyệt tại đơn vị. Các tài liệu WebPath là nguồn tham khảo kỹ thuật, không phải SOP áp dụng trực tiếp cho mọi phòng xét nghiệm.</p><span>Đối chiếu nguồn: {pathologyReviewedAt}</span><a href="/gop-y?loai=noi-dung&trang=%2Fgiai-phau-benh">Góp ý cho chuyên mục</a></div>
  </div>;
}
