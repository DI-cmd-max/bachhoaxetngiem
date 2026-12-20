# Bách Hoá Xét Nghiệm — bản Vercel

**Bản ngày 20/12/2026:** tích hợp giao diện và hai thư viện từ bản xem thử 19/12. Tab **Văn bản Bộ Y tế** ngay trên thanh chính có 18 văn bản và 17 tệp tải trực tiếp. Xem [chi tiết và cách cập nhật](CAP-NHAT-20-12-2026.md).

**Cập nhật 17/10/2026:** bổ sung ảnh cho đủ 16 giai đoạn tế bào; nâng bộ câu hỏi lên 84, có 4 nút chọn nhanh đường niệu, đông máu, tuyến giáp và troponin. Xem `CAP-NHAT-17-10-2026.md`.

**Cập nhật 16/10/2026:** mở rộng huyết học với ảnh tiêu bản, tế bào đầu dòng và 9 ca CBC; thêm 60 câu hỏi có đáp án ẩn. Xem `CAP-NHAT-HUYET-HOC-16-10-2026.md`.

**Bổ sung Sigma 01/10/2026:** biểu đồ Sigma theo Westgard, giải thích Pfr/Ped và đường cong xác suất tương tác. Xem `CAP-NHAT-SIGMA-01-10-2026.md`; chạy `pnpm test:sigma`.

**Cập nhật 01/10/2026:** thêm Chuyên môn → Giải phẫu bệnh, 14 mục về phương pháp nhuộm và lưu ý chất lượng tiêu bản. Xem `CAP-NHAT-01-10-2026.md`.

**Cập nhật 30/09/2026:** menu xổ xuống theo nhóm, chia sẻ ảnh/bài viết riêng, bộ lọc nội dung và góp ý website. Đọc `CAP-NHAT-30-09-2026.md` và chạy `pnpm db:migrate` để bổ sung migration 003 trước khi dùng bản mới.

Bản cập nhật ngày 29/09/2026, chuyển từ mã nguồn Sites `2bc7566` sang Next.js chuẩn. Giữ nội dung chuyên ngành, công cụ QC, mục CLSI, Randox/Bio-Rad, mô phỏng mạch máu và tự động hoá Roche.

## Bổ sung ngày 29/09/2026

- Tab `/van-ban-bo-y-te`: 17 văn bản Bộ Y tế về quản lý chất lượng, an toàn sinh học và quy trình sinh hoá, huyết học, vi sinh.
- Tìm theo số hiệu hoặc từ khoá không dấu, lọc chuyên ngành; tích hợp vào tìm kiếm chung và menu di động.
- Mục “Tham khảo viết SOP”: mẫu gốc theo Quyết định 5530/QĐ-BYT, nguồn theo từng chuyên ngành và gợi ý hoàn thiện quy trình.
- Đọc cùng Thông tư 25/2026/TT-BYT và Quyết định 1986/QĐ-BYT; các bộ tài liệu có mốc 2028 được ghi rõ.
- Tệp đính kèm đã tải được nằm trong `public/documents/bo-y-te`; các tệp khác liên kết trực tiếp đến nguồn công bố.
- Đây là danh mục tuyển chọn, không tự cập nhật tình trạng hiệu lực pháp lý. Khi bổ sung văn bản, sửa `lib/medical-documents.ts` và đối chiếu nguồn.
- Gói mã nguồn để chủ website tự cập nhật dự án Vercel hiện có. Không cần thêm biến môi trường cho tab mới.
- Kiểm tra của lần cập nhật này: TypeScript và production build đạt; 5 đường dẫn trả HTTP 200; 14 tệp đính kèm tải được qua bản chạy và khớp SHA-256 với tệp nguồn.
- Chưa xác nhận tương tác và bố cục trực quan bằng trình duyệt trong phiên này vì môi trường xem thử không khởi động được. Các kết quả kiểm tra tính năng đóng góp bên dưới thuộc bản bàn giao trước.

## Trạng thái các tính năng đã có

- Có đủ sáu ảnh do chủ website cung cấp: AU680, cobas 8000/e801, Alinity i, Atellica IM, Mindray BC-6800 và DxH 600.
- Có mã nguồn đăng nhập, gửi ảnh/bài, xem bài của mình, duyệt/từ chối và hiển thị ảnh đã duyệt trong hồ sơ máy.
- Đã qua cài đặt theo lockfile, build/TypeScript, kiểm tra handler với PostgreSQL cục bộ và kiểm tra HTTP bản production. Kiểm tra trình duyệt từ xa bị lỗi kết nối nên chưa xác nhận lại giao diện trong phiên này.
- Chưa triển khai lên Vercel. Chưa tạo hoặc kết nối tài nguyên Clerk, Neon và Blob của tài khoản người dùng.
- Khi chưa cấu hình dịch vụ, website vẫn xem được; góc đóng góp thông báo đang thiết lập và không nhận bài. Không báo gửi thành công khi chưa lưu được.
- Bài viết và ảnh cộng đồng đã lưu trên Sites chưa được chuyển sang cơ sở dữ liệu mới. Sáu ảnh máy có sẵn đã nằm trong mã nguồn.

## Cấu hình dự án Vercel hiện có

Chọn đúng dự án chứa website trước khi triển khai. Nếu dự án đã liên kết GitHub, cập nhật mã nguồn trong đúng repository và nhánh đang dùng. Cấu hình build nằm trong `vercel.json`; thư mục gốc phải là thư mục chứa `package.json`. Dùng Node.js 24.x và pnpm 11.25.0.

Các chuyên mục và ảnh máy chạy được ngay sau build. Để mở gửi bài, cần kết nối các dịch vụ dưới đây vào cùng dự án:

| Dịch vụ | Công dụng | Biến cấu hình |
| --- | --- | --- |
| Clerk | Đăng ký, đăng nhập, xác minh email | `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` |
| Neon Postgres | Lưu bài, người gửi, trạng thái duyệt | `DATABASE_URL` |
| Vercel Blob **Private** | Lưu ảnh; ảnh chờ duyệt chỉ người gửi/người duyệt đọc được | `BLOB_READ_WRITE_TOKEN`, hoặc `BLOB_STORE_ID` cùng `VERCEL_OIDC_TOKEN` do Vercel cấp |
| Email quản trị | Chỉ tài khoản có email đã xác minh này được duyệt | `CONTRIBUTION_MODERATOR_EMAIL` |

Xem tên biến và đường dẫn đăng nhập trong `.env.example`. Không đưa file `.env.local` hoặc giá trị bí mật lên GitHub. Đặt biến cho môi trường Preview trước để kiểm tra; cấu hình riêng cho Production. Trong Clerk, bật email và bước xác minh email, cấu hình đúng tên miền website, dùng khóa production khi phát hành chính thức.

Chưa tạo dịch vụ hoặc phát sinh đăng ký trả phí trong quá trình chuẩn bị gói này. Khi thiết lập, xem gói/hạn mức của tài khoản trước khi chọn tài nguyên.

## Dựng và kiểm tra

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
pnpm build
pnpm start
```

Sau khi đã kết nối đúng dự án và tải các biến môi trường vào `.env.local`:

```bash
pnpm check:env
pnpm db:migrate
```

Migration tạo bảng/chỉ mục nếu chưa có, không xóa bảng hay dữ liệu. Không tự chạy migration trong bước build. Migration không nhập dữ liệu từ Sites; nếu cần giữ các bài cũ, phải xuất dữ liệu và ánh xạ tài khoản/ảnh trước khi chuyển.

## Kiểm tra Preview trước khi cập nhật website chính

1. Mở trang thiết bị, kiểm tra sáu ảnh và liên kết xem ảnh lớn.
2. Dùng tài khoản khác với quản trị để đăng ký, xác minh email và gửi một ảnh máy.
3. Kiểm tra bài xuất hiện trong “Bài của tôi” với trạng thái chờ duyệt; người khác chưa xem được ảnh này.
4. Đăng nhập bằng email quản trị, duyệt bài. Kiểm tra ảnh xuất hiện công khai và trong đúng hồ sơ máy.
5. Thử từ chối bài khác, xem ghi chú phản hồi và đăng xuất.
6. Chỉ sau khi luồng trên hoạt động mới phát hành vào Production của dự án đã xác minh.

`pnpm test` kiểm tra các handler thật bằng PostgreSQL cục bộ chạy trong bộ nhớ và mô phỏng biên dịch vụ đăng nhập/kho ảnh. Kiểm tra này không thay thế việc xác nhận Clerk, Neon và Blob thật trên Preview.

## Quy tắc gửi nội dung

Ảnh JPG, PNG hoặc WebP tối đa 4 MB, có kiểm tra chữ ký tệp ở máy chủ. Giới hạn 4 MB chừa chỗ cho biểu mẫu trong giới hạn request của Vercel. Bài mới luôn chờ duyệt. API kiểm tra tài khoản đã xác minh email và quyền người duyệt; không tin các header xác thực của Sites khi chạy trên Vercel. Giới hạn 20 nội dung/tài khoản trong 24 giờ giúp giảm gửi lặp; nên theo dõi mức sử dụng khi mở công khai.

Ảnh do người dùng gửi được lưu trong Blob Private và chỉ trả qua API có kiểm tra trạng thái/quyền. Không có khóa bí mật trong trình duyệt. Nếu lưu bài thất bại sau khi tải ảnh, API cố gắng xóa ảnh vừa tải để tránh tệp mồ côi.

## Nội dung

Nội dung phục vụ học tập, không thay thế SOP hoặc tài liệu nhà sản xuất. Lab AI hiện là công cụ tra cứu nội dung có sẵn. Ảnh DxH được ghi đúng DxH 600; ảnh Roche là toàn dây chuyền cobas 8000 có mô-đun e801. Ảnh nhỏ giữ tỷ lệ và không kéo giãn.

Tài liệu nền tảng: https://vercel.com/docs/git · https://clerk.com/docs/nextjs/getting-started/quickstart · https://neon.com/docs/serverless/serverless-driver · https://vercel.com/docs/vercel-blob/private-storage

## Góp ý website (30/09/2026)

Mục /gop-y nhận ý kiến không cần đăng nhập. Chạy pnpm db:migrate để bổ sung bảng góp ý; quản trị xem tại /quan-tri/gop-y bằng tài khoản Clerk có email khớp CONTRIBUTION_MODERATOR_EMAIL. Chi tiết trong CAP-NHAT-30-09-2026.md.
