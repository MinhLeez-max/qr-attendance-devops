# Quyết định kỹ thuật

- Giữ ba ứng dụng hiện có và nâng cấp tuần tự theo [lộ trình](DEVOPS_ROADMAP.md).
- JUnit XML đặt ở `test-results/` theo ứng dụng. Backend dùng tên riêng cho unit/API và integration; coverage giữ đường dẫn hiện có. Gate xóa bốn XML cũ khi bắt đầu để artifact phản ánh đúng lượt chạy.
- Kiểm chứng clean checkout ở thư mục cách ly, cài từ lockfile và chạy integration tuần tự với Compose project `qr-attendance-test` trên cổng 5434.
- Đánh dấu một bài COMPLETED sau khi kiểm chứng đủ checklist. Bài 6.6 có mốc merge cần phê duyệt.
- Bài 9 dùng Distribution trên loopback của Docker Engine cho thực hành push/pull. Giữ cùng tag phiên bản hoặc Git SHA cho cả backend, QR Service, frontend và migration để các image đi cùng một bản phát hành.
- Bài 11 dùng Docker provider cục bộ. Terraform quản lý cấu hình network và volume qua hai root state riêng; Compose giữ vòng đời container. Override Compose chỉ tham chiếu các tài nguyên Terraform dưới dạng external.
