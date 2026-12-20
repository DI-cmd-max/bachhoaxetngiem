'use client';
import {useEffect, useRef, useState, useSyncExternalStore, type FormEvent} from 'react';
import {labConfessions, labWishes, PRAYER_MAX, wishOpening, type PrayerRoom} from '@/lib/prayers';

const vnDay = () => new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
const readMo = () => { try { const saved = JSON.parse(localStorage.getItem('pr-mo') || '{}'); return saved.day === vnDay() ? Number(saved.n) || 0 : 0; } catch { return 0; } };
const subscribeMo = (callback: () => void) => { window.addEventListener('pr-mo', callback); window.addEventListener('storage', callback); return () => { window.removeEventListener('pr-mo', callback); window.removeEventListener('storage', callback); }; };

function audio() {
  const Context = window.AudioContext || (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
  return Context ? new Context() : null;
}

/** A hollow wooden knock: a short burst of filtered noise plus two quickly fading tones. */
function knock(ctx: AudioContext) {
  const now = ctx.currentTime;
  const noise = ctx.createBuffer(1, ctx.sampleRate * 0.04, ctx.sampleRate), data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ctx.createBufferSource(), band = ctx.createBiquadFilter(), hit = ctx.createGain();
  src.buffer = noise; band.type = 'bandpass'; band.frequency.value = 1100; band.Q.value = 6; hit.gain.value = 0.5;
  src.connect(band).connect(hit).connect(ctx.destination); src.start(now);
  for (const [f, g, d] of [[540, 0.45, 0.16], [270, 0.3, 0.22], [1180, 0.08, 0.08]]) {
    const osc = ctx.createOscillator(), amp = ctx.createGain();
    osc.frequency.setValueAtTime(f * 1.04, now); osc.frequency.exponentialRampToValueAtTime(f, now + 0.03);
    amp.gain.setValueAtTime(g, now); amp.gain.exponentialRampToValueAtTime(0.0001, now + d);
    osc.connect(amp).connect(ctx.destination); osc.start(now); osc.stop(now + d + 0.02);
  }
}

/** Buddhist room: tap the wooden fish. The count stays on this device only. */
export function WoodenFish({sound}: {sound: boolean}) {
  const count = useSyncExternalStore(subscribeMo, readMo, () => 0);
  const [hits, setHits] = useState<number[]>([]), [strike, setStrike] = useState(0);
  const ctx = useRef<AudioContext | null>(null);
  useEffect(() => () => { ctx.current?.close(); }, []);
  function tap() {
    setStrike(Date.now());
    localStorage.setItem('pr-mo', JSON.stringify({day: vnDay(), n: readMo() + 1}));
    window.dispatchEvent(new Event('pr-mo'));
    const id = Date.now() + Math.random();
    setHits(list => [...list.slice(-5), id]);
    setTimeout(() => setHits(list => list.filter(x => x !== id)), 1100);
    if (sound) { ctx.current ??= audio(); if (ctx.current) { ctx.current.resume(); knock(ctx.current); } }
  }
  return <section className="pr-corner pr-mo" aria-labelledby="pr-mo-title">
    <h2 id="pr-mo-title">Gõ mõ</h2>
    <button type="button" className="pr-mo-button" onClick={tap} aria-label={`Gõ mõ. Hôm nay đã gõ ${count} tiếng`}>
      <svg viewBox="0 0 220 170" aria-hidden="true">
        <defs>
          <radialGradient id="mo-wood" cx="0.4" cy="0.35"><stop offset="0" stopColor="#d99a4e"/><stop offset="0.6" stopColor="#9a5a22"/><stop offset="1" stopColor="#5a3010"/></radialGradient>
        </defs>
        <ellipse cx="110" cy="158" rx="92" ry="9" fill="#0005"/>
        <rect x="26" y="128" width="168" height="28" rx="14" fill="#9b1c1c"/>
        <rect x="26" y="128" width="168" height="10" rx="5" fill="#c53030"/>
        <path d="M40 142h140" stroke="#f2c46d" strokeOpacity=".6" strokeWidth="2" strokeDasharray="6 5"/>
        <g key={strike} className="pr-mo-body">
          <path d="M34 112c0-46 34-80 76-80s76 34 76 80c0 14-6 22-18 22H52c-12 0-18-8-18-22Z" fill="url(#mo-wood)"/>
          <path d="M70 62c10 6 18 6 26 0M96 62c8 6 16 6 26 0M122 62c8 6 16 6 24 0M60 80c10 6 18 6 26 0M86 80c10 6 18 6 26 0M112 80c10 6 18 6 26 0M138 80c8 6 14 6 20 0" stroke="#5a3010" strokeOpacity=".45" strokeWidth="3" fill="none" strokeLinecap="round"/>
          <path d="M44 108c20 14 112 14 132 0c-4 12-30 18-66 18s-62-6-66-18Z" fill="#2a1406"/>
          <path d="M50 106c22 10 98 10 120 0" stroke="#e7b06a" strokeOpacity=".55" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
          <path d="M66 48c14-10 34-14 52-12" stroke="#f3c98b" strokeOpacity=".55" strokeWidth="5" strokeLinecap="round" fill="none"/>
        </g>
        <g key={'m' + strike} className="pr-mo-mallet"><path d="M156 24l48 -14" stroke="#7a4a22" strokeWidth="7" strokeLinecap="round"/><circle cx="150" cy="27" r="14" fill="#c9884a"/><circle cx="146" cy="23" r="5" fill="#e8b47a"/></g>
      </svg>
      {hits.map(id => <span key={id} className="pr-mo-plus" aria-hidden="true" style={{left: `${34 + (Math.floor(id * 7) % 33)}%`}}>+1 công đức</span>)}
    </button>
    <p className="pr-mo-count" aria-live="polite"><strong>{count.toLocaleString('vi-VN')}</strong> tiếng hôm nay</p>
  </section>;
}

/** Catholic room: a confession corner. What you write dissolves and is never stored or sent. */
export function Confession() {
  const [text, setText] = useState(''), [burning, setBurning] = useState(false), [done, setDone] = useState(false);
  function add(line: string) { setDone(false); setText(t => (t.trim() ? t.trim().replace(/[.]$/, '') + '. ' : '') + line + '.'); }
  function confess(event: FormEvent) {
    event.preventDefault(); if (!text.trim() || burning) return;
    setBurning(true);
    setTimeout(() => { setText(''); setBurning(false); setDone(true); }, 1600);
  }
  return <section className="pr-corner pr-confess" aria-labelledby="pr-confess-title">
    <div className="pr-lattice" aria-hidden="true"/>
    <form onSubmit={confess}>
      <h2 id="pr-confess-title">Góc xưng tội</h2>
      <div className="pr-chips" role="group" aria-label="Gợi ý thú nhận">
        {labConfessions.map(line => <button type="button" key={line} onClick={() => add(line)}>{line}</button>)}
      </div>
      <textarea aria-label="Lời thú nhận" value={text} onChange={e => { setText(e.target.value); setDone(false); }} rows={3} maxLength={400}
        placeholder="Thưa Cha, con xin thú nhận…" className={burning ? 'is-burning' : undefined} readOnly={burning}/>
      <div className="pr-confess-row">
        <button type="submit" className="pr-confess-go" disabled={!text.trim() || burning}>Thú nhận</button>
        <p aria-live="polite">{done ? 'Lòng nhẹ rồi. Lời thú nhận đã tan.' : 'Không gửi đi, không lưu lại.'}</p>
      </div>
      <small>Góc tự vấn cho vui, không thay thế Bí tích Hoà giải.</small>
    </form>
  </section>;
}

/** One-tap lab wishes that fill the prayer box. */
export function WishChips({room, message, setMessage}: {room: PrayerRoom; message: string; setMessage: (m: string) => void}) {
  const {start, me} = wishOpening[room];
  const phrase = (text: string) => text.endsWith('trực tua') ? `${text} ${me}` : text;
  function add(texts: string[]) {
    let current = message.trim().replace(/[.]$/, '');
    for (const t of texts.map(phrase)) {
      if (current.includes(t)) continue;
      current = current ? `${current}, ${t}` : `${start} ${t}`;
    }
    setMessage((current + '.').slice(0, PRAYER_MAX));
  }
  return <div className="pr-chips pr-wishes" role="group" aria-label="Gợi ý lời khấn">
    {labWishes.map(w => <button type="button" key={w.label} onClick={() => add([w.text])} aria-pressed={message.includes(phrase(w.text))}>{w.label}</button>)}
    <button type="button" className="pr-all" onClick={() => add(labWishes.map(w => w.text))}>Nguyện trọn gói</button>
  </div>;
}
