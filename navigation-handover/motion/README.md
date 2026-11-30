# Khắc phục giật màn hình TTH Healthcare — 30/11/2026

Nguồn tiếp quản: 160d6f3b8d860481cda4e480c9b91880611efcc1; deployment trước sửa dpl_2YkSwu4PmHvvSk1qRuovudTUi7pn. Chỉ sửa cơ chế hiển thị/chuyển trang của dự án hiện hữu tth-healthcare-website. Không thay website.zip, hình ảnh, nội dung hoặc thiết kế đã duyệt.

## Nguyên nhân

Shell cũ gán `frame.srcdoc=doc` trực tiếp lên iframe đang hiển thị. Tài liệu cũ bị hủy ngay; tài liệu mới tiếp tục dựng DOM, nạp ảnh và phông chữ. Vì vậy người xem thấy khoảng nội dung chưa sẵn sàng, reflow và mất vị trí cuộn khi quay lại. Mỗi lần chuyển trang còn quét/thay toàn bộ danh mục ảnh.

## Hiệu chỉnh

- Giữ nguyên tài liệu đang hiển thị. Dựng iframe kế tiếp phía sau iframe cũ; giữ cùng kích thước viewport và sandbox. Không dùng display:none/visibility:hidden vì trình duyệt có thể ngừng animation frame của tài liệu đang chuẩn bị.
- Chờ DOM, phông chữ và các ảnh trong vùng nhìn thấy, chờ các lượt render rồi mới phát tín hiệu sẵn sàng. Thay iframe trong một tác vụ; không fade, phủ màu hoặc thay hero để che lỗi.
- Chỉ xử lý ảnh được tham chiếu trong trang, lưu tối đa tám template đã xử lý; query/ngôn ngữ/ngữ cảnh được chèn riêng cho từng lần chuyển.
- Gộp click trùng đích; bỏ tài liệu chuẩn bị đã bị yêu cầu mới thay thế; tài liệu tải lỗi không được xóa trang đang hiển thị.
- History chỉ được cập nhật khi trang được kích hoạt; back/forward/reload giữ ngữ cảnh và khôi phục vị trí cuộn. Cầu nối hotline/email/back tìm iframe đang hoạt động theo thời điểm nhận thông điệp, tránh giữ tham chiếu iframe đã bỏ.
- Hotline tiếp tục là hộp thoại; URL hotline mở trực tiếp phải chuẩn bị trang chủ trước rồi mới mở hộp thoại.

## Kiểm chứng

| Phiên bản | Viewport | Lượt chuyển | Ghi đè srcdoc của iframe đang hiển thị | Khung hình hiển thị chưa sẵn sàng |
|---|---:|---:|---:|---:|
| Trước sửa | 1366 × 844 | 24 | 24 | 173 |
| Sau sửa | 1366 × 844 | 24 | 0 | 0 |
| Sau sửa | 768 × 844 | 24 | 0 | 0 |
| Sau sửa | 390 × 844 | 24 | 0 | 0 |

Phép đo dùng requestAnimationFrame và vòng đời tài liệu: chưa sẵn sàng nghĩa là tài liệu đã bị thay nhưng chưa hoàn tất điều kiện render/ảnh/phông chữ của probe. Đây là phép đo chuyển trang trong trình duyệt kiểm thử, không phải số đo FPS, video từng pixel hay cam kết cho mọi thiết bị/mạng. `browser-results.json` lưu từng đích và tiêu đề thực tế.

Các tuyến gồm trang chủ, danh mục bác sĩ/chuyên khoa/dịch vụ, liên hệ, microsite Hà Tĩnh, chuyên khoa Sản phụ khoa và Mắt, hồ sơ Nguyễn Lê Trang, đặt lịch theo cơ sở/bác sĩ và chuyển ngôn ngữ. Các ca kiểm tra dùng cùng vòng đời chuyển trang, lặp hai vòng để kiểm tra cache và hồi quy. Hai dòng xử lý riêng hotline được xác minh bằng 20 assertions vòng đời và tải lại URL hotline trong trình duyệt, ngoài bộ đo 72 lượt không chứa hotline.

Kiểm thử bổ sung: 20 assertions lifecycle/history/cancel/stale/timeout/modal, 31 assertions hợp đồng cũ và 107 assertions danh tính/ngữ cảnh cũ đều đạt. Gate bảo vệ thiết kế xác nhận 126 trang nguyên bản và payload ảnh không đổi sau khi bỏ adapter; Group vẫn có SHA256 như bản trước. Đã kiểm tra thực tế Back về danh sách bác sĩ ở vị trí cuộn 504px và Forward về dịch vụ ở đầu trang.

## Chạy lại

```
node scripts/tth_healthcare_shell_test.mjs
node scripts/tth_healthcare_navigation_test.mjs
node scripts/tth_healthcare_semantic_test.mjs
node tth-healthcare-release/build-navigation.mjs /tmp/tth-healthcare
python scripts/tth_navigation_build_gate.py /tmp/tth-catalog/index.html /tmp/tth-healthcare/index.html
python scripts/tth_healthcare_motion_qa.py /path/to/preview/dist /path/to/baseline/index.html /tmp/tth-healthcare/index.html
```

Mở motion-suite.html qua preview, chạy Before desktop / After desktop / After tablet / After mobile, đọc script#suite-result. Chỉ đo sau khi tab kiểm thử đã tải xong; giữ nguyên file QA trong mỗi lượt. Tuyệt đối không đưa motion-suite hoặc motion-qa-* vào output production. Nguồn mới: tth-healthcare-release/shell.js, page-ready.js và build-navigation.mjs. Giữ nguyên sandbox; không đổi sang allow-same-origin.

Biên nhận deployment và kiểm tra production được lưu cùng gói bàn giao mới nhất trên nhánh tth-navigation-handover. Trước khi tiếp quản luôn đối chiếu HEAD main/production mới nhất; không reset về mốc trước sửa.
