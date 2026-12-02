# Tiến độ dự án

## Bài 6.6 – JUnit XML Reports

Hoàn tất cấu hình và kiểm chứng ngày 02/12/2026 trên nhánh `feat/automated-testing`. Bài 6.5 Quality Gate đã hoàn thành trước đó ở mốc `a09ed5e`.

| Nhóm test | JUnit XML | Test PASS | Statements | Branches | Functions | Lines |
|---|---|---:|---:|---:|---:|---:|
| Backend unit/API | `backend/test-results/unit-api.xml` | 138 | 85.28% | 91.66% | 73.49% | 85.28% |
| QR Service unit/API | `qr-service/test-results/unit-api.xml` | 38 | 95.89% | 84.84% | 100% | 95.89% |
| PostgreSQL integration | `backend/test-results/integration.xml` | 31 | — | — | — | — |
| Frontend | `frontend/test-results/unit-component.xml` | 251 | 64.70% | 58.17% | 56.33% | 65.10% |

- PowerShell và Git Bash trên Windows đều trả mã 0, mỗi lượt có 458/458 test PASS. Lint, frontend build và toàn bộ ngưỡng coverage đều đạt.
- Bốn XML đọc được và khớp số test trên terminal, với 0 lỗi và 0 test bị bỏ qua. Mỗi gate xóa bốn XML cũ khi bắt đầu. `test-results/` được Git bỏ qua.
- PostgreSQL integration dùng database `qr_attendance_test` tại `127.0.0.1:5434`, trong Compose project `qr-attendance-test`. Cả hai lượt đã dọn container và network test.
- Ngưỡng statements/branches/functions/lines lần lượt là backend 70/60/70/70, QR Service 80/70/80/80 và frontend 50/40/50/50. Tài liệu vận hành nằm trong [Quality Gate](../quality-gate.md).

## Chưa xác minh

Jenkins publish, Linux CI, quét QR bằng camera end-to-end, security scanning, Dockerization toàn hệ thống và triển khai. Số liệu npm audit cũ cần kiểm tra lại khi đến bài security.
