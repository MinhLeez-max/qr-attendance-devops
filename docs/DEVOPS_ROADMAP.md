# Lộ trình QR Attendance DevOps

Thứ tự dưới đây theo yêu cầu đồ án ngày 02/12/2026. Mỗi bài cần có bằng chứng chạy thực tế trước khi ghi COMPLETED. Trạng thái thực thi ở [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md).

| Bài | Mục tiêu | Phạm vi | Bằng chứng hoàn thành |
|---|---|---|---|
| 6.6 | JUnit XML và chuẩn hóa CI/CD | JUnit bốn nhóm; đường dẫn và vòng đời artifacts; clean checkout; PR; review; merge main sau phê duyệt | Gate mã 0, XML khớp terminal, PR và merge được xác minh |
| 7 | Multi-stage Dockerfile | Backend, QR Service và frontend multi-stage; Nginx; dockerignore; non-root phù hợp; healthcheck; cache và kích thước | Build ba image, chạy container, kiểm tra health và ghi kích thước |
| 8 | Docker Compose | PostgreSQL và ba ứng dụng; networks, volumes, biến môi trường, health/dependencies; cấu hình dev/prod; giao tiếp và QR E2E | Bring-up cô lập, smoke test từng service và check-in QR |
| 9 | Container Registry | Chọn registry; tên image; tag theo version/SHA; build, push, pull; credentials | Pull theo tag hoặc digest và chạy từ registry được phê duyệt |
| 10 | Linux và Vagrant | Provider, Vagrantfile, provisioning, SSH, network, quyền, system services; giới hạn tài nguyên 16 GB | VM Linux chạy ứng dụng và ghi mức sử dụng tài nguyên |
| 11 | Terraform | Provider, variables, outputs, modules, state và môi trường; fmt, validate, plan | Ba lệnh kiểm tra đạt và plan được rà soát trước mọi apply |
| 12 | Ansible | Inventory, playbooks, roles, variables/templates; provisioning, dependencies, triển khai, secrets và idempotency | Chạy playbook hai lượt và kiểm tra thay đổi lần hai |
| 13 | Kubernetes k3s | Cluster, namespace, Deployments/Services, ConfigMaps/Secrets, Ingress, PV, probes và resource requests/limits | Rollout, probes, truy cập, lưu trữ và smoke test đạt |
| 14 | Staging và Production | Môi trường riêng, config/secrets, Helm hoặc Kustomize khi phù hợp, chiến lược deploy và smoke | Staging được kiểm thử; production thực hiện sau phê duyệt |
| 15 | Migration, HPA và Rollback | Prisma deploy/Job, Metrics Server, HPA, load test, rolling update, rollback và toàn vẹn dữ liệu | Ghi nhận scale, rollout/rollback và đối chiếu dữ liệu |
| 16 | Jenkins CI/CD | Agent, Declarative Pipeline, checkout/install/test/gate, JUnit/archive, build/scan/registry, staging, duyệt production, smoke/rollback, credentials/concurrency | Pipeline thực tế chạy trên agent đã duyệt và lưu bằng chứng |
| 17 | Prometheus và Grafana | Scrape ứng dụng/hạ tầng; dashboard rate, lỗi, latency, CPU/RAM, database khi phù hợp; alerting | Metrics và cảnh báo được kiểm tra với tải kiểm thử |
| 18 | Centralized Logging | Structured logs, aggregation, correlation ID, tìm kiếm, retention và lọc dữ liệu nhạy cảm | Truy vết một lỗi qua services và kiểm tra log đã lọc |
| 19 | DevSecOps | Dependency scan, Gitleaks, Trivy, SAST, SBOM, security gate, least privilege, hardening, Kubernetes security và remediation | Báo cáo scan, SBOM và kết quả security gate trong CI |
| 20 | Cloud, DORA và báo cáo | Kiến trúc cloud/ngân sách; bốn DORA metrics từ dữ liệu thật; tài liệu kiến trúc/triển khai, runbook, evidence và demo | Báo cáo có nguồn dữ liệu, kết quả đo và kịch bản bảo vệ |

Bài 7 bắt đầu sau khi Bài 6.6 được review và merge có phê duyệt. Ghi nhận kết quả, file, nhánh, commit và việc tiếp theo sau mỗi bài. Xin phê duyệt riêng trước commit, push, merge, triển khai production, cài đặt hệ thống và tạo tài nguyên trả phí.
