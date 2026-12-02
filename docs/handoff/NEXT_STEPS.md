# Tiếp tục Bài 10 – Linux và Vagrant

Bài 6.6 đã hoàn tất và [PR #3](https://github.com/MinhLeez-max/qr-attendance-devops/pull/3) đã merge vào `main` tại `3164a0d`. Kết quả nằm trong [Tiến độ dự án](PROJECT_PROGRESS.md).

## Bài tiếp theo

Bài 9 đã kiểm thử build, push, pull và chạy từ registry cục bộ trên `feat/container-registry`. Kiểm tra provider ảo hóa và phiên bản Vagrant hiện có trước Bài 10. Bài 10 sẽ provisioning máy Linux, kiểm tra SSH, network, quyền, dịch vụ và khả năng chạy ứng dụng trong giới hạn RAM 16 GB. [Tài liệu registry](../container-registry.md) · [Lộ trình đến Bài 20](../DEVOPS_ROADMAP.md)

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
