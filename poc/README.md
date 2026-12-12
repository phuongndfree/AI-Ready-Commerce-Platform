# V0.1 PoC commerce

Mộc Việt là tên tạm của cửa hàng mẫu. PoC chạy Next.js 16.5.1, Medusa 2.23.2 và PostgreSQL 17.12. Storefront đọc danh mục, giá VND và lượng hàng có thể bán qua Store API. Seed gồm ba SKU mẫu. Admin có tại `/app`.

## Chạy bằng Docker Compose

Cần Docker Engine với Compose v2 và Node.js 24.24.0 để tạo cấu hình và chạy smoke test. Từ thư mục `poc/` chạy:

```sh
node scripts/init-env.mjs
docker compose up --build --wait
node scripts/smoke.mjs
```

Mở [storefront](http://127.0.0.1:8000) và [Medusa Admin](http://127.0.0.1:9000/app). Compose tự chạy migration và seed. Backend lưu khóa Store API vào volume nội bộ để storefront đọc. PostgreSQL chỉ lắng nghe trong mạng Compose. Hai cổng ứng dụng được bind vào loopback.

Để đăng nhập admin, tạo tài khoản local bằng lệnh dưới đây với một mật khẩu thử nghiệm do bạn chọn. Dùng dữ liệu giả trong mọi thao tác.

```sh
docker compose exec backend pnpm exec medusa user -e poc@example.invalid -p "<mat-khau-thu-nghiem>"
```

## Thử luồng COD

1. Trong Medusa Admin, mở một sản phẩm mẫu, sửa giá VND của biến thể và số lượng tại **Kho thử nghiệm Mộc Việt**. Tải lại storefront để xem giá và tồn mới.
2. Chọn **Thêm vào giỏ → Kiểm tra đơn hàng**, xem phí giao và tổng tiền, rồi bấm **Đặt đơn thử nghiệm**. Trang dùng tên và địa chỉ giả lập đã cấu hình sẵn.
3. Vào **Orders** trong Admin và tìm mã hiển thị trên trang xác nhận. Đơn đặt thành công giữ chỗ một đơn vị tồn. Số lượng có thể bán giảm ngay, còn lượng tồn vật lý giảm theo quy trình fulfillment.

CI chạy `node scripts/commerce-e2e.mjs` trên database dùng một lần để kiểm tra một SKU mới, cập nhật giá/tồn, từ chối số lượng vượt tồn, tạo đơn COD, gửi lại xác nhận và đối chiếu phần tồn đã giữ. Script dùng tài khoản `poc-ci@example.invalid` cùng biến `ARCP_E2E_PASSWORD`.

Dừng môi trường bằng `docker compose down`. Lệnh này giữ volume. Trước khi đổi schema, sao lưu PostgreSQL và thử phục hồi vào database mới:

```sh
docker compose exec db pg_dump -U arcp -Fc -f /tmp/arcp-poc.dump arcp
docker compose cp db:/tmp/arcp-poc.dump ./arcp-poc.dump
docker compose exec db createdb -U arcp arcp_restore
docker compose exec db pg_restore -U arcp --exit-on-error -d arcp_restore /tmp/arcp-poc.dump
docker compose exec db psql -U arcp -d arcp_restore -c "SELECT handle FROM product ORDER BY handle;"
```

Khi thử phục hồi lần nữa, chọn tên database đích mới. Không đưa file dump hoặc `.env` lên GitHub.

## Phạm vi

T002 chuẩn bị môi trường và smoke test. T003 bổ sung giỏ hàng và luồng COD giả lập. Payload hoãn. Oracle ARM64 và triển khai staging cần kiểm tra riêng. PoC cần tiến trình Medusa, PostgreSQL và Next.js SSR.

Các thành phần nền tảng có giấy phép [Next.js MIT](https://github.com/vercel/next.js/blob/canary/license.md), [Medusa MIT](https://github.com/medusajs/medusa/blob/develop/LICENSE) và [PostgreSQL License](https://www.postgresql.org/about/licence/). PoC sử dụng CSS và dữ liệu mẫu tự viết.
