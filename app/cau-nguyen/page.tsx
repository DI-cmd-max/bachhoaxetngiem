import Link from 'next/link';
import SiteHeader from '@/components/site-header';
import {prayerRoomIds, prayerRooms} from '@/lib/prayers';
export const metadata = {title: 'Phòng cầu nguyện — Bách Hoá Xét Nghiệm', description: 'Ba căn phòng nhỏ để thắp nhang, thắp nến và gửi lời nguyện: Phật giáo, Công giáo và phòng tĩnh lặng cho mọi người.'};
const icons = {
  'phat-giao': <svg viewBox="0 0 200 110" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="5" strokeLinejoin="round"><path d="M100 18c16 18 18 46 0 74-18-28-16-56 0-74Z"/><path d="M100 92c-6-26-24-44-50-48 2 26 22 44 50 48Z"/><path d="M100 92c6-26 24-44 50-48-2 26-22 44-50 48Z"/></g></svg>,
  'cong-giao': <svg viewBox="0 0 80 120" aria-hidden="true"><path d="M40 8v104M14 38h52" stroke="currentColor" strokeWidth="9" strokeLinecap="round"/></svg>,
  'tinh-lang': <svg viewBox="0 0 80 110" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="5" strokeLinejoin="round"><path d="M22 30h36l-4 56H26Z"/><path d="M30 30c0-10 20-10 20 0M40 86v14"/></g></svg>,
};
export default function PrayerLobby() {
  return <>
    <SiteHeader/>
    <main id="main" className="pr-lobby">
      <section className="wrap pr-lobby-head">
        <p className="pr-greeting">Một phút lặng giữa những ca trực</p>
        <h1>Phòng cầu nguyện</h1>
        <p>Ở phòng xét nghiệm, sau mỗi ống máu là một con người và một gia đình đang chờ. Nơi đây là ba căn phòng nhỏ để bạn thắp nhang, thắp nến và gửi một lời nguyện, theo tín ngưỡng của bạn hoặc không theo tín ngưỡng nào.</p>
      </section>
      <div className="wrap pr-rooms">
        {prayerRoomIds.map(id => <Link key={id} href={'/cau-nguyen/' + id} className={'pr-room-card pr-' + id}>
          <span className="pr-room-icon">{icons[id]}</span>
          <strong>{prayerRooms[id].name}</strong>
          <em>{prayerRooms[id].greeting}</em>
          <span>{prayerRooms[id].intro}</span>
          <b>{prayerRooms[id].action} →</b>
        </Link>)}
      </div>
      <p className="wrap pr-disclaimer">Mọi lời nguyện được xem qua trước khi hiện công khai. Xin đừng ghi thông tin cá nhân hay kết quả xét nghiệm của người khác.</p>
    </main>
  </>;
}
