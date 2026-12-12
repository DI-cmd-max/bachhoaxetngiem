import { SignOutButton } from '@clerk/nextjs';
import { getCurrentUser } from '@/lib/site-auth';
import ContributionHub from '@/components/contribution-hub';
import { contributionsConfigured, moderator } from '@/lib/contributions-server';
import { instrumentRecords } from '@/lib/knowledge-data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Gửi ảnh và bài viết — Bách Hoá Xét Nghiệm' };
export default async function Contributions({ searchParams }: { searchParams: Promise<{ may?: string; loai?: string }> }) {
  const user = await getCurrentUser(); const params = await searchParams;
  const instrument = instrumentRecords.some(item => item.id === params.may) ? params.may : '';
  return <ContributionHub viewer={user ? { name: user.fullName || '', canReview: moderator(user) } : null} initialInstrument={instrument} enabled={contributionsConfigured()} initialType={params.loai==='bai-viet'?'article':'image'} authAction={user?<SignOutButton redirectUrl="/dong-gop"><button type="button">Đăng xuất</button></SignOutButton>:undefined}/>;
}
