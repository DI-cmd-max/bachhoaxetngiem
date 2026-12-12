# Biểu đồ Sigma, Pfr và Ped — 01/10/2026

Trong `/cong-cu` → Six Sigma:

- Thêm biểu đồ quyết định phương pháp chuẩn hoá theo Westgard: x = CV/TEa × 100, y = |Bias|/TEa × 100, các đường 2–6 Sigma và điểm cập nhật theo số liệu nhập.
- Hiển thị đúng dấu của Sigma khi |Bias| vượt TEa; không ép điểm vượt phạm vi vào cạnh biểu đồ. TEa và CV phải dương, kết quả phải hữu hạn.
- Giải thích Pfr (loại nhầm lượt đang ổn định) và Ped (phát hiện sai số với độ lớn cụ thể).
- Có đường cong xác suất và bảng so sánh quy tắc đơn 1:2s, 1:3s; chọn N = 1, 2 hoặc 4 và dịch hệ thống δ = 0–6 SD.
- Ví dụ giả định các phép đo QC độc lập, phân bố chuẩn, cùng dịch δ SD, SD không đổi, xét một lượt (R = 1). Tính bằng phân phối chuẩn, không dùng tỷ lệ ước đoán gán theo Sigma.
- 1:2s chỉ được coi là quy tắc loại lượt độc lập trong ví dụ so sánh; lưu ý rõ vai trò cảnh báo trong đa quy tắc truyền thống.
- Thêm từ khoá Pfr/Ped vào tìm kiếm và phần tra cứu sẵn có.

Nguồn được đặt cạnh nội dung: Westgard Normalized Operating Point Calculator, Power Function Graphs, Power Function Graphs of Multirules và bài báo Internal quality control: planning and implementation strategies. Đây là biểu đồ tự vẽ từ các công thức; không sao chép hình nguồn.

## Cập nhật và kiểm tra

Không cần thêm biến môi trường hoặc migration cho phần này. Giữ cấu hình đăng nhập, ảnh/bài viết và góp ý của phiên bản trước; tự cập nhật dự án Vercel hiện có bằng gói mã nguồn mới.

`pnpm test:sigma` kiểm tra các mốc xác suất chuẩn, ảnh hưởng của N và độ dịch, toạ độ/đường Sigma, Bias âm và dữ liệu không hợp lệ. Các mốc ví dụ: 1:3s, N=1 có Pfr ≈ 0,27%; 1:2s, N=2 có Pfr ≈ 8,89%; 1:3s, N=2, dịch 3 SD có Ped ≈ 75%.

Đã kiểm tra TypeScript, production build và nội dung HTML. Chưa kiểm tra thao tác và bố cục trong trình duyệt ở phiên này do công cụ xem thử không khả dụng.
