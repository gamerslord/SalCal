# SalCal

Ứng dụng web tĩnh ước tính lương Gross → Net tại Việt Nam, dùng HTML, CSS và JavaScript thuần.

## Chạy ứng dụng

Mở `index.html` trong trình duyệt. Không cần cài đặt thư viện hoặc máy chủ.

## Phạm vi tính

- Ước tính cho người lao động cư trú có thu nhập từ tiền lương, theo kỳ tính thuế năm 2026.
- Kết quả tháng là mức bình quân từ phép tính cả năm; giả định mức lương và chính sách không đổi trong 12 tháng.
- Tỷ lệ bảo hiểm phía người lao động: BHXH 8%, BHYT 1,5%, BHTN 1%. Cả ba khoản dùng chung mức căn cứ người dùng nhập; cần tự xét trần và khác biệt căn cứ theo từng loại bảo hiểm.
- Giảm trừ gia cảnh được tính ở mức 15,5 triệu đồng/tháng cho bản thân và 6,2 triệu đồng/tháng cho mỗi người phụ thuộc đã đăng ký.
- Chi phí giáo dục và y tế là tổng khoản trong năm, chỉ tính khi đủ điều kiện theo quy định; tổng mức giảm trừ không quá 47 triệu đồng/năm.
- Không xử lý khoản thu nhập miễn thuế, nguồn thu nhập khác, thay đổi lương/chính sách trong năm hoặc trường hợp thuế đặc biệt.

Tham khảo Luật Thuế thu nhập cá nhân 109/2025/QH15, Nghị định 253/2026/NĐ-CP và Luật Bảo hiểm xã hội 2024. Liên kết cổng thông tin chính thức nằm trong giao diện. Công cụ chỉ cung cấp số liệu ước tính, không thay thế tư vấn thuế hoặc quyết toán.
