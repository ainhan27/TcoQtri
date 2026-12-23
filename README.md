# Lá thư chưa gửi

Truyện hư cấu về người liên lạc Minh, trong bối cảnh 81 ngày đêm Thành cổ Quảng Trị năm 1972. Bản thử dừng ở cuối chặng 04 theo yêu cầu tạm dừng làm chặng mới.

## Chơi

Đã có sẵn river.bundle.js và tài nguyên cục bộ. Từ thư mục chứa index.html chạy

```sh
python3 -m http.server 8011 --bind 127.0.0.1
```

Mở http://127.0.0.1:8011/ trên máy đó. Để thử bằng điện thoại thật, phục vụ thư mục trên máy chủ web tĩnh mà điện thoại truy cập được. Chặng 1 tự chọn Three.js khi có WebGL 2, có bản Canvas dự phòng. Các chặng 2–4 dùng Canvas. Tệp 81-ngay-dem-v11.html là nguyên mẫu riêng với Thành và Lâm.

1. Nhấn **Bắt đầu**, nhập tên, chọn kỷ vật và đường vượt sông.
2. Chạm/nhấp đích vàng, kéo trên cảnh hoặc dùng WASD và phím mũi tên. Giữ nút hành động hoặc phím cách khi có cảnh báo, thả khi yên. Esc để tạm dừng.
3. Bật/tắt âm bằng nút loa. Trình duyệt lưu tên, lựa chọn và mốc đầu chặng trong localStorage (khóa `la-thu-1`) nếu khả dụng. Không gửi tên lên máy chủ.

## Sửa và đóng gói

Mã cảnh sông nằm ở src/river.js, src/actor.js và src/effects.js. Mã điều khiển từng chặng ở song.js, pho.js, truong.js và day.js. Sau khi chỉnh src hoặc tài nguyên, dùng Node.js và npm để tạo lại bản chạy.

```sh
npm ci
npm run build
```

Lệnh build tạo river.bundle.js cho trang chính và dist/la-thu-chua-gui.html chứa cả game, font, hình, mô hình và thư viện. Có thể phục vụ riêng tệp thứ hai bằng máy chủ tĩnh. Không cần bước build khi chỉ muốn chơi index.html.

## Kiểm thử

Bật máy chủ trên trước. Dùng Python với Playwright và Chromium đã cài. Có thể đặt CHROMIUM thành đường dẫn chương trình và GAME_URL thành địa chỉ máy chủ kết thúc bằng dấu /. Chạy build trước bài song3d để có gói HTML.

```sh
python3 tests/song3d.py
python3 tests/amthanh.py
python3 tests/choi.py
python3 tests/v11.py
node --expose-gc bench.cjs
```

- song3d.py dùng chuột, phím, cảm ứng và chế độ `?lab` để điều khiển đồng hồ trò chơi, tránh phụ thuộc tốc độ dựng phần mềm. Trong chế độ này gọi `riverLab.step(60)` từ console để tiến 60 nhịp sau khi vào chặng. Mở `?show=char` và vào chặng 1 để xem cận nhân vật.
- amthanh.py đo tín hiệu Web Audio, tắt tiếng và kiểm tra di chuyển thời gian thực. choi.py tắt WebGL để kiểm tra đường dự phòng cùng ba chặng kế tiếp. Đặt SCREENSHOTS=1 khi chạy choi.py hoặc song3d.py để cập nhật ảnh.
- v11.py kiểm tra cả hai cấu hình WebGL. bench.cjs là kiểm tra riêng của bản vá Three.js. Chỉ chạy benchmark trên HTML tin cậy.

[Kịch bản](KICHBAN.md) · [Tư liệu](TULIEU.md) · [Đối chiếu demo](NGHIENCUU.md) · [Nhật ký](NHATKY.md) · [Báo cáo và ảnh](BAOCAO.md)
