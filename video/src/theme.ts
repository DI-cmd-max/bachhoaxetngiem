import {loadFont as loadSerif} from '@remotion/google-fonts/CormorantGaramond';
import {loadFont as loadSans} from '@remotion/google-fonts/BeVietnamPro';

export const serif = loadSerif('normal', {weights: ['500', '600'], subsets: ['vietnamese', 'latin']}).fontFamily;
export const serifItalic = loadSerif('italic', {weights: ['500'], subsets: ['vietnamese', 'latin']}).fontFamily;
export const sans = loadSans('normal', {weights: ['400', '600'], subsets: ['vietnamese', 'latin']}).fontFamily;

export const FPS = 30;
export const INTRO = 200;
export const WORLD = 300;
export const OUTRO = 240;
export const FADE = 24;

export type World = {slug: string; name: string; accent: string; title: string; lines: [string, string]; bg: [string, string]};

// Poems from the gallery "Lăng kính xét nghiệm" (components/exhibits/collection.ts).
export const worlds: World[] = [
	{slug: 'huyet-hoc', name: 'Huyết học', accent: '#ff8a95', title: 'Những con thuyền đỏ', bg: ['#2a0a10', '#070205'],
		lines: ['Trên lam kính, dòng sông vừa đứng lại.', 'Hàng nghìn chiếc thuyền đỏ neo bên nhau, lòng thuyền đọng một khoảng sáng.']},
	{slug: 'sinh-hoa', name: 'Sinh hoá', accent: '#ffbd70', title: 'Màu của một con số', bg: ['#261505', '#070401'],
		lines: ['Chùm sáng xuyên qua dung dịch, yếu đi một chút.', 'Trên tờ giấy trắng, buổi bình minh nhỏ ấy chỉ còn là một con số.']},
	{slug: 'vi-sinh', name: 'Vi sinh', accent: '#ffd976', title: 'Phố dưới thấu kính', bg: ['#0b2026', '#02080a'],
		lines: ['Có những con phố chỉ dài vài micromét.', 'Người chụp ảnh tô màu cho khu phố để ta nhìn ra từng cư dân.']},
	{slug: 'ky-sinh-trung', name: 'Ký sinh trùng', accent: '#b9df87', title: 'Thế giới trong hổ phách', bg: ['#231a06', '#070501'],
		lines: ['Một hình bầu dục nhỏ như chiếc hộp cất giữ thời gian.', 'Có cả một chuyến đi dài nằm im trong khung hình ấy.']},
	{slug: 'mien-dich', name: 'Miễn dịch', accent: '#64eed2', title: 'Hai nhánh đón nhau', bg: ['#052420', '#010807'],
		lines: ['Những cành cây chữ Y dang ra giữa dòng chảy.', 'Một hạt dừng lại nơi đầu cành, vừa khít như một nốt nhạc tìm được đúng chỗ.']},
	{slug: 'dong-mau', name: 'Đông máu', accent: '#77c6ff', title: 'Bàn tay người dệt', bg: ['#071a2e', '#01050b'],
		lines: ['Ở chỗ dòng sông rạn vỡ, một sợi tơ bắc ngang.', 'Người thợ dệt vô hình vừa khâu mũi chỉ đầu tiên.']},
	{slug: 'sinh-hoc-phan-tu', name: 'Sinh học phân tử', accent: '#b2a0ff', title: 'Cầu thang trong bóng tối', bg: ['#140d2e', '#04020b'],
		lines: ['Cứ mỗi lần xoay, chiếc thang lại mở ra một lối đi mới.', 'Bốn chữ cái viết nên bao phiên bản của sự sống.']},
	{slug: 'giai-phau-benh', name: 'Giải phẫu bệnh', accent: '#f5a3d7', title: 'Vườn hồng trên kính', bg: ['#2a0b20', '#080207'],
		lines: ['Một lát mô mỏng đón hai sắc hồng và tím.', 'Tôi lùi ra một lần nữa để nhìn lại khu vườn.']},
];

export const totalFrames = INTRO + worlds.length * WORLD + OUTRO - (worlds.length + 1) * FADE;
