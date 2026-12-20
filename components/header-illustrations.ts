// Decorative vignettes for the atlas. Coordinates are in a 400 × 210 viewport.
type Ink = string | CanvasGradient;
const {PI, sin, cos} = Math;
const tau=2*PI;
export function paintHeader(c:CanvasRenderingContext2D,section:string,t:number,tint:string,dx=0,dy=0){
  function at(x:number,y:number,angle:number,scale:number,paint:()=>void){
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(scale,scale); paint(); c.restore();
  }
  function gradient(g:CanvasGradient,...stops:string[]){
    stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s)); return g;
  }
  function oval(x:number,y:number,w:number,h:number,ink:Ink,angle=0){
    c.beginPath(); c.ellipse(x,y,w,h,angle,0,tau); c.fillStyle=ink;c.fill();
  }
  function line(path:number[][],ink:Ink,width:number){
    c.beginPath();
    path.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.lineWidth=width;c.strokeStyle=ink;c.stroke();
  }
  function bead(x:number,y:number,r:number,color:string){
    oval(x,y,r,r,gradient(c.createRadialGradient(x-r*.32,y-r*.43,0,x,y,r),'#fff',color,'#16384d99',color));
  }
  function box(x:number,y:number,w:number,h:number,r:number,ink:Ink){
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=ink;c.fill();
  }
  function redCell(){
    oval(0,4,44,28,'#8f1637');
    oval(0,0,44,28,gradient(c.createRadialGradient(-10,-6,1,0,0,45),'#ff8c82','#ee4557','#b7133b'));
    oval(0,0,24,14,gradient(c.createLinearGradient(0,-15,0,15),'#8d0c2f','#ce1939','#ff7976'));
    oval(-23,-17,11,2,'#ffd3bb99',-.32);
  }
  function blood(clot:boolean){
    if(clot){
      for(let j=0;j<4;j++)for(let i=0;i<9;i++){
        const x=32+i*40+(j%2)*19, y=32+j*48+6*sin(i+.5*t);
        if(i<8)line([[x,y],[x+40,y+6*(sin(i+1+.5*t)-sin(i+.5*t))]],'#d5744655',2);
        if(j<3)line([[x-19,y+48],[x,y],[x+19,y+48]],'#e79b59aa',2);
        if((i+j)%3===0)bead(x,y,5+sin(i+t),'#ffc56b');
      }
    }
    const cells=[[76,58,-.4,.66],[294,49,.56,.52],[326,141,-.9,.86],[117,164,.42,.48],[197,104,.35,1.46]];
    cells.forEach(([x,y,a,s],i)=>at(x+sin(t*.61+i)*12,y+cos(t*.84+2*i)*10,a+.25*sin(t*.68+i),s,redCell));
  }
  function bacteria(){
    [[81,67,.8,.7],[311,137,-.5,.8],[270,40,.28,.5],[173,113,-.64,1.26]].forEach(([x,y,a,s],j)=>{
      at(x+9*sin(.9*t+j),y+8*cos(t*.7+j),a+.19*sin(.69*t+j),s,()=>{
        for(let k=0;k<3;k++){
          line(Array.from({length:26},(_,i)=>[40+i*2.1,(k-1)*10+7*sin(i*.28+t*2+k)]),'#078795ab',1.5);
        }
        for(let i=-30;i<=30;i+=8)line([[i-3,-28],[i,-20],[i,20],[i+3,28]],'#007c8899',2);
        box(-54,-22,108,44,22,gradient(c.createLinearGradient(0,-23,0,23),'#92ffec','#06b8b8','#017591','#054c75'));
        for(let i=0;i<14;i++)oval(-38+i*5.5,sin(5*i)*11,2.5,2,'#aaffef99');
        line([[-34,-14],[23,-14]],'#ffffff88',3);
      });
    });
  }
  function chemistry(){
    at(198,104,-.10+.07*sin(t),1,()=>{
      const glass=gradient(c.createLinearGradient(-65,0,65,0),'#00969088','#edffff','#92e8e3aa','#fff','#05878599');
      c.beginPath();c.moveTo(-19,-79);c.lineTo(-19,-23);c.lineTo(-68,59);
      c.quadraticCurveTo(-79,80,-56,80);c.lineTo(56,80);c.quadraticCurveTo(79,80,68,59);
      c.lineTo(19,-23);c.lineTo(19,-79);c.closePath();c.fillStyle=glass;c.fill();
      c.strokeStyle='#3eaaa9';c.lineWidth=2;c.stroke();c.save();c.clip();
      c.beginPath();c.moveTo(-80,91);
      for(let x=-80;x<=80;x+=4)c.lineTo(x,14+5*sin(x*.066+2*t));
      c.lineTo(80,91);c.fillStyle=gradient(c.createLinearGradient(0,9,0,85),'#4ce6cf','#03bdb6','#006a7b');c.fill();
      for(let i=0;i<13;i++)oval(38*cos(i*8),80-(t*19+i*21)%77,2+i%4,2+i%4,'#c1fff9a8');
      line([[-9,-69],[-9,-20],[-51,57]],'#ffffffaa',5);
      for(let i=0;i<4;i++)line([[22+i*8,5+i*14],[33+i*8,5+i*14]],'#fff',2);
      c.restore();box(-26,-85,52,10,5,'#51c3c6');box(-23,-84,41,3,2,'white');
    });
    for(let j=0;j<2;j++)at(76+j*237,110+22*sin(t+j),t*.26+j,.8,()=>{
      for(let i=0;i<3;i++){
        const x=39*cos(i*2.1),y=39*sin(i*2.1);
        line([[0,0],[x,y]],'#61afae',5);bead(x,y,10,'#76e7dc');
      }
      bead(0,0,18,'#13abaf');
    });
  }
  function antibody(){
    for(const sign of [-1,1]){
      const path=[[sign*6,45],[sign*6,0],[sign*35,-37]];
      line(path,'#43288f',12);line(path,'#9878ed',8);
      line([[sign*21,-1],[sign*45,-30]],'#6850cb',9);
      line([[sign*34,-36],[sign*40,-43]],'#ffab6b',12);
      line([[sign*46,-29],[sign*51,-36]],'#ffd08f',9);
    }
  }
  function slides(){
    for(let i=2;i>=0;i--){
      at(196,79+i*26+sin(t*1.1+i)*6,-.29,1,()=>{
        c.transform(1,0,.64,.67,0,0);
        box(-98,-50,196,104,8,'#703285aa');
        box(-98,-55,196,104,8,gradient(c.createLinearGradient(-98,-55,98,45),'#fff','#f3dafa','#b598d8','#fff'));
        box(-88,-46,41,86,3,'#ffffffcb');
        for(let k=0;k<7;k++)box(-82+4*k,-34,1+k%3,52,0,'#774b78');
        for(let j=0;j<98;j++){
          const x=17+cos(2.4*j)*Math.sqrt(j)*5,y=sin(2.4*j)*Math.sqrt(j)*3.2;
          oval(x,y,7,6,j%4?'#de80adab':'#83259690');
          oval(x-1,y,3,2,'#671e88af');
        }
        box(-32,-38,105,74,4,'#ffffff30');
      });
    }
  }
  function helix(){
    at(200,104,-.33,1,()=>{
      const atoms=[];
      for(let i=-15;i<=15;i++){
        const a=t*.82+i*.32,x=i*10;
        const y=48*cos(a), z=sin(a);
        if(i%2===0){
          line([[x,-y],[x,y]],'#4a89c899',5);
          bead(x,0,4,'#ffa86a');
        }
        for(const k of [-1,1])atoms.push({x,y:y*k,z:z*k,color:k>0?'#4e7ae7':'#02b7bc'});
      }
      for(const p of atoms.sort((a,b)=>a.z-b.z))bead(p.x,p.y,8+2*p.z,p.color);
    });
  }
  function parasite(){
    at(200,108,-.22,1,()=>{
      const curve=Array.from({length:96},(_,i)=>[(i-48)*3,42*sin(i*.124-t*.88)]);
      line(curve,'#466328',21);line(curve,'#99bd4c',17);
      line(curve.map(([x,y])=>[x-2,y-4]),'#e2f9a7',4);
      curve.forEach(([x,y],i)=>{if(i%3===0)oval(x,y,2,6,'#4d782744',-.9*cos(i*.124-t*.88))});
    });
    for(let i=0;i<4;i++)at(69+80*i,102+(i%2?1:-1)*58+6*cos(i+t),i+t*.13,.75,()=>{
      oval(0,0,21,27,'#7d9347');oval(0,0,17,23,'#faffda');bead(0,0,12,'#baca73');
    });
  }
  function trace(){
    const points=Array.from({length:90},(_,i)=>[22+i*4,104+36*sin(i*.145-t)+19*cos(i*.28+t*.72)]);
    for(let i=0;i<3;i++)line([[20,44+60*i],[376,44+60*i]],'#659a9a40',1);
    line(points,tint,4);
    points.forEach(([x,y],i)=>{if(i%9===3)bead(x,y,9,tint)});
  }
  function constellation(){
    at(200,105,0,1,()=>{
      for(let i=0;i<3;i++){
        at(0,0,i*.92-.95+.07*sin(t),1,()=>{
          c.beginPath();c.ellipse(0,0,105,36,0,0,tau);c.lineWidth=1.8;c.strokeStyle=tint+'77';c.stroke();
          const a=i*2.1+t*(.68+i*.14);bead(105*cos(a),36*sin(a),9+3*cos(a),tint);
        });
      }
      bead(0,0,33+2*sin(t),tint);
    });
  }
  c.save();c.lineJoin='round';c.lineCap='round';
  for(let i=1;i<=35;i++){
    const x=40+(i*97)%310+sin(i+t*.56)*16-dx*10;
    const y=24+(i*73)%158+cos(i+t*.67)*15-dy*8;
    oval(x,y,i%6+1,i%6+1,i%2?'#ffffffc0':tint+'24');
  }
  c.translate(dx*10,dy*7);
  switch(section){
    case 'huyet-hoc':case 'mach-mau':blood(false);break;
    case 'dong-mau':blood(true);break;
    case 'sinh-hoa':case 'ong-mau':chemistry();break;
    case 'vi-sinh':bacteria();break;
    case 'ky-sinh-trung':parasite();break;
    case 'mien-dich':
      [[78,85,-.43,.7],[315,122,.62,.9],[204,102,.12,1.42]].forEach(([x,y,a,s],i)=>
        at(x+8*sin(i+t*.6),y+10*cos(i+t*.8),a+.16*cos(t+i),s,antibody));
      break;
    case 'sinh-hoc-phan-tu':helix();break;
    case 'giai-phau-benh':case 'kinh-hien-vi':case 'thu-vien':slides();break;
    case 'cong-cu':case 'hang-qc':case 'tu-dong-hoa-roche':trace();break;
    default:constellation();
  }
  c.restore();
}
