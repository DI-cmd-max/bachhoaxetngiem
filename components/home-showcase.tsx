'use client';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {ArrowUpRight,Play,ZoomIn} from 'lucide-react';
import {Photo} from '@/components/image-viewer';
import {img,images,type MedicalImage,type RecordItem} from '@/lib/atlas-data';
import {medicalDocuments} from '@/lib/medical-documents';
import {specialties} from '@/components/specialty-navigation';
import labQuestions from '@/lib/lab-questions.json';

function CountUp({value}:{value:number}){
  const ref=useRef<HTMLSpanElement>(null),[shown,setShown]=useState(value);
  useEffect(()=>{
    const el=ref.current;if(!el||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    setShown(0);let frame=0;
    const io=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;io.disconnect();
      const start=performance.now(),run=(t:number)=>{const p=Math.min(1,(t-start)/1400);setShown(Math.round(value*(1-Math.pow(1-p,3))));if(p<1)frame=requestAnimationFrame(run);};
      frame=requestAnimationFrame(run);
    },{threshold:.4});
    io.observe(el);return()=>{io.disconnect();cancelAnimationFrame(frame);};
  },[value]);
  return <span ref={ref}>{shown.toLocaleString('vi-VN')}</span>;
}

export function StatBand(){
  const stats:[number,string][]=[
    [specialties.length,'chuyên ngành'],
    [images.length,'ảnh hiển vi có nguồn'],
    [labQuestions.questions.length,'câu hỏi ôn tập'],
    [medicalDocuments.length,'văn bản Bộ Y tế'],
  ];
  return <section className="stat-band" aria-label="Bách Hoá Xét Nghiệm trong vài con số">
    {stats.map(([n,label])=><div key={label}><strong><CountUp value={n}/></strong><span>{label}</span></div>)}
  </section>;
}

export function MicroWorld({items,onImage}:{items:RecordItem[];onImage:(i:MedicalImage)=>void}){
  const tiles=items.map(item=>({item,image:img(item.imageId)})).filter(t=>t.image) as {item:RecordItem;image:MedicalImage}[];
  return <section className="micro-world" aria-labelledby="micro-world-title">
    <div className="wrap">
      <div className="micro-head">
        <div><span className="micro-eyebrow">THẾ GIỚI VI MÔ</span><h2 id="micro-world-title">Một giọt máu.<br/><em>Cả một thế giới.</em></h2></div>
        <div className="micro-links">
          <Link href="/lang-kinh-xet-nghiem/#phong-chieu" className="micro-film"><Play size={17}/>Xem phim ngắn · 87 giây <ArrowUpRight size={17}/></Link>
          <Link href="/kinh-hien-vi-dien-tu/">Kính hiển vi điện tử <ArrowUpRight size={17}/></Link>
          <Link href="/lang-kinh-xet-nghiem/">Lăng kính xét nghiệm <ArrowUpRight size={17}/></Link>
          <Link href="/thu-vien">Toàn bộ thư viện ảnh <ArrowUpRight size={17}/></Link>
        </div>
      </div>
      <div className="micro-grid">
        {tiles.map(({item,image},i)=><button key={item.id} className={'micro-tile t'+i} onClick={()=>onImage(image)} aria-label={'Phóng to ảnh '+item.title}>
          <Photo id={image.id}/>
          <span className="micro-caption"><small>{item.category==='Vi sinh'?'Vi sinh':'Tế bào máu'}</small><strong>{item.title}</strong><em>{item.english}</em></span>
          <span className="micro-zoom"><ZoomIn size={18}/></span>
        </button>)}
      </div>
      <p className="micro-note">Bấm vào ảnh để phóng to, xem tác giả, nguồn và giấy phép.</p>
    </div>
  </section>;
}
