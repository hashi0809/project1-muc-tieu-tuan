# Rõ Việc – To-do List

**Project 1 BCN – Đề tài 10 – Ứng dụng mục tiêu tuần cho sinh viên**

Nhánh `Hoang` chứa trang To-do List của Rõ Việc. Sinh viên có thể xem công việc trong tuần, sắp xếp theo mức độ quan trọng và khẩn cấp, rồi theo dõi tiến độ theo từng mục tiêu.

## Cách chạy website

1. Tải mã nguồn nhánh `Hoang`. Nếu tải tệp ZIP, hãy giải nén và giữ nguyên cấu trúc thư mục.
2. Mở [pages/3-to-do-list/index.html](pages/3-to-do-list/index.html) bằng trình duyệt hiện đại. Nếu dùng Live Server, mở thư mục gốc `project1-muc-tieu-tuan` trong VS Code để truy cập được `assets/`, sau đó nhấp chuột phải vào tệp HTML này và chọn **Open with Live Server**.
3. Trang mở ở chế độ List với dữ liệu mẫu tuần W49. Không cần cài thư viện hay chạy lệnh build.

## Chức năng đã hoàn thành

| Chế độ | Cách mở | Cách nhóm công việc |
| --- | --- | --- |
| List | Nút danh sách | Làm ngay, Lên lịch, Nhờ người khác và Loại bỏ |
| Grid | Nút lưới | Cùng công việc và phân loại với List, hiển thị theo từng thẻ |
| Project | Nút **+ Tạo danh sách mới** | Bốn danh sách mẫu Học tập — Project 1, CLB, Cá nhân và Giải trí |

- Bấm vòng tròn cạnh tên việc để chuyển giữa **Đã xong** và **Chưa xong**. Công việc dùng chung giữ cùng trạng thái khi đổi chế độ.
- Tìm theo một phần tên công việc, không phân biệt chữ hoa và chữ thường. Tìm kiếm có phân biệt dấu tiếng Việt.
- Kết hợp tìm kiếm với **Phân loại**, **Trạng thái** và **Mục tiêu**. Số bên cạnh tên nhóm là số việc đang khớp. Nhóm không có kết quả sẽ ẩn.
- Bấm **+ Thêm việc** để nhập tên, phân loại, danh sách, mục tiêu, nhóm việc, ngày và thời gian. Tên không được để trống. Thời gian phải là số nguyên từ 1 đến 1440 phút.
- Việc mới luôn có trong List và Grid. Nếu chọn danh sách tự tạo, việc đó cũng xuất hiện trong Project. Nút thêm việc trong từng thẻ Project chọn sẵn danh sách tương ứng.
- Nếu bộ lọc ẩn việc vừa thêm, bấm **Xóa bộ lọc để xem** trong thông báo để tìm lại việc đó.

**Phân loại** là một trong bốn ô của ma trận Eisenhower. **Nhóm việc** là nhãn như Học tập hoặc CLB. **Mục tiêu** cho biết việc này phục vụ mục tiêu nào, còn **Trạng thái** cho biết việc đã hoàn thành hay chưa.

## Công nghệ sử dụng

- HTML cho cấu trúc trang và biểu mẫu.
- CSS với Flexbox và media query để điều chỉnh bố cục theo kích thước màn hình.
- JavaScript thuần và DOM để xử lý công việc, bộ lọc và chuyển chế độ xem.
- Biểu tượng SVG và phông Be Vietnam Pro tải từ thư mục `assets`. Phông chữ được phân phối theo [SIL Open Font License 1.1](assets/fonts/be-vietnam-pro/OFL.txt).

## Cấu trúc thư mục

```text
project1-muc-tieu-tuan/
├── assets/
│   ├── fonts/be-vietnam-pro/ Phông chữ và giấy phép OFL
│   ├── icons/                Biểu tượng SVG
│   └── images/               Logo Rõ Việc
├── pages/
│   └── 3-to-do-list/
│       ├── index.html        Trang To-do List, công việc mẫu và biểu mẫu
│       ├── style.css         Giao diện và bố cục responsive
│       └── js/
│           ├── tasks.js      Tìm kiếm, lọc, thêm việc và đổi trạng thái
│           ├── projects.js   Nhóm Project và công việc dùng chung
│           └── view.js       Chuyển giữa List, Grid và Project
└── README.md
```

## Hạn chế hiện tại

- **Tải lại trang sẽ mất thay đổi.** Dữ liệu chỉ tồn tại trong bộ nhớ của trang. Chưa có backend, cơ sở dữ liệu hoặc lưu trữ bằng localStorage.
- Tuần W49, ba mục tiêu và bốn Project là dữ liệu mẫu. List và Grid dùng chung 14 việc ban đầu. Project có 14 việc, trong đó 8 việc dùng chung với List và Grid.
- Nút **+ Tạo danh sách mới** chỉ mở Project mẫu. Chưa thể tạo danh sách mới, mở chi tiết, sửa nội dung hay xóa công việc.
- Các nút trên thanh bên chưa điều hướng sang những trang khác của nhóm.
