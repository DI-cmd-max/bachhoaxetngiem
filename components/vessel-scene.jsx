'use client';
import {useEffect,useRef,useState} from 'react';

export default function VesselScene({kind,view,playing,speed,showWall,onSelect,resetKey}) {
  const host=useRef(null),live=useRef({playing,speed,showWall,onSelect}),[status,setStatus]=useState('loading');
  useEffect(()=>{live.current={playing,speed,showWall,onSelect}},[playing,speed,showWall,onSelect]);
  useEffect(()=>{
    let stopped=false,dispose=()=>{};
    setStatus('loading');
    (async()=>{
      const THREE=await import('three');
      const {OrbitControls}=await import('three/addons/controls/OrbitControls.js');
      const {SVGRenderer}=await import('three/addons/renderers/SVGRenderer.js');
      if(stopped||!host.current)return;
      const el=host.current,scene=new THREE.Scene();
      scene.background=new THREE.Color('#f2f7f8');
      const camera=new THREE.PerspectiveCamera(43,1,.1,100);
      let renderer,isSvg=false;
      try{
        const canvas=document.createElement('canvas'),context=canvas.getContext('webgl2',{antialias:true});
        if(!context)throw new Error('webgl-unavailable');
        renderer=new THREE.WebGLRenderer({canvas,context,antialias:true});
        renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.8));
      }catch{renderer=new SVGRenderer();renderer.setQuality('low');isSvg=true;}
      renderer.domElement.setAttribute('aria-hidden','true');el.appendChild(renderer.domElement);
      const controls=new OrbitControls(camera,renderer.domElement);
      controls.enableDamping=!isSvg;controls.enablePan=false;controls.minDistance=6;controls.maxDistance=20;
      if(view==='inside'){camera.position.set(-6.5,.08,.03);controls.target.set(3,0,0);controls.enabled=false;}
      else{camera.position.set(3.2,4.5,12);controls.target.set(0,0,0);}
      controls.update();
      scene.add(new THREE.HemisphereLight(0xffffff,0x405b74,2.4));
      if(isSvg)scene.add(new THREE.AmbientLight(0xffffff,.8));
      const light=new THREE.DirectionalLight(0xffffff,2);light.position.set(3,7,9);scene.add(light);
      const walls=new THREE.Group();scene.add(walls);
      const capillary=kind==='capillary',radius=capillary?.92:1.9;
      const shell=(r,color,opacity)=>{
        const geometry=new THREE.CylinderGeometry(r,r,10,isSvg?28:56,1,true,view==='inside'?0:Math.PI*.38,view==='inside'?Math.PI*2:Math.PI*1.24);
        const material=new THREE.MeshLambertMaterial({color,side:THREE.DoubleSide,transparent:true,opacity,depthWrite:false});
        const mesh=new THREE.Mesh(geometry,material);mesh.rotation.z=Math.PI/2;walls.add(mesh);
      };
      if(!capillary){shell(kind==='artery'?2.4:2.14,kind==='artery'?'#aa798d':'#7896b4',.92);shell(kind==='artery'?2.22:2.02,kind==='artery'?'#d3a0ac':'#9bb1ce',.9);}
      shell(radius,capillary?'#bb929f':'#e0c2c8',view==='inside'?.93:.77);
      const movers=[],selectable=[];
      const profile=[new THREE.Vector2(0,.065),new THREE.Vector2(.14,.075),new THREE.Vector2(.29,.15),new THREE.Vector2(.43,.18),new THREE.Vector2(.5,.08),new THREE.Vector2(.5,-.08),new THREE.Vector2(.43,-.18),new THREE.Vector2(.29,-.15),new THREE.Vector2(.14,-.075),new THREE.Vector2(0,-.065)];
      const rbcGeometry=new THREE.LatheGeometry(profile,isSvg?10:24);
      const sphere=new THREE.SphereGeometry(1,isSvg?8:20,isSvg?5:14);
      for(let i=0;i<(capillary?11:24);i++){
        const cellType=i===3?'leukocyte':i%9===0?'platelet':'erythrocyte';
        const group=new THREE.Group();group.userData.cellType=cellType;
        let mesh;
        if(cellType==='erythrocyte'){
          mesh=new THREE.Mesh(rbcGeometry,new THREE.MeshLambertMaterial({color:kind==='vein'?'#a83859':'#d65b6b',side:THREE.DoubleSide}));
          mesh.rotation.set(.6+(i%3)*.5,.2,.8);group.add(mesh);
        }else if(cellType==='leukocyte'){
          mesh=new THREE.Mesh(sphere,new THREE.MeshLambertMaterial({color:'#c7bae7'}));mesh.scale.setScalar(.62);group.add(mesh);
          const nucleus=new THREE.Mesh(sphere,new THREE.MeshLambertMaterial({color:'#75669b'}));nucleus.scale.set(.32,.3,.24);nucleus.position.z=.43;group.add(nucleus);
        }else{
          mesh=new THREE.Mesh(sphere,new THREE.MeshLambertMaterial({color:'#b699d7'}));mesh.scale.set(.2,.12,.17);group.add(mesh);
        }
        group.position.set(-4.7+i*9.4/(capillary?11:24),capillary?Math.sin(i*2)*.1:Math.sin(i*2.4)*1.04,capillary?Math.cos(i)*.1:Math.cos(i*1.7)*.9);
        group.traverse(o=>{if(o.isMesh){o.userData.cellType=cellType;selectable.push(o)}});
        scene.add(group);movers.push({group,phase:i,cellType});
      }
      const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();let pointerStart=null;
      const down=e=>{pointerStart=[e.clientX,e.clientY]};
      const pick=e=>{if(!pointerStart||Math.hypot(e.clientX-pointerStart[0],e.clientY-pointerStart[1])>6)return;const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(selectable);if(hits[0])live.current.onSelect(hits[0].object.userData.cellType)};
      renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointerup',pick);
      const resize=()=>{const width=el.clientWidth,height=el.clientHeight;renderer.setSize(width,height);camera.aspect=width/height;camera.updateProjectionMatrix();renderer.render(scene,camera)};
      const observer=new ResizeObserver(resize);observer.observe(el);resize();
      let frame,last=performance.now(),lastPaint=0;
      const animate=now=>{
        if(stopped)return;frame=requestAnimationFrame(animate);
        const dt=Math.min((now-last)/1000,.05);last=now;
        walls.visible=live.current.showWall;
        if(live.current.playing&&!document.hidden){for(const {group,phase,cellType} of movers){group.position.x+=dt*live.current.speed*(capillary?.55:1.05);if(group.position.x>5)group.position.x=-5;if(cellType==='erythrocyte')group.rotation.x+=dt*.13*(phase%2?1:-1);}}
        controls.update();
        if(!document.hidden&&now-lastPaint>(isSvg?80:30)){renderer.render(scene,camera);lastPaint=now;}
      };
      frame=requestAnimationFrame(animate);setStatus(isSvg?'svg':'webgl');
      dispose=()=>{cancelAnimationFrame(frame);observer.disconnect();controls.dispose();renderer.domElement.removeEventListener('pointerdown',down);renderer.domElement.removeEventListener('pointerup',pick);const geometries=new Set(),materials=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)materials.add(o.material)});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());renderer.dispose?.();renderer.domElement.remove()};
    })().catch(()=>{if(!stopped)setStatus('error')});
    return()=>{stopped=true;dispose()};
  },[kind,view,resetKey]);
  return <div className="vessel-scene" ref={host} role="img" aria-label={`Mô hình 3D ${kind==='artery'?'động mạch':kind==='vein'?'tĩnh mạch':'mao mạch'}, ${view==='inside'?'góc nhìn trong lòng mạch':'mặt cắt mở'}. Dùng các nút bên dưới để chọn tế bào.`}>{status==='loading'&&<span className="scene-message">Đang mở thế giới vi mô…</span>}{status==='error'&&<span className="scene-message">Mô hình chưa tải được. Bạn vẫn có thể khám phá kiến thức bằng các nút bên dưới.</span>}</div>;
}
