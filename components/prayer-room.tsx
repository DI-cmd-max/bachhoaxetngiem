'use client';
import SiteHeader from '@/components/site-header';
import Link from 'next/link';
import {useCallback, useEffect, useRef, useState, useSyncExternalStore, type FormEvent} from 'react';
import {CheckCircle2, LoaderCircle, Send, Volume2, VolumeX} from 'lucide-react';
import {Confession, WishChips, WoodenFish} from '@/components/prayer-corners';
import {PRAYER_MAX, PRAYER_NAME_MAX, prayerProblem, prayerRoomIds, prayerRooms, type PrayerRoom, type RoomSnapshot} from '@/lib/prayers';

const SCENE_MAX: Record<PrayerRoom, number> = {'phat-giao': 15, 'cong-giao': 28, 'tinh-lang': 14};

/** Gentle synthesized sounds: a temple bell for the Buddhist room, a soft chime elsewhere. */
function ring(room: PrayerRoom) {
  const Context = window.AudioContext || (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
  if (!Context) return;
  const ctx = new Context(), now = ctx.currentTime;
  const partials = room === 'phat-giao' ? [[196, .5, 5.5], [541, .22, 3.2], [1058, .1, 1.8]] : [[659, .28, 2.6], [988, .16, 2], [1319, .07, 1.4]];
  for (const [frequency, gain, decay] of partials) {
    const osc = ctx.createOscillator(), amp = ctx.createGain();
    osc.type = 'sine'; osc.frequency.value = frequency;
    amp.gain.setValueAtTime(0.0001, now); amp.gain.exponentialRampToValueAtTime(gain, now + 0.02); amp.gain.exponentialRampToValueAtTime(0.0001, now + decay);
    osc.connect(amp).connect(ctx.destination); osc.start(now); osc.stop(now + decay + 0.1);
  }
  setTimeout(() => ctx.close(), 6500);
}

function subscribeSound(callback: () => void) {
  window.addEventListener('pr-sound', callback); window.addEventListener('storage', callback);
  return () => { window.removeEventListener('pr-sound', callback); window.removeEventListener('storage', callback); };
}

function Scene({room, lit, fresh}: {room: PrayerRoom; lit: number; fresh: number}) {
  const count = Math.min(lit, SCENE_MAX[room]);
  const items = Array.from({length: SCENE_MAX[room]}, (_, index) => index);
  if (room === 'phat-giao') return <div className="pr-scene pr-scene-buddhist" aria-hidden="true">
    <div className="pr-halo"/>
    <svg className="pr-lotus" viewBox="0 0 200 110"><g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round"><path d="M100 18c16 18 18 46 0 74-18-28-16-56 0-74Z"/><path d="M100 92c-6-26-24-44-50-48 2 26 22 44 50 48Z"/><path d="M100 92c6-26 24-44 50-48-2 26-22 44-50 48Z"/><path d="M100 92c-18-14-44-18-72-10 16 16 44 20 72 10Z"/><path d="M100 92c18-14 44-18 72-10-16 16-44 20-72 10Z"/><path d="M40 100h120"/></g></svg>
    <div className="pr-bowl"><div className="pr-sticks">{items.map(index => <span key={index} className={'pr-stick' + (index < count ? ' is-lit' : '') + (index === count - 1 && fresh ? ' is-fresh' : '')} style={{['--i' as string]: index}}><i/><b/></span>)}</div></div>
  </div>;
  if (room === 'cong-giao') return <div className="pr-scene pr-scene-catholic" aria-hidden="true">
    <svg className="pr-cross" viewBox="0 0 80 120"><path d="M40 8v104M14 38h52" stroke="currentColor" strokeWidth="7" strokeLinecap="round"/></svg>
    <div className="pr-rack">{items.map(index => <span key={index} className={'pr-candle' + (index < count ? ' is-lit' : '') + (index === count - 1 && fresh ? ' is-fresh' : '')} style={{['--i' as string]: index}}><i/></span>)}</div>
  </div>;
  return <div className="pr-scene pr-scene-quiet" aria-hidden="true">
    <div className="pr-stars"/>
    {items.slice(0, count).map(index => <span key={index + '-' + (index === count - 1 ? fresh : 0)} className={'pr-lantern' + (index === count - 1 && fresh ? ' is-fresh' : '')} style={{['--i' as string]: index, left: `${8 + (index * 37) % 82}%`, bottom: `${60 + (index * 71) % 240}px`}}/>)}
    <div className="pr-water"/>
  </div>;
}

export default function PrayerRoomView({room, enabled}: {room: PrayerRoom; enabled: boolean}) {
  const info = prayerRooms[room];
  const [data, setData] = useState<RoomSnapshot | null>(null), [loadError, setLoadError] = useState('');
  const [lighting, setLighting] = useState(false), [fresh, setFresh] = useState(0), [notice, setNotice] = useState('');
  const sound = useSyncExternalStore(subscribeSound, () => localStorage.getItem('pr-sound') !== 'off', () => true);
  const [name, setName] = useState(''), [message, setMessage] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState(''), [sent, setSent] = useState(false);
  const pending = useRef<{payload: string; id: string} | null>(null);

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/cau-nguyen?phong=' + room, {cache: 'no-store'}), body = await response.json();
      if (!response.ok) throw new Error(body.error || 'Chưa tải được phòng.');
      setData(body); setLoadError('');
    } catch (problem) { setLoadError(problem instanceof Error ? problem.message : 'Chưa tải được phòng.'); }
  }, [room]);
  useEffect(() => {
    if (!enabled) return;
    load(); const timer = setInterval(load, 30000); return () => clearInterval(timer);
  }, [enabled, load]);

  async function light() {
    if (lighting || !enabled) return;
    setLighting(true); setNotice('');
    try {
      const response = await fetch('/api/cau-nguyen/thap', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({room})}), body = await response.json();
      if (!response.ok) throw new Error(body.error || 'Chưa thắp được.');
      setData(previous => previous ? {...previous, litToday: body.litToday, litTotal: previous.litTotal + 1} : previous);
      setFresh(Date.now()); setNotice(info.done);
      if (sound) ring(room);
    } catch (problem) { setNotice(problem instanceof Error ? problem.message : 'Chưa thắp được.'); }
    finally { setLighting(false); }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy || !enabled) return;
    const payload = {room, name: name.trim(), message: message.replace(/\s+/g, ' ').trim(), website: String(new FormData(event.currentTarget).get('website') || '')};
    const problem = prayerProblem(payload.message, payload.name);
    if (problem) { setError(problem); return; }
    const serialized = JSON.stringify(payload);
    if (pending.current?.payload !== serialized) pending.current = {payload: serialized, id: crypto.randomUUID()};
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/cau-nguyen', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({...payload, id: pending.current.id})}), body = await response.json();
      if (!response.ok) throw new Error(body.error || 'Chưa gửi được lời nguyện.');
      setSent(true); setMessage(''); pending.current = null;
    } catch (problem) { setError(problem instanceof Error ? problem.message : 'Chưa gửi được lời nguyện.'); }
    finally { setBusy(false); }
  }

  function toggleSound() { localStorage.setItem('pr-sound', sound ? 'off' : 'on'); window.dispatchEvent(new Event('pr-sound')); }

  return <>
    <SiteHeader/>
    <main id="main" className={'pr-page pr-' + room}>
      <section className="pr-sanctuary">
        <div className="wrap pr-sanctuary-inner">
          <div className="pr-copy">
            <Link className="pr-back" href="/cau-nguyen">← Các phòng cầu nguyện</Link>
            <p className="pr-greeting">{info.greeting}</p>
            <h1>{info.name}</h1>
            <p>{info.intro}</p>
            <div className="pr-actions">
              <button type="button" className="pr-light" onClick={light} disabled={lighting || !enabled}>{lighting ? <LoaderCircle className="spin" size={20}/> : null}{info.action}</button>
              <button type="button" className="pr-sound" onClick={toggleSound} aria-pressed={sound} aria-label={sound ? 'Tắt âm thanh' : 'Bật âm thanh'}>{sound ? <Volume2 size={20}/> : <VolumeX size={20}/>}</button>
            </div>
            <p className="pr-count" aria-live="polite">{!enabled ? 'Phòng đang được chuẩn bị, bạn quay lại sau ít phút nhé.' : notice || (data ? `Hôm nay đã có ${data.litToday.toLocaleString('vi-VN')} ${info.offering} được thắp.` : loadError || 'Đang mở cửa phòng…')}</p>
          </div>
          <Scene room={room} lit={data?.litToday ?? 0} fresh={fresh}/>
        </div>
      </section>

      {room !== 'tinh-lang' && <div className="wrap">{room === 'phat-giao' ? <WoodenFish sound={sound}/> : <Confession/>}</div>}

      <div className="wrap pr-body">
        <section className="pr-form-card" aria-labelledby="pr-form-title">
          <h2 id="pr-form-title">Gửi một lời nguyện</h2>
          {sent ? <div className="pr-sent" role="status"><CheckCircle2 size={36}/><p><strong>Lời nguyện của bạn đã được gửi.</strong> Lời nguyện sẽ hiện trên bức tường sau khi được xem qua, thường trong ngày.</p><button type="button" onClick={() => setSent(false)}>Viết thêm một lời nguyện</button></div> :
          <form onSubmit={submit} noValidate>
            <WishChips room={room} message={message} setMessage={setMessage}/>
            <label htmlFor="pr-message">Lời nguyện <span>({message.length}/{PRAYER_MAX})</span></label>
            <textarea id="pr-message" value={message} maxLength={PRAYER_MAX} rows={4} placeholder={info.placeholder} onChange={event => setMessage(event.target.value)} disabled={!enabled}/>
            <label htmlFor="pr-name">Tên hiển thị <span>(không bắt buộc)</span></label>
            <input id="pr-name" value={name} maxLength={PRAYER_NAME_MAX} placeholder="Ví dụ: Một người con xa nhà" onChange={event => setName(event.target.value)} disabled={!enabled}/>
            <input className="pr-honeypot" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"/>
            <p className="pr-privacy">Vì sự riêng tư của mọi người, đừng ghi họ tên đầy đủ, số điện thoại, bệnh viện hay kết quả xét nghiệm của người khác.</p>
            {error && <p className="pr-error" role="alert">{error}</p>}
            <button type="submit" className="pr-submit" disabled={busy || !enabled}>{busy ? <LoaderCircle className="spin" size={18}/> : <Send size={18}/>}Gửi lời nguyện</button>
          </form>}
        </section>

        <section className="pr-wall" aria-labelledby="pr-wall-title">
          <h2 id="pr-wall-title">Những lời nguyện đã gửi</h2>
          {!data ? <p className="pr-empty">{loadError || (enabled ? 'Đang tải…' : 'Bức tường sẽ mở khi phòng sẵn sàng.')}</p> :
            data.prayers.length === 0 ? <p className="pr-empty">Chưa có lời nguyện nào. Bạn có thể là người đầu tiên.</p> :
            <ul>{data.prayers.map(prayer => <li key={prayer.id}><p>{prayer.message}</p><span>— {prayer.name || 'Một người ẩn danh'} · {new Date(prayer.createdAt).toLocaleDateString('vi-VN')}</span></li>)}</ul>}
        </section>
      </div>

      <nav className="wrap pr-others" aria-label="Các phòng khác">
        {prayerRoomIds.filter(id => id !== room).map(id => <Link key={id} href={'/cau-nguyen/' + id} className={'pr-other pr-' + id}><strong>{prayerRooms[id].name}</strong><span>{prayerRooms[id].greeting}</span></Link>)}
      </nav>
      <p className="wrap pr-disclaimer">Phòng cầu nguyện là góc tinh thần của cộng đồng Bách hoá xét nghiệm. Lời nguyện không thay thế cho chẩn đoán và điều trị của nhân viên y tế.</p>
    </main>
  </>;
}
