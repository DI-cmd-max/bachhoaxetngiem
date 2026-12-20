'use client';
import {useEffect,useRef} from 'react';
import {Pause, Play} from 'lucide-react';
import {paintHeader} from './header-illustrations';
import {useHeaderMotion} from './use-header-motion';

function createScene(canvas:HTMLCanvasElement,section:string){
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const tint=getComputedStyle(canvas).getPropertyValue('--discipline').trim()||'#087e7b';
  let frame=0, time=0,last=0, visible=false, playing=false;
  let x=0,y=0,tx=0,ty=0;
  function draw(){
    if(!ctx)return;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const scale=Math.min(canvas.width/400,canvas.height/210)*.9;
    ctx.save();
    ctx.translate(canvas.width/2,canvas.height/2);
    ctx.scale(scale,scale);ctx.translate(-200,-105);
    paintHeader(ctx,section,time,tint,x,y);
    ctx.restore();
  }
  function tick(now:number){
    if(!last||now-last>=32){
      const dt=last?Math.min((now-last)/1000,.06):0;
      x+=(tx-x)*dt*5; y+=(ty-y)*dt*5;
      time+=dt;last=now;draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);last=0;
    if(visible&&playing&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function point(e:PointerEvent){
    if(!playing||e.pointerType!=='mouse')return;
    const rect=canvas.getBoundingClientRect();
    tx=(e.clientX-rect.left)*2/rect.width-1;
    ty=(e.clientY-rect.top)*2/rect.height-1;
  }
  function clear(){tx=ty=0}
  const size=new ResizeObserver(()=>{
    const ratio=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.max(1,Math.round(canvas.clientWidth*ratio));
    canvas.height=Math.max(1,Math.round(canvas.clientHeight*ratio));
    draw();
  });
  const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
  canvas.addEventListener('pointermove',point);
  canvas.addEventListener('pointerleave',clear);
  document.addEventListener('visibilitychange',sync);
  visibility.observe(canvas);size.observe(canvas);
  return {
    play(enabled:boolean){playing=enabled;sync()},
    destroy(){
      cancelAnimationFrame(frame);size.disconnect();visibility.disconnect();
      canvas.removeEventListener('pointermove',point);
      canvas.removeEventListener('pointerleave',clear);
      document.removeEventListener('visibilitychange',sync);
    }
  };
}

export default function AnimatedHeading({section}:{section:string}){
  const ref=useRef<HTMLCanvasElement>(null);
  const scene=useRef<ReturnType<typeof createScene>>(undefined);
  const {playing,toggle}=useHeaderMotion();
  useEffect(()=>{
    scene.current=createScene(ref.current!,section);
    return ()=>scene.current?.destroy();
  },[section]);
  useEffect(()=>scene.current?.play(playing),[playing,section]);
  const label=playing?'Tạm dừng chuyển động đầu trang':'Phát chuyển động đầu trang';
  return <div className="heading-scene" data-scene={section}>
    <canvas ref={ref} aria-hidden="true"/>
    <button type="button" className="heading-motion" title={label} aria-label={label} onClick={toggle}>
      {playing?<Pause size={16}/>:<Play size={16}/>}
    </button>
  </div>;
}
