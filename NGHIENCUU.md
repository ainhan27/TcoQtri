# Dựng lại sông Thạch Hãn

Đọc [SKILL.md](https://github.com/op7418/guizang-game-skill/blob/6001e56/SKILL.md) và cả sáu tệp references (assets, characters-animation, combat-feel, vfx-ui-audio, packaging, pitfalls). Chỉ học quy trình. Không đưa mã, hình, tiếng, lời hay mô hình của demo vào bản phát hành. Theo yêu cầu làm tự chủ, dùng chính góc máy, phạm vi và nguồn CC0 đã chỉ định. Dừng làm chặng mới sau 04.

## Đối chiếu trước khi sửa

[Demo](https://op7418.github.io/guizang-game-skill/) trả HTTP 403. Đã xem các khung hình từ video demo.gif chính thức trong kho, cùng đoạn quay 012708 dài 30,43 s người chơi cung cấp. Đây là hai tham chiếu riêng. Hai tệp còn lại vượt giới hạn chuyển 32 MiB/tệp.

| Mặt | Quan sát ở demo | Bản 2D trước khi sửa | Áp dụng cho sông |
|---|---|---|---|
| Máy quay | Nhìn chếch, khung hình đi theo người, có vật ở tiền cảnh | Toàn cảnh cố định, khoảng cách quy theo phần trăm màn hình | Phối cảnh theo Minh, có giới hạn lệch về mục tiêu. Chiếu ngược điểm chạm xuống nước. |
| Ánh sáng | Tông lam lạnh, vùng sáng vàng có quầng, sáng tối thay đổi theo nhịp | Lớp màu phủ toàn cảnh | Đèn đò ấm trên nước lạnh, nguồn sáng di chuyển và bóng thật khi pháo lên. |
| Mô hình | Khối nhân vật, đá, cây chắn sáng, gần xa rõ | Hình bầu dục và đa giác vẽ trực tiếp | Lắp mô hình có xương, bố trí bờ, cọc, đò và cụm thực vật nhiều lớp. |
| Chuyển động | Chuyển trọng tâm, xoay người, vạt áo theo sau | Đầu và hai tay dịch theo sóng | Giải khớp theo điểm đặt tay chân, nghiêng thân khi bơi, hạ đầu khi lặn, chuyển mềm. |
| Hiệu ứng | Báo hiệu, lóe, vệt tắt dần, hạt chuyển động trên nhiều tầng | Vòng tròn và nền đổi màu | Tín hiệu rít, pháo lên, bóng chuyển, mặt sông xao động, khói trôi và máy rung ngắn. |
| Giao diện | Chữ tiết chế, trạng thái sát mép, chừa khoảng giữa | Khung chữ đặc và một nút đơn | Mực, giấy cũ, chân dung minh họa, thanh hơi và báo nguy có nhịp. |

Ở clip 012708, bản đồ giấy chuyển sang sân có hai vùng sáng, rồi đến danh sách lựa chọn với minh họa lớn. Các lần đổi lựa chọn có nhấn sáng riêng và âm ngắn. Phân tích phổ theo khung 20 ms của đoạn 14–23 s cho thấy nhiều đỉnh mới ở 1,65–1,85 kHz. Không tách được riêng tiếng bấm khỏi nhạc chỉ từ phổ. Dự kiến dùng tiếng gõ nhẹ khi di chuột, xác nhận trầm hơn và ngân ngắn khi chọn kỷ vật, kèm điểm sáng đúng nơi nhấn. Không dùng sóng âm của clip.

## Các bước và điểm cần tự kiểm

1. Dựng nền phối cảnh, nước phản chiếu và sương. Kiểm tra ảnh tĩnh trước khi thêm hoạt ảnh.
2. Thử cỡ nhân vật, góc và hướng xương, bờ, lau, đò. Kiểm tra ảnh cận, mốc đặt chân, hướng bơi.
3. Thử điều khiển, cứu người, lặn, báo động, bóng và hiệu ứng nổ. Giữ đường dự phòng cho máy thiếu WebGL.
4. Hoàn thiện giao diện và âm thanh, xem lại ảnh desktop/điện thoại, kiểm tra gói HTML ngoại tuyến. Ghi nhận các giới hạn trong BAOCAO.md.

## Kết quả xem bản gh-pages

Sau lần chờ tải đầu tiên bị quá hạn, đã chạy cục bộ [bản gh-pages 21683d9](https://github.com/op7418/guizang-game-skill/tree/21683d9e00bd3736efe52f78d8380debbd2af3d3), bấm vào màn mở đầu và gửi phím W. Ảnh kiểm tra xác nhận cảnh dẫn nhập với đèn đặt dọc lối, hạt tuyết ở nhiều lớp xa gần, dải điện ảnh và giao diện thu gọn. Không dùng ảnh đó trong repo. Không kết luận về cảm giác điều khiển toàn trận từ cảnh này. Chuyển động giao chiến trong bảng được xem qua các khung hình GIF do tác giả công bố. Không lấy thước đo tốc độ từ Chromium dựng bằng phần mềm.

**Điểm giữ riêng cho trò chơi này.** Đặt điểm sáng ở mũi đò, đầu ván và phản quang dưới nước. Dùng hạt sáng và khói thay cho tuyết. Tín hiệu chính là vị trí người cần cứu và nhịp pháo. Không thêm giao chiến vào cảnh sông. Sương dùng lớp vật liệu trong suốt và fog theo độ sâu. Quầng sáng được vẽ cục bộ, chưa triển khai toàn bộ chuỗi hậu kỳ của bản mẫu.
