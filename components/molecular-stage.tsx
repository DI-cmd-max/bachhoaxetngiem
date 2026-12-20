'use client';
import {useEffect, useRef} from 'react';
import {Pause, Play} from 'lucide-react';
import {useHeaderMotion} from './use-header-motion';
import {Photo} from './image-viewer';

// Perspective particle field adapted from Meng To's ThreeUI Community
// src/shaders/neuform-isolated/sources/particle-network.html (see /ThreeUI-LICENSE.txt).
class Particle {
  x = 0; y = 0; z = 1000; speed = 1;
  constructor() { this.reset(); this.z = Math.random() * 1000; }
  reset() {
    const angle = Math.random() * 2 * Math.PI;
    const radius = Math.random() * 600;
    this.x = Math.cos(angle) * radius;
    this.y = Math.sin(angle) * radius;
    this.z = 1000;
    this.speed = Math.random() * 2 + 1;
  }
  draw(ctx: CanvasRenderingContext2D, dt: number) {
    this.z -= dt * this.speed * 12;
    if (this.z <= 0) this.reset();
    const scale = 300 / this.z;
    const opacity = Math.min(1 - this.z / 1000, this.z / 100);
    ctx.globalAlpha = opacity * .75;
    ctx.fillStyle = this.speed > 1.8 ? '#fff' : '#52b7b6';
    ctx.beginPath();
    ctx.arc(this.x * scale, this.y * scale, Math.min(4,scale*this.speed),0,Math.PI*2);
    ctx.fill();
  }
}

const colors = [
  ['#a5fff3','#14c0ba','#057572','#62ead2'],
  ['#b1f2fc','#329dbc','#125073','#70e0ec'],
  ['#fff8ef','#ffae83','#cd6654','#ffe1b4'],
  ['#fff','#c1e8ee','#6aafba','#f0ffff']
];
// Cache glossy ball textures so the rotating model requires no GPU or remote assets.
function sprite(palette:string[]) {
  const surface = document.createElement('canvas');
  surface.width = surface.height = 128;
  const ctx = surface.getContext('2d')!;
  const g = ctx.createRadialGradient(45,34,2,64,64,63);
  ['#fff',...palette].forEach((color,i)=>g.addColorStop([0,.18,.53,.83,1][i],color));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(64,64,63,0,2*Math.PI); ctx.fill();
  ctx.fillStyle = '#ffffffbb';
  ctx.beginPath(); ctx.ellipse(37,30,14,7,-.58,0,Math.PI*2); ctx.fill();
  return surface;
}

function mount(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  const sprites = colors.map(sprite);
  const particles = Array.from({length:170},()=>new Particle());
  let w=1,h=1,frame=0,last=0,time=0,visible=false,playing=false;
  let targetX=0,targetY=0,dx=0,dy=0;
  function draw(dt:number) {
    time+=dt;
    dx+=(targetX-dx)*dt*4; dy+=(targetY-dy)*dt*4;
    ctx.clearRect(0,0,w,h);
    ctx.save();
    ctx.translate(w*.51,h*.46);
    const size=Math.min(w/640,h/465);
    ctx.scale(size,size);
    particles.forEach(p=>p.draw(ctx,dt));
    ctx.globalAlpha=1;
    function ball(x:number,y:number,r:number,c:number) {
      ctx.drawImage(sprites[c],x-r,y-r,2*r,2*r);
    }
    function bond(x:number,y:number,u:number,v:number,width:number,color:string) {
      ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(u,v);
      ctx.lineWidth=width; ctx.strokeStyle=color; ctx.lineCap='round'; ctx.stroke();
    }
    // Small suspended molecules at different depths.
    for(const [x,y,s] of [[-230,-117,.85],[218,66,1.18],[83,170,.56],[-73,-212,.5]]) {
      ctx.save(); ctx.translate(x-dx*s*18,y+Math.sin(time*.6+x)*8-dy*15);
      ctx.rotate(.18*Math.sin(time*.48+y)+x); ctx.scale(s,s); ctx.globalAlpha=.64;
      for (const [u,v,c] of [[-27,34,3],[42,17,0],[-6,-46,1]]) {
        bond(0,0,u,v,5,'#85bfcb'); ball(u,v,10,c);
      }
      ball(0,0,17,3); ctx.restore();
    }
    ctx.translate(dx*14,dy*11);
    ctx.rotate(-.69+dy*.04);
    type Node = {x:number;y:number;z:number;r:number;c:number};
    const nodes:Node[]=[];
    const links:[Node,Node,number][]=[];
    let prev:Node[]=[];
    for(let i=-24;i<=24;i++){
      const t=i*.255+time*.32+dx*.5+.42;
      const x=i*13.3;
      const bend=22*Math.sin(x*.009);
      const row=[-1,1].map((side,k)=>{
        const z=side*Math.sin(t)*94;
        const p={x,y:bend+side*Math.cos(t)*94,z,r:14+z*.033,c:k};
        if(prev[k]) links.push([prev[k],p,11]);
        nodes.push(p);
        return p;
      });
      if(i%2===0) {
        let a=row[0];
        for(let j=1;j<=6;j++){
          const f=j/6;
          const b=j===6?row[1]:{x,y:a.y+(row[1].y-row[0].y)/6,z:row[0].z*(1-2*f),r:6.3,c:j===3?2:3};
          if(j<6) nodes.push(b);
          links.push([a,b,6]); a=b;
        }
      }
      prev=row;
    }
    // Sort bonds with their neighbouring atoms for correct overlap at crossings.
    const paint=nodes.map(p=>({z:p.z,run:()=>ball(p.x,p.y,p.r,p.c)}));
    for(const [a,b,width] of links) paint.push({z:Math.min(a.z,b.z)-1,run:()=>{
      bond(a.x,a.y,b.x,b.y,width,width>7?colors[a.c][1]:'#6cb9c7');
      bond(a.x-1,a.y-1,b.x-1,b.y-1,width*.33,'#d8ffff');
    }});
    for(const p of paint.sort((a,b)=>a.z-b.z)){
      ctx.globalAlpha=.8+.002*p.z; p.run();
    }
    ctx.restore();
  }
  function animate(now:number){
    if(!last || now-last>=32) {
      draw(last?Math.min(.06,(now-last)/1000):0);
      last=now;
    }
    frame=requestAnimationFrame(animate);
  }
  function sync(){
    cancelAnimationFrame(frame); last=0;
    if(visible && playing && !document.hidden) frame=requestAnimationFrame(animate);
  }
  const resize=new ResizeObserver(()=>{
    const dpr=Math.min(window.devicePixelRatio||1,2);
    w=canvas.clientWidth; h=canvas.clientHeight;
    canvas.width=Math.max(1,Math.floor(w*dpr));
    canvas.height=Math.max(1,Math.floor(h*dpr));
    ctx.setTransform(dpr,0,0,dpr,0,0); draw(0);
  });
  const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting; sync()});
  function move(e:PointerEvent){
    if(e.pointerType!=='mouse')return;
    targetX=e.offsetX/w*2-1; targetY=e.offsetY/h*2-1;
  }
  function reset(){targetX=targetY=0}
  canvas.addEventListener('pointermove',move);
  canvas.addEventListener('pointerleave',reset);
  document.addEventListener('visibilitychange',sync);
  resize.observe(canvas); observer.observe(canvas);
  return {
    play(value:boolean){playing=value; sync()},
    destroy(){
      cancelAnimationFrame(frame); resize.disconnect(); observer.disconnect();
      canvas.removeEventListener('pointermove',move);
      canvas.removeEventListener('pointerleave',reset);
      document.removeEventListener('visibilitychange',sync);
    }
  };
}

export default function MolecularStage({open}:{open:(id:string)=>void}){
  const ref=useRef<HTMLCanvasElement>(null);
  const scene=useRef<ReturnType<typeof mount>|null>(null);
  const {playing,toggle}=useHeaderMotion();
  useEffect(()=>{
    scene.current=mount(ref.current!);
    return ()=>scene.current?.destroy();
  },[]);
  useEffect(()=>scene.current?.play(playing),[playing]);
  const label=playing?'Tạm dừng chuyển động':'Phát chuyển động';
  return <div className="molecular-stage">
    <canvas ref={ref} role="img" aria-label="Minh hoạ 3D chuỗi xoắn kép ADN"/>
    <button className="motion-switch" onClick={toggle} title={label} aria-label={label}>
      {playing?<Pause size={17}/>:<Play size={17}/>}
    </button>
    <div className="sample-strip">
      <span>Xem ảnh gốc</span>
      {[['blood-smear','Tiêu bản máu'],['ecoli','E. coli'],['microscope','Kính hiển vi'],['hematology','Máy huyết học']].map(([id,name])=>
        <button key={id} title={name} aria-label={'Xem ảnh '+name} onClick={()=>open(id)}><Photo id={id}/></button>)}
    </div>
  </div>;
}
