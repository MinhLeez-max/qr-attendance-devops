# QR Attendance trên Cloudflare Pages, Render và Neon

## 1. Luồng triển khai

```text
Trình duyệt → Cloudflare Pages (React/Vite)
            → Render Backend (/api, JWT, CORS) → Neon PostgreSQL (TLS)
                                             → Render QR Service (HTTPS, API key)
GitHub SHA → Jenkins Quality Gate → phát hành thủ công cùng SHA
```

Đích dự kiến là `https://qr-attendance-devops.pages.dev` nếu tên dự án còn khả dụng. GitHub lưu mã nguồn. Jenkins dùng để duyệt bản phát hành và không cần chạy khi giảng viên truy cập ứng dụng đã phát hành. GitHub, tài khoản các nhà cung cấp và một máy chạy Jenkins chỉ cần khi tạo hoặc cập nhật bản phát hành. Dùng bản demo với dữ liệu giả.

Hai dịch vụ Render dùng gói Free và nghe trên `0.0.0.0:$PORT` do Render cấp. QR service Free phải dùng Web Service HTTPS. Endpoint nghiệp vụ QR đã yêu cầu `x-internal-api-key`. Blueprint tắt `/metrics` và auto-deploy trên cả hai dịch vụ. Gói Free có cold start, có thể mất khoảng một phút. Trước khi demo, mở `/health/ready` của cả hai Render URL và đợi HTTP 200, sau đó mới đăng nhập hoặc tạo QR. Kiểm tra hạn mức của workspace và giữ tắt các tùy chọn trả phí, kể cả nâng gói hoặc mua thêm dung lượng. [Giới hạn Render Free](https://render.com/docs/free)

## 2. Duyệt bản phát hành

1. Chạy toàn bộ Quality Gate trên checkout riêng để Prisma không tranh DLL với Backend đang chạy. Xác nhận cổng 5434 trống. Duy trì Jenkins hiện có.
2. Sau khi được duyệt commit/push, chạy Jenkins cho chính SHA định phát hành. Dùng job kiểm thử riêng hoặc cấu hình checkout branch cho lượt này. Lưu link build SUCCESS, bốn báo cáo JUnit và kết quả smoke.
3. Chỉ tạo Blueprint hoặc bấm deploy sau bước 2 và sau khi có phê duyệt công khai. Chọn đúng branch, kiểm tra SHA. Khi có bản mới, triển khai theo commit đã vượt Jenkins gate. Render đặt `autoDeployTrigger: off`, Cloudflare dùng Direct Upload từ build đã duyệt. [Render Blueprint](https://render.com/docs/blueprint-spec) · [Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)

## 3. Neon

1. Đăng nhập Neon Console. Tạo project Free riêng cho bản demo và tạo database `qr_attendance_demo`. Chọn khu vực gần Render nếu hai nhà cung cấp cùng hỗ trợ.
2. Trong **Connect**, chọn đúng database, tắt pooling để lấy URL trực tiếp cho migration, giữ tham số TLS. Không đưa URL vào chat, Git hoặc ảnh.
3. Từ checkout cloud đã cài dependencies và chạy `npm --prefix backend run db:generate`, chạy:

   ```powershell
   powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/initialize-neon.ps1 -SeedDemo
   ```

   Nhập URL trực tiếp và ba mật khẩu riêng cho admin, giảng viên và sinh viên qua lời nhắc ẩn. Script chỉ seed khi đúng hostname Neon, URL TLS và tên database demo. Dùng tài khoản mẫu trong repo. Seed giữ mật khẩu của tài khoản đã tồn tại. Có thể bỏ `-SeedDemo` khi chỉ cần áp dụng migration. Không nạp dữ liệu PostgreSQL cục bộ lên cloud.
4. Trong **Connect**, bật pooling và lấy URL TLS để điền vào Render Backend. Sau khi seed, kiểm tra tài khoản mẫu trên bản triển khai và chia sẻ mật khẩu riêng với giảng viên. [Prisma với Neon](https://neon.com/docs/guides/prisma)

## 4. Cloudflare Pages và Render

1. Trong Cloudflare **Workers & Pages**, chọn tạo **Pages** bằng **Direct Upload**. Chọn tên `qr-attendance-devops`. Ghi lại tên miền được cấp để cấu hình CORS. Nếu giao diện yêu cầu upload ngay, chọn tên trước và hoàn thành upload ở bước 5, hoặc dùng Wrangler để tạo project trước. Không dùng Workers nếu cần hậu tố `pages.dev`.
2. Trong Render, chọn **New → Blueprint**, cấp quyền GitHub cho đúng repository và chọn nhánh cloud đã qua Jenkins. Trước khi bấm triển khai, xác nhận cả hai dịch vụ là **Free**. Nếu cần lấy URL QR thực tế trước, tạo QR Web Service theo mục tương ứng trong Blueprint, sau đó cấu hình Backend. Không tạo thêm Render Postgres.
3. Điền biến trực tiếp trong dashboard:

   | Dịch vụ | Biến | Giá trị |
   |---|---|---|
   | QR | `QR_TOKEN_SECRET` | Chuỗi ngẫu nhiên riêng, ít nhất 32 ký tự |
   | QR | `INTERNAL_API_KEY` | Khóa ngẫu nhiên dùng chung cho kết nối Backend → QR, ít nhất 32 ký tự |
   | Backend | `QR_INTERNAL_API_KEY` | Cùng giá trị với `INTERNAL_API_KEY` |
   | Backend | `JWT_SECRET` | Chuỗi ngẫu nhiên riêng, ít nhất 32 ký tự |
   | Backend | `DATABASE_URL` | URL pooled Neon có TLS, trỏ database demo |
   | Backend | `CORS_ORIGIN` | Origin Pages thực tế, ví dụ `https://qr-attendance-devops.pages.dev`, không dấu / cuối |
   | Backend | `QR_SERVICE_URL` | Origin HTTPS của QR Service trên Render, không thêm `/api` |

4. Chờ hai dịch vụ Ready. Mở `/health/ready` để xác nhận HTTP 200. Kiểm tra `/metrics` trả 404 và gọi nghiệp vụ QR thiếu API key bị từ chối.
5. Build Frontend từ đúng checkout đã duyệt. `VITE_API_URL` là cấu hình công khai và phải kết thúc bằng `/api`.

   ```powershell
   $env:VITE_API_URL = 'https://<backend-render>.onrender.com/api'
   try {
       npm.cmd --prefix frontend run build
       if ($LASTEXITCODE -ne 0) { throw 'Frontend build failed' }
   } finally {
       Remove-Item Env:VITE_API_URL
   }
   ```

   Upload **nội dung** `frontend/dist` vào Pages. Bản build chứa `_redirects` để React Router tải lại đường dẫn con và `_headers` để camera được phép ở origin của ứng dụng. `VITE_API_URL` được nhúng khi build. Nếu URL Backend đổi, build lại. Kiểm tra dashboard và giữ production deployments ở chế độ thủ công.

## 5. Nghiệm thu và bằng chứng báo cáo

Kiểm tra cục bộ trên worktree cloud ngày 03/12/2026. Quality Gate đạt 458/458 test gồm Backend 138, QR Service 38, Frontend 251 và PostgreSQL 31. Lint, build Frontend và ngưỡng coverage đạt. Build thử với origin API HTTPS giả xác nhận URL được nhúng và hai file Pages có trong `dist`. Probe cục bộ xác nhận CORS preflight 204, hai endpoint metrics 404 và QR thiếu khóa trả 401 khi bật cấu hình cloud.

Compose smoke test `qr-attendance-smoke-d057f33f` đạt. Hai vai trò đăng nhập HTTP 200, tạo phiên 201, phát QR 200, điểm danh 201, từ chối điểm danh trùng 409, đọc lịch sử 200 và đóng phiên 200. Script dùng database tạm riêng và dọn stack. Bằng chứng này thuộc môi trường cục bộ.

Kiểm tra dependency với `npm audit --omit=dev` không báo lỗi ở QR Service và Frontend. Backend báo bốn mục high trong chuỗi Prisma CLI. Cần xem xét các advisory trước khi dùng bản triển khai với dữ liệu thật. Bản phát hành đồ án giới hạn ở dữ liệu giả.

| Kiểm tra | Điều kiện đạt |
|---|---|
| Phát hành | Pages URL và hai Render URL HTTPS, SHA phát hành khớp build Jenkins đã duyệt |
| React Router | Mở trực tiếp và tải lại `/login` và một trang bên trong ứng dụng |
| Xác thực và phân quyền | Đăng nhập giảng viên, sinh viên. Sinh viên không truy cập tài nguyên hoặc chức năng quản trị. API từ chối token thiếu hoặc sai. |
| Lớp, phiên và QR | Mở lớp mẫu, tạo phiên, hiện QR, dùng điện thoại quét qua HTTPS, cho phép camera và thấy bản ghi |
| Lịch sử và điểm danh trùng | Lịch sử sinh viên và danh sách giảng viên khớp. API từ chối lần điểm danh trùng. Đóng phiên. |
| Bề mặt công khai | Metrics trả 404, QR thiếu khóa bị từ chối, Jenkins và PostgreSQL của máy cá nhân không được công khai |

Ghi ngày, SHA, build Jenkins, URL Pages, kết quả Render/Neon, thiết bị/trình duyệt và kết quả từng mục. Dùng screenshot đã che token, URL kết nối và dữ liệu nhận dạng. Giữ chứng cứ HTTP và ảnh camera tách khỏi secrets.

**Phụ lục báo cáo đồ án.** Mô hình bổ sung cho hai lượt CI PASS/FAIL đã nghiệm thu trước đó. Lần triển khai công khai chỉ được ghi hoàn thành sau khi chạy bảng nghiệm thu. Ghi production deployment và incident theo thời điểm UTC nếu thu đủ dữ liệu DORA; không tính hai lượt CI là lượt triển khai.
