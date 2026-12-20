'use client';
import {useEffect,useRef,useState,type KeyboardEvent,type ReactNode} from 'react';

function centerTab(bar:HTMLElement|null,tab:HTMLElement|null){
  if(!bar||!tab)return;
  const left=tab.offsetLeft-(bar.clientWidth-tab.offsetWidth)/2;
  bar.scrollTo({left:Math.max(0,left),behavior:'smooth'});
}

export type Chapter={id:string;label:string;content:ReactNode};

/** Shows one chapter at a time. Links to any id inside a chapter (#stage-id) open that chapter. */
export function Chapters({items,label}:{items:Chapter[];label:string}){
  const [active,setActive]=useState(items[0]?.id);
  const bar=useRef<HTMLDivElement>(null);

  useEffect(()=>{
    const sync=()=>{
      const hash=decodeURIComponent(location.hash.slice(1));if(!hash)return;
      const target=document.getElementById(hash);
      const chapter=target?.closest('[data-chapter]')?.getAttribute('data-chapter');
      if(!target||!chapter)return;
      setActive(chapter);
      requestAnimationFrame(()=>requestAnimationFrame(()=>target.scrollIntoView({block:'start'})));
    };
    sync();addEventListener('hashchange',sync);return()=>removeEventListener('hashchange',sync);
  },[]);

  useEffect(()=>{centerTab(bar.current,document.getElementById('tab-'+active));},[active]);
  const open=(id:string)=>{
    setActive(id);
    const top=bar.current?.getBoundingClientRect().top??0;
    if(top<0)bar.current?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  };
  const onKey=(e:KeyboardEvent<HTMLButtonElement>,i:number)=>{
    const step=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!step)return;
    e.preventDefault();const next=items[(i+step+items.length)%items.length];open(next.id);
    document.getElementById('tab-'+next.id)?.focus();
  };

  return <div className="chapters">
    <div className="chapter-bar" ref={bar} role="tablist" aria-label={label}>
      {items.map((it,i)=><button key={it.id} id={'tab-'+it.id} role="tab" type="button" aria-selected={active===it.id} aria-controls={'chuong-'+it.id} tabIndex={active===it.id?0:-1} onClick={()=>open(it.id)} onKeyDown={e=>onKey(e,i)}>
        <span>{String(i+1).padStart(2,'0')}</span>{it.label}
      </button>)}
    </div>
    {items.map(it=><div key={it.id} id={'chuong-'+it.id} role="tabpanel" aria-labelledby={'tab-'+it.id} data-chapter={it.id} hidden={active!==it.id} className="chapter-panel">{it.content}</div>)}
  </div>;
}

const NAV_SELECTOR='main nav.cp-nav, main nav.imm-nav, main nav.coag-nav, main nav.pathology-jump, main nav.specimen-jump';

/** Turns a page's existing jump menu (links to #section ids) into tabs: one section shown at a time. */
export function NavChapters(){
  useEffect(()=>{
    let cleanup:(()=>void)|undefined;
    const tryInit=()=>{const nav=document.querySelector<HTMLElement>(NAV_SELECTOR);if(!nav)return false;cleanup=setup(nav);return true;};
    if(tryInit())return()=>cleanup?.();
    const mo=new MutationObserver(()=>{if(tryInit())mo.disconnect();});
    mo.observe(document.querySelector('main')||document.body,{childList:true,subtree:true});
    return()=>{mo.disconnect();cleanup?.();};
  },[]);
  return null;
}

function setup(nav:HTMLElement):(()=>void)|undefined{
  {
    const links=[...nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')]
      .map(a=>({a,section:document.getElementById(decodeURIComponent(a.hash.slice(1)))}))
      .filter((x):x is {a:HTMLAnchorElement;section:HTMLElement}=>!!x.section);
    if(links.length<2)return undefined;
    nav.classList.add('chapter-bar','nav-chapters');nav.setAttribute('role','tablist');
    links.forEach(({a,section},i)=>{
      a.setAttribute('role','tab');a.id||(a.id='tab-'+section.id);
      a.dataset.n=String(i+1).padStart(2,'0');
      section.setAttribute('role','tabpanel');section.setAttribute('aria-labelledby',a.id);section.classList.add('chapter-panel');
    });
    const show=(index:number,scroll:boolean)=>{
      links.forEach(({a,section},i)=>{const on=i===index;section.hidden=!on;a.setAttribute('aria-selected',String(on));a.tabIndex=on?0:-1;});centerTab(nav,links[index].a);
      if(scroll&&nav.getBoundingClientRect().top<0)nav.scrollIntoView({block:'start'});
    };
    const fromHash=()=>{
      const target=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(!target)return false;
      const i=links.findIndex(({section})=>section===target||section.contains(target));if(i<0)return false;
      show(i,false);requestAnimationFrame(()=>requestAnimationFrame(()=>target.scrollIntoView({block:'start'})));return true;
    };
    const onClick=(e:MouseEvent)=>{const a=(e.target as Element).closest('a');const i=links.findIndex(l=>l.a===a);if(i<0)return;e.preventDefault();show(i,true);};
    const onKey=(e:globalThis.KeyboardEvent)=>{
      const step=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;const i=links.findIndex(l=>l.a===document.activeElement);if(!step||i<0)return;
      e.preventDefault();const n=(i+step+links.length)%links.length;show(n,true);links[n].a.focus();
    };
    if(!fromHash())show(0,false);
    nav.addEventListener('click',onClick);nav.addEventListener('keydown',onKey);addEventListener('hashchange',fromHash);
    return()=>{nav.removeEventListener('click',onClick);nav.removeEventListener('keydown',onKey);removeEventListener('hashchange',fromHash);links.forEach(({section})=>section.hidden=false);};
  }
}
