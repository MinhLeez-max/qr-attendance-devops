# Tiếp tục sau Bài 6.6

Bài 6.6 đã xuất đủ bốn báo cáo JUnit XML. Kết quả và đường dẫn báo cáo nằm trong [Tiến độ dự án](PROJECT_PROGRESS.md).

## Xác định bài tiếp theo

Đối chiếu đề bài và giáo trình gốc trước khi chọn nội dung tiếp theo. Nếu bài tiếp theo yêu cầu Jenkins publish, dùng bốn đường dẫn JUnit đã ghi trong [Quality Gate](../quality-gate.md) và xác nhận agent, quyền Docker, Node/npm và Compose trước khi chạy Jenkins. GitHub webhook, Docker image build, quét bảo mật và triển khai cần được sắp theo thứ tự giáo trình.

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
