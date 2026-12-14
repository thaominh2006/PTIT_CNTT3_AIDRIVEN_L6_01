# So sánh lượt A và lượt B

| # | Quyết định (chép từ AGENTS.md) | Cách kiểm trên web | Lượt A | Lượt B | Bằng chứng |
|---|---|---|---|---|---|
| 1 | Thanh điều hướng 3 màn hình: Đặt phòng, Phòng họp, Lịch của tôi. | Quan sát thanh điều hướng và chuyển qua lại 3 màn hình. | Đạt | Đạt | Kiểm tra trực tiếp 3 màn hình |
| 2 | Màu chủ đạo `#b3121b`. | Kiểm tra màu tên ứng dụng, nút chính, mục đang chọn và nút Hủy lịch. | Đạt | Đạt | Quan sát màu sắc giao diện |
| 3 | Danh sách dạng thẻ, xem được trên điện thoại. | Quan sát danh sách phòng, lịch của tôi và kiểm tra chế độ mobile. | Đạt | Đạt | Kiểm tra desktop và mobile |
| 4 | Định dạng ngày hiển thị `DD/MM/YYYY`. | Quan sát ngày ở các màn hình. | Đạt | Đạt | Kiểm tra ngày hiển thị |
| 5 | Màn Phòng họp xem tình trạng phòng theo ngày. | Chọn ngày, kiểm tra tên phòng, sức chứa và khung giờ đã đặt. | Đạt | Đạt | Kiểm tra màn Phòng họp |
| 6 | Nút Đặt phòng này điền sẵn form đặt. | Chọn phòng, bấm Đặt phòng này và kiểm tra form. | Đạt | Đạt | Kiểm tra luồng chuyển sang form |
| 7 | Không quản lý phòng họp trong ứng dụng. | Kiểm tra chức năng thêm, sửa, xóa phòng. | Đạt | Đạt | Kiểm tra màn Phòng họp |
| 8 | Không đăng nhập, chỉ có người dùng thử Nam. | Mở web và kiểm tra Lịch của tôi chỉ hiển thị lịch của Nam. | Đạt | Đạt | Kiểm tra màn Lịch của tôi |
| 9 | Thẻ trên màn Lịch của tôi. | Kiểm tra tiêu đề, tên phòng, thời gian, trạng thái và nút Hủy lịch. | Đạt | Đạt | Kiểm tra các thẻ lịch |
| 10 | Hỏi xác nhận bằng tiếng Việt trước khi hủy. | Bấm Hủy lịch và kiểm tra hộp thoại xác nhận. | Đạt | Đạt | Kiểm tra thao tác hủy |
| 11 | Hủy lịch giữ bản ghi với trạng thái Đã hủy. | Hủy lịch, tải lại trang và kiểm tra khung giờ có thể đặt lại. | Đạt | Đạt | Kiểm tra trước và sau khi hủy |
| 12 | Không chép dữ liệu giả từ mockup vào ứng dụng. | Đối chiếu nội dung trên web với dữ liệu thực tế. | Đạt | Đạt | Kiểm tra dữ liệu hiển thị |

## Ghi nhanh cả hai lượt

- Màn đã có từ trước có còn dùng được không: Có, các màn hình và chức năng cũ vẫn hoạt động bình thường sau khi bổ sung tính năng mới.
- Agent thêm gì không được yêu cầu: Không có chức năng ngoài phạm vi yêu cầu; các thay đổi tập trung vào màn Phòng họp, Lịch của tôi và luồng đặt/hủy lịch.

## Kết luận (3–5 dòng)

- Số quyết định đạt: lượt A 12/12, lượt B 12/12.
- Quyết định agent không thể tự đoán: Các quy ước giao diện và hành vi cụ thể như màu chủ đạo, chỉ hiển thị lịch của Nam, cách giữ lịch sau khi hủy và cách xử lý dữ liệu từ mockup.
- Dòng đã ghi trong AGENTS.md mà agent vẫn làm khác, và đã xử lý ra sao: Không ghi nhận trường hợp nào.
- Nhìn chung, cả hai lượt đều hoàn thành yêu cầu. AGENTS.md giúp cung cấp các quyết định cụ thể để Agent có thêm căn cứ khi triển khai, giảm việc phải tự suy đoán yêu cầu giao diện và hành vi.