'use client';
import {useEffect,useRef} from 'react';

export function Dust({playing,gold=false}:{playing:boolean;gold?:boolean}){
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current!,ctx=canvas.getContext('2d'),hero=canvas.parentElement!;
    if(!ctx)return;
    let w=0,h=0,frame=0,visible=false,x=0,y=0,u=0,v=0,last=0,t=0;
    const dots=Array.from({length:180},(_,i)=>({x:(i*.61803)%1,y:(i*.42441)%1,z:.3+(i*.281)%1}));
    function draw(){
      ctx!.clearRect(0,0,w,h);
      const r=Math.min(w,h)*.52;
      const glow=ctx!.createRadialGradient(w*.71+u*50,h*.42+v*50,0,w*.71+u*50,h*.42+v*50,r);
      glow.addColorStop(0,gold?'#e8a34c24':'#25c8d235');glow.addColorStop(1,'transparent');
      ctx!.fillStyle=glow;ctx!.fillRect(0,0,w,h);
      dots.forEach((d,i)=>{
        ctx!.fillStyle=gold?'#ffd996':'#9efff4';
        ctx!.globalAlpha=(.42+.24*Math.sin(t*d.z+i))*(d.x<.4?.42:1);
        ctx!.beginPath();ctx!.arc(d.x*w+Math.sin(i+t*.28)*12+u*24*d.z,d.y*h+Math.cos(i+t*.4)*14+v*24*d.z,d.z*1.45,0,Math.PI*2);ctx!.fill();
      });
      ctx!.globalAlpha=1;
    }
    function loop(now:number){
      if(now-last>=33){
        t+=Math.min(now-last,60)/1000;last=now;u+=(x-u)*.12;v+=(y-v)*.12;draw();
      }
      frame=requestAnimationFrame(loop);
    }
    function sync(){cancelAnimationFrame(frame);if(playing&&visible&&!document.hidden)frame=requestAnimationFrame(loop)}
    const observe=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()});
    const resize=new ResizeObserver(()=>{
      w=canvas.clientWidth;h=canvas.clientHeight;const d=Math.min(devicePixelRatio,1.5);
      canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);draw();
    });
    function move(e:PointerEvent){const r=hero.getBoundingClientRect();x=2*(e.clientX-r.left)/w-1;y=2*(e.clientY-r.top)/h-1}
    function reset(){x=y=0}
    observe.observe(canvas);resize.observe(canvas);
    hero.addEventListener('pointermove',move);hero.addEventListener('pointerleave',reset);
    document.addEventListener('visibilitychange',sync);
    return ()=>{cancelAnimationFrame(frame);observe.disconnect();resize.disconnect();hero.removeEventListener('pointermove',move);hero.removeEventListener('pointerleave',reset);document.removeEventListener('visibilitychange',sync)};
  },[playing,gold]);
  return <canvas className="ex-dust" aria-hidden="true" ref={ref}/>;
}
