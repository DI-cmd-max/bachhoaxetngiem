export const prayerRooms = {
  'phat-giao': {
    name: 'Phòng Phật giáo',
    short: 'Phật giáo',
    greeting: 'Nam mô A Di Đà Phật',
    intro: 'Thắp một nén nhang, lắng lòng lại một chút và gửi lời nguyện cho bản thân, gia đình hay người bệnh bạn đang thương.',
    action: 'Thắp một nén nhang',
    offering: 'nén nhang',
    done: 'Nén nhang của bạn đã được thắp.',
    placeholder: 'Con xin nguyện cho mẹ con sớm bình an…',
  },
  'cong-giao': {
    name: 'Phòng Công giáo',
    short: 'Công giáo',
    greeting: 'Lạy Chúa, xin nhậm lời chúng con',
    intro: 'Thắp một ngọn nến, dâng lên một lời cầu nguyện cho những người bạn thương, cho người bệnh và những người đang chăm sóc họ.',
    action: 'Thắp một ngọn nến',
    offering: 'ngọn nến',
    done: 'Ngọn nến của bạn đang cháy sáng.',
    placeholder: 'Xin Chúa ban sức khoẻ cho ông bà con…',
  },
  'tinh-lang': {
    name: 'Phòng tĩnh lặng',
    short: 'Tĩnh lặng',
    greeting: 'Không cần tôn giáo, chỉ cần một điều mong',
    intro: 'Dành cho bất kỳ ai muốn gửi đi một lời chúc, một điều mong hay đơn giản là một phút yên lặng.',
    action: 'Thắp một ngọn đèn',
    offering: 'ngọn đèn',
    done: 'Ngọn đèn của bạn đã bay lên.',
    placeholder: 'Mong mọi người trong ca trực đêm nay đều bình an…',
  },
} as const;

export type PrayerRoom = keyof typeof prayerRooms;
export const prayerRoomIds = Object.keys(prayerRooms) as PrayerRoom[];
export const isPrayerRoom = (value: unknown): value is PrayerRoom => typeof value === 'string' && value in prayerRooms;

export const prayerStatuses = { pending: 'Chờ duyệt', approved: 'Đã hiện', rejected: 'Đã ẩn' } as const;
export type PrayerStatus = keyof typeof prayerStatuses;
export type PublicPrayer = { id: string; name: string; message: string; createdAt: number };
export type AdminPrayer = PublicPrayer & { room: PrayerRoom; status: PrayerStatus };
export type RoomSnapshot = { prayers: PublicPrayer[]; litToday: number; litTotal: number };

export const prayerIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const PRAYER_MAX = 300;
export const PRAYER_NAME_MAX = 40;

/** Reasons a prayer cannot be published; empty string means acceptable. */
export function prayerProblem(message: string, name: string): string {
  if (message.length < 2) return 'Bạn viết vài chữ cho lời nguyện nhé.';
  if (message.length > PRAYER_MAX) return `Lời nguyện tối đa ${PRAYER_MAX} ký tự.`;
  if (name.length > PRAYER_NAME_MAX) return `Tên hiển thị tối đa ${PRAYER_NAME_MAX} ký tự.`;
  const text = `${name} ${message}`;
  // Keep the wall free of contact details and links, which also protects patients' privacy.
  if (/(?:\d[\s.-]?){9,}/.test(text)) return 'Lời nguyện không nên có số điện thoại hay mã số. Bạn bỏ phần số đi nhé.';
  if (/[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(text)) return 'Lời nguyện không nên có địa chỉ email.';
  if (/(?:https?:\/\/|www\.|\b[a-z0-9-]+\.(?:com|net|vn|org|io|me|xyz|info)\b)/i.test(text)) return 'Lời nguyện không nên có đường link.';
  return '';
}

/** Day number in Vietnam time, used to group offerings by calendar day. */
export const vietnamDay = (now: number) => Math.floor((now + 7 * 3600_000) / 86_400_000);
