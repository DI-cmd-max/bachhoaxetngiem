import HematologyFlags from '@/components/hematology-flags';
import {Chapters,type Chapter} from '@/components/chapters';
import {ArrowUpRight,ChevronDown,Microscope} from 'lucide-react';
import {cbcCases,cbcIndices,hemeDiseases,hemeLineages,hemeMorphology,type HemeSource} from '@/lib/hematology-data';
import imageData from '@/lib/hematology-images.json';

type HemeImage=(typeof imageData)[number] & {viewport?:{x:number;y:number;width:number;height:number}};
const imageMap=new Map<string,HemeImage>(imageData.map(image=>[image.id,image]));
function SourceLink({source}:{source:HemeSource}){return <a className="heme-source" href={source.url} target="_blank" rel="noreferrer">{source.title}<ArrowUpRight size={14}/></a>;}
function HemePhoto({id}:{id?:string}){
 const image=id?imageMap.get(id):undefined;
 if(!image)return null;
 const viewport=image.viewport;
 return <figure className="heme-photo">
  <a href={image.src} target="_blank" rel="noreferrer" aria-label={'Xem ảnh gốc: '+image.title}>{viewport?<svg className="heme-photo-panel" role="img" aria-label={image.alt} viewBox={`${viewport.x} ${viewport.y} ${viewport.width} ${viewport.height}`} preserveAspectRatio="xMidYMid meet"><defs><clipPath id={'cell-'+image.id}><rect x={viewport.x} y={viewport.y} width={viewport.width} height={viewport.height}/></clipPath></defs><image href={image.src} width={image.width} height={image.height} clipPath={`url(#cell-${image.id})`}/></svg>:<img src={image.src} alt={image.alt} width={image.width} height={image.height} loading="lazy"/>}<span>{viewport?'Xem toàn bộ ảnh gốc':'Phóng to ảnh'} ↗</span></a>
  <figcaption><a href={image.sourceUrl} target="_blank" rel="noreferrer">Ảnh: {image.author} ↗</a><details className="heme-credit"><summary>Mô tả ảnh & giấy phép</summary><strong>{image.title}</strong><span>{image.specimen} · Nhuộm: {image.stain}</span><p>{image.description}</p><span><a href={image.licenseUrl} target="_blank" rel="noreferrer">{image.license}</a> · {image.changes}</span></details></figcaption>
 </figure>;
}
function Heading({number,title,children}:{number:string;title:string;children:React.ReactNode}){return <div className="heme-heading"><span>{number}</span><div><h2>{title}</h2><p>{children}</p></div></div>;}
const fmt=(n:number)=>n.toLocaleString('vi-VN',{maximumFractionDigits:1,minimumFractionDigits:1});

export default function HematologyHub({extra=[]}:{extra?:Chapter[]}){return <div className="hematology-hub">
 <Chapters label="Học huyết học" items={[
 {id:'truong-thanh-te-bao',label:'Trưởng thành tế bào',content:<>
 <section id="truong-thanh-te-bao" className="heme-section">
  <Heading number="01" title="Từ tế bào non đến trưởng thành">Mở từng dòng để so sánh nhân, bào tương và hạt. Ảnh tế bào lấy từ ca bệnh được ghi rõ ở chú thích; không mặc nhiên là tế bào bình thường.</Heading>
  {hemeLineages.map((lineage,index)=><details className="heme-lineage" key={lineage.id} id={lineage.id} open={index===0}>
   <summary><span><strong>{lineage.name}</strong><small>{lineage.stages.length} giai đoạn để đối chiếu</small></span><ChevronDown size={21}/></summary>
   <div className="heme-lineage-body"><p className="heme-intro">{lineage.intro}</p><ol className="heme-sequence" aria-label={'Trình tự '+lineage.name}>{lineage.stages.map(stage=><li key={stage.id}><a href={'#'+stage.id}>{stage.name}</a></li>)}</ol>
    <div className="heme-stage-grid">{lineage.stages.map((stage,i)=><article className="heme-stage" key={stage.id} id={stage.id}><span className="heme-step">GIAI ĐOẠN {i+1}</span><h3>{stage.name}</h3><p className="heme-english">{stage.english}</p><HemePhoto id={stage.imageId}/><p className="heme-key">{stage.note}</p><details className="heme-more"><summary>Nhân, bào tương & nguồn</summary><dl><dt>Nhân</dt><dd>{stage.nucleus}</dd><dt>Bào tương & hạt</dt><dd>{stage.cytoplasm}</dd></dl><SourceLink source={stage.source}/></details>{!stage.imageId&&<small className="heme-image-note">Xem hình đối chiếu trong tài liệu nguồn.</small>}</article>)}</div>
   </div>
  </details>)}
 </section>
 </>},
 {id:'hinh-thai-bat-thuong',label:'Hình thái bất thường',content:<>
 <section id="hinh-thai-bat-thuong" className="heme-section"><Heading number="02" title="Nhìn hình thái, hiểu đúng ý nghĩa">Tăng/giảm phân múi và tăng/giảm hạt là mô tả tế bào, khác với tăng/giảm số lượng trên CBC.</Heading><div className="heme-study-grid">{hemeMorphology.map(item=><article className="heme-study-card" key={item.id} id={item.id}><div className="heme-card-title"><h3>{item.title}</h3><p className="heme-english">{item.english}</p></div><HemePhoto id={item.imageId}/><div className="heme-card-copy"><p className="heme-key">{item.look}</p><details className="heme-more"><summary>Ý nghĩa & đối chiếu</summary><dl><dt>Ý nghĩa</dt><dd>{item.meaning}</dd><dt>Đối chiếu thêm</dt><dd>{item.next}</dd></dl><SourceLink source={item.source}/></details></div></article>)}</div></section>
 </>},
 {id:'lam-mau-benh-ly',label:'Lam bệnh lý',content:<>
 <section id="lam-mau-benh-ly" className="heme-section"><Heading number="03" title="Tiêu bản trong các bệnh huyết học">Ảnh đại diện có nguồn, gồm máu ngoại vi và tuỷ xương. Các đặc điểm dưới đây giúp định hướng; chẩn đoán cần tích hợp các xét nghiệm xác nhận.</Heading><div className="heme-study-grid">{hemeDiseases.map(item=><article className="heme-study-card" key={item.id} id={'lam-'+item.id}><div className="heme-card-title"><span className="heme-step">{item.english}</span><h3>{item.title}</h3></div><HemePhoto id={item.imageId}/><div className="heme-card-copy"><p className="heme-key">{item.look}</p><details className="heme-more"><summary>Công thức máu & xác nhận</summary><dl><dt>Công thức máu</dt><dd>{item.cbc}</dd><dt>Xác nhận & phân biệt</dt><dd>{item.confirm}</dd></dl><SourceLink source={item.source}/></details>{item.id==='cll'&&<details className="heme-extra"><summary>Xem thêm ảnh bóng nhân</summary><HemePhoto id="smudge-cell"/></details>}</div></article>)}</div></section>
 </>},
 {id:'ca-cong-thuc-mau',label:'Ca công thức máu',content:<>
 <section id="ca-cong-thuc-mau" className="heme-section"><Heading number="04" title="Đọc những công thức máu bất thường">{cbcCases.length} ca mô phỏng để học, không phải dữ liệu người bệnh. MCV, MCH và MCHC được tính từ RBC, Hb và Hct của từng ca; dùng khoảng tham chiếu phù hợp tại đơn vị khi làm việc thực tế.</Heading>
  <div className="heme-cases">{cbcCases.map((item,i)=>{const indices=cbcIndices(item);return <details key={item.id} className="heme-case" id={item.id} open={i===0}><summary><span className="heme-case-number">{String(i+1).padStart(2,'0')}</span><span><strong>{item.title}</strong><small>Hb {fmt(item.hb)} g/dL · WBC {fmt(item.wbc)} · PLT {item.plt} × 10⁹/L</small></span><ChevronDown size={20}/></summary><div className="heme-case-body"><p>{item.context}</p><div className="heme-table-scroll" tabIndex={0} role="region" aria-label={'Thông số '+item.title}><table><caption>Chỉ số trong ca mô phỏng</caption><thead><tr><th>WBC<br/><small>10⁹/L</small></th><th>RBC<br/><small>10¹²/L</small></th><th>Hb<br/><small>g/dL</small></th><th>Hct<br/><small>%</small></th><th>MCV<br/><small>fL</small></th><th>MCH<br/><small>pg</small></th><th>MCHC<br/><small>g/dL</small></th><th>RDW-CV</th><th>PLT<br/><small>10⁹/L</small></th></tr></thead><tbody><tr>{[item.wbc,item.rbc,item.hb,item.hct,indices.mcv,indices.mch,indices.mchc].map((value,k)=><td key={k}>{fmt(value)}</td>)}<td>{item.rdw}</td><td>{item.plt}</td></tr></tbody></table></div><dl><dt>Lam máu</dt><dd>{item.smear}</dd><dt>Nhận xét</dt><dd>{item.interpretation}</dd><dt>Bước kiểm tra tiếp</dt><dd>{item.next}</dd></dl><SourceLink source={item.source}/></div></details>;})}</div>
 </section>
 </>},
 {id:'co-bao-huyet-hoc',label:'Cờ báo máy',content:<HematologyFlags/>},
 ...extra]}/>
 <aside className="heme-quiz-link"><Microscope size={29}/><div><h2>Thử suy luận trước khi xem đáp án</h2><p>Lipemia, sau cắt lách, thiếu máu do thận, tán huyết… ôn bằng các câu hỏi ngắn có giải thích.</p></div><a href="/cau-hoi-xet-nghiem">Mở bộ câu hỏi <ArrowUpRight size={18}/></a></aside>
 <p className="heme-review-note">Nội dung học tập, đối chiếu nguồn ngày 17/10/2026. Nhận diện hình thái cần tiêu bản đạt chất lượng và người đọc có chuyên môn.</p>
 </div>;}
