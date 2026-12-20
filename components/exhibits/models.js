// Stylised atlas models, not measured reconstructions of the SEM photographs.
export function buildSpecimen(T, index){
  const specimen=new T.Group();
  const {sin,cos,PI}=Math, circle=PI*2;
  const materials=new Map();
  const grain=new Uint8Array(128*128);
  let seed=108;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<grain.length;i++)grain[i]=Math.floor(rand()*255);
  const bump=new T.DataTexture(grain,128,128,T.RedFormat);
  bump.wrapS=bump.wrapT=T.RepeatWrapping;bump.repeat.set(3,2);bump.needsUpdate=true;
  function coat(color){
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({
      color,roughness:.43,metalness:.08,bumpMap:bump,bumpScale:.016
    }));
    return materials.get(color);
  }
  const unit=new T.SphereGeometry(1,24,18);
  function add(g,material,x=0,y=0,z=0,parent=specimen){
    const obj=new T.Mesh(g,typeof material==='string'?coat(material):material);
    obj.position.set(x,y,z);parent.add(obj);return obj;
  }
  function orb([x,y,z],r,color,parent){
    const b=add(unit,color,x,y,z,parent);b.scale.setScalar(r);return b;
  }
  function bond(a,b,r,color,parent){
    const A=new T.Vector3(...a),B=new T.Vector3(...b);
    const link=add(new T.CylinderGeometry(r,r,A.distanceTo(B),12),color,0,0,0,parent);
    link.position.copy(A).lerp(B,.5);
    link.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());
  }
  function tube(path,r,color,parent){
    const spline=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)));
    return add(new T.TubeGeometry(spline,path.length*4,r,7,false),color,0,0,0,parent);
  }
  function cell(x,y,z,size,a,b){
    const g=new T.SphereGeometry(1,88,64);
    const v=g.attributes.position;
    for(let i=0;i<v.count;i++){
      const h=v.getY(i), r2=v.getX(i)**2+v.getZ(i)**2;
      v.setY(i,h*(.15+.83*r2-.34*r2*r2));
    }
    g.computeVertexNormals();
    const disc=add(g,'#f3314a',x,y,z);disc.scale.setScalar(size);disc.rotation.set(a,b,.34);
    return disc;
  }
  if(index===0||index===5){
    cell(-.15,.06,.35,1.23,.86,.28);
    cell(1.46,-.95,.15,.58,.4,1.1);
    cell(-1.38,.99,-.44,.56,-.8,.85);
    cell(1.18,1.07,-.95,.48,-.35,-.5);
    cell(-1.5,-1.16,-.12,.35,.96,-.36);
    if(index===5){
      for(let i=0;i<23;i++){
        const phase=i*.84;
        const path=Array.from({length:9},(_,k)=>{
          const x=(k-4)*.51, y=.15*sin(k+phase)+1.37*sin(phase);
          return [x*cos(phase)-y*sin(phase), x*sin(phase)+y*cos(phase),.83*cos(phase)+.15*sin(k*.9)];
        });
        tube(path,.012+rand()*.018,'#ffc27b');
      }
    }
  }else if(index===1){
    const ring=Array.from({length:6},(_,i)=>[cos(i*PI/3),sin(i*PI/3),.28*(-1)**i]);
    ring.forEach((p,i)=>{
      const q=[p[0]*1.66,p[1]*1.66,p[2]*2.7];
      orb(p,.34,i===3?'#ff7372':'#0bd2b9');
      bond(p,ring[(i+1)%6],.092,'#bafff5');
      orb(q,.22,i%2?'#ffe1a1':'#e8f4ff');
      bond(p,q,.07,'#91b7ed');
    });
  }else if(index===2){
    for(const [x,y,z,s,a] of [[0,0,.33,1,-.84],[-1.35,.83,-.7,.6,.75],[1.4,-.71,-.5,.67,.45]]){
      const group=new T.Group();specimen.add(group);group.position.set(x,y,z);
      group.rotation.z=a;group.scale.setScalar(s);
      add(new T.CapsuleGeometry(.48,1.62,16,40),'#08c2a5',0,0,0,group);
      for(let i=0;i<55;i++){
        const a=rand()*circle,y=rand()*1.68-.84;
        const f=(r,h)=>[r*cos(a),y+h,r*sin(a)];
        tube([f(.46,0),f(.54,.04),f(.61,.02),f(.66,.09)],.009,'#80fddd',group);
      }
      for(let i=0;i<3;i++)tube(Array.from({length:16},(_,j)=>[.22*sin(i*2+j*.67),-1-j*.072,.23*cos(i+j*.68)]),.018,'#60ddb6',group);
    }
  }else if(index===3){
    const shell=new T.MeshPhongMaterial({color:'#b9e074',transparent:true,opacity:.34,shininess:65,side:T.DoubleSide,depthWrite:false});
    orb([0,0,0],1,shell).scale.set(1.24,1.73,1.22);
    orb([0,0,0],1,shell).scale.set(1.14,1.63,1.12);
    for(let i=0;i<8;i++)orb([.45*cos(i*2.4),.96-i*.27,.42*sin(i*2.4)],.47,i%2?'#fac279':'#a6d15c');
  }else if(index===4){
    for(const [x,y,z,s,a] of [[0,0,0,1,.17],[-1.5,.05,-.85,.49,.8],[1.46,-.43,-.7,.55,-.5]]){
      const group=new T.Group();group.position.set(x,y,z);group.rotation.z=a;group.scale.setScalar(s);specimen.add(group);
      for(const k of [1,-1]){
        for(let j=0;j<3;j++)orb([.145*k,-.22-.43*j,0],.21,'#9e7dff',group).scale.set(.14,.32,.19);
        for(let j=0;j<2;j++)for(let m=0;m<2;m++){
          const part=orb([k*(.30+j*.36+m*.23),.31+j*.46-m*.18,0],.23,j?'#ffb057':m?'#51efe0':'#a28bff',group);
          part.scale.set(.15,.33,.18);part.rotation.z=-k*.65;
        }
      }
    }
  }else if(index===6){
    for(let i=0;i<32;i++){
      const a=i*.29,x=.71*cos(a),z=.71*sin(a),y=i*.115-1.8;
      for(const k of [1,-1]){
        orb([x*k,y,z*k],.154,k>0?'#0de6ce':'#9575ff');
        if(!(i%2))bond([0,y,0],[x*k,y,z*k],.056,k>0?'#f9a56d':'#bbeeff');
      }
    }
  }else{
    for(let i=0;i<15;i++){
      const t=i/15*circle,r=1.16+.07*sin(3*t);
      const p=[r*cos(t),r*sin(t),.15*sin(4*t)];
      const b=orb(p,.36,i%2?'#f283ba':'#c784e7');b.scale.set(.59,.31,.4);b.rotation.z=t;
      orb([p[0]*1.08,p[1]*1.08,p[2]+.345],.17,'#7b339b');
    }
  }
  return {specimen,dispose(){
    const geo=new Set();
    specimen.traverse(o=>{if(o.geometry)geo.add(o.geometry);if(o.material)materials.set(o.material.uuid,o.material)});
    geo.add(unit);geo.forEach(g=>g.dispose());new Set(materials.values()).forEach(m=>m.dispose());bump.dispose();
  }};
}
