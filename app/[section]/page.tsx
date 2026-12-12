import Atlas from '@/components/atlas';
import {sectionNames} from '@/lib/atlas-data';
import {notFound} from 'next/navigation';
export async function generateMetadata({params}:{params:Promise<{section:string}>}){const {section}=await params;return {title:`${sectionNames[section]||'Khám phá'} — Bách Hoá Xét Nghiệm`}}
export default async function Section({params}:{params:Promise<{section:string}>}){const {section}=await params;if(!sectionNames[section])notFound();return <Atlas section={section}/>}
