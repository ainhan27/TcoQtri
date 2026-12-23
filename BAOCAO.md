# Lá thư chưa gửi · Báo cáo bản thử

**Chặng 1 đã chuyển sang Three.js.** Người chơi có thể qua sông, cứu người, vớt bọc thư, hoàn thành nhiệm vụ rồi dùng nâng cấp ở chặng 2. Chặng 2–4 giữ bản Canvas. Đã dừng phát triển chặng mới theo yêu cầu sau cùng. Kịch bản vẫn có đủ năm chặng và kết thúc gốc.

## Chạy thử

Tại thư mục gốc, chạy `python3 -m http.server 8011 --bind 127.0.0.1` rồi mở http://127.0.0.1:8011/ trên cùng máy. Chọn **Bắt đầu**, nhập tên có dấu, chọn kỷ vật. Chạm hoặc nhấp dấu vàng để tiến tới mục tiêu. Khi hiện “Lặn ngay”, giữ phím cách hoặc nút Lặn cho đến khi ánh sáng tắt. Thả tay để lấy hơi. Dùng Esc hoặc nút tạm dừng nếu cần xem lại cách chơi.

Có thể dùng `npm ci` và `npm run build` để tạo lại dist/la-thu-chua-gui.html. Gói đơn khoảng 4,5 MiB. Xem [README](README.md) để chạy kiểm thử và xem cận nhân vật. Không phải tải tài nguyên của demo.

## Ảnh thật từ trình duyệt

| Cảnh | Trước · Canvas | Sau · Three.js |
|---|---|---|
| Xuất phát | ![Bờ sông cũ](anh/song.jpg) | ![Bến 3D](anh/ben-3d.jpg) |
| Cứu người | ![Cứu người cũ](anh/cuu.jpg) | ![Cứu người dưới pháo sáng](anh/phao-sang.jpg) |
| Khung dọc | <img src="anh/cuu-dt.jpg" width="250" alt="Trước trên di động"> | <img src="anh/phao-sang-dt.jpg" width="250" alt="Sau trên di động"> |

[Tiêu đề](anh/menu.jpg) · [Chọn kỷ vật](anh/ky-vat.jpg) · [Lụa và Minh](anh/chan-dung.jpg) · [Chân dung trên di động](anh/chan-dung-dt.jpg) · [Phố](anh/pho.jpg) · [Trường](anh/truong.jpg) · [Sợi dây](anh/day.jpg)

## Những gì đã sửa qua ảnh

1. [Máy vướng tán cây](anh/v0-bank.jpg) và [nước lọt qua đò](anh/v0-boat.jpg). Dời cây, che phần mặt nước trong đò và hạ tông sáng. [Kết quả vòng 1](anh/v1-bank.jpg).
2. Ván cầu chìm khiến chân như lơ lửng. Đặt lại cao độ theo hình học của mô hình, kiểm tra khớp vai, gối, bổ sung ánh đèn, sương và bóng. [Cận cảnh vòng 2](anh/v2-bank-close.jpg).
3. Chỉnh cổ tay và hành trang, thêm điểm tựa cho đèn, thùng và mái chèo, đưa giao diện vào cảnh. [Vòng 3](anh/v3-ben.jpg).
4. [Người cần cứu ngoài khung dọc](anh/v3-phao-dt.jpg). Điều chỉnh tầm máy theo khoảng cách ngang và đặt điểm sáng về phía trong màn hình. [Sau sửa](anh/phao-sang-dt.jpg).
5. Thêm bọt theo hướng bơi, giảm độ phân giải khi khung hình chậm, bổ sung tiếng nước, bước trên ván, hiệu ứng nhấn và ánh pháo. [Cảnh sau cùng](anh/phao-sang.jpg).

## Đã kiểm tra

| Bài | Kết quả |
|---|---|
| Bản vá đính kèm và v11 | Áp dụng một lần, bench.cjs đạt 264/264. Trình duyệt có WebGL vào hội thoại sau khi nhập tên. Tắt WebGL thì chuyển sang bản mới, giữ tên. |
| 3D · tests/song3d.py | Qua trên Chromium ở 1280×800 và 390×844. Dùng chuột, phím, sự kiện cảm ứng và đồng hồ điều khiển để thử hai lộ trình, thua/chơi lại, đo độ cao đầu khi chạy/lặn, cứu người, vớt thư, nâng cấp và sang chặng 2. Gói HTML trên khung dọc chỉ tải chính tài liệu đó. |
| Âm thanh · tests/amthanh.py | Đo đầu ra Web Audio khi chọn kỷ vật, biên độ đỉnh khoảng 0,051, tắt tiếng dưới 0,001. Điều khiển W và Esc trên cảnh 3D dùng thời gian thực. Chưa nghe trên loa điện thoại thật. |
| Canvas · tests/choi.py | Tắt WebGL. Chơi từ tờ khai đến hết chặng 4 trên máy tính và cảm ứng mô phỏng. Có kiểm tra giữ thư, lưu/đọc lại, nấp, lựa chọn cứu người, ba đợt giữ trường, giới hạn đạn, hết giờ, nối dây và gọi trạm phụ. |
| Gói và nguồn | Build thành công. Xem [nguồn CC0](TULIEU.md) và [đối chiếu demo](NGHIENCUU.md). Không chép tài sản hay lời văn của demo. |

## Chưa xong và giới hạn

- Chặng 5, ký tên cuối thư và hoa đăng chỉ có trong [kịch bản](KICHBAN.md). Bản chơi dừng sau lá thư thứ tư. Chưa chuyển 2–4 sang 3D.
- Chưa kiểm tra trên điện thoại vật lý, Safari, hoặc đo tốc độ trên GPU thật. Máy thử dùng Chromium dựng bằng phần mềm. Trình duyệt chặn file:// nên đã thử gói qua HTTP, chưa xác nhận mở trực tiếp bằng nhấp đúp.
- Không vào được URL demo công khai do HTTP 403. Đã chạy bản gh-pages cục bộ đến dẫn nhập, xem GIF chính thức và phân tích hình cùng phổ âm thanh đoạn 012708. Hai tệp 012814 và 011340 vượt giới hạn chuyển 32 MiB/tệp. Không đánh giá hai tệp này.
- Chưa mở được các nguồn ảnh lịch sử, bản đồ chiến trường và hồi ức gốc. Tư liệu còn nghi vấn đã đánh dấu CẦN KIỂM CHỨNG. Hình và nhân vật là hư cấu. Công cụ tạo ảnh không cung cấp số dư hay mức trừ điểm, đã tạo hai tranh cho giao diện.

## Cần duyệt sau khi chơi

- Cỡ nhân vật, mức rung và độ rõ tín hiệu trên điện thoại thật. Trình duyệt đặt giảm chuyển động sẽ bỏ rung máy.
- Các đề xuất **THÊM MỚI** trong kịch bản, nhất là nhánh cứu người, lựa chọn kỷ vật và cách thể hiện liên lạc trong hầm ngập.
- Thời điểm cho phép tiếp tục chuyển các chặng khác sang 3D và làm chặng cuối.
