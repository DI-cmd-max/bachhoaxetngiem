'use client';

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Bug, ChevronLeft, ChevronRight, Dna, Droplets, FlaskConical, Microscope, Network, ShieldPlus, Worm } from 'lucide-react';

export const specialties = [
  {slug:'sinh-hoa', name:'Sinh hoá', color:'#00776c', Icon:FlaskConical},
  {slug:'huyet-hoc', name:'Huyết học', color:'#ae3155', Icon:Droplets},
  {slug:'vi-sinh', name:'Vi sinh', color:'#136f95', Icon:Bug},
  {slug:'ky-sinh-trung', name:'Ký sinh trùng', color:'#557120', Icon:Worm},
  {slug:'mien-dich', name:'Miễn dịch', color:'#6650aa', Icon:ShieldPlus},
  {slug:'dong-mau', name:'Đông máu', color:'#b24820', Icon:Network},
  {slug:'sinh-hoc-phan-tu', name:'Sinh học phân tử', color:'#305bbc', Icon:Dna},
  {slug:'giai-phau-benh', name:'Giải phẫu bệnh', color:'#95447f', Icon:Microscope},
];

function center(list:HTMLElement, item:HTMLElement, smooth=true) {
  const box=list.getBoundingClientRect(), choice=item.getBoundingClientRect();
  const left=list.scrollLeft+choice.left-box.left+(choice.width-box.width)/2;
  list.scrollTo({left,behavior:smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'});
}

export function SpecialtyRail({section}:{section:string}) {
  const ref=useRef<HTMLDivElement>(null);
  const [edges,setEdges]=useState([true,false]);
  useLayoutEffect(()=>{
    const list=ref.current!;
    const active=list.querySelector<HTMLElement>('[aria-current]');
    function resize(){
      if(active)center(list,active,false);
      measure();
    }
    function measure(){
      const fits=list.scrollWidth<=list.clientWidth+1;
      const left=fits||list.scrollLeft<2, right=fits||list.scrollWidth-list.clientWidth-list.scrollLeft<2;
      setEdges(old=>old[0]===left&&old[1]===right?old:[left,right]);
    }
    resize();
    const observer=new ResizeObserver(resize);
    observer.observe(list);
    list.addEventListener('scroll',measure,{passive:true});
    return ()=>{observer.disconnect();list.removeEventListener('scroll',measure)};
  },[section]);
  function pan(direction:number){
    const list=ref.current!;
    list.scrollBy({left:direction*list.clientWidth*.78,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  return <nav className="discipline-nav" aria-label="Chuyển chuyên ngành">
    <button aria-label="Cuộn sang trái" disabled={edges[0]} onClick={()=>pan(-1)}><ChevronLeft size={18}/></button>
    <div className="discipline-track" ref={ref}>
      {specialties.map(({slug,Icon,name,color})=>
        <a key={slug} href={'/'+slug+'/'} aria-current={slug===section?'page':undefined}
          style={{'--tone':color} as CSSProperties}>
          {slug===section&&<i className="current-wash" aria-hidden="true"/>}<Icon size={22} strokeWidth={1.8}/><span>{name}</span>
        </a>)}
    </div>
    <button aria-label="Cuộn sang phải" disabled={edges[1]} onClick={()=>pan(1)}><ChevronRight size={18}/></button>
  </nav>;
}

type Chapter={label:string;id:string;node:HTMLElement};
export function ReadingGuide({section}:{section:string}){
  const [chapters,setChapters]=useState<Chapter[]>([]);
  const [current,setCurrent]=useState(-1);
  const list=useRef<HTMLDivElement>(null);
  const progress=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const main=document.querySelector('main')!;
    const header=document.querySelector<HTMLElement>('.lab-header')!;
    const links=main.querySelectorAll<HTMLAnchorElement>('nav:not(.breadcrumb) a[href^="#"]');
    const items:Chapter[]=[];
    links.forEach(link=>{
      const id=link.hash.slice(1),node=document.getElementById(id);
      if(node&&!items.some(c=>c.id===id))items.push({id,node,label:link.innerText.replace(/^\d+\s*·\s*/,'').trim()});
    });
    if(section==='sinh-hoc-phan-tu'){
      main.querySelectorAll<HTMLElement>('.section[id]').forEach(node=>{
        const label=node.querySelector('h2,h3')?.textContent;
        if(label)items.push({node,id:node.id,label});
      });
    }
    items.sort((a,b)=>a.node.compareDocumentPosition(b.node)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1);
    setChapters(items);
    let frame=0;
    function update(){
      frame=0;
      const top=header.offsetHeight+68;
      const end=Math.max(1,main.getBoundingClientRect().bottom+scrollY-innerHeight);
      if(progress.current)progress.current.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/end))+')';
      let index=-1;
      items.forEach(({node},i)=>{if(node.getBoundingClientRect().top<=top+30)index=i});
      if(scrollY>=end-1&&index>=0)index=items.length-1;
      setCurrent(index);
    }
    function queue(){if(!frame)frame=requestAnimationFrame(update)}
    const observer=new ResizeObserver(()=>{
      document.documentElement.style.setProperty('--lab-bar',header.offsetHeight+'px');
      queue();
    });
    observer.observe(main);observer.observe(header);
    window.addEventListener('scroll',queue,{passive:true});
    window.addEventListener('resize',queue);
    update();
    return ()=>{
      observer.disconnect();cancelAnimationFrame(frame);
      window.removeEventListener('scroll',queue);window.removeEventListener('resize',queue);
      document.documentElement.style.removeProperty('--lab-bar');
    };
  },[section]);
  useEffect(()=>{
    const track=list.current, selected=track?.children[current];
    if(track&&selected instanceof HTMLElement)center(track,selected);
  },[current,chapters]);
  return <>
    <div className="reading-meter" aria-hidden="true"><div ref={progress}/></div>
    {current>=0&&chapters.length>0&&<nav className="reading-guide" aria-label="Chuyển mục trong bài">
      <div className="reading-guide-inner">
        <a className="reading-index" href="#chuyen-nganh" aria-label="Về danh sách chuyên ngành">
          <span>{current+1} / {chapters.length}</span>
        </a>
        <div ref={list} className="reading-track">
          {chapters.map(({id,label},index)=><a key={id} href={'#'+id} aria-current={current===index?'location':undefined}>{label}</a>)}
        </div>
        <a className="reading-step" href={current?'#'+chapters[current-1].id:'#chuyen-nganh'} aria-label={current?'Mục trước':'Về đầu bài'}><ChevronLeft size={18}/></a>
        {current+1<chapters.length&&<a className="reading-step" href={'#'+chapters[current+1].id} aria-label="Mục tiếp theo"><ChevronRight size={18}/></a>}
      </div>
    </nav>}
  </>;
}
