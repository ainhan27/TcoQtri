# Lá thư chưa gửi

Trò chơi kể chuyện trên web, hư cấu trong bối cảnh Quảng Trị năm 1972. Từ thư mục chứa index.html chạy

```sh
python3 -m http.server 8011 --bind 127.0.0.1
```

Mở http://127.0.0.1:8011/ trên máy đó. Có thể mở trực tiếp index.html để chơi ngoại tuyến, khả năng ghi nhớ tiến độ với file cục bộ tùy trình duyệt. Không cần Node, WebGL hay tài khoản để chơi bản chính. Để thử bằng điện thoại thật, phục vụ thư mục trên máy chủ web tĩnh mà điện thoại truy cập được.

Chạm/nhấp đích, kéo trên cảnh hoặc dùng WASD và phím mũi tên. Giữ nút hành động bằng cảm ứng, chuột hoặc phím cách. Esc để dừng. Trò chơi lưu tên, lựa chọn và mốc đầu chặng trong localStorage của trình duyệt (khóa `la-thu-1`). Không gửi thông tin này đi. Cài đặt âm thanh nằm ở góc trên.

## Kiểm tra

Để máy chủ trên chạy. Dùng Python với Playwright và trình duyệt Chromium đã cài. Có thể chỉ định đường dẫn bằng biến CHROMIUM và địa chỉ máy chủ kết thúc bằng dấu / qua GAME_URL.

```sh
python3 tests/choi.py
python3 tests/v11.py
node --expose-gc bench.cjs
```

Đặt SCREENSHOTS=1 khi chạy choi.py nếu muốn tạo lại ảnh trong anh/. Bài v11 cần Chromium hỗ trợ WebGL ở lượt đầu và tự tắt WebGL ở lượt sau. bench.cjs là kiểm tra riêng của bản vá Three.js. Chỉ chạy benchmark trên HTML tin cậy.

## Tài liệu

- [Kịch bản](KICHBAN.md) · [Tư liệu](TULIEU.md)
- [Nhật ký](NHATKY.md) · [Báo cáo](BAOCAO.md)
- 81-ngay-dem-v11.html là nguyên mẫu 3D với tuyến nhân vật trước đây. index.html là trò chơi theo bản truyện Minh.
