# Flavors of Vietnam · Hành Trình Vị Việt (v1.2.0) — GaoHop Studio

Game hành động một chạm (*one-tap folk flyer*) song ngữ **Việt – Anh** của **GaoHop Studio (`gaohop.com`)** kết hợp khám phá **10 món ăn đặc sản ba miền Việt Nam**, nguyên liệu, cách làm và lịch sử ẩm thực.

## Điểm nổi bật bản phát hành v1.2.0
- **Thương hiệu & Hệ sinh thái GaoHop Studio**:
  - `studio-hub/`: Trang chủ tĩnh **GaoHop Studio** (`https://gaohop.com`) kèm `privacy.html` & `terms.html` đạt chuẩn duyệt cổng game & App Store.
  - Game chạy tại `https://flavors.gaohop.com` với ảnh Open Graph `og-cover.jpg` siêu nhẹ (~169 KB) & chữ ký `flavors.gaohop.com` trên Bưu Thiếp PNG.
- **Thử Thách Hôm Nay (Daily Seeded Kitchen Run)**: Đường bay đồng nhất theo ngày UTC (`Mulberry32 PRNG`) giúp mọi người chơi toàn cầu đua điểm công bằng mỗi ngày.
- **Bảng Xếp Hạng Top Bếp Trưởng (Daily & All-Time)** + Backend **Cloudflare Workers + D1** (`workers/leaderboard/`): Lưu điểm ẩn danh, chống gian lận cơ bản phía server, hoạt động mượt cả khi offline/trên portal.
- **Sẵn sàng cho mọi Web Portal (`itch.io`, `CrazyGames`, `Poki`)**: Tích hợp `PlatformSDK` với `isPortalBuild()` tự động ẩn link ngoài trên cổng game khó tính và 3 lệnh đóng gói `.zip` chuẩn POSIX.
- **Toàn bộ nội dung v1.0–v1.1**: Song ngữ `VI / EN`, 10 tranh món ăn màu nước, 5 nhân vật dân gian mở khóa bằng Sao/Xu Bếp, 3 Nhiệm Vụ Ngày, Power-ups (`🛡️` Khiên Nón Lá, `🧲` Nam Châm), Hồi sinh 1 lần, nhạc nền ngũ cung 3 miền tách biệt SFX.

## Chạy thử & Đóng gói đa nền tảng
```bash
npm install
npm run dev

# Build tĩnh chuẩn web (Cloudflare Workers -> flavors.gaohop.com)
npm run build

# Đóng gói sẵn .zip chuẩn POSIX cho từng cổng game:
npm run package:itch        # -> hanh-trinh-vi-viet-itch.zip
npm run package:crazygames  # -> flavors-of-vietnam-crazygames.zip (nhúng CrazyGames SDK v3)
npm run package:poki        # -> flavors-of-vietnam-poki.zip (nhúng Poki SDK)
```
