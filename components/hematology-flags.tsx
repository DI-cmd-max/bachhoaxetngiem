'use client';

import {useEffect,useState} from 'react';
import {ChevronDown,Flag,Search,ArrowUpRight} from 'lucide-react';
import {normalize} from '@/lib/atlas-data';
import {hematologyFlags,hematologyFlagSources,flagPractice} from '@/lib/hematology-flags';

const groups=['Tất cả','Số lượng','Bạch cầu','Hồng cầu','Tiểu cầu','Kỹ thuật'];

export default function HematologyFlags(){
 const [group,setGroup]=useState('Tất cả');
 const [search,setSearch]=useState('');
 const query=normalize(search.trim());
 const results=hematologyFlags.filter(item=>(group==='Tất cả'||item.group===group)&&normalize([item.label,item.name,item.meaning,item.impact].join(' ')).includes(query));
 useEffect(()=>{
  let frame=0;
  const reveal=()=>{const id=window.location.hash.slice(1);if(!hematologyFlags.some(item=>'co-bao-'+item.id===id))return;const element=document.getElementById(id);if(element instanceof HTMLDetailsElement){element.open=true;frame=requestAnimationFrame(()=>element.scrollIntoView({block:'start'}));}};
  reveal();window.addEventListener('hashchange',reveal);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('hashchange',reveal);};
 },[]);
 return <section id="co-bao-huyet-hoc" className="heme-section heme-flags" aria-labelledby="heme-flags-title">
  <div className="heme-heading"><span>05</span><div><h2 id="heme-flags-title">Cờ báo trên máy huyết học</h2><p>Đọc tên cờ → xem thông số bị ảnh hưởng → kiểm tra mẫu, biểu đồ và lam máu. Một cờ là lời nhắc xác minh, chưa phải kết luận chẩn đoán.</p></div></div>
  <div className="heme-flag-principles"><article><Flag size={20} aria-hidden="true"/><h3>Cờ số lượng</h3><p>H/L hoặc ↑/↓ so với giới hạn cài đặt. Ngưỡng tham chiếu, ngưỡng xem lại và ngưỡng báo động có mục đích khác nhau.</p></article><article><Search size={20} aria-hidden="true"/><h3>Cờ nghi ngờ hình thái</h3><p>Gợi ý quần thể tế bào bất thường. Có thể dương giả hoặc âm giả; cần kết hợp CBC, biểu đồ, lam và bối cảnh.</p></article><article><Flag size={20} aria-hidden="true"/><h3>Cờ độ tin cậy / kỹ thuật</h3><p>Nhiễu, ngoài khoảng đo, lỗi hút hoặc kết quả bị giữ lại. Làm rõ nguyên nhân trước khi chấp nhận số liệu.</p></article></div>
  <p className="heme-flag-note"><strong>Đọc theo đúng máy.</strong> Các tên dưới đây là thuật ngữ/ví dụ thường gặp, không phải danh mục cờ có trên mọi hệ. Tên cờ, ký hiệu, độ nhạy, kênh đo và cách xử lý phải tra IFU đúng model, phần mềm và SOP đã xác nhận. Không tắt cờ chỉ để giảm số lam cần xem.</p>
  <div className="heme-flag-tools"><div className="heme-flag-filters" role="group" aria-label="Nhóm cờ huyết học">{groups.map(item=><button type="button" key={item} aria-pressed={group===item} onClick={()=>setGroup(item)}>{item}</button>)}</div><label className="heme-flag-search"><Search size={18} aria-hidden="true"/><span className="sr-only">Tìm tên hoặc ý nghĩa cờ báo</span><input type="search" placeholder="Tìm Blasts, NRBC, kết cụm…" value={search} onChange={event=>setSearch(event.target.value)}/></label></div>
  <p className="heme-flag-count" role="status">{results.length} / {hematologyFlags.length} mục · Mở từng cờ để xem cách đối chiếu</p>
  <div className="heme-flag-grid">{results.map(item=><details key={item.id} id={'co-bao-'+item.id} className="heme-flag-card"><summary><div><span className="heme-flag-tag">{item.group}</span><h3>{item.label}</h3><p>{item.name}</p></div><ChevronDown size={20} aria-hidden="true"/></summary><div className="heme-flag-body"><dl><div><dt>Cờ gợi ý điều gì?</dt><dd>{item.meaning}</dd></div><div><dt>Kết quả có thể bị ảnh hưởng</dt><dd>{item.impact}</dd></div><div><dt>Kiểm tra tiếp</dt><dd>{item.check}</dd></div></dl><p className="heme-flag-pitfall"><strong>Tránh nhầm</strong>{item.pitfall}</p><div className="heme-flag-sources"><span>Nguồn đối chiếu</span>{item.sources.map(key=>{const source=hematologyFlagSources[key];return <a href={source.url} key={key} target="_blank" rel="noreferrer">{source.title}<ArrowUpRight size={13} aria-hidden="true"/></a>})}</div></div></details>)}</div>
  {!results.length&&<div className="heme-flag-empty"><p>Chưa thấy cờ phù hợp. Thử tên tiếng Anh hoặc chọn nhóm khác.</p><button type="button" onClick={()=>{setGroup('Tất cả');setSearch('');}}>Xem toàn bộ cờ</button></div>}
  <div className="heme-flag-workflow"><h3>Khi gặp một cờ mới</h3><ol><li><strong>Kiểm tra mẫu</strong><p>Định danh, ống, thể tích, trộn, cục đông, tuổi mẫu và khả năng pha loãng do lấy gần đường truyền.</p></li><li><strong>Đọc toàn bộ đầu ra</strong><p>CBC, cờ đi kèm, histogram/scattergram, thông số bị ẩn; kiểm tra trạng thái máy và QC khi có dấu hiệu kỹ thuật.</p></li><li><strong>Xác minh có mục tiêu</strong><p>Xem lam, đo lại sau xử lý nguyên nhân hoặc chọn kênh/phương pháp bổ sung được xác nhận. Chạy lại nhiều lần không tự loại được nhiễu.</p></li><li><strong>Chấp nhận và thông báo</strong><p>Chỉ báo thông số đã xác minh; ghi nhận xử lý, giới hạn và thông báo kết quả báo động theo SOP.</p></li></ol><p>Tiêu chí xem lam và delta phải phù hợp quần thể người bệnh tại đơn vị. Không có cờ không bảo đảm lam bình thường; vẫn xem lại khi CBC, lâm sàng hoặc quy tắc của đơn vị yêu cầu.</p><a href={hematologyFlagSources.islh.url} target="_blank" rel="noreferrer">ISLH · Quy tắc tham khảo cần kiểm chứng tại đơn vị ↗</a></div>
  <div className="heme-flag-models"><h3>Ví dụ khác nhau giữa các hệ</h3><ul><li><strong>Sysmex XN:</strong> có ví dụ cờ gộp Blasts/Abn Lympho?, cờ Atypical Lympho?; kênh WPC/PLT-F phụ thuộc cấu hình.</li><li><strong>Beckman Coulter DxH:</strong> cần đọc Suspect/System messages cùng ký hiệu R bên cạnh thông số; tên và cài đặt phụ thuộc model.</li><li><strong>Mindray BC:</strong> đọc cờ với biểu đồ và chú thích của hệ; khả năng PLT-O, PLT-H, RET hoặc kênh khác khác nhau giữa model. Không chuyển hướng dẫn BC-700/780 sang BC-6800 một cách mặc định.</li></ul><p>Các ví dụ không tạo thành bảng quy đổi tương đương giữa các hãng.</p></div>
  <div className="heme-flag-practice"><h3>Thử đọc cờ trước khi mở đáp án</h3>{flagPractice.map(item=><details key={item.q}><summary>{item.q}<ChevronDown size={18} aria-hidden="true"/></summary><p>{item.a}</p></details>)}</div>
  <p className="heme-review-note">Biên soạn và đối chiếu nguồn: 20/10/2026. Mục này giúp học cách xác minh kết quả; thao tác trên mẫu và quy tắc duyệt phải theo quy trình của đơn vị.</p>
 </section>;
}
