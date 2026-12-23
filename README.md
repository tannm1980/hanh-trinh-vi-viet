# Hành Trình Vị Việt (v1.0.0)

Game hành động một chạm (*one-tap flyer*) kết hợp khám phá **10 món ăn đặc sản ba miền Việt Nam**, nguyên liệu, cách làm và lịch sử ẩm thực.

## Điểm nổi bật bản phát hành v1.0.0
- **10 màn chơi Bắc – Trung – Nam** với độ khó tăng dần: Phở Bò, Bún Chả, Bánh Đa Cua Hải Phòng, Bún Bò Huế (mưa + đồ sai), Mì Quảng (gió Lào), Cao Lầu Hội An, Cơm Tấm & Bánh Mì Sài Gòn (chướng ngại động), Gỏi Cuốn & Bánh Xèo Miền Tây (nhặt đúng thứ tự 1 → 5).
- **10 tranh minh họa món ăn màu nước** thuần ẩm thực (`public/assets/dishes/`), xuất hiện xuyên suốt Bản đồ, Sổ Bếp, Hoạt cảnh nấu món 2 giây, Mâm Cơm Sum Họp và Bưu Thiếp PNG chia sẻ 1 chạm.
- **Chế độ Bếp Vô Tận 5 Tầng** (*mở ngay sau Màn 1*): Đường cong Răng Cưa kèm nhịp thở 2.5 giây chuyển vùng xuyên Việt, Đặc Sản Vàng (`+5đ`), Combo `×2 / ×3`, 4 Danh Hiệu Bếp Việt và **Link Thách Đấu Bạn Bè (`?challenge=`)**.
- **Web-first → Mobile**: Khung dọc `450×800` chơi mượt 1 tay, hỗ trợ PWA và tối ưu bundle tách riêng chunk `phaser`.

## Chạy thử trên máy & điện thoại
```bash
npm install
npm run dev
```
- Mở bản người chơi chuẩn: `http://localhost:5173/`
- Mở chế độ QA / Thử nghiệm (mở khóa nhanh cả 10 màn): `http://localhost:5173/?dev=1`
- Test lời thách đấu bạn bè: `http://localhost:5173/?challenge=15&from=Tan`

## Đóng gói Production (Cloudflare Pages / Vercel / Capacitor)
```bash
npm run build
```
Thư mục `dist/` sẵn sàng triển khai tĩnh lên Cloudflare Pages (đã kèm `public/_headers` tối ưu cache & bảo mật) hoặc Vercel.
