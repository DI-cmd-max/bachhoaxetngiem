'use client';
import {useCallback, useEffect, useRef, useState} from 'react';
import {Activity, Beaker, ClipboardCheck, FlaskConical, Heart, Mic, MicOff, Microscope, PhoneCall, RotateCw, Sun, TestTubes, Volume2, VolumeX, Waves} from 'lucide-react';
import {LIVE_CHANNEL, cleanName, isLiveEvent, labWishes, stations, type LiveEvent, type StationId} from '@/lib/live-lab';

const icons: Record<StationId, typeof Activity> = {'nhan-ca': Sun, calib: Beaker, qc: Activity, 'nhan-mau': TestTubes, 'ly-tam': RotateCw, 'chay-may': FlaskConical, 'soi-kinh': Microscope, 'khoa-hoi': PhoneCall, 'tra-kq': ClipboardCheck, 'het-ca': Waves};
const STICKS = 9, STICK_LIFE = 90_000, RESULT_HOLD = 5, SYNC_EVERY = 20_000;

type Tone = 'good' | 'warn' | 'bad';
type Engine = {
  day: number; index: number; elapsed: number; attempt: number; luck: number; result: {tone: Tone; text: string} | null;
  qc: number[]; tubes: number; rejects: {tanHuyet: number; dong: number; thieu: number; barcode: number}; wbc: number; calls: number; alarm: string;
  stats: {calib: number; qcRuns: number; qcOut: number; calls: number; tubes: number; rejected: number; hearts: number; gifts: number};
  sticks: number[];
};
type Toast = {id: number; who: string; text: string; big?: boolean};

const freshStats = () => ({calib: 0, qcRuns: 0, qcOut: 0, calls: 0, tubes: 0, rejected: 0, hearts: 0, gifts: 0});
const newEngine = (): Engine => ({day: 1, index: 0, elapsed: 0, attempt: 1, luck: 30, result: null, qc: [], tubes: 0, rejects: {tanHuyet: 0, dong: 0, thieu: 0, barcode: 0}, wbc: 0, calls: 0, alarm: '', stats: freshStats(), sticks: []});
const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const toMinutes = (clock: string) => { const [h, m] = clock.split(':').map(Number); return h * 60 + m; };
const pad = (n: number) => String(n).padStart(2, '0');

/** Âm thanh tổng hợp, không cần tải file. */
function tone(ctx: AudioContext | null, kind: 'bell' | 'phone' | 'ok' | 'bad') {
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes: [number, number, number, number][] = kind === 'bell' ? [[196, .35, 0, 4], [541, .14, 0, 2.6], [1058, .06, 0, 1.4]]
    : kind === 'phone' ? [[880, .12, 0, .18], [660, .12, .2, .18], [880, .12, .45, .18], [660, .12, .65, .18]]
    : kind === 'ok' ? [[659, .18, 0, .9], [988, .14, .12, 1.2]] : [[220, .16, 0, .5], [185, .16, .25, .7]];
  for (const [frequency, gain, start, decay] of notes) {
    const osc = ctx.createOscillator(), amp = ctx.createGain();
    osc.type = kind === 'phone' ? 'square' : kind === 'bad' ? 'triangle' : 'sine'; osc.frequency.value = frequency;
    amp.gain.setValueAtTime(0.0001, now + start); amp.gain.exponentialRampToValueAtTime(gain, now + start + 0.02); amp.gain.exponentialRampToValueAtTime(0.0001, now + start + decay);
    osc.connect(amp).connect(ctx.destination); osc.start(now + start); osc.stop(now + start + decay + 0.05);
  }
}

/** Đổi chữ viết tắt sang cách đọc tự nhiên cho giọng tiếng Việt. */
function speakable(text: string) {
  return text.replace(/1-3s/g, 'một ba ét').replace(/1-2s/g, 'một hai ét').replace(/\bQC\b/g, 'Q C').replace(/mmol\/L/g, 'mi li mol trên lít').replace(/°C/g, ' độ C').replace(/!/g, '.');
}
function vietnameseVoices() {
  return (window.speechSynthesis?.getVoices() || []).filter(voice => voice.lang.toLowerCase().replace('_', '-').startsWith('vi'));
}
/** Chỉ dùng giọng tiếng Việt. Không có thì không đọc, để khỏi đọc tiếng Việt bằng giọng tiếng Anh. */
function vietnameseVoice() {
  const vi = vietnameseVoices(), saved = localStorage.getItem('lv-voice');
  return vi.find(voice => voice.name === saved) || vi.find(voice => /online|natural|neural/i.test(voice.name)) || vi[0] || null;
}
const NO_VI = 'Máy chưa có giọng tiếng Việt nên trang chưa đọc. Hãy mở trang bằng Microsoft Edge, hoặc cài giọng Tiếng Việt trong Cài đặt Windows → Thời gian và ngôn ngữ → Giọng nói.';

function LeveyJennings({points, out}: {points: number[]; out: boolean}) {
  const y = (z: number) => 70 - Math.max(-3.6, Math.min(3.6, z)) * 18, step = 260 / 6;
  return <svg className="lv-lj" viewBox="0 0 300 140" role="img" aria-label="Biểu đồ Levey-Jennings">
    {[3, 2, 1, 0, -1, -2, -3].map(z => <g key={z}><line x1="34" x2="296" y1={y(z)} y2={y(z)} className={z === 0 ? 'mean' : Math.abs(z) === 3 ? 'sd3' : Math.abs(z) === 2 ? 'sd2' : 'sd1'}/><text x="2" y={y(z) + 4}>{z === 0 ? 'TB' : (z > 0 ? '+' : '') + z + 'SD'}</text></g>)}
    {points.length > 1 && <polyline points={points.map((z, i) => `${48 + i * step},${y(z)}`).join(' ')}/>}
    {points.map((z, i) => <circle key={i} cx={48 + i * step} cy={y(z)} r="5" className={Math.abs(z) > 3 ? 'bad' : Math.abs(z) > 2 ? 'warn' : ''} data-last={i === points.length - 1 && out ? '' : undefined}/>)}
  </svg>;
}

export default function LiveLab() {
  const engine = useRef<Engine>(newEngine());
  const [view, setView] = useState<Engine & {now: number}>(() => ({...newEngine(), now: 0}));
  const render = useCallback(() => { const e = engine.current; setView({...e, qc: [...e.qc], rejects: {...e.rejects}, stats: {...e.stats}, sticks: [...e.sticks], now: Date.now()}); }, []);
  const [toasts, setToasts] = useState<Toast[]>([]), [hearts, setHearts] = useState<{id: number; x: number}[]>([]);
  const [link, setLink] = useState(''), [panel, setPanel] = useState(false), [sound, setSound] = useState(false), [roomToday, setRoomToday] = useState<number | null>(null);
  const audio = useRef<AudioContext | null>(null), soundOn = useRef(false), voiceOn = useRef(false), speaking = useRef(0), lastBell = useRef(0), pendingSync = useRef(0), nextId = useRef(1);

  const [voice, setVoice] = useState(false), [voiceNote, setVoiceNote] = useState(''), [voiceList, setVoiceList] = useState<string[]>([]), [voiceName, setVoiceName] = useState('');
  /** Đọc to bằng giọng tiếng Việt của trình duyệt. Lời cầu bị bỏ qua khi đang xếp hàng dài; kết quả trong ngày luôn được đọc. */
  const say = useCallback((text: string, important = false) => {
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
    if (!voiceOn.current || !synth) return;
    if (!important && speaking.current >= 2) return;
    const picked = vietnameseVoice();
    if (!picked) { setVoiceNote(NO_VI); return; }
    const utterance = new SpeechSynthesisUtterance(speakable(text));
    utterance.voice = picked; utterance.lang = picked.lang; utterance.rate = 1.05;
    speaking.current++;
    utterance.onend = utterance.onerror = () => { speaking.current = Math.max(0, speaking.current - 1); };
    synth.speak(utterance);
  }, []);
  const play = useCallback((kind: 'bell' | 'phone' | 'ok' | 'bad') => { if (soundOn.current) tone(audio.current, kind); }, []);
  const toast = useCallback((item: Omit<Toast, 'id'>) => {
    const id = nextId.current++;
    setToasts(list => [...list.slice(-2), {...item, id}]);
    setTimeout(() => setToasts(list => list.filter(entry => entry.id !== id)), item.big ? 6500 : 4200);
  }, []);
  const lightSticks = useCallback((count: number) => {
    const now = Date.now(), e = engine.current;
    e.sticks = [...e.sticks.filter(time => now - time < STICK_LIFE), ...Array.from({length: count}, () => now)].slice(-STICKS);
  }, []);

  /** Nhận một sự kiện từ live và biến nó thành nhang, phước và lời cầu. */
  const handle = useCallback((event: LiveEvent) => {
    const e = engine.current, who = cleanName(event.user);
    const boost = (amount: number) => { e.luck = Math.min(100, e.luck + amount); };
    if (event.type === 'like') {
      const count = Math.max(1, Math.min(500, Math.floor(event.count || 1)));
      boost(2 + Math.min(count, 20) * 0.3); lightSticks(1); e.stats.hearts += count; pendingSync.current++;
      const wish = labWishes[Math.floor(Math.random() * labWishes.length)];
      toast({who, text: 'thắp 1 nén nhang: ' + wish}); say(`${who} thắp nhang. ${wish}`);
      setHearts(list => [...list.slice(-14), {id: nextId.current++, x: 10 + Math.random() * 80}]);
      if (Date.now() - lastBell.current > 1500) { lastBell.current = Date.now(); play('bell'); }
    } else if (event.type === 'gift') {
      const count = Math.max(1, Math.min(100, Math.floor(event.count || 1)));
      boost(15 + count * 3); lightSticks(STICKS); e.stats.gifts += count; pendingSync.current += 3;
      toast({who, text: `tặng ${event.gift ? cleanName(event.gift) : 'quà'}${count > 1 ? ' x' + count : ''}: cả lab được tổ nghề phù hộ!`, big: true}); play('ok'); say(`Cảm ơn ${who} đã tặng quà. Cả lab được tổ nghề phù hộ!`, true);
    } else if (event.type === 'follow' || event.type === 'share') {
      boost(5); toast({who, text: event.type === 'follow' ? 'vừa theo dõi kênh, cảm ơn bạn!' : 'vừa chia sẻ live, cảm ơn bạn!'}); say(`Cảm ơn ${who} đã ${event.type === 'follow' ? 'theo dõi kênh' : 'chia sẻ live'}.`);
    } else if (/calib|qc|nhang|nam m[oô]|amen|ph[uù] h[oộ]/i.test(event.text)) {
      boost(3); lightSticks(1); pendingSync.current++; toast({who, text: 'gửi lời cầu cho lab'});
    }
    render();
  }, [lightSticks, play, render, say, toast]);

  // Vòng chạy mô phỏng: mỗi giây một nhịp.
  useEffect(() => {
    const timer = setInterval(() => {
      const e = engine.current, station = stations[e.index], chance = Math.min(.97, .35 + .6 * e.luck / 100 + (e.attempt - 1) * .2);
      const lucky = () => Math.random() < chance;
      e.luck = Math.max(0, e.luck - .25);
      e.elapsed++;
      const working = e.elapsed <= station.seconds - RESULT_HOLD, resolveNow = e.elapsed === station.seconds - RESULT_HOLD;
      if (working) {
        if (station.id === 'qc' && e.elapsed % 3 === 0 && e.qc.length < 5) e.qc.push(gauss() * .8);
        if (station.id === 'nhan-mau') {
          e.tubes += 3 + Math.floor(Math.random() * 5);
          if (Math.random() > chance && Math.random() < .5) { const keys = ['tanHuyet', 'dong', 'thieu', 'barcode'] as const; e.rejects[keys[Math.floor(Math.random() * 4)]]++; }
        }
        if (station.id === 'soi-kinh') e.wbc = Math.min(100, e.wbc + 6 + Math.floor(Math.random() * 4));
        if (station.id === 'khoa-hoi' && Math.random() > chance && Math.random() < .3) { e.calls++; play('phone'); }
        if (station.id === 'chay-may' && !e.alarm && Math.random() > chance && Math.random() < .08) e.alarm = ['Máy báo tắc kim hút', 'Hết hoá chất ALT giữa chừng', 'Cờ báo cục máu đông trong mẫu'][Math.floor(Math.random() * 3)];
      }
      if (resolveNow) {
        const ok = lucky();
        const result = (tone: Tone, text: string) => { e.result = {tone, text}; play(tone === 'bad' ? 'bad' : 'ok'); say(text, true); };
        switch (station.id) {
          case 'nhan-ca': result('good', 'Tủ lạnh 4°C, máy chạy bảo trì xong. Sẵn sàng!'); break;
          case 'calib': e.stats.calib++;
            if (ok || e.attempt >= 3) result('good', e.attempt >= 3 && !ok ? 'Thay lọ hoá chất mới, calib lại thì vào. Phù!' : 'Calib vào hết! Các xét nghiệm đều đạt.');
            else result('bad', 'Calib không vào! Kiểm tra hoá chất và chất chuẩn rồi chạy lại.');
            break;
          case 'qc': {
            e.stats.qcRuns++;
            const last = ok || e.attempt >= 3 ? gauss() * .7 : (Math.random() < .5 ? 1 : -1) * (Math.random() < .55 ? 3.2 + Math.random() * .3 : 2.2 + Math.random() * .6);
            e.qc.push(last);
            if (Math.abs(last) > 3) { e.stats.qcOut++; result('bad', 'QC out (vi phạm 1-3s)! Dừng trả kết quả, tìm nguyên nhân, chạy lại QC.'); }
            else if (Math.abs(last) > 2) result('warn', 'Cảnh báo 1-2s: xem thêm các quy tắc Westgard khác. Chưa vi phạm, được chạy mẫu.');
            else result('good', 'QC trong giới hạn! Được phép chạy mẫu bệnh nhân.');
            break;
          }
          case 'nhan-mau': {
            const rejected = Object.values(e.rejects).reduce((a, b) => a + b, 0); e.stats.tubes += e.tubes; e.stats.rejected += rejected;
            result(rejected ? 'warn' : 'good', rejected ? `Nhận ${e.tubes} mẫu, phải từ chối ${rejected} mẫu và báo khoa lấy lại.` : `Nhận ${e.tubes} mẫu, không mẫu nào bị từ chối!`);
            break;
          }
          case 'ly-tam': result(ok ? 'good' : 'warn', ok ? 'Ly tâm xong, huyết thanh trong, không vỡ ống.' : 'Một ống bị nứt nắp, phải lau rotor và báo lấy lại mẫu.'); break;
          case 'chay-may': result(e.alarm ? 'warn' : 'good', e.alarm ? e.alarm + ', đã xử lý xong và chạy lại.' : 'Máy chạy êm, không một cờ báo lỗi!'); break;
          case 'soi-kinh': e.wbc = 100; result('good', ok ? 'Đếm đủ 100 bạch cầu, tiêu bản đẹp, dễ đọc.' : 'Tiêu bản hơi dày, kéo lam lại rồi đếm đủ 100 tế bào.'); break;
          case 'khoa-hoi': e.stats.calls += e.calls; result(e.calls ? 'warn' : 'good', e.calls ? `Khoa gọi hối ${e.calls} lần. Đã giải thích và ưu tiên mẫu cấp cứu.` : 'Điện thoại im lặng cả buổi. Không khoa nào hối!'); break;
          case 'tra-kq': result('good', ok ? 'Trả kết quả đúng hẹn, không có giá trị nguy hiểm.' : 'Có 1 kali 6,8 mmol/L: đã gọi báo bác sĩ ngay và ghi sổ.'); break;
          case 'het-ca': result('good', 'Bàn giao ca. Cảm ơn mọi người đã thắp nhang cho lab hôm nay!'); break;
        }
      }
      if (e.elapsed >= station.seconds) {
        const retry = (station.id === 'calib' || station.id === 'qc') && e.result?.tone === 'bad';
        if (retry) { e.attempt++; if (station.id === 'qc') e.qc = []; }
        else {
          e.attempt = 1;
          e.index = (e.index + 1) % stations.length;
          if (e.index === 0) { e.day++; e.stats = freshStats(); }
          if (stations[e.index].id === 'qc') e.qc = [];
          if (stations[e.index].id === 'nhan-mau') { e.tubes = 0; e.rejects = {tanHuyet: 0, dong: 0, thieu: 0, barcode: 0}; }
          if (stations[e.index].id === 'soi-kinh') e.wbc = 0;
          if (stations[e.index].id === 'khoa-hoi') e.calls = 0;
          if (stations[e.index].id === 'chay-may') e.alarm = '';
        }
        e.elapsed = 0; e.result = null;
      }
      render();
    }, 1000);
    return () => clearInterval(timer);
  }, [play, render, say]);

  // Nhận sự kiện: bảng thử, kênh trình duyệt, postMessage, WebSocket của bộ kết nối, và window.bhxnLive.
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.has('thu')) queueMicrotask(() => setPanel(true));
    const channel = 'BroadcastChannel' in window ? new BroadcastChannel(LIVE_CHANNEL) : null;
    if (channel) channel.onmessage = message => { if (isLiveEvent(message.data)) handle(message.data); };
    const onMessage = (message: MessageEvent) => { const data = message.data as {source?: string; event?: unknown}; if (data?.source === LIVE_CHANNEL && isLiveEvent(data.event)) handle(data.event); };
    window.addEventListener('message', onMessage);
    (window as unknown as {bhxnLive: unknown}).bhxnLive = {send: (event: unknown) => isLiveEvent(event) && handle(event)};
    let socket: WebSocket | null = null, stopped = false, retry: ReturnType<typeof setTimeout> | undefined;
    const url = params.get('ket-noi');
    const connect = () => {
      if (!url || stopped || !/^wss?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/.test(url)) return;
      socket = new WebSocket(url);
      socket.onopen = () => setLink('Đã nối với bộ nối TikTok.');
      socket.onmessage = message => { try { const data = JSON.parse(String(message.data)) as {status?: unknown}; if (isLiveEvent(data)) handle(data); else if (typeof data?.status === 'string') setLink(data.status.slice(0, 120)); } catch { /* bỏ qua tin lạ */ } };
      socket.onclose = () => { setLink('Chưa thấy bộ nối TikTok. Hãy mở chương trình nối trên máy.'); if (!stopped) retry = setTimeout(connect, 3000); };
    };
    connect();
    const onKey = (event: KeyboardEvent) => { if (event.key.toLowerCase() === 't' && !event.ctrlKey && !event.metaKey) setPanel(open => !open); };
    window.addEventListener('keydown', onKey);
    return () => { stopped = true; clearTimeout(retry); socket?.close(); channel?.close(); window.removeEventListener('message', onMessage); window.removeEventListener('keydown', onKey); };
  }, [handle]);

  // Gửi nhang từ live vào Phòng cầu nguyện Phật giáo, tối đa 1 nén mỗi 20 giây để không vượt giới hạn chống spam.
  useEffect(() => {
    if (new URLSearchParams(location.search).get('dong-bo') === '0') return;
    const timer = setInterval(async () => {
      if (pendingSync.current <= 0) return;
      pendingSync.current--;
      try {
        const response = await fetch('/api/cau-nguyen/thap', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({room: 'phat-giao'})});
        const body = await response.json();
        if (response.ok && typeof body.litToday === 'number') setRoomToday(body.litToday);
      } catch { /* mạng chập chờn: bỏ qua, lần sau gửi tiếp */ }
    }, SYNC_EVERY);
    return () => clearInterval(timer);
  }, []);

  const refreshVoices = useCallback(() => {
    const picked = vietnameseVoice();
    setVoiceList(vietnameseVoices().map(item => item.name)); setVoiceName(picked?.name || '');
    if (voiceOn.current) setVoiceNote(picked ? '' : NO_VI);
  }, []);
  const toggleVoice = () => {
    const synth = window.speechSynthesis;
    if (!synth) { setVoiceNote('Trình duyệt này không đọc được. Hãy dùng Microsoft Edge.'); return; }
    voiceOn.current = !voiceOn.current; setVoice(voiceOn.current);
    if (!voiceOn.current) { synth.cancel(); speaking.current = 0; setVoiceNote(''); return; }
    refreshVoices();
    say('Xin chào, tổ nghề xét nghiệm đã sẵn sàng nghe lời cầu.', true);
  };
  const chooseVoice = (name: string) => { localStorage.setItem('lv-voice', name); setVoiceName(name); window.speechSynthesis?.cancel(); speaking.current = 0; say('Calib vào hết. Q C không bị out.', true); };
  useEffect(() => { const synth = window.speechSynthesis; if (!synth) return; synth.addEventListener('voiceschanged', refreshVoices); queueMicrotask(refreshVoices); return () => synth.removeEventListener('voiceschanged', refreshVoices); }, [refreshVoices]);
  const enableSound = () => {
    if (!audio.current) { const Context = window.AudioContext || (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext; if (Context) audio.current = new Context(); }
    void audio.current?.resume(); soundOn.current = !soundOn.current; setSound(soundOn.current);
  };

  const e = view, station = stations[e.index], Icon = icons[station.id];
  const workSeconds = station.seconds - RESULT_HOLD, progress = Math.min(1, e.elapsed / workSeconds);
  const minutes = Math.round(toMinutes(station.clock[0]) + (toMinutes(station.clock[1]) - toMinutes(station.clock[0])) * progress);
  const now = e.now, sticks = e.sticks.filter(time => now - time < STICK_LIFE);
  const luckLabel = e.luck >= 75 ? 'Tổ nghề đang rất linh' : e.luck >= 45 ? 'Khá ổn, thắp thêm cho chắc' : e.luck >= 20 ? 'Hơi run, cần thêm nhang' : 'Nguy cơ calib không vào!';

  return <main className="lv-root">
    <div className="lv-stage">
      <header className="lv-top">
        <span className="lv-live">LIVE</span>
        <div><b>Bách Hoá Xét Nghiệm</b><span>1 ngày làm nhân viên xét nghiệm</span></div>
        <div className="lv-clock"><b>{pad(Math.floor(minutes / 60))}:{pad(minutes % 60)}</b><span>Ngày {e.day}</span></div>
      </header>

      <ol className="lv-steps" aria-label="Các bước trong ngày">{stations.map((item, index) => <li key={item.id} className={index < e.index ? 'done' : index === e.index ? 'now' : ''} title={item.title}/>)}</ol>

      <section className={'lv-card lv-' + station.id + (e.result ? ' is-' + e.result.tone : '')}>
        <div className="lv-card-head">
          <span className="lv-icon"><Icon className={station.id === 'ly-tam' && !e.result ? 'lv-spin' : station.id === 'khoa-hoi' && e.calls && !e.result ? 'lv-shake' : ''}/></span>
          <div><small>{station.clock[0]} – {station.clock[1]}{e.attempt > 1 ? ` · lần ${e.attempt}` : ''}</small><h1>{station.title}</h1></div>
        </div>
        <p className="lv-doing">{station.doing}</p>
        <div className="lv-visual">
          {station.id === 'qc' && <LeveyJennings points={e.qc} out={e.result?.tone === 'bad'}/>}
          {station.id === 'nhan-mau' && <div className="lv-tubes"><strong>{e.tubes}</strong><span>mẫu đã nhận</span><ul><li>Tán huyết <b>{e.rejects.tanHuyet}</b></li><li>Đông <b>{e.rejects.dong}</b></li><li>Thiếu thể tích <b>{e.rejects.thieu}</b></li><li>Sai mã vạch <b>{e.rejects.barcode}</b></li></ul></div>}
          {station.id === 'ly-tam' && <div className="lv-rotor" data-stop={e.result ? '' : undefined}>{Array.from({length: 8}, (_, i) => <i key={i} style={{transform: `rotate(${i * 45}deg) translateY(-34px)`}}/>)}</div>}
          {station.id === 'soi-kinh' && <div className="lv-wbc"><strong>{e.wbc}</strong><span>/ 100 bạch cầu</span></div>}
          {station.id === 'khoa-hoi' && <div className="lv-calls"><strong>{e.calls}</strong><span>cuộc gọi hối kết quả</span></div>}
          {station.id === 'het-ca' && <ul className="lv-summary"><li>Mẫu đã nhận <b>{e.stats.tubes}</b></li><li>Mẫu bị từ chối <b>{e.stats.rejected}</b></li><li>Lần calib <b>{e.stats.calib}</b></li><li>QC out <b>{e.stats.qcOut}</b></li><li>Cuộc gọi hối <b>{e.stats.calls}</b></li><li>Tim / quà nhận được <b>{e.stats.hearts} / {e.stats.gifts}</b></li></ul>}
          {(station.id === 'nhan-ca' || station.id === 'calib' || station.id === 'chay-may' || station.id === 'tra-kq') && <div className="lv-bar"><i style={{width: `${progress * 100}%`}}/></div>}
        </div>
        <p className="lv-result" aria-live="polite">{e.result ? e.result.text : 'Đang làm…'}</p>
      </section>

      <section className="lv-luck">
        <div><span>Độ linh của tổ nghề</span><b>{luckLabel}</b></div>
        <div className="lv-meter"><i style={{width: `${e.luck}%`}}/></div>
      </section>

      <section className="lv-altar" aria-label="Bàn thờ tổ nghề xét nghiệm">
        <div className="lv-toasts">{toasts.map(item => <p key={item.id} className={item.big ? 'big' : ''}><b>{item.who}</b> {item.text}</p>)}</div>
        <div className="lv-hearts" aria-hidden="true">{hearts.map(item => <Heart key={item.id} style={{left: item.x + '%'}} onAnimationEnd={() => setHearts(list => list.filter(entry => entry.id !== item.id))}/>)}</div>
        <div className="lv-bowl">
          <div className="lv-sticks">{Array.from({length: STICKS}, (_, index) => { const time = sticks[index]; const left = time ? 1 - (now - time) / STICK_LIFE : 0; return <span key={index} className={time ? 'is-lit' : ''} style={{['--h' as string]: time ? .35 + .65 * left : 1}}><i/><b/></span>; })}</div>
          <div className="lv-pot"><span>Tổ nghề xét nghiệm</span></div>
        </div>
        <p className="lv-hint"><Heart/> Thả tim = thắp 1 nén nhang · Tặng quà = cả lab được phù hộ</p>
        <p className="lv-url">bachhoaxetnghiemvercel.vercel.app/cau-nguyen{roomToday !== null ? ` · hôm nay ${roomToday.toLocaleString('vi-VN')} nén` : ''}</p>
      </section>
    </div>

    {panel && <aside className="lv-panel" aria-label="Bảng thử">
      <b>Bảng thử (phím T để ẩn)</b>
      {link && <small>{link}</small>}
      <button type="button" onClick={() => handle({type: 'like', user: 'Bạn thử', count: 1})}>Thả tim</button>
      <button type="button" onClick={() => handle({type: 'like', user: 'Bạn thử', count: 15})}>Thả 15 tim</button>
      <button type="button" onClick={() => handle({type: 'gift', user: 'Bạn thử', gift: 'Hoa hồng', count: 1})}>Tặng quà</button>
      <button type="button" onClick={() => handle({type: 'follow', user: 'Bạn thử'})}>Theo dõi</button>
      <button type="button" onClick={toggleVoice}>{voice ? <><Mic/> Tắt đọc to</> : <><MicOff/> Bật đọc to</>}</button>
      {voice && voiceList.length > 0 && <select aria-label="Chọn giọng đọc" value={voiceName} onChange={event => chooseVoice(event.target.value)}>{voiceList.map(name => <option key={name} value={name}>{name}</option>)}</select>}
      {voiceNote && <small>{voiceNote}</small>}
      <button type="button" onClick={enableSound}>{sound ? <><Volume2/> Tắt âm thanh</> : <><VolumeX/> Bật âm thanh</>}</button>
    </aside>}
  </main>;
}
