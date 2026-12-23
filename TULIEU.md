# Sổ tư liệu · Lá thư chưa gửi

Bản truyện DOCX người dùng cung cấp là nguồn văn học. Không coi nhân vật, câu thoại, thư, lộ trình hay hình minh họa là lời chứng. Không đưa ảnh lưu trữ vào trò chơi.

## Đã đọc

- [Bản đồ SVG Việt Nam 2.0.0](https://www.npmjs.com/package/@svg-maps/vietnam/v/2.0.0) — đã đọc README, metadata và kiểm tra mục “Quang Tri” trong vietnam.svg qua npm. Gói ghi [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), nhưng README ghi [bản gốc của StephenTruong110](https://github.com/StephenTruong110/vietnam-map-svg) theo [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). Chỉ tham khảo vị trí tỉnh, không dùng lại hình, không suy ra địa giới hay chốt năm 1972.

## Đường dẫn tra cứu chưa mở được

Môi trường từ chối kết nối HTTP CONNECT 403, kể cả khi thử lại với quyền mạng mở rộng. Đây là đầu mối tra cứu, chưa đọc được bài hay xác minh giấy phép từng mục. Chỉ dùng tham khảo sau khi mở và kiểm chứng.

| Loại | Đầu mối | Quyền và điểm cần tra |
|---|---|---|
| Ảnh | [Wikimedia Commons – Quang Tri Citadel](https://commons.wikimedia.org/wiki/Category:Quang_Tri_Citadel), [Thành cổ Quảng Trị](https://vi.wikipedia.org/wiki/Thành_cổ_Quảng_Trị) | Chưa rõ quyền, kiểm tra từng tệp, tác giả, ngày chụp, phân biệt trùng tu và nguyên trạng. |
| Bản đồ | [Thư viện Quốc hội Hoa Kỳ – Quang Tri](https://www.loc.gov/maps/?q=Quang+Tri), [Second Battle of Quảng Trị](https://en.wikipedia.org/wiki/Second_Battle_of_Quảng_Trị) | Chưa rõ quyền. CẦN KIỂM CHỨNG tương quan bến, trường Bồ Đề, Thành cổ. Bản đồ chơi là sơ đồ hư cấu. |
| Hồi ức | [Tìm hồi ức Thành cổ năm 1972](https://www.google.com/search?q=hoi+uc+thanh+co+quang+tri+1972), [Quân đội nhân dân](https://www.qdnd.vn/), [Nhân Dân](https://nhandan.vn/) | Chưa rõ quyền. CẦN KIỂM CHỨNG mốc 28/6 – 16/9, chuyện khai tuổi, vượt sông, tiếp tế, bò cứu thương và liên lạc trong hầm ngập. |

Bản gốc còn nhắc Thương hiệu & Công luận, Báo Mới, Đại Đoàn Kết qua trích đoạn tìm kiếm, không có URL bài. CẦN KIỂM CHỨNG trước khi ghi như sự kiện. Chưa tìm được hồi ức gốc có thể trích dẫn.

## Mỹ thuật và âm thanh

- Cảnh bến sông trên menu được tạo riêng bằng công cụ tạo ảnh, không dựa trên ảnh báo chí. Cổng thành, trang phục, ánh trăng và thuyền là cách điệu, CẦN KIỂM CHỨNG nếu dùng cho mục đích phục dựng.
- Cảnh chơi vẽ bằng mã, âm thanh tổng hợp. Font [Dancing Script](https://fontsource.org/fonts/dancing-script), [Lora](https://fontsource.org/fonts/lora), [Be Vietnam Pro](https://fontsource.org/fonts/be-vietnam-pro) từ các gói Fontsource, SIL OFL 1.1, giữ giấy phép trong assets/fonts.

## Chặng 1 · Nguồn mô hình

Chỉ dùng mô hình Quaternius theo [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Các trang kenney.nl, quaternius.com, api.polyhaven.com bị chặn CONNECT 403. Đã tải được [bản phân phối Git](https://github.com/trebeljahr/quaternius-showcase/tree/e47a86cdc6a7c57ea8c8e515602953da2e24c50e/public/glb) và đối chiếu [LICENSES.md từng gói](https://github.com/trebeljahr/quaternius-showcase/blob/e47a86cdc6a7c57ea8c8e515602953da2e24c50e/LICENSES.md). Không đưa mã showcase vào game. Tên trong assets/cc0 giữ nguyên. Trang tác giả dưới đây theo danh mục giấy phép, chưa truy cập trực tiếp.

| Gói · tác giả Quaternius · CC0-1.0 | Tệp GLB |
|---|---|
| [Ultimate Modular Men](https://quaternius.com/packs/ultimatemodularcharacters.html) · modular_men | Farmer, điều chỉnh màu, mũ, hoạt ảnh và hành trang khi chạy |
| [Ultimate Nature](https://quaternius.com/packs/ultimatenature.html) · nature_pack | Willow_2, Rock_2, Grass, Bush_1, Lilypad, Wheat (cách điệu cụm lau) |
| [Animated Cute Fish](https://quaternius.com/packs/cutefish.html) · cute_fish_pack | Dock_Long, Boat |
| [Survival](https://quaternius.com/packs/survival.html) · survival_pack | Backpack, FirstAidKit, Raft_Paddle, WoodenTorch |
| [Medieval Village](https://quaternius.com/packs/medievalvillage.html) · medieval_village_pack | Crate |

Không tải texture ngoài. Nước, bóng, phản chiếu, quầng sáng, sương và chuyển động thực vật tính trong lúc chạy. Tranh menu ben.webp và nền chân dung Lụa – Minh lua.webp do công cụ tạo ảnh dựng riêng, chỉ dùng cho giao diện 2D. Three.js r160.1 và GLTFLoader dùng giấy phép MIT trong assets/three-LICENSE.txt. Trang phục và đạo cụ cách điệu, CẦN KIỂM CHỨNG lịch sử.
