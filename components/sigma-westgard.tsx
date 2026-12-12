'use client';

import { useId, useMemo, useState } from 'react';
import { normalizedSigmaPoint, singleRuleRejection } from '@/lib/sigma-planning';

const format = (n: number) => n.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
const percent = (p: number) => `${format(p * 100)}%`;
const bands = [
  { sigma: 2, fill: '#ffedd5', stroke: '#b45309', label: '2–<3σ' },
  { sigma: 3, fill: '#fef3c7', stroke: '#947016', label: '3–<4σ' },
  { sigma: 4, fill: '#e0e7ff', stroke: '#5953a1', label: '4–<5σ' },
  { sigma: 5, fill: '#dbeafe', stroke: '#2469ad', label: '5–<6σ' },
  { sigma: 6, fill: '#c4ede4', stroke: '#087e70', label: '≥6σ' },
] as const;
const rules = [
  { limit: 2, color: '#a35c12', dash: '7 4' },
  { limit: 3, color: '#087e7b', dash: undefined },
] as const;
const sources = {
  normalized: 'https://www.westgard.com/calculators/normcalc.htm',
  power: 'https://www.westgard.com/lessons/quality-management/lesson4.html',
  multirule: 'https://www.westgard.com/lessons/westgard-rules/westgard-rules/mltirule2.html',
  planning: 'https://westgard.com/downloads/papers-downloads/32-british-internal-quality-control-paper/file.html',
};
const left = 70, right = 688, top = 26, bottom = 312;

function MethodDecisionChart({ tea, bias, cv, sigma }: { tea: number; bias: number; cv: number; sigma: number | null }) {
  const id = useId();
  const point = sigma === null ? null : normalizedSigmaPoint(tea, bias, cv);
  // Keep the decision regions readable for extreme inputs; never clamp the point.
  const outside = !!point && (point.x > 100 || point.y > 200);
  const xMax = point && !outside ? Math.max(50, Math.ceil(point.x * 1.1 / 10) * 10) : 50;
  const yMax = point && !outside ? Math.max(100, Math.ceil(point.y * 1.1 / 20) * 20) : 100;
  const x = (v: number) => left + v / xMax * (right - left);
  const y = (v: number) => bottom - v / yMax * (bottom - top);
  const summary = point ? `CV/TEa = ${format(point.x)}%; |Bias|/TEa = ${format(point.y)}%; Sigma = ${format(sigma!)}.` : 'Nhập TEa và CV lớn hơn 0, cùng Bias hợp lệ để đặt điểm lên biểu đồ.';
  return <section className="sigma-chart-section" aria-labelledby={`${id}-heading`}>
    <div className="sigma-section-heading"><div><span className="eyebrow">NORMALIZED METHOD DECISION CHART</span><h3 id={`${id}-heading`}>Biểu đồ Sigma theo Westgard</h3></div><span className="sigma-live-label">Theo dữ liệu ở trên</span></div>
    <p>Trục ngang: CV/TEa × 100. Trục dọc: |Bias|/TEa × 100. Mỗi đường là một mức Sigma, với phương trình y = 100 − σ × x.</p>
    <figure>
      <div className="sigma-chart-scroll" tabIndex={0} role="region" aria-label="Biểu đồ Sigma, có thể cuộn ngang trên màn hình nhỏ">
        <svg viewBox="0 0 720 386" role="img" aria-labelledby={`${id}-title ${id}-desc`}>
          <title id={`${id}-title`}>Biểu đồ hiệu năng phương pháp với các đường 2 đến 6 Sigma</title>
          <desc id={`${id}-desc`}>{summary} {outside ? 'Điểm nằm ngoài phạm vi biểu đồ.' : 'Điểm tròn đen thể hiện dữ liệu đang nhập.'}</desc>
          <rect x={left} y={top} width={right-left} height={bottom-top} fill="#fff1f2" />
          {bands.map(band => <polygon key={band.sigma} points={`${x(0)},${y(0)} ${x(100 / band.sigma)},${y(0)} ${x(0)},${y(100)}`} fill={band.fill} />)}
          {[0, 1, 2, 3, 4, 5].map(i => <g key={i} className="sigma-svg-grid">
            <line x1={x(i*xMax/5)} x2={x(i*xMax/5)} y1={top} y2={bottom} />
            <line x1={left} x2={right} y1={y(i*yMax/5)} y2={y(i*yMax/5)} />
            <text x={x(i*xMax/5)} y={bottom+25} textAnchor="middle">{format(i*xMax/5)}</text>
            <text x={left-12} y={y(i*yMax/5)+6} textAnchor="end">{format(i*yMax/5)}</text>
          </g>)}
          {bands.map(band => <g key={band.sigma}>
            <line x1={x(0)} y1={y(100)} x2={x(100/band.sigma)} y2={y(0)} stroke={band.stroke} strokeWidth="2" />
            <text x={x(88/band.sigma)} y={y(12)-6} textAnchor="middle" fill={band.stroke} className="sigma-line-label">{band.sigma}σ</text>
          </g>)}
          <path d={`M${left} ${top}V${bottom}H${right}`} fill="none" stroke="#617983" strokeWidth="1.5" />
          {point && !outside && <g>
            <path d={`M${x(point.x)} ${bottom}V${y(point.y)}H${left}`} fill="none" stroke="#152f3f" strokeDasharray="3 5" />
            <circle cx={x(point.x)} cy={y(point.y)} r="7" fill="#152f3f" stroke="white" strokeWidth="2.5"><title>{summary}</title></circle>
          </g>}
          <text x={(left+right)/2} y="375" textAnchor="middle" className="sigma-axis-label">CV/TEa × 100 (%)</text>
          <text transform={`translate(20 ${(top+bottom)/2}) rotate(-90)`} textAnchor="middle" className="sigma-axis-label">|Bias|/TEa × 100 (%)</text>
        </svg>
      </div>
      <figcaption className="sigma-point-readout" aria-live="polite"><span className="sigma-point-key" aria-hidden="true"/><span>{summary}</span></figcaption>
    </figure>
    {outside && <p className="sigma-chart-notice" role="status">Giá trị chuẩn hoá vượt phạm vi hiển thị mở rộng (x ≤ 100%, y ≤ 200%). Điểm không được vẽ; toạ độ thật vẫn hiển thị ở trên.</p>}
    {sigma !== null && sigma <= 0 && <p className="sigma-chart-notice">|Bias| đã bằng hoặc vượt TEa; phần sai số cho phép còn lại không dương. Cần kiểm tra mục tiêu chất lượng và hiệu năng phương pháp.</p>}
    <div className="sigma-band-legend" aria-label="Vùng Sigma"><span><i style={{background:'#fff1f2'}}/> &lt;2σ</span>{bands.map(band=><span key={band.sigma}><i style={{background:band.fill}}/>{band.label}</span>)}</div>
    <p className="sigma-reading-note">Điểm càng gần gốc toạ độ thì CV và |Bias| càng nhỏ so với TEa. Biểu đồ này đánh giá hiệu năng phương pháp; việc chọn kế hoạch QC còn cần quy tắc, N, tần suất và rủi ro.</p>
    <a className="sigma-source" href={sources.normalized} target="_blank" rel="noreferrer">Westgard QC · Cách chuẩn hoá và đọc biểu đồ</a>
  </section>;
}

function PowerExplorer() {
  const id = useId();
  const [n, setN] = useState(2);
  const [delta, setDelta] = useState(3);
  const curves = useMemo(() => rules.map(rule => ({ ...rule, values: Array.from({length:121},(_,i)=>({delta:i/20,p:singleRuleRejection(rule.limit,n,i/20)})) })), [n]);
  const x = (v: number) => left + v / 6 * (right-left);
  const y = (v: number) => bottom - v * (bottom-top);
  return <section className="sigma-power-section" aria-labelledby={`${id}-heading`}>
    <div className="sigma-section-heading"><div><span className="eyebrow">PFR & PED</span><h3 id={`${id}-heading`}>Loại nhầm hay phát hiện sai số?</h3></div></div>
    <div className="sigma-probability-cards">
      <article><span>Pfr · False rejection</span><h4>Xác suất loại nhầm</h4><p>QC phát tín hiệu loại lượt khi hệ thống vẫn ổn định, chỉ có độ không chụm vốn có. Pfr = 0,01 tương đương khoảng 1% lượt ổn định bị loại nhầm. Mong muốn Pfr thấp.</p></article>
      <article><span>Ped · Error detection</span><h4>Xác suất phát hiện sai số</h4><p>QC phát tín hiệu loại lượt khi xuất hiện sai số có độ lớn xác định. Ped = 0,90 nghĩa là phát hiện khoảng 90% lượt có sai số đang xét. Mong muốn Ped cao.</p></article>
    </div>
    <p className="sigma-reading-note">Pfr không bằng 1 − Ped. Hai xác suất nói về hai trạng thái khác nhau; Ped cũng không phải tỷ lệ kết quả bệnh nhân bị sai.</p>
    <div className="sigma-power-controls">
      <div><span id={`${id}-n-label`}>Số kết quả QC mỗi lượt (N)</span><div className="sigma-n-options" role="group" aria-labelledby={`${id}-n-label`}>{[1,2,4].map(value=><button type="button" key={value} aria-pressed={n===value} onClick={()=>setN(value)}>N = {value}</button>)}</div><small>Ví dụ: 2 mức, mỗi mức đo 1 lần → N = 2.</small></div>
      <label htmlFor={`${id}-delta`}><span>Độ dịch hệ thống δ: <strong>{format(delta)} SD</strong></span><input id={`${id}-delta`} type="range" min="0" max="6" step="0.1" value={delta} aria-valuetext={`${format(delta)} SD`} onChange={event=>setDelta(Number(event.target.value))}/><small>δ = 0: ổn định. Tăng δ để xem khả năng phát hiện.</small></label>
    </div>
    <figure>
      <div className="sigma-chart-scroll" tabIndex={0} role="region" aria-label="Đường cong xác suất loại lượt, có thể cuộn ngang trên màn hình nhỏ">
        <svg viewBox="0 0 720 386" role="img" aria-labelledby={`${id}-title ${id}-desc`}>
          <title id={`${id}-title`}>Đường cong xác suất loại lượt: quy tắc đơn 1:2s và 1:3s</title>
          <desc id={`${id}-desc`}>N = {n}; xét một lượt độc lập. Tại δ = 0 đọc Pfr. Tại độ dịch dương đọc Ped. Giá trị tại δ = {format(delta)} SD có trong bảng ngay dưới.</desc>
          <rect x={left} y={top} width={right-left} height={bottom-top} fill="#f8fbfc"/>
          {[0,0.2,0.4,0.6,0.8,1].map(p=><g className="sigma-svg-grid" key={p}><line x1={left} x2={right} y1={y(p)} y2={y(p)}/><text x={left-12} y={y(p)+6} textAnchor="end">{Math.round(p*100)}</text></g>)}
          {[0,1,2,3,4,5,6].map(v=><g className="sigma-svg-grid" key={v}><line x1={x(v)} x2={x(v)} y1={top} y2={bottom}/><text x={x(v)} y={bottom+25} textAnchor="middle">{v}</text></g>)}
          <path d={`M${left} ${top}V${bottom}H${right}`} fill="none" stroke="#617983" strokeWidth="1.5"/>
          {curves.map(curve=><polyline key={curve.limit} points={curve.values.map(v=>`${x(v.delta).toFixed(2)},${y(v.p).toFixed(2)}`).join(' ')} fill="none" stroke={curve.color} strokeWidth="3" strokeDasharray={curve.dash}/>)}
          <line x1={x(delta)} x2={x(delta)} y1={top} y2={bottom} stroke="#405c69" strokeDasharray="3 5"/>
          {rules.map(rule=><circle key={rule.limit} cx={x(delta)} cy={y(singleRuleRejection(rule.limit,n,delta))} r="6" fill={rule.color} stroke="white" strokeWidth="2"/>)}
          <text x={(left+right)/2} y="375" textAnchor="middle" className="sigma-axis-label">Độ dịch hệ thống δ (SD)</text>
          <text transform={`translate(20 ${(top+bottom)/2}) rotate(-90)`} textAnchor="middle" className="sigma-axis-label">Xác suất loại lượt (%)</text>
        </svg>
      </div>
      <figcaption>Đường đứt màu nâu: 1:2s. Đường liền màu xanh: 1:3s. Tại δ = 0 đọc Pfr; tại δ &gt; 0 đọc Ped ứng với độ dịch đó.</figcaption>
    </figure>
    <div className="sigma-table-scroll"><table className="sigma-probability-table"><caption>N = {n} kết quả/lượt · R = 1 lượt</caption><thead><tr><th scope="col">Quy tắc đơn</th><th scope="col">Pfr<br/><small>δ = 0</small></th><th scope="col">{delta===0?'P(loại lượt)':'Ped'}<br/><small>δ = {format(delta)} SD</small></th></tr></thead><tbody>{rules.map(rule=><tr key={rule.limit}><th scope="row">1:{rule.limit}s</th><td>{percent(singleRuleRejection(rule.limit,n,0))}</td><td>{percent(singleRuleRejection(rule.limit,n,delta))}</td></tr>)}</tbody></table></div>
    <p className="sigma-chart-notice">Ở đây, 1:2s được tính như quy tắc loại lượt độc lập để so sánh. Trong đa quy tắc Westgard truyền thống, 1:2s thường chỉ là cảnh báo, không tự động loại lượt.</p>
    <details className="sigma-model-note"><summary>Giả định và công thức của ví dụ</summary><p>Các kết quả QC độc lập, phân bố chuẩn, SD không đổi; tất cả cùng dịch δ SD. Một kết quả vượt ±L SD sẽ loại lượt. Không mô hình hoá đa quy tắc, tương quan hoặc nhìn lại các lượt trước.</p><p className="sigma-equation">P(loại lượt | δ) = 1 − [Φ(L − δ) − Φ(−L − δ)]<sup>N</sup></p><p>Φ là hàm phân phối tích luỹ chuẩn tắc; L = 2 hoặc 3. Pfr dùng δ = 0; Ped dùng độ dịch dương đang chọn. Đây là phép tính lý thuyết minh hoạ, không phải Pfr/Ped đã xác nhận cho phòng xét nghiệm của bạn.</p></details>
    <div className="sigma-planning-note"><h4>Liên hệ với lựa chọn QC</h4><p>Sigma mô tả hiệu năng phương pháp. Pfr/Ped còn phụ thuộc quy tắc, N, số lượt xét tới R và loại/độ lớn sai số; không gán một cặp Pfr/Ped cố định chỉ từ Sigma.</p><p>Khi lập kế hoạch, thường hướng tới Ped ≥ 90% đối với sai số quan trọng và Pfr ≤ 5%, càng gần 1% càng tốt. Đây là mục tiêu tham khảo, cần đối chiếu rủi ro và điều kiện thực tế.</p></div>
    <div className="sigma-sources"><a href={sources.power} target="_blank" rel="noreferrer">Westgard · Pfr, Ped và power curves</a><a href={sources.multirule} target="_blank" rel="noreferrer">Westgard · Hiệu năng đa quy tắc, N và R</a><a href={sources.planning} target="_blank" rel="noreferrer">Westgard · Lập kế hoạch nội kiểm (bài báo PDF)</a><span>Đối chiếu nguồn: 01/10/2026</span></div>
  </section>;
}

export default function SigmaWestgard(props: { tea: number; bias: number; cv: number; sigma: number | null }) {
  return <div className="sigma-westgard"><MethodDecisionChart {...props}/><PowerExplorer/></div>;
}
