/** Nội dung cho trang live "1 ngày làm nhân viên xét nghiệm". */

export type StationId = 'nhan-ca' | 'calib' | 'qc' | 'nhan-mau' | 'ly-tam' | 'chay-may' | 'soi-kinh' | 'khoa-hoi' | 'tra-kq' | 'het-ca';

export type Station = {id: StationId; clock: [string, string]; title: string; doing: string; seconds: number};

/** Một ngày ở lab, chạy hết khoảng 4 phút rồi sang ngày mới. */
export const stations: Station[] = [
  {id: 'nhan-ca', clock: ['06:30', '07:00'], title: 'Nhận ca, bật máy', doing: 'Đọc sổ giao ca, kiểm tra nhiệt độ tủ lạnh hoá chất, bật máy và chạy bảo trì đầu ngày.', seconds: 16},
  {id: 'calib', clock: ['07:00', '07:30'], title: 'Chạy chuẩn (calib)', doing: 'Lô hoá chất mới, phải chạy calib lại cho máy sinh hoá.', seconds: 22},
  {id: 'qc', clock: ['07:30', '08:00'], title: 'Chạy nội kiểm (QC)', doing: 'Chạy mẫu QC, chấm lên biểu đồ Levey-Jennings và xét quy tắc Westgard.', seconds: 24},
  {id: 'nhan-mau', clock: ['08:00', '09:00'], title: 'Nhận mẫu', doing: 'Đối chiếu tên, mã vạch, loại ống và thể tích từng mẫu.', seconds: 24},
  {id: 'ly-tam', clock: ['09:00', '09:15'], title: 'Ly tâm', doing: 'Cân bằng ống đối xứng, ly tâm để tách huyết thanh, huyết tương.', seconds: 16},
  {id: 'chay-may', clock: ['09:15', '11:00'], title: 'Chạy máy', doing: 'Nạp mẫu lên máy sinh hoá và huyết học, theo dõi cờ báo.', seconds: 24},
  {id: 'soi-kinh', clock: ['11:00', '13:30'], title: 'Soi kính hiển vi', doing: 'Đọc phết máu ngoại vi, đếm công thức bạch cầu 100 tế bào.', seconds: 22},
  {id: 'khoa-hoi', clock: ['13:30', '15:30'], title: 'Điện thoại khoa phòng', doing: 'Giờ cao điểm, chuông điện thoại có thể reo bất cứ lúc nào.', seconds: 20},
  {id: 'tra-kq', clock: ['15:30', '16:45'], title: 'Duyệt và trả kết quả', doing: 'Xem lại từng kết quả, báo giá trị nguy hiểm cho bác sĩ, ký duyệt.', seconds: 20},
  {id: 'het-ca', clock: ['16:45', '17:00'], title: 'Hết ca', doing: 'Tổng kết ngày, vệ sinh máy, bàn giao ca sau.', seconds: 16},
];

/** Lời cầu khi có người thả tim, mỗi tim là một nén nhang. */
export const labWishes = [
  'Calib vào hết!', 'QC không bị out!', 'Không bị khoa hối kết quả!', 'Máy không báo lỗi!', 'Không có mẫu tán huyết!',
  'Mẫu không đông, không thiếu thể tích!', 'Không bị vỡ ống trong máy ly tâm!', 'Hoá chất không hết giữa ca!', 'Barcode quét phát ăn ngay!',
  'Không có giá trị nguy hiểm lúc nửa đêm!', 'Kim hút không tắc!', 'Ca trực bình yên!', 'Tiêu bản đẹp, tế bào dễ đọc!', 'Kết quả chính xác, bệnh nhân mau khoẻ!',
];

export const LIVE_CHANNEL = 'bhxn-live';

/** Sự kiện từ TikTok (qua bộ kết nối) hoặc từ bảng thử. */
export type LiveEvent =
  | {type: 'like'; user?: string; count?: number}
  | {type: 'gift'; user?: string; gift?: string; count?: number}
  | {type: 'comment'; user?: string; text: string}
  | {type: 'follow'; user?: string}
  | {type: 'share'; user?: string};

export function isLiveEvent(value: unknown): value is LiveEvent {
  if (!value || typeof value !== 'object') return false;
  const event = value as {type?: unknown; text?: unknown};
  if (event.type === 'comment') return typeof event.text === 'string';
  return event.type === 'like' || event.type === 'gift' || event.type === 'follow' || event.type === 'share';
}

/** Tên người xem hiển thị trên live: ngắn gọn, không ký tự lạ. */
export function cleanName(name: unknown) {
  const text = typeof name === 'string' ? name.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 24) : '';
  return text || 'Một bạn';
}
