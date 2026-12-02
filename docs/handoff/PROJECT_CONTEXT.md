# Bối cảnh dự án

Bản bàn giao ngày 02/12/2026 từ lịch sử ChatGPT truy xuất được; không phải bản kiểm tra trực tiếp repository.

- Đề tài 2: hệ thống điểm danh QR, đồ án DevOps.
- Repository Windows: `D:\Devops\qr-attendance-devops`; remote đã dùng: `https://github.com/MinhLeez-max/qr-attendance-devops.git`.
- Windows, PowerShell, Git Bash, Docker Desktop WSL2; RAM 16 GB. Phiên bản từng ghi nhận: Node 24.19.0, npm 11.17.0, Git 2.47.0, Docker 29.8.0, Compose 5.5.1. Kiểm tra lại trước khi chọn CI runtime.

## Kiến trúc

React/TypeScript/Vite frontend (5173) -> Express backend (4000) -> PostgreSQL qua Prisma 6.19.0. Backend gọi QR microservice (3001) để phát hành/xác minh QR hết hạn. Frontend dùng Axios, React Query, React Router, html5-qrcode. JWT và RBAC: ADMIN, LECTURER, STUDENT. Cổng 3000 và 8080 từng bị ứng dụng khác sử dụng; không dừng container khác.

Database: User, Class, Enrollment, AttendanceSession, AttendanceRecord; migration `20261201042536_init`. Dev PostgreSQL từng dùng 5432; một container khác dùng 5433. Integration test dùng 127.0.0.1:5434, database qr_attendance_test, Compose project qr-attendance-test. Kiểm tra cấu hình thực tế trước khi chạy.

API: /health/live, /health/ready, /health, /metrics, /api/auth/login, /api/auth/me, /api/users, /api/classes, /api/attendance. Attendance hỗ trợ session, đóng session, tạo QR, check-in, records và history. Check-in có kiểm tra role, enrollment, session, hạn QR, chống trùng bằng transaction và unique constraint. Camera từng mở được nhưng quét QR thật chưa xác nhận.

## Đường dẫn quan trọng

- backend/, qr-service/, frontend/
- backend/jest.config.cjs, backend/prisma/
- docker-compose.test.yml
- scripts/run-integration-tests.ps1, scripts/run-integration-tests.sh
- scripts/run-quality-gate.ps1, scripts/run-quality-gate.sh
- scripts/quality/check-coverage.cjs, scripts/quality/coverage-thresholds.json
- reports/quality/ (báo cáo sinh tự động)
- docs/quality-gate.md, docs/jenkins-quality-gate.md, docs/runbooks/quality-gate-runbook.md, docs/evidence/quality-gate/
- docs/DEVOPS_ROADMAP.md, docs/IMPLEMENTATION_STATUS.md, docs/DECISIONS.md, docs/KNOWN_ISSUES.md
- README.md, .gitattributes, .gitignore

Các đường dẫn trên là từ lịch sử; kiểm tra tồn tại và nội dung hiện hành. Không có secrets trong bản bàn giao.
