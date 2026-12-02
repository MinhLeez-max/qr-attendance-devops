# Yêu cầu và phạm vi

## Giới hạn nguồn

Chưa truy xuất được nguyên văn đề bài 2 và toàn bộ giáo trình. Không coi danh sách dưới đây là rubric chính thức. Yêu cầu người dùng cung cấp đề bài/lesson gốc khi cần đối chiếu hoặc khi thứ tự bài chưa rõ.

## Phạm vi đã triển khai theo lịch sử

- Quản lý người dùng và phân quyền ADMIN/LECTURER/STUDENT; lớp học và enrollment; phiên điểm danh, QR có hạn, check-in, lịch sử, thống kê và giao diện responsive.
- Backend REST API, QR microservice, PostgreSQL/Prisma, React frontend.
- Unit/API/component/integration tests; database test riêng; coverage gate tự động; PowerShell và Bash; tài liệu, runbook và evidence.
- Gate phải trả exit code khác 0 khi kiểm tra bắt buộc thất bại. Không giảm ngưỡng để ép PASS.

## Bài hiện tại

Bài 6.5 Quality Gate đã hoàn thành. Phạm vi Bài 6.6 gồm JUnit XML cho backend, QR Service, PostgreSQL integration và frontend, chuẩn hóa artifacts, kiểm thử clean checkout, PR, review và merge main sau phê duyệt.

Người dùng đã xác nhận thứ tự bắt buộc từ Bài 6.6 đến Bài 20. Xem [lộ trình](../DEVOPS_ROADMAP.md) và [trạng thái triển khai](../IMPLEMENTATION_STATUS.md).

## Ghi chú thiết kế Jenkins

Jenkins agent có Git, Node/npm tương thích, Docker Engine, Compose V2, Bash và quyền Docker. Pipeline thiết kế gồm Checkout, Environment Check, npm ci cho ba service, Prisma generate, Quality Gate, archive coverage, Docker Build (placeholder). Chưa chạy Jenkins thật. Không chạy song song khi test dùng project/port cố định.

Jenkins publish, registry, triển khai và giám sát thực hiện theo thứ tự trong lộ trình. GitHub webhook và multibranch là lựa chọn thiết kế cần xác nhận khi làm Jenkins.
