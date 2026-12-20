'use client';
import {useEffect, useState} from 'react';

const key='atlas-pause-headers';
export function useHeaderMotion(){
  const [playing,setPlaying]=useState(false);
  useEffect(()=>{
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const restore=()=>{
      let paused=false;
      try{paused=sessionStorage.getItem(key)==='yes'}catch{/* Private browsing may disable storage. */}
      setPlaying(!motion.matches&&!paused);
    };
    restore();
    window.addEventListener('pageshow',restore);
    motion.addEventListener('change',restore);
    return ()=>{
      window.removeEventListener('pageshow',restore);
      motion.removeEventListener('change',restore);
    };
  },[]);
  function toggle(){
    try{sessionStorage.setItem(key,playing?'yes':'no')}catch{/* Local state still works. */}
    setPlaying(!playing);
  }
  return {playing,toggle};
}
