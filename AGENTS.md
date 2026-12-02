# AGENTS.md — QR Attendance DevOps

- Trả lời bằng tiếng Việt; giải thích thay đổi và lệnh kiểm tra cho sinh viên.
- Đọc `docs/handoff/` và README, docs, scripts, cấu hình thực tế trước khi sửa. Mã nguồn và kết quả chạy mới nhất ưu tiên hơn bản bàn giao lịch sử.
- Bắt đầu bằng git status, git branch --show-current, git log -5 --oneline, git diff. Bảo toàn thay đổi chưa commit; không viết lại dự án.
- Không tự commit, push, merge, reset --hard, force push, xóa database hoặc dọn Docker toàn host. Xin phép trước thao tác phá hủy, triển khai hoặc thay đổi ngoài phạm vi bài học.
- Không đọc/in secrets nếu không cần; không đưa .env, token, mật khẩu, API key vào Git, log hay tài liệu. Dùng fixture giả trong test.
- Không giảm coverage threshold, bỏ test, giả lập kết quả PASS hoặc bỏ qua lỗi để đạt gate. Không dùng npm audit fix --force tùy tiện.
- Kiểm tra phiên bản Node/npm, lockfile và Docker trước khi chạy. Ưu tiên npm ci khi cần cài lại và đã xác nhận thay đổi dependency.
- Integration test chỉ dùng database test cô lập; xác nhận port, project Compose và DATABASE_URL; không chạy song song trên cùng host khi còn dùng tên/port cố định.
- Mỗi nhiệm vụ: phân tích, kế hoạch ngắn, thay đổi tối thiểu, chạy kiểm tra phù hợp, báo cáo file thay đổi, lệnh, kết quả và vấn đề chưa xác minh.
- Bám bài học người dùng cung cấp; không tự coi lộ trình đề xuất là yêu cầu chính thức.
- Thực hiện tuần tự theo `docs/DEVOPS_ROADMAP.md`. Cập nhật `docs/IMPLEMENTATION_STATUS.md` và tài liệu bàn giao sau mỗi bài dựa trên kết quả chạy thực tế.
- Chỉ đánh dấu COMPLETED khi mọi yêu cầu đã được xác minh. Xin phê duyệt trước khi commit, push, merge, cài phần mềm hệ thống, tạo tài nguyên trả phí hoặc triển khai production.
