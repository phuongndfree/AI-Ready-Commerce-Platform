# Test report
V0.0.2 HEAD and 31 paths verified, four files read back. V0.0.3 docs only, app tests NOT_APPLICABLE. CR-001/003/008 PARTIAL_PASS; CR-010 INCONCLUSIVE; CR-002/004/005/006/007/009 NOT_RUN. See tests/llm/CR001_RESULT.md. Record ref/environment/command/actual evidence/skipped reason/reviewer. Publication readback reported separately; no predeclared PASS.

D15 token efficiency/model routing: documentation only. Token savings, quality comparison and concise compliance benchmark NOT_RUN. No measured savings claimed.

## T002 · 2026-12-12

Base `cbebf3d2e56744c75f93c9d1a28786990777fa15`. Windows x86-64, Node.js 24.24.0, pnpm 11.25.0, PostgreSQL portable 17.12.

| Kiểm tra | Kết quả |
|---|---|
| `pnpm install --frozen-lockfile`, phụ thuộc và peer deps | PASS |
| `pnpm test` | PASS, 2 test danh mục |
| `pnpm --filter @arcp/storefront build` và `pnpm --filter @arcp/backend build` | PASS, gồm Medusa Admin |
| `pnpm --filter @arcp/backend migrate` và chạy seed hai lần | PASS trên PostgreSQL mới |
| `node scripts/smoke.mjs` | PASS, health/Admin HTTP 200 và ba sản phẩm có giá trong HTML SSR |
| `pg_dump` + `pg_restore --exit-on-error` | PASS, DB đích có đúng ba product handle |
| Image Node và PostgreSQL | Có manifest Linux amd64 và arm64 |
| Docker Compose runtime | PASS trên [GitHub Actions Linux x86-64](https://github.com/phuongndfree/AI-Ready-Commerce-Platform/actions/runs/48996939348), commit `0b0191ffbeb6f5bbf495e313c1cff28ca7e455a5`. Checkout sạch, build, migration, seed và seed lại, HTTP smoke, sao lưu/phục hồi. Local Windows thiếu Docker/WSL. |
| Bộ nhớ container | Snapshot CI sau smoke, chưa chạy tải. Backend 222,6 MiB, PostgreSQL 78,57 MiB, storefront 125,9 MiB. |
| Oracle ARM64 staging | NOT_RUN, chờ có VM. |

## T003 · 2026-12-13

Base `60aaf1c0af3f2fefeb4123628a4d9cf98f3c5d07`. Windows x86-64, Node.js 24.24.0, PostgreSQL 17.12.

| Kiểm tra | Kết quả |
|---|---|
| `pnpm test`, build storefront và build Medusa/Admin | PASS |
| PostgreSQL mới và phục hồi bản sao T002, migration và seed chạy lại | PASS |
| `node scripts/commerce-e2e.mjs` | PASS. Admin API tạo SKU, đổi giá 100.000 → 123.000 VND và tồn 3 → 1. Storefront phản ánh ngay, thêm/bỏ sản phẩm và từ chối vượt tồn. |
| COD giả lập và tồn | PASS. Đơn 148.000 VND gồm phí giao giả lập. Gửi lại xác nhận với cookie cũ chỉ có một đơn. Admin cho thấy tồn kho giữ chỗ 1, storefront báo hết hàng. |
| Docker Compose Linux x86-64 từ checkout sạch | PASS trên [GitHub Actions](https://github.com/phuongndfree/AI-Ready-Commerce-Platform/actions/runs/49001248704), commit `3e99fe5696cd1a5d2342aab72d34924a81b06052`. Build, smoke, seed lại, phục hồi DB và toàn bộ luồng COD. |
| Oracle ARM64 staging | NOT_RUN, chờ có VM. |
