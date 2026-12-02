# Bằng chứng clean checkout Bài 6.6

Ngày 02/12/2026, commit `6e08a372ed0197b984dbcecf89218bc0e4754048` được checkout trong thư mục cô lập `tmp/lesson-6-6-8e15d890`. Checkout sạch trước và sau lần chạy, với Node 24.19.0, npm 11.17.0, Docker 29.8.0 và Compose 5.5.1. Các ứng dụng bắt đầu với lockfile, không có `node_modules` hoặc `.env` cục bộ.

```powershell
npm.cmd ci --prefix backend --no-audit --no-fund
npm.cmd ci --prefix qr-service --no-audit --no-fund
npm.cmd ci --prefix frontend --no-audit --no-fund
npm.cmd --prefix backend run db:generate
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/run-quality-gate.ps1
```

Gate trả mã 0. Lint, frontend production build, coverage và PostgreSQL integration đều PASS. PostgreSQL dùng project `qr-attendance-test`, database `qr_attendance_test` và cổng loopback 5434. Container và network test đã được dọn.

| JUnit XML | Tests | Lỗi / bỏ qua | SHA-256 |
|---|---:|---:|---|
| `backend/test-results/unit-api.xml` | 138 | 0 / 0 | `e3326b8e959b3f8b81a0b358af1648089c58c05899f5c1055ef674d3e0ac757e` |
| `qr-service/test-results/unit-api.xml` | 38 | 0 / 0 | `5bb936ba0cbed7ed3b2da36abe056145cb253a50c600e44f32f23a039c17a6ed` |
| `backend/test-results/integration.xml` | 31 | 0 / 0 | `070d0d2b111e93a72589bec4a4a3abcaf433bc7c9670dbbd75a9709572509174` |
| `frontend/test-results/unit-component.xml` | 251 | 0 / 0 | `5a4bf5a25f41e74c8d63e84d4f7c1f3eb96fa7851b19ff1be6c2aecd00be4067` |

Review kỹ thuật cục bộ đã đối chiếu hợp đồng artifact, lỗi và mã thoát của gate, database test cô lập và phạm vi thay đổi so với `origin/main`. `git diff --check origin/main...HEAD` đạt. [PR #3](https://github.com/MinhLeez-max/qr-attendance-devops/pull/3) chứa 7 commit trên nền `13c81bc`; GitHub báo có thể merge và chưa có review trên GitHub tại thời điểm xác minh.
