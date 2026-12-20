# SalCal

Ứng dụng web tĩnh ước tính lương Gross → Net tại Việt Nam, dùng HTML, CSS và JavaScript thuần.

## Chạy ứng dụng

Mở `index.html` trong trình duyệt. Không cần cài đặt thư viện hoặc máy chủ.

## Phạm vi tính

- Ước tính cho người lao động cư trú có thu nhập từ tiền lương, theo kỳ tính thuế năm 2026.
- Tất cả ô tiền nhập theo đơn vị đồng; ứng dụng tự chèn dấu chấm phân tách hàng nghìn. Kết quả và đơn vị hiển thị thống nhất bằng “đ”.
- BHXH phía người lao động áp dụng tỷ lệ 8%; trần 50,6 triệu đồng/tháng từ ngày 1/7/2026 (20 lần mức lương cơ sở 2,53 triệu đồng). Phép tính năm 2026 áp dụng trần 46,8 triệu trong 6 tháng đầu năm và trần mới trong 6 tháng cuối. BHYT 1,5% và BHTN 1% vẫn ước tính trên mức căn cứ nhập chung; trần và căn cứ thực tế có thể khác.
- Kết quả tháng giả định lương không đổi, dùng mức trần BHXH hiện hành và phân bổ thu nhập khác cả năm bình quân theo 12 tháng. Thuế tháng là thuế ước tính trên thu nhập năm được phân bổ đều. Kết quả năm tính thay đổi trần từ tháng 7/2026; thưởng, lương tháng 13 và khoản thu nhập khác chịu thuế được cộng vào thu nhập tính thuế nhưng không tính vào căn cứ đóng bảo hiểm.
- Giảm trừ gia cảnh được tính ở mức 15,5 triệu đồng/tháng cho bản thân và 6,2 triệu đồng/tháng cho mỗi người phụ thuộc đã đăng ký.
- Chi phí giáo dục và y tế là tổng khoản trong năm, chỉ tính khi đủ điều kiện theo quy định; tổng mức giảm trừ không quá 47 triệu đồng/năm.
- Không xử lý khoản thu nhập miễn thuế, thay đổi lương/chính sách trong năm hoặc trường hợp thuế đặc biệt; thu nhập khác được giả định là khoản chịu thuế.

Tham khảo Luật Thuế thu nhập cá nhân 109/2025/QH15, Nghị định 253/2026/NĐ-CP và Luật Bảo hiểm xã hội 2024. Mức tham chiếu và quy tắc thuế được cấu hình thủ công trong mã nguồn; cần xác nhận văn bản mới trước khi dùng kết quả chính thức. Liên kết cổng thông tin chính thức nằm trong giao diện. Công cụ chỉ cung cấp số liệu ước tính, không thay thế tư vấn thuế hoặc quyết toán.
