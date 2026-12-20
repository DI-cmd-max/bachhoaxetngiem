'use client';
import {useEffect,useRef,useState} from 'react';
import {worlds} from './collection';
import {buildSpecimen} from './models';
import {paintHeader} from '../header-illustrations';

function createStage(el,T,config,report){
  const canvas=document.createElement('canvas');
  const gl=T&&canvas.getContext('webgl2',{alpha:true,antialias:true});
  let renderer,scene,camera,cloud,model,draw2d;
  if(gl){
    renderer=new T.WebGLRenderer({context:gl,canvas,alpha:true,antialias:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
    scene=new T.Scene();camera=new T.PerspectiveCamera(34,1,.1,35);
    scene.add(new T.HemisphereLight(0xf8faff,0x7e709e,1.24));
    for(const [color,power,x,y,z] of [[0xfff7eb,2.7,-3,5,4],[0x6deeff,3.8,2,1,-3],[0xf7aeff,1.6,-3,-2,-1]]){
      const light=new T.DirectionalLight(color,power);light.position.set(x,y,z);scene.add(light);
    }
    const geo=new T.BufferGeometry(),coords=[];
    for(let i=0;i<680;i++)coords.push((Math.random()-.5)*13,(Math.random()-.5)*11,(Math.random()-.63)*9);
    geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    cloud=new T.Points(geo,new T.PointsMaterial({size:.022,color:0xa0ffed,transparent:true,opacity:.74,blending:T.AdditiveBlending,depthWrite:false}));
    scene.add(cloud);report(true);
  }else{
    draw2d=canvas.getContext('2d');report(false);
  }
  el.appendChild(canvas);
  let w=1,h=1,current=-1,frame=0,last=0,time=0,visible=false,turn=0,lift=0,mx=0,my=0,px=0,py=0,drag=null,zoom=1,reset=-1;
  function draw(dt){
    const {index,playing,level,rest}=config.current;
    if(reset!==rest||current!==index){
      reset=rest;turn=lift=mx=my=px=py=0;
    }
    if(current!==index){
      current=index;
      if(gl){
        if(model){scene.remove(model.specimen);model.dispose()}
        model=buildSpecimen(T,index);scene.add(model.specimen);
      }
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
        canvas.animate?.([{opacity:.35},{opacity:1}],{duration:320});
    }
    if(playing)time+=dt;
    const k=dt&&playing?Math.min(1,dt*6):1;
    px+=(mx-px)*k;py+=(my-py)*k;
    zoom+=(level-zoom)*k;
    if(gl){
      camera.position.z=(index===5?9.6:8.4)/zoom*Math.max(1,1.06/(w/h));
      const g=model.specimen;
      g.rotation.set(lift+py*.5+.13*Math.sin(time*.49),turn+px*.83+.33*Math.sin(time*.35),.095*Math.sin(time*.47)+(index===6?-.6:0));
      g.position.set(px*.16,.09*Math.sin(time*.8)-py*.11,0);
      cloud.rotation.set(-py*.14,time*.024-px*.16,.05*Math.sin(time*.2));
      renderer.render(scene,camera);
    }else if(draw2d){
      const ctx=draw2d;ctx.clearRect(0,0,canvas.width,canvas.height);
      const s=Math.min(canvas.width/426,canvas.height/310)*zoom;
      ctx.save();ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(turn+lift*.3+px*.14);ctx.scale(s,s);ctx.translate(-200,-105);
      paintHeader(ctx,worlds[current].slug,time,worlds[current].accent,px,py);ctx.restore();
    }
  }
  function tick(now){
    if(!last||now-last>=32){draw(last?Math.min(.06,(now-last)/1000):0);last=now}
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);last=0;
    if(!visible||document.hidden)return;
    draw(0);
    if(config.current.playing)frame=requestAnimationFrame(tick);
  }
  function down(e){
    if(e.button!==0)return;
    el.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,turn,lift];
  }
  function move(e){
    if(drag){
      turn=drag[2]+(e.clientX-drag[0])*.012;
      lift=drag[3]+(e.clientY-drag[1])*.012;
      if(!config.current.playing)draw(0);
    }else if(config.current.playing&&e.pointerType==='mouse'){
      const r=el.getBoundingClientRect();
      mx=(e.clientX-r.left)/w*2-1;my=(e.clientY-r.top)/h*2-1;
    }
  }
  function end(){drag=null}
  function leave(){if(config.current.playing)mx=my=0}
  function key(e){
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();
    turn+=e.key==='ArrowRight'?.23:e.key==='ArrowLeft'?-.23:0;
    lift+=e.key==='ArrowUp'?-.23:e.key==='ArrowDown'?.23:0;draw(0);
  }
  const size=new ResizeObserver(()=>{
    w=Math.max(1,el.clientWidth);h=Math.max(1,el.clientHeight);
    if(gl){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
    else{canvas.width=w*2;canvas.height=h*2}
    sync();
  });
  const viewport=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()});
  const events={pointerdown:down,pointermove:move,pointerleave:leave,lostpointercapture:end,pointercancel:end,pointerup:end,keydown:key};
  Object.entries(events).forEach(([k,f])=>el.addEventListener(k,f));
  document.addEventListener('visibilitychange',sync);
  size.observe(el);viewport.observe(el);
  return {sync,destroy(){
    cancelAnimationFrame(frame);size.disconnect();viewport.disconnect();
    Object.entries(events).forEach(([k,f])=>el.removeEventListener(k,f));
    document.removeEventListener('visibilitychange',sync);
    model?.dispose();cloud?.geometry.dispose();cloud?.material.dispose();renderer?.dispose();canvas.remove();
  }};
}
export default function SpecimenScene({index,playing,level,rest}){
  const host=useRef(null),controls=useRef({index,playing,level,rest}),stage=useRef(null);
  const [webgl,setWebgl]=useState(null);
  useEffect(()=>{
    let active=true;
    import('three').then(T=>{if(active)stage.current=createStage(host.current,T,controls,setWebgl)})
      .catch(()=>{if(active)stage.current=createStage(host.current,null,controls,setWebgl)});
    return ()=>{active=false;stage.current?.destroy();stage.current=null};
  },[]);
  useEffect(()=>{controls.current={index,playing,level,rest};stage.current?.sync()},[index,playing,level,rest]);
  return <div className="ex-scope">
    <div className="ex-reticle" aria-hidden="true"><i/><i/></div>
    <div className="ex-scene" role="group" ref={host} tabIndex={0} aria-label={worlds[index].subject+'. Kéo hoặc dùng phím mũi tên để xoay.'}/>
    {webgl===null&&<span className="ex-loading">Đang mở mô hình…</span>}
    <div className="ex-scale">{webgl===false?'Minh hoạ 2D':'Mô hình 3D'} · {level.toFixed(1).replace('.',',')}×</div>
  </div>;
}
