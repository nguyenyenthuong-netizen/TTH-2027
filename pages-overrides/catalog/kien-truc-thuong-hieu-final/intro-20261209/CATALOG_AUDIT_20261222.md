# Danh mục website TTH Group — rà soát 22/12/2026

## Phạm vi thành phẩm
- Danh mục 10 website, 22 mục hồ sơ kiến trúc, phân cấp thương hiệu/cơ sở/chuyên khoa; giữ nhận diện và các tuyến URL đã chốt.
- Kiến trúc: 08 website thương hiệu y tế độc lập (07 bệnh viện/chuỗi bệnh viện và 01 viện dưỡng lão); không coi viện dưỡng lão là chi nhánh bệnh viện Thái Thượng Hoàng. Tách 02 nhóm với website tập đoàn.
- Hợp nhất quy tắc phân loại trùng lặp; bổ sung giai đoạn số 5 trong trình tự nghiệm thu; sửa 06 nút đầu trang không có đích; hoàn thiện hồ sơ Nguyên Bách, Nguyên Tâm, Thái Thượng Hoàng và viện dưỡng lão.
- Đối chiếu danh mục 30 dự án từ bảng tiến độ 22/12: 10 Nguyên Bách, 02 Nguyên Thảo, 01 Nguyên Châu, 01 bệnh viện TTH Thái Bình, 16 TTH Clinic. Đây là nguồn tên dự án và phạm vi dự kiến, không phải căn cứ xác nhận cơ sở đang hoạt động hoặc giấy phép chuyên môn. Trường hợp Nguyên Thảo Đông Hà 04 chuyên khoa được giữ nguyên tên nguồn, đánh dấu cần xác nhận phân loại.
- Bổ sung quy chuẩn dữ liệu trang đích, chương trình sức khỏe, ưu đãi, gói khám, bác sĩ, lịch khám mô phỏng, ngữ cảnh và song ngữ.
- Quy tắc bất biến trên 07 website chuyên khoa: nội dung năng lực y khoa và năng lực bệnh viện ở Về chúng tôi, không ở trang chủ. Mã chuyển nguyên khối nội dung năng lực y khoa, không thay hình ảnh hoặc xóa đích liên quan; kiểm tra bất biến ngay khi khởi tạo dữ liệu. Ưu đãi tiếp tục ở trên gói khám.

## Phạm vi kiểm chứng
- Kiểm kê mã nguồn dữ liệu sau các bộ xử lý: 626 template nội dung trên 09 website nội bộ, 4.441 liên kết hash tại thời điểm rà soát; không có template trắng hay đích hash thiếu (trước thay đổi cuối cùng về nội dung khung năng lực). Kiểm tra điều kiện hiển thị năng lực 07/07 ở tầng cấu trúc.
- Website TTH Healthcare là bản riêng, không được thay đổi từ mã catalog. Chỉ kiểm tra qua nguồn và luồng liên kết; không kết luận toàn bộ nội dung, responsive hoặc VN/EN đã đạt.
- Không coi phép kiểm cấu trúc HTML là nghiệm thu trình duyệt, chức năng, dữ liệu thực, tuân thủ pháp lý hoặc đồng ý phát hành production. Cần kiểm thử website bản triển khai thực, desktop/mobile, thao tác đặt khám mô phỏng, ngôn ngữ, hình ảnh và hệ thống tích hợp.
- Bản build tiếp quản từ 094e0be6d97f0a298b33fc1971ec70eac171e3ee. Giữ các dự án khác nguyên trạng.
