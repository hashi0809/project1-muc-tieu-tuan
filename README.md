# Project 1 BCN – Đề tài 10: Ứng dụng mục tiêu tuần cho sinh viên

## Tuần 1

### Các công việc đã hoàn thành

- Chốt đề tài và phân tích bài toán thực tế.
- Người dùng chủ yếu là sinh viên, sản phẩm giải quyết được việc bận rộn ảo của sinh viên, điểm khác biệt là giới hạn lại các tasks cần làm và nếu muốn thêm tasks khác phải bỏ 1 tasks hoặc phải hoàn thành tasks để thêm vào.
- Liệt kê tính năng cốt lõi: 3 tab Mục tiêu, Tập trung, Thống kê, kèm Ví phút, Đồng hồ cát, Hoán đổi có giá, Dấu kết quả, Kiểm toán.
- Phân công: Chưa thực hiện do chưa được sự phân công.

### Các khó khăn

- Leader chưa phân công cụ thể.
- Cả nhóm chưa có sự liên kết.

### Đề xuất hỗ trợ

- Cần mentor thúc đẩy leader hơn.

## Tuần 2

### Các công việc đã hoàn thành

- Họp nhóm ngày 07/12, thống nhất lấy bản Figma làm sườn thiết kế chung, phân công sơ bộ: Phúc phụ trách lịch + tiến trình, Quân phụ trách đăng nhập, Toàn phụ trách bảng chuyển hướng.
- Thiết kế giao diện các trang chức năng: trang chủ, lịch trình (xem ngày/tuần/tháng), việc cần làm, phòng tập trung, thống kê tuần; thêm việc dạng overlay, onboarding hỏi dẫn dắt từng câu một để xếp việc vào ma trận.
- Kiểm thử giao diện bằng cách đóng vai người dùng mới (Claude 5/10, Gemini 4/10), từ đó đổi nhãn tiếng Anh sang tiếng Việt dễ hiểu: DO thành "Làm ngay hôm nay", DECIDE thành "Lên lịch làm sau", DELEGATE thành "Nhờ người khác làm".
- Họp review với mentor ngày 11/12: mentor góp ý bỏ phần "Lý do hoán đổi", thêm màn hình chi tiết việc, nút Thêm việc phải nổi bật, không làm chế độ sáng/tối và màn hình chờ ở giai đoạn này.
- Nhóm chốt bản thiết kế chính thức của Phúc (trang "Phuc approve") ngày 13/12, gồm lịch trung tâm, modal thêm việc, thống kê, ma trận dạng danh sách, onboarding, lịch ngày, lịch tháng, chi tiết việc.
- Xác định cấu trúc dữ liệu cho từng màn hình: Task (tên việc, mục tiêu tuần, mức quan trọng, hạn nộp, ước lượng thời gian, trạng thái), Goal (tên mục tiêu, tiêu chí hoàn thành, ngân sách thời gian), FocusSession (việc được tập trung, thời gian bấm giờ, số lần rời trang, kết quả đạt/chưa đạt); dữ liệu lưu bằng localStorage, không đăng nhập.
- Nhận phân công trang Focus time + Thống kê, vẽ xong 3 activity diagram: bắt đầu phiên tập trung, chạy và kết thúc phiên, xem thống kê tuần.

### Các khó khăn

- Bản thiết kế cá nhân còn nhiều chữ, nhiều thông tin, mentor góp ý chưa rõ phần nào dùng được ngay.
- Tên menu và cấu trúc task giữa các bản thiết kế của từng thành viên chưa thống nhất, cần chốt chung trước khi code.
- Một số thành viên chưa có bản thiết kế riêng đầy đủ, tiến độ thiết kế giữa các thành viên chưa đều.

### Đề xuất hỗ trợ

- Cần mentor chốt cấu trúc dữ liệu Task/Goal/FocusSession và phân công trang cụ thể cho từng thành viên trước khi bước sang tuần 3 code.
- Cần mentor review bản thiết kế đã chốt một lần nữa để nhóm yên tâm triển khai.
