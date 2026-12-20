'use client';
import {useEffect,useRef,useState} from 'react';
import {specialties} from './specialty-navigation';
import {usePathname} from 'next/navigation';
import {ChevronDown,Menu,Microscope,Search,SquarePen,X} from 'lucide-react';

const groups = [
  {label:'Chuyên môn',links:specialties.map(({name,slug})=>[name,'/'+slug+'/'])},
  {label:'Quản lý chất lượng',links:[['Công cụ QC','/cong-cu'],['CLSI theo ứng dụng','/clsi'],['Tham khảo viết SOP','/van-ban-bo-y-te#viet-sop'],['Hãng QC · Randox, Bio-Rad…','/hang-qc']]},
  {label:'Khám phá',links:[['Kính hiển vi điện tử','/kinh-hien-vi-dien-tu/'],['Lăng kính xét nghiệm','/lang-kinh-xet-nghiem/'],['1000 câu hỏi xét nghiệm','/cau-hoi-xet-nghiem'],['Thiết bị xét nghiệm','/thiet-bi'],['Kính hiển vi ảo','/kinh-hien-vi'],['Mạch máu','/mach-mau'],['Tự động hoá Roche','/tu-dong-hoa-roche'],['Hướng dẫn ống mẫu','/ong-mau']]},
  {label:'Đóng góp',links:[['Cộng đồng chia sẻ','/dong-gop'],['Chia sẻ hình ảnh','/dong-gop?loai=anh#gui-noi-dung'],['Chia sẻ bài viết','/dong-gop?loai=bai-viet#gui-noi-dung'],['Góp ý website','/gop-y'],['Phòng cầu nguyện','/cau-nguyen'],['Live: 1 ngày ở lab','/live-xet-nghiem']]},
];
export default function SiteHeader({onSearch}:{onSearch?:()=>void}){
  const path=usePathname(),[mobile,setMobile]=useState(false),root=useRef<HTMLElement>(null),toggle=useRef<HTMLButtonElement>(null);
  const active=(href:string)=>{
    const base=href.replace(/\/$/,'');
    return !href.includes('?')&&(base===''?path==='/':path===base||path.startsWith(base+'/'));
  };
  function close(){root.current?.querySelectorAll('details[open]').forEach(node=>node.removeAttribute('open'));}
  useEffect(()=>{
    function outside(event:PointerEvent){if(!root.current?.contains(event.target as Node)){close();setMobile(false);}}
    function escape(event:KeyboardEvent){if(event.key!=='Escape')return;const opened=root.current?.querySelector<HTMLDetailsElement>('details[open]');if(opened){opened.open=false;opened.querySelector('summary')?.focus();}else if(mobile){setMobile(false);toggle.current?.focus();}}
    document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape);
    return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape);};
  },[mobile]);
  const group=(item:typeof groups[number])=><details key={item.label} className={'lab-nav-group'+(item.links.some(([,href])=>active(href))?' is-active':'')} onToggle={event=>{if(event.currentTarget.open)root.current?.querySelectorAll('details[open]').forEach(node=>{if(node!==event.currentTarget)node.removeAttribute('open');});}}>
    <summary>{item.label}<ChevronDown size={15}/></summary><div className="lab-nav-dropdown">{item.links.map(([label,href])=><a key={href} href={href} aria-current={active(href)?'page':undefined} onClick={()=>{close();setMobile(false);}}>{label}</a>)}</div>
  </details>;
  return <><a className="skip-link" href="#main">Đến nội dung chính</a><header className="lab-header" ref={root}>
    <div className="lab-header-top"><a className="lab-brand" href="/" aria-label="Bách hoá xét nghiệm — Trang chủ"><span className="lab-brand-icon"><Microscope size={25}/></span><span>Bách Hoá Xét Nghiệm<small>Kiến thức từ phòng lab, kết nối cùng bạn.</small></span></a>
      <div className="lab-header-actions">{onSearch&&<button type="button" className="lab-search" onClick={onSearch}><Search size={18}/><span>Tìm trong Bách hoá</span></button>}<a className="lab-share" href="/dong-gop#gui-noi-dung"><SquarePen size={17}/><span>Chia sẻ cùng lab</span></a><button ref={toggle} className="lab-menu-toggle" type="button" aria-label={mobile?'Đóng menu':'Mở menu'} aria-expanded={mobile} aria-controls="lab-navigation" onClick={()=>setMobile(value=>!value)}>{mobile?<X size={22}/>:<Menu size={22}/>}</button></div>
    </div>
    <nav className={'lab-navigation'+(mobile?' is-open':'')} id="lab-navigation" aria-label="Điều hướng chính"><div className="lab-nav-inner"><a className="lab-nav-link" href="/" aria-current={path==='/'?'page':undefined}>Trang chủ</a>{groups.slice(0,3).map(group)}
      <a className="lab-nav-link" href="/van-ban-bo-y-te" aria-current={active('/van-ban-bo-y-te')?'page':undefined}>Văn bản Bộ Y tế</a>
      <a className="lab-nav-link" href="/thu-vien" aria-current={active('/thu-vien')?'page':undefined}>Thư viện</a>{group(groups[3])}</div></nav>
  </header></>;
}
