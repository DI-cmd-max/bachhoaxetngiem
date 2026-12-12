# Cập nhật huyết học và câu hỏi xét nghiệm — 16/10/2026

## Nội dung mới

- `/huyet-hoc`: 16 giai đoạn trong ba dòng bạch cầu hạt, hồng cầu và mẫu tiểu cầu; tên Việt/Anh, nhân, bào tương, hạt và nguồn đối chiếu.
- 6 nhóm hình thái: tăng/giảm phân múi, hạt độc, giảm hạt, tăng tiểu cầu và giảm tiểu cầu/vón cụm.
- Tiêu bản đại diện AML, ALL, CML, CLL và beta-thalassemia. 16 ảnh thật có tác giả, nguồn, giấy phép và loại bệnh phẩm; ảnh tuỷ được ghi rõ. Ảnh không dùng để tự xác định chẩn đoán.
- 9 ca CBC mô phỏng: hồng cầu nhỏ, thalassemia, hồng cầu to, blast, chuyển trái, vón tiểu cầu, tăng tiểu cầu, lipemia và thiếu máu do thận. MCV/MCH/MCHC tính từ dữ liệu ca; đơn vị Hb g/dL, Hct %, RBC 10¹²/L, WBC/PLT 10⁹/L.
- `/cau-hoi-xet-nghiem`: chuyên mục “1000 câu hỏi xét nghiệm” với **60 câu hiện có**, không khẳng định đã có 1000. Gồm 35 câu huyết học, 15 câu sinh hoá/nhiễu, 10 câu tiền phân tích/QLCL và 51 nguồn tham khảo.
- Mỗi câu mặc định ẩn đáp án, bấm “Xem câu trả lời” để mở. Có tìm kiếm không dấu, lọc nhóm, phân trang 12 câu; chuyển bộ lọc/trang sẽ đóng lại các đáp án.
- Menu Khám phá có liên kết đến chuyên mục câu hỏi; trang Huyết học có liên kết ôn tập.

## Cách cập nhật Vercel

Thay mã nguồn dự án bằng gói này theo cách đang dùng, giữ các biến môi trường và dữ liệu của dự án hiện có. Sau đó chạy build/deploy trên Vercel. Riêng phần nội dung mới không yêu cầu migration hoặc biến môi trường bổ sung.

Các tệp nội dung chính: `lib/hematology-data.ts`, `lib/hematology-images.json`, `lib/lab-questions.json`; ảnh nằm trong `public/images/hematology`. Giữ thông tin tác giả, giấy phép và nguồn khi tái sử dụng ảnh.

## Kiểm tra

- Dữ liệu: 60 ID/câu hỏi duy nhất; đáp án và nguồn tham chiếu đầy đủ.
- HTML render: 12 câu trang đầu đều có phần đáp án đóng; đủ các tình huống triglyceride, cắt lách, thận và tán huyết.
- Kiểm tra công thức: 9 ca có dữ liệu hữu hạn, MCV ca thalassemia = 60 fL, ca hồng cầu to = 110 fL; ca lipemia minh hoạ MCHC cao không tương xứng.
- 16 ảnh có tệp, chú thích, tác giả và thông tin giấy phép.
- TypeScript và production build đạt trên bản Sites và bản Vercel.
- Chưa kiểm tra bố cục và thao tác trực tiếp bằng trình duyệt trong phiên này vì công cụ kiểm tra trình duyệt không khả dụng. Nội dung là tài liệu học tập có nguồn, chưa thay thế quy trình chuyên môn tại đơn vị.
