import Atlas from '@/components/atlas';
import {cells,microbes,equipment,articles} from '@/lib/atlas-data';
import {notFound} from 'next/navigation';
function getItem(section:string,item:string){return(section==='huyet-hoc'?cells:section==='vi-sinh'?microbes:section==='thiet-bi'?equipment:section==='thu-vien'?articles:[]).find(r=>r.id===item)}
export async function generateMetadata({params}:{params:Promise<{section:string;item:string}>}){const{section,item}=await params;const record=getItem(section,item);return{title:`${record?.title||'Khám phá'} — Bách Hoá Xét Nghiệm`,description:record?.summary}}
export default async function Detail({params}:{params:Promise<{section:string;item:string}>}){const{section,item}=await params;if(!getItem(section,item))notFound();return <Atlas section={section} itemId={item}/>}
