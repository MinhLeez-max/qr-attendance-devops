# Trạng thái triển khai

Cập nhật ngày 02/12/2026. NOT_STARTED áp dụng cho bài chưa bắt đầu theo lộ trình này. Với các dòng NOT_STARTED, chưa có file thay đổi, lần chạy, bằng chứng, nhánh hay commit riêng. Các điều kiện và bằng chứng cần đạt nằm tại [DEVOPS_ROADMAP.md](DEVOPS_ROADMAP.md).

## Bài 6.6 – IN_PROGRESS

- [x] Backend Jest, QR Service Jest, PostgreSQL integration Jest và frontend Vitest xuất bốn JUnit XML.
- [x] Quy ước artifact theo thư mục từng ứng dụng, Git ignore và dọn XML cũ khi khởi động gate.
- [x] Clean checkout, cài bằng lockfile và chạy gate.
- [x] Mở [PR #3](https://github.com/MinhLeez-max/qr-attendance-devops/pull/3) và review kỹ thuật cục bộ.
- [ ] Merge `main` sau phê duyệt.
- File triển khai gồm ba cấu hình Jest, package/lockfile backend và QR Service, `frontend/package.json`, hai script quality gate, README và tài liệu Quality Gate/bàn giao.
- Clean checkout trên Windows trả mã 0, có 458/458 test, bốn XML hợp lệ và coverage đạt ngưỡng. [Bằng chứng clean checkout](evidence/quality-gate/lesson-6.6-clean-checkout.md)
- Git dùng `feat/automated-testing`, mốc JUnit `6e08a37`.
- File theo dõi đợt này gồm `AGENTS.md`, bốn tài liệu quản lý DevOps, bốn tài liệu bàn giao, `docs/quality-gate.md` và bằng chứng clean checkout. Các thay đổi tài liệu đợt này đang ở workspace.
- Tiếp theo chờ phê duyệt merge. Jenkins publish và Linux CI chưa được kiểm chứng.

## Bài 7–20

| Bài | Trạng thái | Checklist và công việc tiếp theo | Điều kiện còn lại |
|---|---|---|---|
| 7 – Multi-stage Dockerfile | NOT_STARTED | ☐ Backend, QR Service và frontend multi-stage; Nginx; dockerignore; non-root phù hợp; healthcheck; cache và kích thước | Build ba image, chạy container, kiểm tra health và ghi kích thước |
| 8 – Docker Compose | NOT_STARTED | ☐ PostgreSQL và ba ứng dụng; networks, volumes, biến môi trường, health/dependencies; cấu hình dev/prod; giao tiếp và QR E2E | Bring-up cô lập, smoke test từng service và check-in QR |
| 9 – Container Registry | NOT_STARTED | ☐ Chọn registry; tên image; tag theo version/SHA; build, push, pull; credentials | Pull theo tag hoặc digest và chạy từ registry được phê duyệt |
| 10 – Linux và Vagrant | NOT_STARTED | ☐ Provider, Vagrantfile, provisioning, SSH, network, quyền, system services; giới hạn tài nguyên 16 GB | VM Linux chạy ứng dụng và ghi mức sử dụng tài nguyên |
| 11 – Terraform | NOT_STARTED | ☐ Provider, variables, outputs, modules, state và môi trường; fmt, validate, plan | Ba lệnh kiểm tra đạt và plan được rà soát trước mọi apply |
| 12 – Ansible | NOT_STARTED | ☐ Inventory, playbooks, roles, variables/templates; provisioning, dependencies, triển khai, secrets và idempotency | Chạy playbook hai lượt và kiểm tra thay đổi lần hai |
| 13 – Kubernetes k3s | NOT_STARTED | ☐ Cluster, namespace, Deployments/Services, ConfigMaps/Secrets, Ingress, PV, probes và resource requests/limits | Rollout, probes, truy cập, lưu trữ và smoke test đạt |
| 14 – Staging và Production | NOT_STARTED | ☐ Môi trường riêng, config/secrets, Helm hoặc Kustomize khi phù hợp, chiến lược deploy và smoke | Staging được kiểm thử; production thực hiện sau phê duyệt |
| 15 – Migration, HPA và Rollback | NOT_STARTED | ☐ Prisma deploy/Job, Metrics Server, HPA, load test, rolling update, rollback và toàn vẹn dữ liệu | Ghi nhận scale, rollout/rollback và đối chiếu dữ liệu |
| 16 – Jenkins CI/CD | NOT_STARTED | ☐ Agent, Declarative Pipeline, checkout/install/test/gate, JUnit/archive, build/scan/registry, staging, duyệt production, smoke/rollback, credentials/concurrency | Pipeline thực tế chạy trên agent đã duyệt và lưu bằng chứng |
| 17 – Prometheus và Grafana | NOT_STARTED | ☐ Scrape ứng dụng/hạ tầng; dashboard rate, lỗi, latency, CPU/RAM, database khi phù hợp; alerting | Metrics và cảnh báo được kiểm tra với tải kiểm thử |
| 18 – Centralized Logging | NOT_STARTED | ☐ Structured logs, aggregation, correlation ID, tìm kiếm, retention và lọc dữ liệu nhạy cảm | Truy vết một lỗi qua services và kiểm tra log đã lọc |
| 19 – DevSecOps | NOT_STARTED | ☐ Dependency scan, Gitleaks, Trivy, SAST, SBOM, security gate, least privilege, hardening, Kubernetes security và remediation | Báo cáo scan, SBOM và kết quả security gate trong CI |
| 20 – Cloud, DORA và báo cáo | NOT_STARTED | ☐ Kiến trúc cloud/ngân sách; bốn DORA metrics từ dữ liệu thật; tài liệu kiến trúc/triển khai, runbook, evidence và demo | Báo cáo có nguồn dữ liệu, kết quả đo và kịch bản bảo vệ |
