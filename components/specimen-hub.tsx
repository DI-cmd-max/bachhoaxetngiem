'use client';
import {useState} from 'react';
import {ArrowRight,ArrowUpRight,ChevronDown,Search,ZoomIn,RotateCcw} from 'lucide-react';
import {img,normalize,type MedicalImage} from '@/lib/atlas-data';
import {Photo,Credit,ImageLightbox} from '@/components/image-viewer';
import {specimenCards,stainProtocols,wormCycles,type StudySource} from '@/lib/specimen-atlas';

function Sources({sources}:{sources:StudySource[]}){return <div className="specimen-sources">{sources.map(source=><a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.title}<ArrowUpRight size={13}/></a>)}</div>;}
function StudyPhoto({id,onImage}:{id:string;onImage:(image:MedicalImage)=>void}){
 const image=img(id);
 if(!image)return null;
 return <figure className="specimen-figure"><button type="button" className="specimen-photo" onClick={()=>onImage(image)} aria-label={'Phóng to tiêu bản: '+image.title}><Photo id={id} contain/><span><ZoomIn size={15}/>Phóng to & nguồn ảnh</span></button><figcaption><strong>{image.title}</strong><span>{image.specimen} · {image.stain}</span><p>{image.caption}</p><Credit item={image} short/></figcaption></figure>;
}
function revealCycle(id:string){const target=document.getElementById('chu-trinh-'+id);if(target instanceof HTMLDetailsElement)target.open=true;}
const groups=[
 {id:'giun-san',key:'worm',title:'Giun & sán thường gặp',text:'Đối chiếu đúng giai đoạn: trứng, ấu trùng hay giun trưởng thành. Loại mẫu và kỹ thuật xét nghiệm ảnh hưởng khả năng phát hiện.'},
 {id:'sot-ret',key:'malaria',title:'Ký sinh trùng sốt rét',text:'Giọt dày giúp phát hiện ký sinh trùng; phết mỏng giúp quan sát hình thái, định hướng loài và đánh giá tỷ lệ hồng cầu nhiễm. Phết mỏng cố định methanol; giọt dày không cố định methanol.'},
 {id:'vi-nam',key:'fungus',title:'Vi nấm thường gặp',text:'Quan sát nấm men, giả sợi, sợi nấm và cấu trúc sinh bào tử; đọc đúng loại bệnh phẩm và kỹ thuật của từng ảnh.'}
] as const;

export default function SpecimenHub({mode}:{mode:'vi-sinh'|'ky-sinh-trung'}){
 const [selected,setSelected]=useState<MedicalImage|null>(null);
 const [query,setQuery]=useState('');
 const term=normalize(query.trim());
 const cards=specimenCards.filter(card=>normalize([card.title,card.scientific,card.observation,card.group==='malaria'?'sốt rét Plasmodium':card.group==='fungus'?'nấm vi nấm':'giun sán'].join(' ')).includes(term));
 const micro=mode==='vi-sinh';
 return <div className="specimen-hub">
  <nav className="specimen-jump" aria-label={micro?'Tiêu bản vi sinh':'Nội dung ký sinh trùng'}>{micro?<><a href="#nhuom-gram">Gram dương & Gram âm</a><a href="#nhuom-khang-acid">Kháng acid · Ziehl–Neelsen</a><a href="/ky-sinh-trung">Giun, sán, sốt rét & nấm<ArrowRight size={15}/></a></>:<><a href="#giun-san">Giun & sán</a><a href="#sot-ret">Sốt rét</a><a href="#vi-nam">Vi nấm</a><a href="#chu-trinh">Chu trình phát triển</a><a href="/vi-sinh#nhuom-gram">Các kỹ thuật nhuộm<ArrowRight size={15}/></a></>}</nav>
  {micro?<>
   <div className="specimen-intro"><strong>Nhìn tiêu bản, hiểu từng bước nhuộm</strong><p>So sánh màu và cách sắp xếp vi sinh vật trên ảnh thật. Hướng dẫn nằm dưới mỗi nhóm ảnh, kèm cách đọc kết quả, QC và lỗi thường gặp.</p></div>
   {stainProtocols.map((protocol,index)=><section className="specimen-section stain-study" id={protocol.id} key={protocol.id}><header className="specimen-heading"><span>{String(index+1).padStart(2,'0')}</span><div><h2>{protocol.title}</h2><p>{protocol.subtitle}</p></div></header><div className="stain-photo-grid">{protocol.imageIds.map(id=><StudyPhoto key={id} id={id} onImage={setSelected}/>)}</div><div className="stain-principle"><strong>Nguyên lý</strong><p>{protocol.principle}</p></div><div className="stain-instructions"><h3>Các bước nhuộm</h3><p className="stain-sop-note">Trình tự tham khảo theo nguồn bên dưới. Thời gian, nồng độ và cách cố định cần theo đúng bộ thuốc nhuộm và SOP đã được đơn vị xác nhận.</p><ol className="stain-steps">{protocol.steps.map((step,i)=><li key={step.title}><span>{i+1}</span><div><h4>{step.title}{step.time&&<small>{step.time}</small>}</h4><p>{step.text}</p></div></li>)}</ol><div className="stain-reading">{[['Đọc kết quả',protocol.result],['Kiểm soát chất lượng',protocol.quality],['Lỗi cần tránh',protocol.pitfalls]].map(([label,text])=><div key={label}><h4>{label}</h4><p>{text}</p></div>)}</div><Sources sources={protocol.sources}/></div></section>)}
   <a className="specimen-crosslink" href="/ky-sinh-trung"><div><strong>Ký sinh trùng & vi nấm</strong><span>Tiêu bản giun, sán, sốt rét, nấm và chu trình phát triển.</span></div><ArrowRight size={23}/></a>
  </>:<>
   <div className="specimen-toolbar"><label className="specimen-search"><Search size={19}/><input type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Tìm giun đũa, sốt rét, Candida…" aria-label="Tìm tiêu bản ký sinh trùng và vi nấm"/></label><span role="status">{cards.length} / {specimenCards.length} tiêu bản</span></div>
   {groups.map((group,index)=>{const matches=cards.filter(card=>card.group===group.key);if(!matches.length)return null;return <section key={group.id} id={group.id} className="specimen-section"><header className="specimen-heading"><span>{String(index+1).padStart(2,'0')}</span><div><h2>{group.title}</h2><p>{group.text}</p></div></header>{group.key==='malaria'&&<p className="specimen-note">Ảnh đơn lẻ không đủ loại trừ nhiễm phối hợp hoặc khẳng định loài. P. knowlesi có thể giống P. falciparum ở thể sớm và P. malariae ở giai đoạn muộn; cần xét nghiệm xác nhận phù hợp.</p>}<div className="specimen-grid">{matches.map(card=><article key={card.id} id={card.id} className="specimen-card"><header><h3>{card.title}</h3><p className="specimen-scientific">{card.scientific}</p></header><StudyPhoto id={card.imageId} onImage={setSelected}/><div className="specimen-card-copy"><dl><dt>Dấu hiệu đối chiếu</dt><dd>{card.observation}</dd><dt>Điểm cần lưu ý</dt><dd>{card.caveat}</dd></dl>{card.lifecycleId&&<a className="specimen-cycle-link" href={'#chu-trinh-'+card.lifecycleId} onClick={()=>revealCycle(card.lifecycleId!)}>Xem chu trình phát triển<ArrowRight size={15}/></a>}<Sources sources={card.sources}/></div></article>)}</div></section>;})}
   {!cards.length&&<div className="specimen-empty"><p>Chưa tìm thấy tiêu bản phù hợp.</p><button type="button" onClick={()=>setQuery('')}>Xoá từ khoá</button></div>}
   <section id="chu-trinh" className="specimen-section"><header className="specimen-heading"><span>04</span><div><h2>Chu trình phát triển của giun & sán</h2><p>Mở từng loại để theo dõi đường lây, các giai đoạn và dạng tìm thấy khi xét nghiệm. Các sơ đồ được rút gọn từ tài liệu nguồn.</p></div></header>{wormCycles.map((cycle,index)=><details key={cycle.id} id={'chu-trinh-'+cycle.id} className="worm-cycle" open={index===0}><summary><span><strong>{cycle.title}</strong><small>{cycle.scientific}</small></span><ChevronDown size={22}/></summary><div className="worm-cycle-body"><div className="cycle-stages"><div><span>GIAI ĐOẠN GÂY NHIỄM</span><p>{cycle.infective}</p></div><div><span>GIAI ĐOẠN CHẨN ĐOÁN</span><p>{cycle.diagnostic}</p></div></div><p className="cycle-transmission"><strong>Đường lây:</strong> {cycle.transmission}</p><ol className="cycle-flow" aria-label={'Các giai đoạn của '+cycle.title}>{cycle.steps.map((step,i)=><li key={i}><span>{i+1}</span><p>{step.text}</p></li>)}</ol><div className="cycle-note"><RotateCcw size={18}/><p>{cycle.note}</p></div><Sources sources={cycle.sources}/></div></details>)}</section>
  </>}
  <p className="specimen-review">Đối chiếu nguồn ngày 19/10/2026. Ảnh CDC được cung cấp miễn phí tại nguồn; việc sử dụng không hàm ý CDC hoặc Chính phủ Hoa Kỳ bảo trợ website. Nguồn và giấy phép riêng nằm trong cửa sổ phóng to. Nội dung dùng để học, đối chiếu với quy trình chuyên môn tại đơn vị.</p>
  <ImageLightbox item={selected} onClose={()=>setSelected(null)}/>
 </div>;
}
