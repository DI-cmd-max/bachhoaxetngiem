export const documentUpdateDate = '20/12/2026';
export const documentCategories = ['Tất cả', 'Hoạt động xét nghiệm', 'Quản lý chất lượng', 'An toàn sinh học', 'Sinh hoá', 'Huyết học', 'Vi sinh'] as const;
export type DocumentCategory = typeof documentCategories[number];
export type DocumentAttachment = { label: string; href: string; format: 'PDF' | 'DOC' | 'DOCX' | 'Xem tệp'; local?: boolean };
export type MedicalDocument = {
  id: string; code: string; title: string; issued: string; category: Exclude<DocumentCategory, 'Tất cả'>;
  summary: string; use: string; source: string; sourceUrl: string; attachments: DocumentAttachment[];
  status?: 'amended' | 'future' | 'updated'; note?: string; related?: string[]; keywords?: string;
};
const kcb = 'Cục Quản lý Khám, chữa bệnh — Bộ Y tế';
const government = 'Cổng Thông tin điện tử Chính phủ';
const local = (name: string, label: string, format: DocumentAttachment['format'] = 'PDF'): DocumentAttachment => ({label, href: `/documents/bo-y-te/${name}`, format, local: true});
export const amendmentSource = 'https://kcb.vn/tin-tuc/sua-doi-quy-dinh-ve-hieu-luc-thi-hanh-thoi-diem-ap-dung-tai-mot-so-quyet-dinh-cua-bo-truong-bo-y-te-ban-hanh-tai-lieu-ch.html?categoryId=101795271';
const futureNote = 'Hiệu lực được chuyển đến 01/01/2028 theo khoản 16 Điều 1 Quyết định 1986/QĐ-BYT ngày 01/07/2026. Đọc cùng văn bản sửa đổi khi lập kế hoạch áp dụng.';
export const sopTemplates: DocumentAttachment[] = [
  local('5530-huong-dan-viet-sop.doc', 'Hướng dẫn viết quy trình', 'DOC'),
  local('5530-mau-sop-phu-luc-II-A.docx', 'Mẫu SOP — Phụ lục II-A', 'DOCX'),
  local('5530-mau-sop-phu-luc-II-B.docx', 'Mẫu SOP — Phụ lục II-B', 'DOCX'),
];
export const medicalDocuments: MedicalDocument[] = [
  {
    id: 'tt-25-2026', code: '25/2026/TT-BYT', issued: '30/06/2026', category: 'Quản lý chất lượng',
    title: 'Sửa đổi các quy định về quản lý chất lượng xét nghiệm, khám bệnh và danh mục kỹ thuật',
    summary: 'Sửa đổi một số điều của Thông tư 01/2013, 32/2023, 23/2024 và 42/2025 của Bộ Y tế.',
    use: 'Đối chiếu nội dung sửa đổi khi rà soát hệ thống tài liệu và danh mục kỹ thuật của đơn vị.',
    source: government, sourceUrl: 'https://vanban.chinhphu.vn/?classid=1&docid=218704&pageid=27160&typegroupid=6',
    attachments: [local('25-2026-sua-doi.pdf', 'Thông tư'), local('25-2026-phu-luc.pdf', 'Phụ lục')],
    status: 'updated', note: 'Ngày có hiệu lực ghi tại nguồn: 15/08/2026. Tên hiển thị được rút gọn; xem trích yếu đầy đủ ở bản gốc.', related: ['tt-01-2013'],
  },
  {
    id: 'tt-49-2018', code: '49/2018/TT-BYT', issued: '28/12/2018', category: 'Hoạt động xét nghiệm',
    title: 'Hướng dẫn hoạt động xét nghiệm trong khám bệnh, chữa bệnh',
    summary: 'Quy định về tổ chức hoạt động xét nghiệm và trách nhiệm của những người tham gia tại cơ sở khám bệnh, chữa bệnh.',
    use: 'Đối chiếu phân công trách nhiệm giữa khoa xét nghiệm và khoa lâm sàng trong việc chỉ định và trả kết quả.',
    source: 'Sở Y tế Hà Tĩnh',
    sourceUrl: 'https://soyte.hatinh.gov.vn/hoat-dong-dieu-hanh/trung-uong/thong-tu-huong-dan-hoat-dong-xet-nghiem-trong-kham-benh-chua.html',
    attachments: [local('49-2018-hoat-dong-xet-nghiem.pdf', 'Thông tư 49/2018')],
    keywords: 'tổ chức khoa xét nghiệm trách nhiệm quản lý kết quả',
  },
  {
    id: 'qd-5530-2015', code: '5530/QĐ-BYT', issued: '25/12/2015', category: 'Quản lý chất lượng',
    title: 'Hướng dẫn xây dựng quy trình thực hành chuẩn trong quản lý chất lượng xét nghiệm',
    summary: 'Tài liệu nền để tổ chức, trình bày và kiểm soát quy trình thực hành chuẩn (SOP).',
    use: 'Bắt đầu từ hướng dẫn viết và hai mẫu phụ lục; hoàn thiện cho từng quy trình tại đơn vị.',
    source: kcb, sourceUrl: 'https://kcb.vn/van-ban/quyet-dinh-ban-hanh-huong-dan-xay-dung-quy-trinh-thuc-hanh-chuan-trong-quan-ly-chat-luong-xet-nghiem.html',
    attachments: sopTemplates, keywords: 'SOP quy trình kỹ thuật quy trình quản lý biểu mẫu',
  },
  {
    id: 'qd-2429-2017', code: '2429/QĐ-BYT', issued: '12/06/2017', category: 'Quản lý chất lượng',
    title: 'Tiêu chí đánh giá mức chất lượng phòng xét nghiệm y học',
    summary: 'Bộ tiêu chí để tự đánh giá và xác định nội dung cần cải tiến trong hệ thống chất lượng phòng xét nghiệm.',
    use: 'Đối chiếu phần quản lý tài liệu, quá trình xét nghiệm, thiết bị, nhân sự và an toàn khi hoàn thiện SOP.',
    source: kcb, sourceUrl: 'https://kcb.vn/van-ban/quyet-dinh-so-2429-qd-byt-ngay-12-6-2017-ban-hanh-tieu-chi-danh-gia-muc-chat-luong-phong-xet-nghiem-y-hoc.html',
    attachments: [local('2429-tieu-chi-chat-luong.pdf', 'Bộ tiêu chí')], keywords: 'QC IQC EQA nội kiểm ngoại kiểm đánh giá chất lượng',
  },
  {
    id: 'tt-01-2013', code: '01/2013/TT-BYT', issued: '11/01/2013', category: 'Quản lý chất lượng',
    title: 'Hướng dẫn thực hiện quản lý chất lượng xét nghiệm tại cơ sở khám bệnh, chữa bệnh',
    summary: 'Quy định nội dung và trách nhiệm thực hiện quản lý chất lượng xét nghiệm.',
    use: 'Tham khảo khi phân công trách nhiệm và xây dựng quy trình quản lý chất lượng, nội kiểm, ngoại kiểm.',
    source: government, sourceUrl: 'https://vanban.chinhphu.vn/default.aspx?docid=166147&pageid=27160',
    attachments: [local('01-2013-quan-ly-chat-luong.docx', 'Bản văn bản', 'DOCX')],
    status: 'amended', note: 'Đã được sửa đổi, bổ sung bởi Thông tư 25/2026/TT-BYT. Tệp đính kèm là bản năm 2013, chưa hợp nhất nội dung sửa đổi.', related: ['tt-25-2026'],
  },
  {
    id: 'tt-37-2017', code: '37/2017/TT-BYT', issued: '25/09/2017', category: 'An toàn sinh học',
    title: 'Thực hành bảo đảm an toàn sinh học trong phòng xét nghiệm',
    summary: 'Quy định thực hành an toàn sinh học đối với phòng xét nghiệm làm việc với vi sinh vật và bệnh phẩm có nguy cơ truyền nhiễm.',
    use: 'Tham khảo phần bảo hộ, thực hành làm việc, khử nhiễm và ứng phó sự cố trong quy trình an toàn.',
    source: 'Sở Y tế Đồng Nai',
    sourceUrl: 'https://syt.dongnai.gov.vn/vi/van-ban/detail/Thong-tu-quy-dinh-ve-thuc-hanh-dam-bao-an-toan-sinh-hoc-trong-phong-xet-nghiem-718/',
    attachments: [local('37-2017-an-toan-sinh-hoc.pdf', 'Thông tư 37/2017')],
    keywords: 'ATSH phòng hộ PPE tràn đổ phơi nhiễm',
  },
  {
    id: 'tt-20-2021', code: '20/2021/TT-BYT', issued: '26/11/2021', category: 'An toàn sinh học',
    title: 'Quản lý chất thải y tế trong phạm vi khuôn viên cơ sở y tế',
    summary: 'Quy định việc quản lý chất thải y tế trong khuôn viên cơ sở y tế.',
    use: 'Tham khảo khi soạn quy trình phân loại, thu gom, lưu giữ và bàn giao chất thải xét nghiệm.',
    source: government, sourceUrl: 'https://vanban.chinhphu.vn/default.aspx?docid=204797&pageid=27160',
    attachments: [local('20-2021-chat-thai-y-te.pdf', 'Thông tư 20/2021')], keywords: 'chất thải sắc nhọn lây nhiễm rác thải',
  },
  {
    id: 'qd-320-2014', code: '320/QĐ-BYT', issued: '23/01/2014', category: 'Sinh hoá',
    title: 'Hướng dẫn quy trình kỹ thuật chuyên ngành Hóa sinh',
    summary: 'Bộ hướng dẫn gồm 220 quy trình kỹ thuật hóa sinh.',
    use: 'Tra nguyên lý, chuẩn bị, thực hiện và nhận định kết quả của kỹ thuật tương ứng; đối chiếu với phương pháp đang dùng.',
    source: kcb, sourceUrl: 'https://kcb.vn/van-ban/quy-trinh-ky-thuat-chuyen-nganh-hoa-sinh.html?categoryId=101795515',
    attachments: [local('320-hoa-sinh-2014.pdf', 'Hướng dẫn kỹ thuật')], keywords: 'glucose creatinin ure ALT AST lipid điện giải hóa sinh',
  },
  {
    id: 'qd-7034-2018', code: '7034/QĐ-BYT', issued: '21/11/2018', category: 'Sinh hoá',
    title: 'Hướng dẫn quy trình kỹ thuật chuyên ngành Hóa sinh — năm 2018',
    summary: 'Tài liệu hướng dẫn 130 quy trình kỹ thuật hóa sinh được đăng trên Cổng Cục Quản lý Khám, chữa bệnh.',
    use: 'Bổ sung nguồn tham khảo kỹ thuật khi xây dựng hoặc rà soát quy trình sinh hoá.',
    source: kcb, sourceUrl: 'https://kcb.vn/quy-trinh/quyet-dinh-7034-qd-byt-ngay-21-11-2018-cua-bo-y-te-ve-viec-b.html',
    attachments: [local('7034-hoa-sinh-2018.pdf', 'Hướng dẫn kỹ thuật')], keywords: 'hóa sinh miễn dịch xét nghiệm',
  },
  ...([1, 2, 3] as const).map((volume): MedicalDocument => ({
    id: `qd-${372 + volume}-2026`, code: `${372 + volume}/QĐ-BYT`, issued: '05/02/2026', category: 'Sinh hoá',
    title: `Hướng dẫn quy trình kỹ thuật về Hóa sinh — Tập ${volume}`,
    summary: `Tập ${volume} trong bộ tài liệu hướng dẫn quy trình kỹ thuật hóa sinh ban hành năm 2026.`,
    use: 'Tham khảo nội dung để chuẩn bị cập nhật SOP; theo dõi đúng thời điểm hiệu lực đã được sửa đổi.',
    source: volume === 3 ? 'Bệnh viện Đa khoa Bạc Liêu — bản văn bản Bộ Y tế' : 'Trung tâm Y tế Quy Nhơn — bản văn bản Bộ Y tế',
    sourceUrl: volume === 3 ? 'https://bvdkbaclieu.gov.vn/upload/1000079/20260305/707_Quyet-dinh-375-QD-BYT_666827f45b.pdf' : `https://benhvienquynhon.gov.vn/van-ban/van-ban-bo-y-te/quyet-dinh-so-${372 + volume}-qd-byt-ve-viec-ban-hanh-tai-lieu-chuyen-mon-huong-dan-quy-trinh-ky-thuat-ve-hoa-sinh-tap-${volume}/`,
    attachments: volume === 3 ? [local('375-hoa-sinh-2026.pdf', 'Hướng dẫn kỹ thuật')] : [{label: 'Tài liệu do nguồn đính kèm', format: 'Xem tệp', href: volume === 1 ? 'https://drive.google.com/file/d/15XjgZGOs-GgYH-pACyVKQMLPM_qFWQWx/preview' : 'https://drive.google.com/file/d/1U5aRRTF34jTGieg19mMPyAupyeibtCy4/preview'}],
    status: 'future', note: futureNote, related: ['qd-1986-2026'], keywords: 'hóa sinh 2028',
  })),
  {
    id: 'qd-2017-2014', code: '2017/QĐ-BYT', issued: '09/06/2014', category: 'Huyết học',
    title: 'Quy trình kỹ thuật Huyết học – Truyền máu – Miễn dịch – Di truyền – Sinh học phân tử',
    summary: 'Tài liệu kỹ thuật liên ngành được Bộ Y tế ban hành năm 2014.',
    use: 'Tra quy trình tương ứng trong huyết học, đông máu, truyền máu và các kỹ thuật liên quan.',
    source: kcb, sourceUrl: 'https://kcb.vn/van-ban/quy-trinh-ky-thuat-chuyen-nganh-huyet-hoc-truyen-mau-mien-dich-di-truyen-sinh-hoc-phan-tu.html',
    attachments: [local('2017-huyet-hoc-2014.pdf', 'Hướng dẫn kỹ thuật')], keywords: 'đông máu truyền máu tế bào tủy',
  },
  {
    id: 'qd-3336-2017', code: '3336/QĐ-BYT', issued: '20/07/2017', category: 'Huyết học',
    title: 'Quy trình kỹ thuật Huyết học – Truyền máu – Miễn dịch – Di truyền – Sinh học phân tử, năm 2017',
    summary: 'Bộ hướng dẫn kỹ thuật được công bố kèm Quyết định 3336/QĐ-BYT.',
    use: 'Đọc cùng các tài liệu chuyên ngành để chọn đúng quy trình và kỹ thuật đang triển khai tại đơn vị.',
    source: kcb, sourceUrl: 'https://kcb.vn/phac-do/quyet-dinh-so-3336-qd-byt-ngay-20-7-2017-va-tai-lieu-huong-d.html',
    attachments: [local('3336-huyet-hoc-2017.pdf', 'Hướng dẫn kỹ thuật')], keywords: 'đông máu truyền máu miễn dịch di truyền',
  },
  {
    id: 'qd-3639-2025', code: '3639/QĐ-BYT', issued: '25/11/2025', category: 'Huyết học',
    title: 'Hướng dẫn quy trình kỹ thuật về Huyết học — Tập 1',
    summary: 'Tài liệu huyết học ban hành năm 2025; cần đọc cùng quyết định điều chỉnh hiệu lực năm 2026.',
    use: 'Chuẩn bị cập nhật các quy trình huyết học, bảo đảm chọn đúng kỹ thuật và phạm vi của tập tài liệu.',
    source: 'Trung tâm Y tế Quy Nhơn — bản văn bản Bộ Y tế',
    sourceUrl: 'https://benhvienquynhon.gov.vn/van-ban/van-ban-bo-y-te/quyet-dinh-so-3639-qd-byt-ve-viec-ban-hanh-tai-lieu-chuyen-mon-huong-dan-quy-trinh-ky-thuat-ve-huyet-hoc-tap-1/',
    attachments: [{label: 'Tài liệu do nguồn đính kèm', format: 'Xem tệp', href: 'https://drive.google.com/file/d/1TabKRrX8fHGRtUIgm63QSV8EmuPbaQ3P/preview'}],
    status: 'future', note: futureNote, related: ['qd-1986-2026'], keywords: 'CBC công thức máu huyết đồ 2028',
  },
  {
    id: 'qd-2633-2025', code: '2633/QĐ-BYT', issued: '19/08/2025', category: 'Vi sinh',
    title: 'Hướng dẫn quy trình kỹ thuật về Vi sinh — Tập 1',
    summary: 'Gồm 455 quy trình kỹ thuật vi sinh, ban hành kèm Quyết định 2633/QĐ-BYT.',
    use: 'Nguồn để tra kỹ thuật vi sinh khi xây dựng hoặc cập nhật SOP của đơn vị.',
    source: kcb, sourceUrl: 'https://kcb.vn/tin-tuc/huong-dan-quy-trinh-ky-thuat-ve-vi-sinh-tap-1.html',
    attachments: [local('vi-sinh-tap-1-2025.pdf', 'Hướng dẫn kỹ thuật')], status: 'updated',
    note: 'Điều 3 bãi bỏ một số quy trình trong Quyết định 26/QĐ-BYT và 6769/QĐ-BYT; không bãi bỏ toàn bộ hai bộ tài liệu. Xem danh sách cụ thể ở trang quyết định.',
    keywords: 'nhuộm Gram nuôi cấy định danh kháng sinh đồ AST vi khuẩn nấm bệnh phẩm',
  },
  {
    id: 'qd-2643-2025', code: '2643/QĐ-BYT', issued: '20/08/2025', category: 'Vi sinh',
    title: 'Hướng dẫn quy trình kỹ thuật về Vi sinh — Tập 2',
    summary: 'Tập tài liệu vi sinh cần đối chiếu thời điểm áp dụng được sửa đổi năm 2026.',
    use: 'Tham khảo để chuẩn bị cập nhật danh mục và quy trình kỹ thuật vi sinh.',
    source: 'Sở Y tế Gia Lai — bản văn bản Bộ Y tế',
    sourceUrl: 'https://syt.gialai.gov.vn/index.php/vi/van-ban-chi-dao-dieu-hanh/detail/Quyet-dinh-so-2643-QD-BYT-20-08-2025-Ve-viec-ban-hanh-tai-lieu-chuyen-mon-Huong-dan-quy-trinh-ky-thuat-ve-Vi-sinh-Tap-2-3210/',
    attachments: [], status: 'future',
    note: 'Thời điểm áp dụng được chuyển đến 01/01/2028 theo khoản 3 Điều 1 Quyết định 1986/QĐ-BYT. Nguồn có tệp đính kèm.', related: ['qd-1986-2026'],
  },
  {
    id: 'qd-1986-2026', code: '1986/QĐ-BYT', issued: '01/07/2026', category: 'Quản lý chất lượng',
    title: 'Sửa đổi hiệu lực và thời điểm áp dụng một số hướng dẫn quy trình kỹ thuật',
    summary: 'Điều chỉnh thời điểm áp dụng hoặc hiệu lực của các quyết định được liệt kê trong văn bản.',
    use: 'Kiểm tra trước khi viện dẫn các bộ Hóa sinh 2026, Huyết học 2025 và Vi sinh Tập 2.',
    source: kcb, sourceUrl: amendmentSource,
    attachments: [local('1986-thoi-diem-ap-dung-2026.pdf', 'Quyết định sửa đổi')],
    status: 'updated', note: 'Các mục liên quan trong danh mục này được chuyển đến 01/01/2028. Không áp dụng mốc này cho mọi tài liệu của Bộ Y tế.',
    keywords: 'hiệu lực thời điểm áp dụng 2028 373 374 375 3639 2643',
  },
];

export const normalizeDocumentQuery = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();
export function matchesMedicalDocument(doc: MedicalDocument, query: string) {
  const haystack = normalizeDocumentQuery([doc.code, doc.title, doc.summary, doc.use, doc.category, doc.keywords || ''].join(' '));
  return normalizeDocumentQuery(query).trim().split(/\s+/).every(word => haystack.includes(word));
}

export const sopGuides = [
  {
    category: 'Sinh hoá' as const, short: 'Từ phương pháp đến kết quả', documents: ['qd-320-2014', 'qd-7034-2018', 'qd-373-2026', 'qd-374-2026', 'qd-375-2026'],
    topics: ['Nguyên lý và phương pháp của đúng xét nghiệm.', 'Loại mẫu, điều kiện tiếp nhận, bảo quản và tiêu chí từ chối mẫu.', 'Hiệu chuẩn, nội kiểm, xử lý QC không đạt và xác nhận kết quả.', 'Khoảng đo, đơn vị, khoảng tham chiếu và các yếu tố gây nhiễu theo phương pháp.'],
    example: 'Khi viết SOP glucose trên AU680, điền thông tin theo đúng thuốc thử, hướng dẫn sử dụng và hồ sơ xác nhận phương pháp của đơn vị.',
  },
  {
    category: 'Huyết học' as const, short: 'Từ bệnh phẩm đến nhận định', documents: ['qd-2017-2014', 'qd-3336-2017', 'qd-3639-2025'],
    topics: ['Phạm vi kỹ thuật: huyết học tế bào, đông máu hoặc truyền máu.', 'Chất chống đông, thể tích và chất lượng mẫu theo xét nghiệm.', 'Kiểm soát thiết bị, QC, cờ cảnh báo và điều kiện kiểm tra lại.', 'Cách ghi nhận, duyệt, thông báo kết quả và lưu hồ sơ.'],
    example: 'Với SOP công thức máu trên BC-6800 hoặc DxH, mô tả tiêu chí kiểm tra lại và xem tiêu bản theo quy định đã được đơn vị phê duyệt.',
  },
  {
    category: 'Vi sinh' as const, short: 'Từ tiếp nhận đến định danh', documents: ['qd-2633-2025', 'qd-2643-2025', 'tt-37-2017'],
    topics: ['Loại bệnh phẩm, tiếp nhận, vận chuyển và tiêu chí đánh giá mẫu.', 'Lựa chọn kỹ thuật, kiểm soát chất lượng và ghi nhận từng công đoạn.', 'Cách báo cáo định danh, kết quả sơ bộ và kết quả cuối cùng.', 'Phiên bản tài liệu diễn giải kháng sinh đồ, hồ sơ kiểm soát và an toàn sinh học.'],
    example: 'Với SOP định danh và kháng sinh đồ trên PHOENIX M50, ghi đúng panel, hướng dẫn hãng và phiên bản CLSI hoặc EUCAST được đơn vị lựa chọn.',
  },
];
