# Hành Trình Vị Việt

Game hành động một chạm (*one-tap flyer*) kết hợp khám phá ẩm thực, nguyên liệu, cách làm và lịch sử 10 món ăn đặc sản ba miền Việt Nam.

## Công nghệ sử dụng
- **Phaser 3** + **TypeScript** + **Vite**
- Khung hình dọc chuẩn hóa **450×800 (9:16)** chơi mượt cả trên Web lẫn một tay trên điện thoại
- Giao diện **Sổ Bếp Gia Truyền / Thẻ Món Ăn / Bản Đồ Ba Miền** bằng HTML/CSS overlay sắc nét
- Âm thanh ngũ cung tổng hợp bằng **Web Audio API** (không cần file âm thanh ngoài)

## Chạy thử trên máy & điện thoại cùng mạng Wi-Fi
```bash
npm install
npm run dev
```
- Mở trên máy tính: `http://localhost:5173`
- Mở trên điện thoại (cùng Wi-Fi): dùng địa chỉ `Network` mà Vite hiển thị (ví dụ `http://192.168.x.x:5173`).

## Chế độ Thử nghiệm (Playtest)
Trên màn hình **Bản Đồ Ba Miền**, nhấn nút **🧪 Thử nghiệm** ở thanh trên cùng để mở khóa ngay cả 10 màn chơi (bao gồm Mưa Huế, Gió Lào, Cột di chuyển Sài Gòn, Nhặt đúng thứ tự Gỏi Cuốn / Bánh Xèo), toàn bộ Sổ Bếp, màn kết **Mâm Cơm Sum Họp** và chế độ **Bếp Vô Tận**.

## Đóng gói sản xuất (Web / PWA / Capacitor Mobile)
```bash
npm run build
```
Thư mục `dist/` sau khi build có thể triển khai trực tiếp lên Vercel / Netlify / Cloudflare Pages hoặc đóng gói sang Android/iOS bằng [Capacitor](https://capacitorjs.com/).
