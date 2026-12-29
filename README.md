# Hành Trình Vị Việt · Flavors of Vietnam (v1.1.0)

Game hành động một chạm (*one-tap flyer*) song ngữ **Việt – Anh** kết hợp khám phá **10 món ăn đặc sản ba miền Việt Nam**, nguyên liệu, cách làm và lịch sử ẩm thực.

## Điểm nổi bật bản phát hành v1.1.0
- **Song ngữ Việt – Anh (`🇻🇳 VI / 🇬🇧 EN`)**: Chuyển đổi ngôn ngữ 1 chạm xuyên suốt giao diện, cả 10 thẻ công thức, HUD, chữ trên canvas, Link Thách Đấu và Bưu Thiếp PNG.
- **5 Nhân vật dân gian Việt Nam**: *Bé Gạo*, *Cá Chép Đông Hồ*, *Chuồn Chuồn Tre*, *Đèn Lồng Hội An*, và *Chú Tễu Rối Nước* — giữ tư thế thẳng đứng sinh động, mở khóa qua Sao/Cột mốc hoặc **Xu Bếp (`🪙`)**.
- **Nhiệm Vụ Ngày (3 Daily Quests)** + **Power-ups & Hồi sinh (Bếp Vô Tận)**: Khiên Nón Lá (`🛡️`), Nam Châm Hương Vị (`🧲`), và 1 lần Hồi sinh mỗi lượt bay (bằng Xu Bếp hoặc Rewarded Ad qua `PlatformSDK`).
- **Nhạc nền ngũ cung 3 miền (BGM) tách biệt với SFX**: Tự động đổi giai điệu Bắc – Trung – Nam, tự động tắt tiếng & tạm dừng khi chuyển tab (`visibilitychange`).
- **Sẵn sàng cho Web Portals**: Tích hợp sẵn `PlatformSDK` (CrazyGames / Poki / Web), loại bỏ hoàn toàn `window.prompt()` / `window.confirm()`, hỗ trợ đóng gói `.zip` 1 lệnh cho **itch.io**.
- **10 tranh minh họa món ăn màu nước** thuần ẩm thực (`public/assets/dishes/`), **Bưu Thiếp PNG** tương thích tốt cả trên Zalo / Facebook WebView & iPhone/Android.

## Chạy thử trên máy & điện thoại
```bash
npm install
npm run dev
```
- Mở bản người chơi chuẩn: `http://localhost:5173/`
- Mở chế độ QA / Thử nghiệm (mở khóa nhanh cả 10 màn & 5 nhân vật): `http://localhost:5173/?dev=1`
- Test lời thách đấu bạn bè: `http://localhost:5173/?challenge=15&from=Chef`

## Đóng gói Production & itch.io
```bash
# Build tĩnh cho Cloudflare Workers / Pages / Vercel
npm run build

# Đóng gói sẵn file hanh-trinh-vi-viet-itch.zip để tải thẳng lên itch.io
npm run package:itch
```
