'use client';
import {useEffect} from 'react';

const panels = [
  '.imm-binding-figure','.imm-result-panel','.imm-test-grid','.coag-cascade-layout',
  '.coag-wave-panel','.coag-test-grid','.cp-mode-panel','.cp-table-wrap',
  '.heme-flag-grid','.pathology-cell-grid','.record-grid','.question-list'
].join(',');

export function MotionEffects(){
  useEffect(()=>{
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const connection=(navigator as Navigator & {connection?:{saveData?:boolean;effectiveType?:string}}).connection;
    const warmed=new Set<string>();
    let timer=0;
    function hint(event:Event){
      if(connection?.saveData||connection?.effectiveType?.includes('2g')||warmed.size>=5)return;
      const a=(event.target as Element)?.closest<HTMLAnchorElement>('.discipline-track a,.lab-nav-dropdown a,.record-card a,.article-card a,.bento-card');
      if(!a||a.origin!==location.origin||a.search||a.hash||a.target||a.hasAttribute('download')||a.pathname===location.pathname||warmed.has(a.href))return;
      if(!/^\/[a-z0-9-]+(\/[a-z0-9-]+)?\/?$/.test(a.pathname))return;
      clearTimeout(timer);
      timer=window.setTimeout(()=>{
        if(event.type==='pointerover'&&!a.matches(':hover'))return;
        const link=document.createElement('link');
        link.rel='prefetch';link.href=a.href;link.as='document';
        warmed.add(a.href);document.head.append(link);
      },event.type==='pointerover'?90:0);
    }
    function switchPanel(event:MouseEvent){
      if(reduced.matches)return;
      const control=(event.target as Element).closest<HTMLElement>('main button[aria-pressed],main [role="tab"]');
      if(!control||control.matches('[aria-pressed="true"],[aria-selected="true"]'))return;
      const parent=control.closest('section,.question-bank,.filter-bar');
      if(!parent)return;
      const panel=parent.matches('.filter-bar')?parent.nextElementSibling:parent.querySelector(panels);
      if(!(panel instanceof HTMLElement))return;
      requestAnimationFrame(()=>{
        if(!panel.isConnected)return;
        panel.animate([{opacity:.5,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],
          {duration:240,easing:'cubic-bezier(.16,.8,.22,1)'});
      });
    }
    document.addEventListener('pointerover',hint,{passive:true});
    document.addEventListener('focusin',hint);
    document.addEventListener('click',switchPanel,true);
    return ()=>{
      clearTimeout(timer);
      document.removeEventListener('pointerover',hint);
      document.removeEventListener('focusin',hint);
      document.removeEventListener('click',switchPanel,true);
    };
  },[]);
  return null;
}
