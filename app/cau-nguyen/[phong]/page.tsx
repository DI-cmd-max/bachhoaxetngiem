import {notFound} from 'next/navigation';
import PrayerRoomView from '@/components/prayer-room';
import {isPrayerRoom, prayerRoomIds, prayerRooms} from '@/lib/prayers';
import {prayersConfigured} from '@/lib/prayers-server';
export const dynamic = 'force-dynamic';
export function generateStaticParams() { return prayerRoomIds.map(phong => ({phong})); }
export async function generateMetadata({params}: {params: Promise<{phong: string}>}) {
  const {phong} = await params;
  if (!isPrayerRoom(phong)) return {};
  return {title: `${prayerRooms[phong].name} — Bách Hoá Xét Nghiệm`, description: prayerRooms[phong].intro};
}
export default async function Room({params}: {params: Promise<{phong: string}>}) {
  const {phong} = await params;
  if (!isPrayerRoom(phong)) notFound();
  return <PrayerRoomView room={phong} enabled={prayersConfigured()}/>;
}
