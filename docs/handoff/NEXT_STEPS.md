# Tiếp tục Bài 12 – Ansible

## Cloud demo trên nhánh `feat/cloud-deployment`

Theo yêu cầu triển khai cloud của người dùng, chuẩn bị bản demo riêng trên Cloudflare Pages, hai Render Web Service và Neon Free. Chạy Jenkins cho SHA phát hành trước khi tạo bản công khai. [Runbook và tiêu chí nghiệm thu](../cloud-deployment.md)

Bài 6.6 đã hoàn tất và [PR #3](https://github.com/MinhLeez-max/qr-attendance-devops/pull/3) đã merge vào `main` tại `3164a0d`. Kết quả nằm trong [Tiến độ dự án](PROJECT_PROGRESS.md).

## Bài tiếp theo

Bài 11 đã kiểm chứng hai plan Terraform cục bộ trên `feat/terraform`. Bài 12 sẽ chuẩn bị inventory, playbook, role và template, rồi kiểm tra triển khai và idempotency trên Linux. VM Hyper-V đã halt sau Bài 10. [Tài liệu Terraform](../terraform.md) · [Lộ trình đến Bài 20](../DEVOPS_ROADMAP.md)

## Chạy lại quality gate khi cần

Từ thư mục gốc, dùng PowerShell trên Windows:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/run-quality-gate.ps1
$LASTEXITCODE
```

Trong Git Bash hoặc Bash:

```bash
bash scripts/run-quality-gate.sh
echo $?
```

Kiểm tra Docker daemon và cổng 5434 trước khi chạy. Các lượt chạy trên cùng một host cần chạy tuần tự vì dùng chung Compose project và cổng PostgreSQL test. Đối chiếu XML với đầu ra terminal và kiểm tra mã thoát của gate trước khi ghi nhận kết quả.
