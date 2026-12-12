import PrayerAdmin from '@/components/prayer-admin';
import {feedbackModerator} from '@/lib/feedback-server';
export const dynamic = 'force-dynamic';
export const metadata = {title: 'Duyệt lời nguyện — Bách Hoá Xét Nghiệm', robots: {index: false, follow: false}};
export default async function PrayerAdminPage() { return <PrayerAdmin signedInModerator={await feedbackModerator()}/>; }
