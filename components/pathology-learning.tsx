'use client';

import {useState} from 'react';
import {Search,ArrowUpRight} from 'lucide-react';
import {normalize} from '@/lib/atlas-data';
import {pathologyBasicCells,pathologyCellSources,pathologyReadingSteps,pathologySelfChecks} from '@/lib/pathology-learning';
import images from '@/lib/pathology-learning-images.json';

const groups=['Tất cả','Biểu mô','Mô đệm','Tế bào viêm'];

export default function PathologyLearning(){
  const [group,setGroup]=useState('Tất cả');
  const [search,setSearch]=useState('');
  const query=normalize(search.trim());
  const cells=pathologyBasicCells.filter(cell=>(group==='Tất cả'||cell.group===group)&&normalize([cell.name,cell.english,cell.look,cell.where].join(' ')).includes(query));
  return <>
    <section className="pathology-learn" id="te-bao-co-ban" aria-labelledby="pathology-cells-title">
      <div className="pathology-group-heading"><span className="eyebrow">NHẬN DIỆN TẾ BÀO TRONG BỐI CẢNH MÔ</span><h2 id="pathology-cells-title">Các tế bào cơ bản</h2><p>Bắt đầu từ hình dáng, vị trí và chức năng. Đối chiếu kiến trúc mô trước khi nhận xét bất thường ở từng tế bào.</p></div>
      <div className="pathology-cell-tools"><div className="pathology-cell-filters" role="group" aria-label="Lọc nhóm tế bào">{groups.map(item=><button key={item} type="button" aria-pressed={group===item} onClick={()=>setGroup(item)}>{item}</button>)}</div><label className="pathology-cell-search"><Search size={18} aria-hidden="true"/><span className="sr-only">Tìm tế bào trong giải phẫu bệnh</span><input value={search} onChange={event=>setSearch(event.target.value)} placeholder="Tìm tế bào, vị trí…" type="search"/></label></div>
      <p className="pathology-cell-count" role="status">{cells.length} / {pathologyBasicCells.length} loại tế bào</p>
      <div className="pathology-cell-grid">{cells.map(cell=>{const source=pathologyCellSources[cell.source as keyof typeof pathologyCellSources];return <article key={cell.id} id={'te-bao-'+cell.id} className="pathology-cell"><span className="pathology-cell-tag">{cell.group}</span><h3>{cell.name}</h3><p className="pathology-cell-english">{cell.english}</p><dl><div><dt>Đặc điểm nhận diện</dt><dd>{cell.look}</dd></div><div><dt>Vị trí thường gặp</dt><dd>{cell.where}</dd></div><div><dt>Vai trò</dt><dd>{cell.role}</dd></div></dl><p className="pathology-cell-reminder"><strong>Điểm cần nhớ</strong>{cell.remember}</p><a href={source.url} target="_blank" rel="noreferrer">{source.name}<ArrowUpRight size={14} aria-hidden="true"/></a></article>})}</div>
      {!cells.length&&<div className="pathology-empty"><p>Chưa tìm thấy tế bào phù hợp.</p><button type="button" onClick={()=>{setSearch('');setGroup('Tất cả');}}>Xem lại tất cả tế bào</button></div>}
    </section>
    <section className="pathology-learn" id="anh-mo-co-ban" aria-labelledby="pathology-images-title"><div className="pathology-group-heading"><h2 id="pathology-images-title">Hình đối chiếu cơ bản</h2><p>Phân biệt sơ đồ với ảnh mô thực tế. Bấm ảnh để mở kích thước đầy đủ; chú thích gốc bằng tiếng Anh được giữ nguyên.</p></div><div className="pathology-figure-grid">{images.map(item=><figure key={item.id} className="pathology-figure"><a className="pathology-image-link" href={item.src} target="_blank" rel="noreferrer" aria-label={'Mở ảnh đầy đủ: '+item.title}><img src={item.src} width={item.width} height={item.height} alt={item.title+'. '+item.description} loading="lazy"/></a><figcaption><span className="pathology-cell-tag">{item.kind}</span><h3>{item.title}</h3><p>{item.description}</p><div className="pathology-image-credit"><span>{item.author} · <a href={item.licenseUrl} target="_blank" rel="noreferrer">{item.license}</a></span><a href={item.sourceUrl} target="_blank" rel="noreferrer">Ảnh gốc & thông tin nguồn ↗</a><span>{item.changes}</span></div></figcaption></figure>)}</div></section>
    <section className="pathology-reading" id="cach-doc-tieu-ban" aria-labelledby="pathology-reading-title"><div className="pathology-group-heading"><h2 id="pathology-reading-title">Đọc từ toàn cảnh đến chi tiết</h2><p>Khung quan sát cơ bản cho người học trên tiêu bản mô, đặc biệt H&E.</p></div><ol>{pathologyReadingSteps.map(([title,body])=><li key={title}><h3>{title}</h3><p>{body}</p></li>)}</ol><p className="pathology-reading-note">Độ to của nhân, tỷ lệ nhân:bào tương hoặc một màu nhuộm đơn lẻ không đủ xác lập ác tính. Cần phối hợp hình thái, vị trí, lâm sàng và khảo sát bổ sung phù hợp.</p><a className="text-link" href="https://webpath.med.utah.edu/HISTHTML/HISTOTCH/HISTOTCH.html" target="_blank" rel="noreferrer">WebPath · Chuẩn bị và quan sát mô</a></section>
    <section className="pathology-self-check" aria-labelledby="pathology-check-title"><div className="pathology-group-heading"><h2 id="pathology-check-title">Tự ôn nhanh</h2><p>Thử trả lời trước, rồi bấm câu hỏi để xem giải thích.</p></div>{pathologySelfChecks.map(([question,answer])=><details key={question}><summary>{question}<span aria-hidden="true">＋</span></summary><p>{answer}</p></details>)}</section>
  </>;
}
