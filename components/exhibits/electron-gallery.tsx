'use client';
import {useState,type CSSProperties} from 'react';
import {ChevronLeft,ChevronRight,Scan,Pause,Play,Minus,Plus,RotateCcw,Move3d,Flower2} from 'lucide-react';
import SiteHeader from '../site-header';
import {specialties} from '../specialty-navigation';
import {Credit,MicroscopeViewer} from '../image-viewer';
import {img} from '@/lib/atlas-data';
import {useHeaderMotion} from '../use-header-motion';
import {artURL,worlds} from './collection';
import SpecimenScene from './specimen-scene';
import {Dust} from './particles';

const photographs=['ecoli','klebsiella','pseudomonas','acinetobacter','staphylococcus','streptococcus','enterococcus'].map(id=>img(id)!);
const species=['E. coli','K. pneumoniae','P. aeruginosa','A. baumannii','S. aureus','S. pneumoniae','E. faecalis'];

function ElectronViewer(){
  const [photo,select]=useState(0);
  const item=photographs[photo];
  return <section className="sem-room ex-wrap" id="anh-sem">
    <div className="ex-kicker"><Scan size={18}/> Bộ sưu tập ảnh SEM</div>
    <h2>Bề mặt dưới chùm electron</h2>
    <p>Kính hiển vi điện tử quét (SEM) ghi lại tín hiệu khi chùm electron quét qua mẫu. Các vùng sáng tối cho thấy chi tiết bề mặt. Một số ảnh được tô màu sau khi chụp để phân biệt các cấu trúc.</p>
    <div className="sem-grid">
      <div className="sem-view"><MicroscopeViewer key={item.id} item={item}/></div>
      <aside>
        <div className="sem-counter"><span>Ảnh {photo+1} / {photographs.length}</span><div>
          <button aria-label="Ảnh SEM trước" onClick={()=>select((photo+6)%7)}><ChevronLeft size={19}/></button>
          <button aria-label="Ảnh SEM tiếp theo" onClick={()=>select((photo+1)%7)}><ChevronRight size={19}/></button>
        </div></div>
        <div aria-live="polite" key={item.id} className="ex-in">
          <h3>{item.title}</h3><p>{item.caption}</p><Credit item={item}/>
        </div>
        <div className="sem-picker" aria-label="Chọn ảnh SEM">
          {photographs.map((p,i)=><button key={p.id} onClick={()=>select(i)} aria-pressed={i===photo} title={p.title}>
            <img src={p.thumbnailUrl||p.imageUrl} loading="lazy" alt=""/><i>{species[i]}</i></button>)}
        </div>
      </aside>
    </div>
  </section>;
}

export function ElectronGallery(){
  const [index,set]=useState(0),[zoom,setZoom]=useState(1),[rest,reset]=useState(0);
  const {playing,toggle}=useHeaderMotion();
  const world=worlds[index];
  const restore=()=>{setZoom(1);reset(n=>n+1)};
  return <><SiteHeader/><main id="main" className="exhibit ex-science">
    <section className="ex-hero" style={{'--ink':world.accent} as CSSProperties}>
      <Dust playing={playing}/>
      <div className="ex-wrap">
        <div className="ex-split">
          <div className="ex-intro">
            <div className="ex-kicker"><span/>Thế giới vi mô</div>
            <h1>Kính hiển vi<br/><em>điện tử</em></h1>
            <p>Từ một hồng cầu đến chuỗi xoắn ADN, khám phá tám chuyên ngành qua mô hình 3D và xem cận cảnh bộ ảnh hiển vi điện tử quét.</p>
            <a className="ex-action" href="#anh-sem"><Scan size={21}/>Soi ảnh SEM</a>
          </div>
          <div className="ex-stage">
            <SpecimenScene index={index} playing={playing} level={zoom} rest={rest}/>
            <div className="ex-tools" role="group" aria-label="Điều khiển mô hình">
              <button aria-label="Thu nhỏ mô hình" disabled={zoom<=.7} onClick={()=>setZoom(z=>Math.max(.7,z-.15))}><Minus size={17}/></button>
              <button aria-label="Phóng to mô hình" disabled={zoom>=1.75} onClick={()=>setZoom(z=>Math.min(1.75,z+.15))}><Plus size={17}/></button>
              <button aria-label="Đặt lại góc nhìn" onClick={restore}><RotateCcw size={17}/></button>
              <button aria-label={playing?'Tạm dừng chuyển động':'Phát chuyển động'} onClick={toggle}>{playing?<Pause size={17}/>:<Play size={17}/>}</button>
            </div>
            <span className="ex-hint"><Move3d size={17}/> Rê chuột hoặc kéo để xoay</span>
          </div>
        </div>
        <div className="ex-rail" role="group" aria-label="Chọn chuyên ngành">
          {worlds.map((w,i)=>{
            const {Icon}=specialties.find(s=>s.slug===w.slug)!;
            return <button aria-pressed={i===index} key={w.slug} onClick={()=>{set(i);restore()}}>
              <Icon size={20}/>{w.name}</button>;
          })}
        </div>
        <div className="ex-detail" aria-live="polite">
          <div key={world.slug} className="ex-in"><small>Minh hoạ</small><h2>{world.subject}</h2></div>
          <p>{world.scene}</p><a href={'/'+world.slug+'/'}>Khám phá {world.name}</a>
        </div>
      </div>
    </section>
    <ElectronViewer/>
    <a className="ex-cross ex-art-link" href={artURL}><Flower2 size={26}/>Lăng kính xét nghiệm<span>Xem triển lãm nghệ thuật</span></a>
  </main></>;
}
