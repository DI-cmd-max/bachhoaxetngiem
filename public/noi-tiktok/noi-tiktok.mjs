// Bộ nối TikTok LIVE -> trang live Bách Hoá Xét Nghiệm.
// Chạy trên máy đang live: nhận tim, quà, bình luận, theo dõi, chia sẻ
// rồi chuyển vào trang qua ws://localhost:21213. Không cần đăng nhập TikTok.
import {TikTokLiveConnection, WebcastEvent, ControlEvent} from 'tiktok-live-connector';
import {WebSocketServer} from 'ws';
import {exec} from 'node:child_process';
import {createInterface} from 'node:readline/promises';
import {readFileSync, writeFileSync} from 'node:fs';

const PORT = 21213;
const PAGE = `https://bachhoaxetnghiemvercel.vercel.app/live-xet-nghiem?thu=1&ket-noi=ws://localhost:${PORT}`;
const SAVED = new URL('./ten-kenh.txt', import.meta.url);

async function askUsername() {
  const fromArg = process.argv[2];
  if (fromArg) return fromArg;
  let saved = '';
  try { saved = readFileSync(SAVED, 'utf8').trim(); } catch { /* lần đầu */ }
  const rl = createInterface({input: process.stdin, output: process.stdout});
  const answer = (await rl.question(saved ? `Tên kênh TikTok (Enter để dùng @${saved}): ` : 'Nhập tên kênh TikTok của bạn (phần sau dấu @): ')).trim();
  rl.close();
  const name = (answer || saved).replace(/^.*tiktok\.com\/@?/i, '').replace(/^@/, '').replace(/\/.*$/, '').trim();
  if (!name) { console.log('Chưa nhập tên kênh.'); process.exit(1); }
  writeFileSync(SAVED, name);
  return name;
}

const username = await askUsername();
const server = new WebSocketServer({host: '127.0.0.1', port: PORT});
let status = 'Đang khởi động...';
const send = data => { const text = JSON.stringify(data); for (const client of server.clients) if (client.readyState === 1) client.send(text); };
const setStatus = text => { status = text; console.log(`[${new Date().toLocaleTimeString('vi-VN')}] ${text}`); send({status: text}); };
server.on('connection', socket => { socket.send(JSON.stringify({status})); console.log('Trang live đã mở và nối vào.'); });
server.on('error', err => {
  if (err.code === 'EADDRINUSE') console.log('Bộ nối đang chạy ở một cửa sổ khác rồi. Đóng cửa sổ này.');
  else console.log('Lỗi cổng nối:', err.message);
  process.exit(1);
});

const name = user => user?.nickname || user?.uniqueId || '';
const counts = {like: 0, gift: 0, comment: 0, follow: 0, share: 0};
const forward = event => { counts[event.type] += event.type === 'like' ? (event.count || 1) : 1; send(event); };

let connection = null, retryTimer = null;
function start() {
  clearTimeout(retryTimer);
  connection = new TikTokLiveConnection(username, {processInitialData: false});
  connection.on(WebcastEvent.LIKE, d => forward({type: 'like', user: name(d.user), count: d.likeCount || 1}));
  connection.on(WebcastEvent.GIFT, d => {
    // Quà bấm liên tục (combo): chỉ gửi khi combo kết thúc, kèm tổng số lượng.
    if (d.giftDetails?.giftType === 1 && !d.repeatEnd) return;
    forward({type: 'gift', user: name(d.user), gift: d.giftDetails?.giftName || 'quà', count: d.repeatCount || 1});
  });
  connection.on(WebcastEvent.CHAT, d => forward({type: 'comment', user: name(d.user), text: String(d.comment || '')}));
  connection.on(WebcastEvent.FOLLOW, d => forward({type: 'follow', user: name(d.user)}));
  connection.on(WebcastEvent.SHARE, d => forward({type: 'share', user: name(d.user)}));
  connection.on(WebcastEvent.STREAM_END, () => { setStatus('Buổi live đã kết thúc.'); retry(60); });
  connection.on(ControlEvent.DISCONNECTED, () => { if (!retryTimer) { setStatus('Mất kết nối với TikTok, đang nối lại...'); retry(10); } });
  setStatus(`Đang nối vào live của @${username}...`);
  connection.connect()
    .then(() => { retryTimer = null; setStatus(`Đã nối vào live của @${username}. Tim và quà sẽ tự vào trang.`); })
    .catch(err => {
      const offline = /offline|not.*live|UserOffline/i.test(String(err?.name) + String(err?.message));
      setStatus(offline ? `@${username} chưa lên live. Sẽ thử lại sau 30 giây...` : `Chưa nối được (${String(err?.message || err).replace(/\s+/g, " ").slice(0, 80)}). Thử lại sau 30 giây...`);
      retry(30);
    });
}
function retry(seconds) {
  clearTimeout(retryTimer);
  retryTimer = setTimeout(() => { retryTimer = null; connection?.disconnect().catch(() => {}); start(); }, seconds * 1000);
}

console.log('\n=== BỘ NỐI TIKTOK LIVE - BÁCH HOÁ XÉT NGHIỆM ===');
console.log('Giữ cửa sổ này mở trong suốt buổi live. Đóng cửa sổ là ngừng nối.\n');
console.log('Trang live (dùng Edge):\n' + PAGE + '\n');
if (process.platform === 'win32' && !process.env.KHONG_MO_TRANG) exec(`start "" msedge "${PAGE}"`, {shell: 'cmd.exe'});
setInterval(() => console.log(`   Đã chuyển: ${counts.like} tim, ${counts.gift} quà, ${counts.comment} bình luận, ${counts.follow} theo dõi, ${counts.share} chia sẻ`), 60000);
start();
