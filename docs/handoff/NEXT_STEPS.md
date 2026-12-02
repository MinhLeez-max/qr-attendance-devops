# Tiếp tục Bài 11 – Terraform

Bài 6.6 đã hoàn tất và [PR #3](https://github.com/MinhLeez-max/qr-attendance-devops/pull/3) đã merge vào `main` tại `3164a0d`. Kết quả nằm trong [Tiến độ dự án](PROJECT_PROGRESS.md).

## Bài tiếp theo

Bài 10 đã qua kiểm thử trong VM Hyper-V trên `feat/linux-vagrant`. Bài 11 sẽ chuẩn bị Terraform provider, module, biến, output và state theo môi trường, rồi chạy `fmt`, `validate` và `plan`. VM đã halt và có thể khởi động lại khi cần. [Tài liệu Linux và Vagrant](../linux-vagrant.md) · [Lộ trình đến Bài 20](../DEVOPS_ROADMAP.md)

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
