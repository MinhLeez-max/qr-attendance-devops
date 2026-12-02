# Hoàn tất Bài 6.6 và tiếp tục Bài 7

Bài 6.6 đã xuất đủ bốn báo cáo JUnit XML và vượt qua kiểm thử clean checkout. Kết quả và đường dẫn báo cáo nằm trong [Tiến độ dự án](PROJECT_PROGRESS.md). [PR #3](https://github.com/MinhLeez-max/qr-attendance-devops/pull/3) đang chờ phê duyệt merge.

## Bài tiếp theo

Sau khi được phê duyệt, kiểm tra SHA và trạng thái PR, merge rồi xác minh `main`. Tiếp tục Bài 7 trên nhánh tính năng mới từ `main`. Bài 7 gồm ba multi-stage Dockerfile, Nginx frontend, dockerignore, non-root khi phù hợp, healthcheck và kiểm thử container thực tế. [Lộ trình đến Bài 20](../DEVOPS_ROADMAP.md)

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
