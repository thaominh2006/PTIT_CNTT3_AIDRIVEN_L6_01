# AGENTS.md

Các quyết định về giao diện và hành vi cần bổ sung cho ứng dụng **Đặt phòng họp** (không lặp lại những phần code hiện có đã thể hiện rõ); mọi quyết định dưới đây đều kiểm chứng trực tiếp trên trang web:

1. **Thanh điều hướng 3 màn hình:** Trên cùng có thanh điều hướng gồm tên ứng dụng `Đặt phòng họp` và 3 mục `Đặt phòng`, `Phòng họp`, `Lịch của tôi` để chuyển đổi qua lại giữa 3 màn hình.
2. **Màu chủ đạo `#b3121b`:** Dùng màu đỏ `#b3121b` cho các nút chính (`Đặt phòng`, `Đặt phòng này`), mục đang chọn trên thanh điều hướng (chữ đỏ và gạch chân đỏ) và tên ứng dụng `Đặt phòng họp`; nút phụ `Hủy lịch` dùng viền và chữ `#b3121b` trên nền trắng.
3. **Danh sách dạng thẻ, xem được trên điện thoại:** Mọi danh sách (trên màn `Phòng họp` và `Lịch của tôi`) trình bày bằng thẻ (card), không dùng bảng (`<table>`), và bố cục thẻ tự xếp gọn, đọc thao tác được trên màn hình điện thoại.
4. **Định dạng ngày hiển thị `DD/MM/YYYY`:** Mọi ngày hiển thị cho người dùng trên giao diện viết dạng ngày/tháng/năm (ví dụ `14/12/2026`).
5. **Màn `Phòng họp` xem tình trạng phòng theo ngày:** Hiển thị và cho phép chọn ngày cần xem dạng `Ngày: DD/MM/YYYY`; mỗi thẻ phòng hiển thị tên phòng, `Sức chứa: X người`, các khung giờ đang được đặt trong ngày đó (`HH:MM–HH:MM đã đặt`, tính mọi lịch còn hiệu lực và bỏ qua lịch đã hủy) hoặc `Còn trống cả ngày`, cùng nút chính `Đặt phòng này`.
6. **Nút `Đặt phòng này` điền sẵn form đặt:** Bấm `Đặt phòng này` trên một thẻ phòng sẽ chuyển sang màn `Đặt phòng` với phòng đó và ngày đang xem được chọn sẵn.
7. **Không quản lý phòng họp trong ứng dụng:** Giao diện không có nút hay chức năng thêm, sửa, xóa phòng họp (màn `Phòng họp` chỉ xem tình trạng và chọn đặt phòng).
8. **Không đăng nhập, chỉ có người dùng thử `Nam`:** Mở web dùng ngay không qua màn hình đăng nhập; màn `Lịch của tôi` chỉ hiển thị các lịch do `Nam` đặt (không hiện lịch của người khác như `Hà`), trong khi màn `Phòng họp` vẫn tính lịch đang đặt của mọi người.
9. **Thẻ trên màn `Lịch của tôi`:** Mỗi thẻ hiển thị tiêu đề cuộc họp, tên phòng, thời gian dạng `DD/MM/YYYY · HH:MM–HH:MM`, nhãn trạng thái (`Đã đặt` màu xanh lá hoặc `Đã hủy` màu xám), và nút `Hủy lịch` chỉ xuất hiện ở các lịch đang `Đã đặt`.
10. **Hỏi xác nhận bằng tiếng Việt trước khi hủy:** Khi bấm `Hủy lịch`, phải hỏi lại để người dùng xác nhận trước khi hủy; nếu từ chối thì giữ nguyên trạng thái `Đã đặt` (các thông báo mới phát sinh ở luồng hủy lịch cũng dùng tiếng Việt).
11. **Hủy lịch giữ bản ghi với trạng thái `Đã hủy`:** Sau khi xác nhận hủy, thẻ vẫn giữ lại trong `Lịch của tôi` (kể cả khi tải lại trang) với trạng thái `Đã hủy` và không còn nút `Hủy lịch`; đồng thời khung giờ đó không còn tính là `đã đặt` trên `Phòng họp` và có thể đặt lại.
12. **Không chép dữ liệu giả từ mockup vào ứng dụng:** Không đưa tên, ảnh hay dữ liệu minh họa trong ảnh thiết kế vào app (như mục giả `Ôn tập sprint` trong `my-bookings.png`); nội dung hiển thị trên web phải lấy từ dữ liệu thật và cập nhật theo thao tác đặt/hủy.
