# Trạng thái triển khai

Cập nhật ngày 02/12/2026. NOT_STARTED áp dụng cho bài chưa bắt đầu theo lộ trình này. Với các dòng NOT_STARTED, chưa có file thay đổi, lần chạy, bằng chứng, nhánh hay commit riêng. Các điều kiện và bằng chứng cần đạt nằm tại [DEVOPS_ROADMAP.md](DEVOPS_ROADMAP.md).

## Bài 6.6 – COMPLETED

- [x] Backend Jest, QR Service Jest, PostgreSQL integration Jest và frontend Vitest xuất bốn JUnit XML.
- [x] Quy ước artifact theo thư mục từng ứng dụng, Git ignore và dọn XML cũ khi khởi động gate.
- [x] Clean checkout, cài bằng lockfile và chạy gate.
- [x] Mở [PR #3](https://github.com/MinhLeez-max/qr-attendance-devops/pull/3) và review kỹ thuật cục bộ.
- [x] Merge `main` sau phê duyệt, commit `3164a0d` đã xác minh trên GitHub.
- File triển khai gồm ba cấu hình Jest, package/lockfile backend và QR Service, `frontend/package.json`, hai script quality gate, README và tài liệu Quality Gate/bàn giao.
- Clean checkout trên Windows trả mã 0, có 458/458 test, bốn XML hợp lệ và coverage đạt ngưỡng. [Bằng chứng clean checkout](evidence/quality-gate/lesson-6.6-clean-checkout.md)
- Git dùng `feat/automated-testing`, mốc JUnit `6e08a37`.
- Tài liệu và bằng chứng clean checkout nằm trong commit `d6afea7`.
- Jenkins publish và Linux CI chưa được kiểm chứng. Tiếp theo là Bài 7.

## Bài 7 – COMPLETED

- [x] Ba multi-stage Dockerfile, ba `.dockerignore` và Nginx phục vụ frontend production.
- [x] Ba container chạy non-root và có healthcheck. Image Node chỉ giữ dependency runtime.
- [x] Build cả ba image, đo kích thước và kiểm tra cache, rồi smoke test trên Docker Desktop.
- File cấu hình gồm `backend/{Dockerfile,.dockerignore}`, `qr-service/{Dockerfile,.dockerignore}` và `frontend/{Dockerfile,.dockerignore,nginx.conf}`. README và tài liệu bàn giao đã cập nhật.
- Git dùng `feat/multi-stage-dockerfiles`, gốc `3164a0d`.
- Kết quả, kích thước, UID và giới hạn xác minh nằm trong [bằng chứng image](container-images.md#lesson-7-verification). Tiếp theo là Bài 8 Docker Compose và điểm danh QR end-to-end.

## Bài 8 – COMPLETED

- [x] Cấu hình Compose production và development cho PostgreSQL, backend, QR Service và frontend.
- [x] Volume PostgreSQL, network riêng, biến môi trường, health dependencies và bước Prisma migration.
- [x] Đưa cả hai cấu hình lên healthy và chạy luồng QR end-to-end qua HTTP trên stack Compose thực tế.
- File triển khai gồm `compose.app.yml`, `compose.app.dev.yml`, `compose.env.example`, `backend/Dockerfile`, `scripts/smoke-compose.ps1` và tài liệu.
- `docker compose config` đạt cho cả hai cấu hình. Đã đối chiếu loopback ports, mạng database nội bộ, named volume và thứ tự migration. Parser PowerShell chấp nhận script smoke test.
- Sau khi giải phóng ổ C và khởi động lại Docker Desktop, hai lượt smoke test tuần tự trả mã 0. PostgreSQL, QR Service, backend và frontend đều healthy, migration thành công và bản ghi điểm danh được đối chiếu qua API. [Bằng chứng và lệnh chạy](docker-compose.md#lesson-8-verification)
- Smoke test dùng PostgreSQL tmpfs. Chưa chạy kiểm thử độ bền named volume qua lần tạo lại container hoặc kiểm thử camera trình duyệt.
- Git dùng `feat/docker-compose` từ `7efe8f7`. Tiếp theo là Bài 9.

## Bài 9 – COMPLETED

- [x] Đặt tên bốn image, tag theo version và Git SHA, gắn nhãn OCI.
- [x] Build và push tám tag vào Distribution registry cục bộ. Đối chiếu digest của cả bốn cặp tag.
- [x] Pull bốn image và chạy Compose smoke test QR bằng chế độ tắt build.
- Đã thêm `compose.app.registry.yml`, `scripts/publish-images.ps1`, chế độ registry trong `scripts/smoke-compose.ps1` và tài liệu. Git dùng `feat/container-registry` từ `0e8dbe6`.
- Chưa xác minh xác thực và TLS trên registry bên ngoài. [Lệnh chạy, digest và kết quả](container-registry.md#lesson-9-verification)
- Tiếp theo là Bài 10 Linux và Vagrant.

## Bài 10 – COMPLETED

- [x] Kiểm tra host: hypervisor hoạt động, RAM 15,8 GiB, có OpenSSH và Ubuntu WSL với Docker Compose.
- [x] Viết `Vagrantfile`, provisioner Docker/systemd, smoke test Bash và hướng dẫn SSH cho người học.
- [x] Kiểm tra cú pháp Ruby/Bash và chạy Compose smoke từ Ubuntu WSL. Migration mã 0, bốn dịch vụ healthy, Nginx trả đúng API và cleanup hoàn tất.
- [x] Cài Vagrant 2.4.9, xác minh box, Default Switch và đĩa VM trên D bằng quyền Hyper-V.
- [x] Boot VM Ubuntu 22.04.3, provision Docker/systemd, kiểm tra SSH/network/quyền và chạy Compose smoke trong VM.
- Git dùng `feat/linux-vagrant` từ `acf77fa`. File chính gồm `Vagrantfile`, `vagrant/provision-docker.sh`, `scripts/smoke-linux.sh` và [tài liệu Bài 10](linux-vagrant.md).
- Smoke trong VM trả mã 0, migration thành công, bốn dịch vụ healthy và Nginx trả đúng API. VM đã halt. VirtualBox chưa chạy. Windows MSI yêu cầu khởi động lại, đang hoãn. [Bằng chứng chạy thực tế](linux-vagrant.md#lesson-10-verification)
- Tiếp theo là Bài 11 Terraform.

## Bài 11 – COMPLETED

- [x] Provider Docker, module dùng chung, biến endpoint, output cho Compose và hai root có local state riêng.
- [x] `fmt -check`, `validate` và hai plan đều đạt. Mỗi plan trả mã 2 với 3 tạo, 0 sửa, 0 xóa. Kiểm tra JSON xác nhận tên dev/staging khác nhau và mạng database nội bộ.
- [x] Compose đọc được mapping external network và volume cho cả hai môi trường. Kiểm tra dừng ở plan.
- File chính gồm `terraform/modules/compose-platform/main.tf`, cấu hình và lockfile tại `terraform/environments/{dev,staging}`, cùng `compose.app.terraform.yml`.
- Git dùng `feat/terraform` từ `5a18293`. [Lệnh chạy và bằng chứng](terraform.md#lesson-11-verification)
- Chưa kiểm chứng gắn tài nguyên Terraform vào stack đang chạy. Tiếp theo là Bài 12 Ansible.

## Bài 12–20

| Bài | Trạng thái | Checklist và công việc tiếp theo | Điều kiện còn lại |
|---|---|---|---|
| 12 – Ansible | NOT_STARTED | ☐ Inventory, playbooks, roles, variables/templates; provisioning, dependencies, triển khai, secrets và idempotency | Chạy playbook hai lượt và kiểm tra thay đổi lần hai |
| 13 – Kubernetes k3s | NOT_STARTED | ☐ Cluster, namespace, Deployments/Services, ConfigMaps/Secrets, Ingress, PV, probes và resource requests/limits | Rollout, probes, truy cập, lưu trữ và smoke test đạt |
| 14 – Staging và Production | NOT_STARTED | ☐ Môi trường riêng, config/secrets, Helm hoặc Kustomize khi phù hợp, chiến lược deploy và smoke | Staging được kiểm thử; production thực hiện sau phê duyệt |
| 15 – Migration, HPA và Rollback | NOT_STARTED | ☐ Prisma deploy/Job, Metrics Server, HPA, load test, rolling update, rollback và toàn vẹn dữ liệu | Ghi nhận scale, rollout/rollback và đối chiếu dữ liệu |
| 16 – Jenkins CI/CD | NOT_STARTED | ☐ Agent, Declarative Pipeline, checkout/install/test/gate, JUnit/archive, build/scan/registry, staging, duyệt production, smoke/rollback, credentials/concurrency | Pipeline thực tế chạy trên agent đã duyệt và lưu bằng chứng |
| 17 – Prometheus và Grafana | NOT_STARTED | ☐ Scrape ứng dụng/hạ tầng; dashboard rate, lỗi, latency, CPU/RAM, database khi phù hợp; alerting | Metrics và cảnh báo được kiểm tra với tải kiểm thử |
| 18 – Centralized Logging | NOT_STARTED | ☐ Structured logs, aggregation, correlation ID, tìm kiếm, retention và lọc dữ liệu nhạy cảm | Truy vết một lỗi qua services và kiểm tra log đã lọc |
| 19 – DevSecOps | NOT_STARTED | ☐ Dependency scan, Gitleaks, Trivy, SAST, SBOM, security gate, least privilege, hardening, Kubernetes security và remediation | Báo cáo scan, SBOM và kết quả security gate trong CI |
| 20 – Cloud, DORA và báo cáo | IN_PROGRESS | Chuẩn bị kiến trúc Cloudflare Pages, Render, Neon và quy trình phát hành sau Jenkins Quality Gate. | [Cloud Deployment](cloud-deployment.md). Cần nghiệm thu URL công khai, camera trên thiết bị thật và thu dữ liệu triển khai cho DORA. |
