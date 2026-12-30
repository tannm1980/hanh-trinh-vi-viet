# GaoHop Leaderboard API (Cloudflare Workers + D1 — Free Tier)

Chạy bảng xếp hạng ẩn danh **Thử Thách Ngày (Daily)** và **Toàn Thời Gian (All-Time)** tại `https://api.gaohop.com`.

## Triển khai trong 3 lệnh (miễn phí 100.000 request/ngày)
```bash
cd workers/leaderboard

# 1. Tạo D1 database và dán database_id vào wrangler.jsonc
npx wrangler d1 create gaohop-flavors-lb

# 2. Tạo bảng dữ liệu
npx wrangler d1 execute gaohop-flavors-lb --remote --file=./schema.sql

# 3. Deploy Worker & gắn Custom Domain api.gaohop.com trong Cloudflare Dashboard
npx wrangler deploy
```
