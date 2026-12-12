'use client';
import {useState} from 'react';
import {ArrowUpRight,BookOpen,Search,ShieldCheck,Droplets,Route,FlaskConical,Camera,ZoomIn} from 'lucide-react';
import {clsiDocuments,clsiLink,clsiAnchor,qcManufacturers} from '@/lib/knowledge-data';
import {normalize,type RecordItem} from '@/lib/atlas-data';
import {useInstrumentPhoto} from '@/components/community-photos';
import {instrumentPhotos} from '@/lib/instrument-photos';

export function InstrumentIllustration({item,compact=false}:{item:RecordItem;compact?:boolean}) {
  const contributed=useInstrumentPhoto(item.id);
  const supplied=instrumentPhotos[item.id];
  const src=contributed?.imageUrl || supplied?.src;
  if (!src) return <div className="instrument-photo-pending"><Camera size={34}/><span>{item.brand}</span><strong>{item.title}</strong><small>Đang bổ sung ảnh thực tế</small></div>;
  const isContributed=!!contributed?.imageUrl;
  const alt=isContributed ? `${item.title} — ${contributed.title}` : supplied.alt;
  const picture=<img src={src} alt={alt} width={isContributed?undefined:supplied.width} height={isContributed?undefined:supplied.height} loading="lazy" decoding="async"/>;
  return <figure className={`instrument-photo${compact?' instrument-photo-compact':''}`}>
    {compact ? <div className="instrument-photo-frame">{picture}</div> : <a className="instrument-photo-frame" href={src} target="_blank" rel="noreferrer" aria-label={`Mở ảnh đầy đủ: ${item.title}`}>{picture}<span className="instrument-photo-open"><ZoomIn size={16}/>Xem ảnh đầy đủ</span></a>}
    {!compact && <figcaption>{isContributed ? <>Ảnh: {contributed.authorName} · Đã duyệt</> : <>{supplied.caption}<small>Ảnh do chủ trang cung cấp.</small></>}</figcaption>}
  </figure>;
}

export function DiscoveryLinks({compact=false}:{compact?:boolean}) {
  const entries=[{href:'/mach-mau',label:'Bên trong mạch máu',text:'Đổi góc nhìn, theo dòng tế bào.',Icon:Droplets,tone:'vessel'},{href:'/tu-dong-hoa-roche',label:'Một mẫu. Cả hành trình.',text:'Khám phá tự động hoá Roche.',Icon:Route,tone:'automation'},{href:'/clsi',label:'CLSI dùng cho việc gì?',text:'Tra mã tài liệu theo ứng dụng.',Icon:BookOpen,tone:'standards'},{href:'/hang-qc',label:'QC bên thứ ba',text:'Randox, Bio-Rad và các dòng QC.',Icon:ShieldCheck,tone:'quality'}];
  return <div className={`discovery-grid ${compact?'compact':''}`}>{entries.map(({href,label,text,Icon,tone})=><a className={`discovery-card ${tone}`} href={href} key={href}><Icon size={29}/><span><strong>{label}</strong><small>{text}</small></span><ArrowUpRight size={19}/></a>)}</div>;
}

export function CLSIDirectory() {
  const [query,setQuery]=useState(''),[group,setGroup]=useState('Tất cả');
  const rows=clsiDocuments.filter(d=>(group==='Tất cả'||d.group===group)&&normalize([d.code,d.title,d.vi,d.use,d.example].join(' ')).includes(normalize(query).trim()));
  return <section className="reference-section"><div className="reference-intro"><div className="reference-monogram">CLSI<span>FIELD GUIDE</span></div><div><span className="eyebrow">TỪ CÂU HỎI ĐẾN ĐÚNG TÀI LIỆU</span><h2>Mỗi mã tài liệu, một mục đích.</h2><p>Tra cứu {clsiDocuments.length} tài liệu thường gặp trong đánh giá phương pháp, nội kiểm, huyết học và vi sinh.</p></div></div>
    <div className="reference-note"><BookOpen size={24}/><div><strong>EP15-A3 là một phần của xác nhận giá trị sử dụng</strong><p>Phạm vi chính là xác nhận độ chụm và ước lượng độ chệch. Hồ sơ đầy đủ còn phụ thuộc xét nghiệm và mục đích sử dụng, có thể cần tuyến tính, khả năng phát hiện, khoảng tham chiếu hoặc các đặc tính khác. <a href="https://clsi.org/shop/standards/ep15/" target="_blank" rel="noreferrer">Xem phạm vi EP15 tại CLSI ↗</a></p></div></div>
    <div className="reference-filters"><label className="filter-search"><Search size={18}/><input aria-label="Tìm tài liệu CLSI" placeholder="EP15, độ chụm, đổi lô, kháng sinh đồ…" value={query} onChange={e=>setQuery(e.target.value)}/></label><label><span className="sr-only">Nhóm ứng dụng CLSI</span><select value={group} onChange={e=>setGroup(e.target.value)}>{['Tất cả',...new Set(clsiDocuments.map(d=>d.group))].map(g=><option key={g}>{g}</option>)}</select></label><span role="status">{rows.length} tài liệu</span></div>
    <div className="reference-table-wrap"><table className="reference-table"><caption className="sr-only">Mã, tên và ứng dụng các tài liệu CLSI</caption><thead><tr><th>Mã & tên tài liệu</th><th>Ứng dụng trong xét nghiệm</th><th>Ví dụ sử dụng</th></tr></thead><tbody>{rows.map(d=><tr key={d.code} id={clsiAnchor(d.code)}><th scope="row"><a className="clsi-code" href={clsiLink(d)} target="_blank" rel="noreferrer">{d.code}<ArrowUpRight size={15}/></a><strong>{d.vi}</strong><small lang="en">{d.title}</small><span className="reference-tag">{d.group}</span></th><td>{d.use}</td><td>{d.example}</td></tr>)}</tbody></table></div>
    {!rows.length&&<div className="empty-state">Chưa có tài liệu phù hợp. <button onClick={()=>{setQuery('');setGroup('Tất cả')}}>Xoá bộ lọc</button></div>}
    <p className="micro-copy">Bảng định hướng do Bách Hoá biên soạn, không chứa toàn văn tiêu chuẩn. EP15-A3 chỉ rõ ấn bản thứ 3; các mã khác dẫn đến danh mục chính thức để kiểm tra ấn bản và trạng thái trước khi áp dụng. Danh mục đối chiếu ngày 19/09/2026.</p>
  </section>;
}

export function QCManufacturers() {
  return <section className="reference-section"><div className="reference-intro"><div className="reference-monogram qc"><FlaskConical size={46}/></div><div><span className="eyebrow">THIRD-PARTY QUALITY CONTROL</span><h2>Thêm một góc nhìn độc lập.</h2><p>Hai hãng cung cấp vật liệu QC bên thứ ba thường gặp: Randox và Bio-Rad.</p></div></div><div className="manufacturer-grid">{qcManufacturers.map(m=><article className="manufacturer-card" id={m.id} key={m.id} style={{borderTopColor:m.color}}><span className="eyebrow">VẬT LIỆU KIỂM SOÁT CHẤT LƯỢNG</span><h3 style={{color:m.color}}>{m.name}</h3><span className="manufacturer-line">{m.line}</span><p>{m.intro}</p><dl><dt>Nội kiểm / IQC</dt><dd>{m.products}</dd><dt>Dữ liệu QC</dt><dd>{m.software}</dd><dt>Ngoại kiểm / EQA, PT</dt><dd>{m.external}</dd></dl><a className="text-link" href={m.url} target="_blank" rel="noreferrer">Danh mục chính hãng<ArrowUpRight size={17}/></a></article>)}</div><div className="reference-note"><ShieldCheck size={25}/><div><strong>Chọn vật liệu theo phép đo, không chỉ theo tên hãng</strong><p>Kiểm tra chất phân tích, nền mẫu, mức nồng độ, phương pháp, giá trị gán, độ ổn định và hướng dẫn sử dụng. Tính độc lập không đồng nghĩa với tương thích mọi máy hoặc có tính tương đồng mẫu người bệnh (commutability) trong mọi phép đo.</p></div></div><div className="reference-split"><div><h3>IQC và ngoại kiểm bổ sung cho nhau</h3><p>IQC theo dõi quá trình xét nghiệm trong hoạt động thường ngày. EQA/PT đánh giá kết quả qua chương trình bên ngoài. So sánh nhóm đồng đẳng trên phần mềm QC không tự động đồng nghĩa với một chương trình EQA.</p></div><div><h3>Kết nối với kiến thức CLSI</h3><p><a href="/clsi#c24">C24</a> cho nội kiểm thống kê; <a href="/clsi#ep23">EP23</a> cho kế hoạch QC dựa trên rủi ro. Dùng <a href="/cong-cu">công cụ QC</a> để khám phá dữ liệu minh hoạ.</p></div></div></section>;
}
