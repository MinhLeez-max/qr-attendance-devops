# Tiến độ dự án

## Bài 11 – Terraform

Đã xác minh hai root Terraform `dev` và `staging` trên `feat/terraform`. Cả hai qua `fmt -check`, `validate` và `plan`; mỗi plan có hai network và một volume, không có sửa hoặc xóa. Đã kiểm tra mapping external qua Compose. Chưa thực hiện apply. [Lệnh chạy và kết quả](../terraform.md#lesson-11-verification)

## Bài 10 – Linux và Vagrant

Đã hoàn tất VM Ubuntu 22.04.3 bằng Vagrant 2.4.9 và Hyper-V. VM dùng 2 vCPU, khởi động với 2 GiB RAM và có trần 4 GiB. Đã xác minh SSH, Default Switch, quyền người dùng, Docker systemd và Compose. Cả WSL và VM Hyper-V đều qua smoke test. VM đã halt sau khi dọn stack test. [Lệnh chạy và bằng chứng](../linux-vagrant.md#lesson-10-verification)

## Bài 9 – Container Registry

Đã build bốn image, push tám tag lên Distribution registry cục bộ và đối chiếu digest của từng cặp version/Git SHA. Compose pull bốn image và chạy luồng điểm danh QR thành công khi tắt local build. Nhánh `feat/container-registry` dựa trên `0e8dbe6`. TLS và xác thực remote chưa được kiểm chứng. [Bằng chứng registry](../container-registry.md#lesson-9-verification)

## Bài 8 – Docker Compose

Cấu hình production và development đều qua kiểm tra tĩnh và smoke test trên `feat/docker-compose`. Sau khi khởi động lại Docker Desktop và build mới, migration thành công, cả bốn dịch vụ healthy và luồng tạo phiên, phát QR, điểm danh, chặn trùng, đọc lịch sử và đóng phiên qua Nginx đều đạt. [Chi tiết Bài 8](../docker-compose.md#lesson-8-verification)

## Bài 7 – Multi-stage Dockerfile

Ba image build thành công và đều báo healthy khi chạy trên mạng thử nghiệm cô lập. Đã kiểm tra non-root, Nginx phục vụ tài nguyên và route SPA, và proxy `/api/` trả JSON từ backend. Build lặp lại có cache hit. Nhánh cục bộ là `feat/multi-stage-dockerfiles`, gốc `3164a0d`. [Bằng chứng kiểm thử image](../container-images.md#lesson-7-verification)

## Bài 6.6 – JUnit XML Reports

Hoàn tất Bài 6.6 ngày 02/12/2026. Bài 6.5 Quality Gate đã hoàn thành trước đó ở mốc `a09ed5e`.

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

## Clean checkout và PR

Checkout riêng của `6e08a37` cài từ ba lockfile, tạo Prisma Client và chạy PowerShell gate thành công với 458/458 test. Coverage frontend branches của lượt này là 58.36%, so với 58.17% ở lượt ban đầu. Cả hai đều đạt ngưỡng 40%. Chi tiết nằm trong [bằng chứng clean checkout](../evidence/quality-gate/lesson-6.6-clean-checkout.md).

Review kỹ thuật cục bộ đã hoàn tất. [PR #3](https://github.com/MinhLeez-max/qr-attendance-devops/pull/3) đã merge theo phê duyệt. SHA xác minh trên `main` là `3164a0d2f64882c4e5bbb56d698dbd3ba58c0879`.

## Chuẩn bị cloud demo

Worktree `feat/cloud-deployment` bổ sung Blueprint, cấu hình Pages và khởi tạo Neon có kiểm tra đích. Quy trình phát hành thủ công gắn với SHA đã qua Jenkins. Tài nguyên công khai và nghiệm thu điện thoại đang chờ tài khoản và phê duyệt phát hành.
