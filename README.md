# Project 1 BCN – Đề tài 10: Ứng dụng mục tiêu tuần cho sinh viên

## Tính năng chính

- **Chốt mục tiêu tuần (`pages/1-chot-muc-tieu/`)**: Thiết lập tối đa 3 mục tiêu trong tuần (`MT1`, `MT2`, `MT3`) và phân bổ quỹ thời gian theo phút.
- **Lịch tuần & Lịch ngày (`pages/2-lich/`)**: Theo dõi khối lượng công việc theo ngày/tuần, cảnh báo ngày quá tải (> 240 phút/ngày) và tiến độ mục tiêu.
- **Focus time (`pages/4-focus-time/`)**:
  - Hỗ trợ 2 trạng thái **chờ** (nhập số phút tùy chỉnh hoặc chọn mốc gợi ý, không ràng buộc chọn việc) và **đang chạy** (đếm thời gian thực, hiển thị tiến độ tập trung và kết thúc phiên bất cứ lúc nào).
  - Tự động lưu lịch sử phiên vào mục **Phiên đã làm**, ghi nhận số lần rời tab, đồng bộ danh sách **Việc hôm nay** (đánh dấu hoàn thành, xem chi tiết việc) và mở nhanh modal `+ Thêm việc`.
- **Thống kê tuần (`pages/5-thong-ke/`)**:
  - 4 thẻ KPI tổng quan tính động từ `localStorage`: việc quan trọng đã xong, việc không quan trọng đã xong, tổng việc đã xong và tỷ lệ thời gian cho việc quan trọng (bấm vào 3 thẻ đầu để xem danh sách việc chi tiết).
  - Thống kê **Ngày quá tải** (> 240 phút/ngày), thanh **Tiến độ mục tiêu** cho từng mục tiêu tuần (`MT1`, `MT2`, `MT3`) và banner **kiểm toán bận ảo** (cảnh báo khi việc lẻ chiếm từ 50% thời gian và tiến độ mục tiêu dưới 33%).
- **Dữ liệu & điều hướng dùng chung (`shared/`)**: Lưu trữ hoàn toàn trên `localStorage` (kèm dữ liệu mẫu tuần `W49`), dùng chung sidebar điều hướng đa trang (hỗ trợ cả desktop và mobile), toast thông báo và modal Thêm/Sửa/Chi tiết việc.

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

- Bản thiết kế cá nhân còn nhiều chữ, nhiều thông tin, mentor góp ý phần nào dùng được.
- Tên menu và cấu trúc task giữa các bản thiết kế của từng thành viên chưa thống nhất, cần chốt chung trước khi code.
- Một số thành viên chưa có bản thiết kế riêng đầy đủ, tiến độ thiết kế giữa các thành viên chưa đều.

### Đề xuất hỗ trợ

- Cần mentor chốt cấu trúc dữ liệu Task/Goal/FocusSession và phân công trang cụ thể cho từng thành viên trước khi bước sang tuần 3 code.
- Cần mentor review bản thiết kế đã chốt một lần nữa để nhóm yên tâm triển khai.

## Tuần 3

### Các công việc đã hoàn thành

- Đồng bộ cấu trúc thư mục, token thiết kế (`shared/tokens.css`, `shared/common.css`, `shared/sidebar.css`), bộ icon SVG và các modal dùng chung từ nhánh `Phuc`.
- Xây dựng hoàn chỉnh trang **Focus time** (`pages/4-focus-time/`) bám sát bản Figma **Phuc approve** với đầy đủ 2 trạng thái chờ và đang chạy, bộ đếm thời gian thực, khôi phục phiên đang chạy khi tải lại trang, theo dõi số lần rời tab, danh sách **Việc hôm nay** và **Phiên đã làm**.
- Xây dựng hoàn chỉnh trang **Thống kê tuần** (`pages/5-thong-ke/`) gồm 4 thẻ KPI tương tác (mở modal xem danh sách việc theo từng nhóm), cảnh báo **Ngày quá tải**, thanh **Tiến độ mục tiêu** bằng thẻ `<progress>` chuẩn semantic và banner kiểm toán bận ảo.
- Mở rộng `shared/state.js` (dữ liệu mẫu tuần `W49` khớp số liệu thiết kế, quản lý `focusSessions`, toast thông báo) và hoàn thiện `shared/sidebar.js` để chuyển trang mượt giữa Lịch, Focus time, Thống kê và Mục tiêu.
- Kiểm thử giao diện và tương tác trực tiếp trên trình duyệt, commit theo chuẩn Conventional Commits trên nhánh `Quan`, push lên GitHub và tạo Pull Request.

### Các khó khăn

- Một số trang của các thành viên khác (như `To-do list`) chưa merge vào nhánh chung nên nút điều hướng tương ứng tạm hiển thị thông báo chờ tích hợp.
- Đường dẫn tài nguyên nền `assets/background/surface-grid.svg` trong `shared/common.css` chưa có sẵn file trên nhánh nền của nhóm.

### Đề xuất hỗ trợ

- Nhóm cần sớm thống nhất merge nhánh của các thành viên vào nhánh tích hợp chung để liên kết đầy đủ cả 5 trang trong sidebar và kiểm thử luồng end-to-end.
