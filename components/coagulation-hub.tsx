'use client';

import {useState} from 'react';
import {Activity,ArrowRight,ArrowUpRight,BookOpen,Search} from 'lucide-react';
import {normalize} from '@/lib/atlas-data';
import {cascadeViews,coagulationSources,commonCoagulationTests,coagulationMeasurementMethods,coagulationWaveCases,coagulationTroubleshooting,coagulationPatterns,newerCoagulationMethods} from '@/lib/coagulation-data';

function SourceLinks({ids}:{ids:string[]}){
 return <div className="coag-source-links">{ids.map(id=>{const source=coagulationSources.find(item=>item.id===id);return source?<a key={id} href={source.url} target="_blank" rel="noreferrer">{source.title}<ArrowUpRight size={12}/></a>:null;})}</div>;
}

function CoagHeading({number,title,children}:{number:string;title:string;children?:React.ReactNode}){
 return <header className="coag-heading"><span>{number}</span><div><h3>{title}</h3>{children&&<p>{children}</p>}</div></header>;
}

type CascadeSelection='all'|'pt'|'aptt'|'tt';
function CascadeDiagram({selection}:{selection:CascadeSelection}){
 const intrinsic=selection==='all'||selection==='aptt';
 const extrinsic=selection==='all'||selection==='pt';
 const common=selection!=='tt';
 const nodes=[
  {id:'xii',x:70,y:75,w:250,text:'XII → XIIa',sub:'Tiếp xúc · PK / HMWK',active:intrinsic},
  {id:'xi',x:70,y:175,w:250,text:'XI → XIa',sub:'Hoạt hoá IX',active:intrinsic},
  {id:'ix',x:70,y:275,w:250,text:'IXa + VIIIa',sub:'Phức hợp tenase',active:intrinsic},
  {id:'tf',x:430,y:175,w:250,text:'TF + VIIa',sub:'Phức hợp yếu tố mô',active:extrinsic},
  {id:'x',x:235,y:390,w:280,text:'X → Xa · cùng Va',sub:'Phức hợp prothrombinase',active:common},
  {id:'ii',x:235,y:490,w:280,text:'II → IIa',sub:'Prothrombin → thrombin',active:common},
  {id:'i',x:235,y:590,w:280,text:'I (fibrinogen) → fibrin',sub:'Thrombin xúc tác',active:true},
  {id:'xiii',x:235,y:690,w:280,text:'Fibrin liên kết chéo',sub:'Nhờ XIIIa · không được sàng lọc bởi PT/aPTT',active:selection==='all'}
 ];
 return <div className="coag-diagram-scroll" tabIndex={0} role="region" aria-label="Sơ đồ dòng thác đông máu, có thể cuộn ngang"><svg className="coag-cascade" viewBox="0 0 750 785" role="img" aria-labelledby="coag-cascade-title coag-cascade-desc"><title id="coag-cascade-title">{`Dòng thác đông máu và vùng khảo sát của ${selection==='all'?'các xét nghiệm':selection.toUpperCase()}`}</title><desc id="coag-cascade-desc">Nội sinh: XII, XI, IX và VIII. Ngoại sinh: yếu tố mô TF và VII. Hai nhánh hoạt hoá X; Xa cùng Va giúp tạo thrombin từ II. Thrombin chuyển fibrinogen thành fibrin; XIIIa liên kết chéo fibrin. Sơ đồ lược bỏ các vòng khuếch đại và điều hoà.</desc><defs><marker id="coag-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="currentColor"/></marker></defs><text x="195" y="35" className="coag-lane-label">NỘI SINH / TIẾP XÚC</text><text x="555" y="35" className="coag-lane-label">NGOẠI SINH</text>{[
  {d:'M195 145V175',active:intrinsic}, {d:'M195 245V275',active:intrinsic},
  {d:'M195 345V367H375V390',active:intrinsic}, {d:'M555 245V367H375V390',active:extrinsic},
  {d:'M375 460V490',active:common}, {d:'M375 560V590',active:common}, {d:'M375 660V690',active:selection==='all'}
 ].map((edge,i)=><path key={i} d={edge.d} className={edge.active?'coag-edge is-active':'coag-edge'} markerEnd="url(#coag-arrow)"/>)}{nodes.map(node=><g key={node.id} className={node.active?'coag-node is-active':'coag-node'}><rect x={node.x} y={node.y} width={node.w} height="70" rx="12"/><text x={node.x+node.w/2} y={node.y+29} className="coag-node-name">{node.text}</text><text x={node.x+node.w/2} y={node.y+51} className="coag-node-sub">{node.sub}</text></g>)}{selection==='tt'&&<><path d="M80 625H226" className="coag-edge is-active" markerEnd="url(#coag-arrow)"/><text x="145" y="603" className="coag-lane-label">THÊM THROMBIN</text></>}</svg></div>;
}

const wavePaths:Record<string,string>={
 reference:'M45 52 L145 52 C183 52 182 164 240 164 L435 164',
 flat:'M45 52 L435 52',
 late:'M45 52 L340 52 C380 52 380 158 435 163',
 weak:'M45 52 L145 52 C183 52 182 82 240 82 L435 82',
 noise:'M45 52L97 52L110 88L120 42L138 58L160 55L175 94L187 65L200 90L214 71L230 113L243 81L259 101L276 86L295 135L310 95L332 111L350 105L365 139L383 107L408 119L435 113',
 biphasic:'M45 52 L90 52 C115 52 120 95 155 95 L200 95 C235 95 230 164 295 164 L435 164'
};
function Waveform({variant}:{variant:string}){
 return <figure className="coag-wave-figure"><svg viewBox="0 0 490 235" role="img" aria-label={'Đường cong truyền quang mô phỏng: '+coagulationWaveCases.find(item=>item.id===variant)?.label}><text x="44" y="22">Truyền quang (tương đối)</text><path d="M40 34V185H450" className="coag-axis"/>{[75,120,165].map(y=><path key={y} d={`M40 ${y}H450`} className="coag-grid-line"/>)}{variant!=='reference'&&<path d={wavePaths.reference} className="coag-reference-wave"/>}<path d={wavePaths[variant]} className="coag-selected-wave"/><text x="282" y="212">Thời gian tương đối</text></svg><figcaption><span className="coag-line-key"/>Dạng đang xem {variant!=='reference'&&<><span className="coag-line-key reference"/>Dạng tham khảo</>}<small>Số liệu mô phỏng, không có ngưỡng điểm đông hay thời gian chẩn đoán.</small></figcaption></figure>;
}

export default function CoagulationHub(){
 const[cascade,setCascade]=useState<CascadeSelection>('all');
 const[wave,setWave]=useState('reference');
 const[group,setGroup]=useState('Tất cả');
 const[search,setSearch]=useState('');
 const view=cascadeViews.find(item=>item.id===cascade)!;
 const currentWave=coagulationWaveCases.find(item=>item.id===wave)!;
 const query=normalize(search.trim());
 const tests=commonCoagulationTests.filter(item=>(group==='Tất cả'||item.group===group)&&normalize(Object.values(item).join(' ')).includes(query));
 return <div className="coag-hub" id="hoc-dong-mau">
  <section className="coag-intro" aria-labelledby="coag-title"><div><span className="coag-eyebrow"><Activity size={16}/> ĐÔNG MÁU · TỪ CƠ CHẾ ĐẾN KẾT QUẢ</span><h2 id="coag-title">Hiểu dòng thác.<br/>Đọc đúng tín hiệu.</h2><p>Một bản đồ để nối cơ chế đông máu với xét nghiệm, đường phản ứng và những công nghệ đang phát triển.</p></div><div className="coag-intro-stats"><span><strong>12</strong>Nhóm xét nghiệm</span><span><strong>6</strong>Dạng đường cong</span><span><strong>5</strong>Nguyên lý đo</span></div></section>
  <nav className="coag-nav" aria-label="Nội dung học đông máu"><a href="#dong-thac-dong-mau">Dòng thác</a><a href="#xet-nghiem-dong-mau">Xét nghiệm thường gặp</a><a href="#nguyen-ly-do-dong-mau">Nguyên lý đo</a><a href="#doc-bieu-do-dong-mau">Đọc đường cong</a><a href="#xu-ly-khong-ra-ket-qua">Khi không có kết quả</a><a href="#phuong-phap-dong-mau-moi">Kỹ thuật hiện đại</a></nav>

  <section className="coag-section" id="dong-thac-dong-mau"><CoagHeading number="01" title="Bản đồ dòng thác đông máu">Chọn xét nghiệm để làm nổi các phần được khảo sát. Sơ đồ lược bỏ vòng phản hồi; PT/aPTT/TT dừng ở điểm phát hiện fibrin, không đánh giá đầy đủ giai đoạn ổn định cục đông.</CoagHeading><div className="coag-controls" role="group" aria-label="Vùng khảo sát xét nghiệm">{cascadeViews.map(item=><button type="button" key={item.id} onClick={()=>setCascade(item.id as CascadeSelection)} aria-pressed={cascade===item.id}>{item.label}</button>)}</div><div className="coag-cascade-layout"><CascadeDiagram selection={cascade}/><aside className="coag-cascade-copy"><div className="coag-selected-info" aria-live="polite"><span className="coag-eyebrow">ĐANG XEM · {view.label}</span><p>{view.detail}</p></div><p className="coag-caption">TF: yếu tố mô · PK: prekallikrein (tiền kallikrein) · HMWK: kininogen trọng lượng phân tử cao.</p><h4>Trong cơ thể: mô hình dựa trên tế bào</h4><ol><li><strong>Khởi phát:</strong> TF–VIIa tạo lượng thrombin ban đầu.</li><li><strong>Khuếch đại:</strong> thrombin hoạt hoá tiểu cầu và các đồng yếu tố.</li><li><strong>Lan truyền:</strong> phức hợp tenase/prothrombinase trên bề mặt phospholipid tạo bùng phát thrombin.</li></ol><p>Đông máu còn được điều hoà bởi antithrombin, protein C/S, TFPI và hệ tiêu sợi huyết. Sơ đồ nội sinh/ngoại sinh rất hữu ích để hiểu xét nghiệm trong ống nghiệm nhưng chưa mô tả hết cầm máu sống.</p><div className="coag-callout"><strong>Điểm dễ bỏ sót</strong>Thiếu XIII có thể chảy máu dù PT và aPTT bình thường. Số lượng tiểu cầu cũng không cho biết đầy đủ chức năng tiểu cầu.</div><SourceLinks ids={['wfh-initial','wfh-factors','aptt','cell-model']}/></aside></div></section>

  <section className="coag-section" id="xet-nghiem-dong-mau"><CoagHeading number="02" title="Các xét nghiệm đông máu thường gặp">Xem mục tiêu, nguyên lý và giới hạn trước khi diễn giải. Khoảng tham chiếu, ngưỡng quyết định và khoảng điều trị cần phù hợp hệ đo và đơn vị.</CoagHeading><div className="coag-test-tools"><div className="coag-controls" role="group" aria-label="Nhóm xét nghiệm">{['Tất cả','Sàng lọc','Chống đông','Chuyên sâu'].map(value=><button type="button" key={value} aria-pressed={group===value} onClick={()=>setGroup(value)}>{value}</button>)}</div><label className="coag-search"><Search size={17}/><input type="search" aria-label="Tìm xét nghiệm đông máu" placeholder="Tìm PT, fibrinogen, anti-Xa…" value={search} onChange={e=>setSearch(e.target.value)}/></label></div><p className="coag-result-count" role="status">{tests.length} / {commonCoagulationTests.length} nhóm xét nghiệm</p><div className="coag-test-grid">{tests.map(test=><article className="coag-test-card" key={test.id} id={'coag-test-'+test.id}><header><span>{test.group}</span><h4>{test.name}</h4><small>{test.english}</small></header><div className="coag-test-target">{test.target}</div><dl><dt>Đo bằng cách nào?</dt><dd>{test.principle}</dd><dt>Dùng để làm gì?</dt><dd>{test.use}</dd><dt>Giới hạn cần nhớ</dt><dd>{test.limit}</dd></dl><SourceLinks ids={[test.source]}/></article>)}</div>{!tests.length&&<p className="coag-empty">Chưa có kết quả. Thử tên khác hoặc chọn “Tất cả”.</p>}</section>

  <section className="coag-section" id="nguyen-ly-do-dong-mau"><CoagHeading number="03" title="Máy đông máu thực sự đo điều gì?">Một máy có thể tích hợp nhiều nguyên lý. “Máy dùng bi đo” không có nghĩa mọi xét nghiệm trên máy đều đo bằng bi.</CoagHeading><div className="coag-method-list">{coagulationMeasurementMethods.map((method,i)=><article key={method.id} className="coag-method"><div className="coag-method-index">0{i+1}</div><div><span className="coag-eyebrow">{method.tag}</span><h4>{method.name}</h4><p>{method.body}</p><p><strong>Ví dụ:</strong> {method.examples}</p><SourceLinks ids={[method.source]}/></div><aside><span>TÍN HIỆU</span><strong>{method.signal}</strong><p>{method.caution}</p></aside></article>)}</div><div className="coag-callout"><strong>HIL không chỉ là màu mẫu</strong>Tan huyết có thể làm thay đổi phản ứng sinh học; đổi sang kênh cơ học không bảo đảm loại mọi ảnh hưởng. Kiểm tra giới hạn nhiễu của từng assay và tiêu chí xử lý mẫu.<SourceLinks ids={['hil']}/></div></section>

  <section className="coag-section" id="doc-bieu-do-dong-mau"><CoagHeading number="04" title="Đọc đường cong khi máy không ra kết quả">Mở đường phản ứng khi có cờ no clot/no endpoint, kết quả không phù hợp lâm sàng, thay đổi đột ngột hoặc lặp lại không đồng nhất. Các đường dưới đây được vẽ để học cách đặt câu hỏi, không dùng nhận diện bệnh tự động.</CoagHeading><div className="coag-wave-layout"><div className="coag-wave-options" role="group" aria-label="Chọn dạng đường cong">{coagulationWaveCases.map(item=><button type="button" key={item.id} aria-pressed={wave===item.id} onClick={()=>setWave(item.id)}>{item.label}<ArrowRight size={15}/></button>)}</div><div className="coag-wave-panel"><Waveform variant={wave}/><div className="coag-wave-explanation" aria-live="polite"><h4>{currentWave.title}</h4><dl><dt>Quan sát</dt><dd>{currentWave.look}</dd><dt>Cần nghĩ đến</dt><dd>{currentWave.meaning}</dd></dl><h5>Hướng kiểm tra</h5><ol>{currentWave.actions.map(action=><li key={action}>{action}</li>)}</ol><SourceLinks ids={[currentWave.source]}/></div></div></div><p className="coag-caption">Minh hoạ dùng truyền quang giảm. Máy hiển thị hấp thụ hoặc tán xạ có thể có chiều khác; không lật quy tắc đọc máy này sang máy khác. CWA định lượng đạo hàm cần tính năng và quy trình riêng.</p></section>

  <section className="coag-section" id="xu-ly-khong-ra-ket-qua"><CoagHeading number="05" title="Không có kết quả: đi theo thứ tự nào?">Giữ nguyên dữ liệu gốc và xác nhận nguyên nhân trước khi báo cáo; không sửa thời gian hoặc xoá cờ để máy tạo ra số.</CoagHeading><ol className="coag-troubleshooting">{coagulationTroubleshooting.map(([title,text],i)=><li key={title}><span>{i+1}</span><div><h4>{title}</h4><p>{text}</p></div></li>)}</ol><div className="coag-sample-note"><strong>Kiểm tra tiền phân tích nhanh</strong><p>Thông thường dùng citrate 3,2%, tỷ lệ máu:citrate 9:1 và mức đầy theo yêu cầu ống/assay. Hct &gt;55% cần xem xét điều chỉnh citrate theo quy trình trước lấy mẫu. Mẫu đã đông, sai ống hoặc không đạt tiêu chí không được “cứ chạy lại cho ra số”.</p><SourceLinks ids={['wfh-sample','wfh-trouble']}/></div><div className="coag-patterns"><h4>Gắn kết đường cong với bộ kết quả</h4><div className="coag-table-scroll" role="region" tabIndex={0} aria-label="Định hướng PT và aPTT"><table><thead><tr><th scope="col">Mẫu kết quả</th><th scope="col">Hướng suy luận, chưa phải chẩn đoán</th></tr></thead><tbody>{coagulationPatterns.map(([pattern,meaning])=><tr key={pattern}><th scope="row">{pattern}</th><td>{meaning}</td></tr>)}</tbody></table></div><p className="coag-caption">↑ = kéo dài so với khoảng tham chiếu. Luôn kiểm tra thuốc, chất lượng mẫu và độ nhạy thuốc thử trước khi chọn xét nghiệm tiếp theo.</p><SourceLinks ids={['arup']}/></div></section>

  <section className="coag-section" id="phuong-phap-dong-mau-moi"><CoagHeading number="06" title="Các phương pháp hiện đại và hướng phát triển">Cập nhật tham khảo ngày 19/10/2026. “Hiện đại” có thể là tự động hoá hoặc khai thác thêm tín hiệu; không có nghĩa mọi nguyên lý vừa mới được phát minh. Tính sẵn có và chỉ định phụ thuộc thị trường, sản phẩm và phiên bản.</CoagHeading><div className="coag-modern-grid">{newerCoagulationMethods.map(method=><article className="coag-modern-card" key={method.id}><span className="coag-status">{method.status}</span><h4>{method.name}</h4><dl><dt>Nguyên lý</dt><dd>{method.principle}</dd><dt>Thông tin bổ sung</dt><dd>{method.value}</dd><dt>Giới hạn triển khai</dt><dd>{method.limit}</dd></dl><SourceLinks ids={method.sources}/></article>)}</div></section>

  <aside className="coag-further"><BookOpen size={26}/><div><h3>Ôn lại bằng tình huống</h3><p>Thử giải thích PT kéo dài đơn độc, PT và aPTT cùng kéo dài và các ca xét nghiệm khác trước khi mở đáp án.</p></div><a href="/cau-hoi-xet-nghiem">Mở câu hỏi <ArrowUpRight size={16}/></a></aside>
  <footer className="coag-all-sources"><h3>Nguồn tham khảo</h3><p>Nội dung học tập; khi vận hành cần IFU, hướng dẫn máy và quy trình đã xác nhận tại đơn vị. Các nguồn hãng được dùng để mô tả nguyên lý và tính năng, không xếp hạng thiết bị.</p><SourceLinks ids={coagulationSources.map(item=>item.id)}/></footer>
 </div>;
}
