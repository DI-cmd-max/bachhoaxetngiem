'use client';
import {useState,type CSSProperties} from 'react';
import {ChevronLeft,ChevronRight,Expand,Flower2,Microscope,Pause,Play,X} from 'lucide-react';
import SiteHeader from '../site-header';
import {useHeaderMotion} from '../use-header-motion';
import {Dialog,DialogContent,DialogTitle,DialogDescription,DialogClose} from '../ui/dialog';
import {electronURL,paintings,worlds} from './collection';
import {Dust} from './particles';

const petals=[0,4,7,6,2,5,3,1];
function Flower({selected,onSelect}:{selected:number;onSelect:(i:number)=>void}){
  return <div className="flower-frame">
    <div className="ex-artwork blossom" role="img" aria-label="Đoá hoa tám cánh kết từ hồng cầu, kháng thể, tế bào và chuỗi ADN."/>
    <div className="petals" role="group" aria-label="Tám cánh hoa chuyên ngành">
      {petals.map((i,pos)=><button type="button" key={i} aria-label={worlds[i].name} title={worlds[i].name}
        aria-pressed={i===selected} onClick={()=>onSelect(i)}
        style={{'--turn':pos*45+'deg','--light':worlds[i].accent} as CSSProperties}><span/></button>)}
    </div>
    <div className="flower-heart"/>
  </div>;
}

function Salon(){
  const [current,choose]=useState(0);
  const p=paintings[current];
  const [expanded,show]=useState(false);
  return <section className="salon ex-wrap" id="phong-tranh" style={{'--gilt':p.color} as CSSProperties}>
    <div className="ex-kicker"><span/>Phòng tranh</div><h2>Ba thời đại, một thế giới vi mô</h2>
    <div className="salon-tabs" role="group" aria-label="Chọn phong cách hội hoạ">
      {paintings.map((a,i)=><button key={a.art} aria-pressed={i===current} onClick={()=>choose(i)}>{a.era}</button>)}
    </div>
    <div className="salon-display ex-in" key={p.art}>
      <button className="salon-frame" aria-label={'Phóng to tranh '+p.name} onClick={()=>show(true)}>
        <span className={'ex-artwork '+p.art} role="img" aria-label={p.alt}/><Expand size={19}/>
      </button>
      <article aria-live="polite">
        <div className="art-meta">{p.style}</div><h3>{p.name}</h3>
        {p.text.map(para=><p key={para}>{para}</p>)}
        <div className="art-controls">
          <button aria-label="Bức tranh trước" onClick={()=>choose((current+2)%3)}><ChevronLeft size={20}/></button>
          <button aria-label="Bức tranh tiếp theo" onClick={()=>choose((current+1)%3)}><ChevronRight size={20}/></button>
          <a href={'/'+p.slug+'/'}>Khám phá kiến thức liên quan</a>
        </div>
      </article>
    </div>
    <p className="art-note">Tranh minh hoạ được tạo bằng AI cho Bách Hoá Xét Nghiệm. Hình ảnh và lời kể mang tính nghệ thuật, không dùng để nhận diện mẫu bệnh phẩm.</p>
    <Dialog open={expanded} onOpenChange={show}><DialogContent className="salon-modal" showCloseButton={false}>
      <DialogTitle>{p.name}</DialogTitle><DialogDescription className="sr-only">{p.alt}</DialogDescription>
      <DialogClose aria-label="Đóng tranh"><X size={21}/></DialogClose>
      <div className={'ex-artwork '+p.art} role="img" aria-label={p.alt}/>
    </DialogContent></Dialog>
  </section>;
}

function FilmRoom(){
  return <section className="film-room ex-wrap" id="phong-chieu" aria-labelledby="film-title">
    <div className="ex-kicker"><span/>Phòng chiếu</div>
    <h2 id="film-title">Tám thế giới dưới thấu kính</h2>
    <p className="film-lede">Phim ngắn 87 giây, có nhạc nền. Tám chuyên ngành, tám bài thơ từ phòng xét nghiệm.</p>
    <div className="film-screen">
      <video controls playsInline preload="none" poster="/exhibits/tam-the-gioi-poster.webp" aria-describedby="film-desc">
        <source src="/exhibits/tam-the-gioi.mp4" type="video/mp4"/>
      </video>
    </div>
    <p className="art-note" id="film-desc">Hình ảnh được vẽ bằng code cho Bách Hoá Xét Nghiệm, nhạc nền tự tổng hợp. Lời phim trích từ tám câu chuyện của phòng tranh; hình ảnh mang tính nghệ thuật, không dùng để nhận diện mẫu bệnh phẩm.</p>
  </section>;
}

export function ArtGallery(){
  const [selected,select]=useState(-1);
  const {playing,toggle}=useHeaderMotion();
  const world=worlds[selected];
  return <><SiteHeader/><main className="exhibit ex-gallery" id="main">
    <section className={'art-hero'+(playing?' is-playing':'')}>
      <Dust playing={playing} gold/>
      <div className="ex-wrap">
        <div className="ex-split">
          <div className="ex-intro">
            <div className="ex-kicker"><Flower2 size={19}/> Nghệ thuật dưới kính hiển vi</div>
            <h1>Lăng kính<br/><em>xét nghiệm</em></h1>
            <div className="flower-story" aria-live="polite">
              {world?<div key={world.slug} className="ex-in">
                <h2>{world.title}</h2><p>{world.poem}</p>
                <a href={'/'+world.slug+'/'}>Khám phá {world.name}</a>
              </div>:<p>Một giọt máu có thể thành bầu trời sao. Một lát mô có thể nở thành vườn hoa. Chạm vào từng cánh hoa để đọc tám câu chuyện từ phòng xét nghiệm.</p>}
            </div>
            <div className="ex-actions"><a className="ex-action" href="#phong-chieu">Xem phim ngắn</a><a className="ex-action ghost" href="#phong-tranh">Vào phòng tranh</a></div>
          </div>
          <div className="art-stage">
            <Flower selected={selected} onSelect={select}/>
            <button className="art-pause" onClick={toggle} aria-label={playing?'Tạm dừng hạt sáng':'Phát hạt sáng'}>{playing?<Pause size={17}/>:<Play size={17}/>}</button>
          </div>
        </div>
        <div className="petal-choices" role="group" aria-label="Chọn câu chuyện theo chuyên ngành">
          {petals.map(i=><button key={i} style={{'--petal':worlds[i].accent} as CSSProperties} aria-pressed={i===selected} onClick={()=>select(i)}><i/>{worlds[i].name}</button>)}
        </div>
      </div>
    </section>
    <FilmRoom/>
    <Salon/>
    <a className="ex-cross" href={electronURL}><Microscope size={26}/>Kính hiển vi điện tử<span>Trở về thế giới vi mô</span></a>
  </main></>;
}
