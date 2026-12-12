# Yêu cầu
| ID | Chức năng | Nghiệm thu |
|---|---|---|
| F01 | SKU, biến thể, ảnh, giá VND, tồn | Admin sửa, storefront đúng |
| F02 | Trang chủ, danh mục, chi tiết, search | Mobile, URL ổn định, HTML đọc được |
| F03 | CMS, FAQ, bài viết | Nháp/duyệt/publish, nguồn, giữ URL |
| F04 | Giỏ, COD | Server tính giá/tồn, retry không trùng |
| F05 | Đơn/giao hàng | Trạng thái, hủy/hoàn, lịch sử |
| F06 | Admin/RBAC | Không quyền không sửa |
| F07 | SEO | Sitemap, canonical, metadata, JSON-LD, redirect, robots |
| F08 | Chính sách | Liên hệ, giao, đổi trả, privacy |
| F09 | Analytics | Nguồn, funnel, đơn xác nhận, không PII tùy tiện |
| F10 | Feed | ID ổn định, parity giá/tồn, eligibility |
| F11 | Landing/campaign | UTM, nội dung phù hợp, mobile, policy gate |
| F12 | Tracking adapter | Consent, dedup, retry, test sandbox, COD phân biệt giao thành công |
Sau MVP: cá nhân hóa/logo/thiệp/duyệt mẫu/phụ phí/lead time, B2B, voucher, online payment, logistics, SEO/GEO intelligence, semantic search. Đồ ăn: menu theo giờ, cutoff, vùng giao, suất, dị ứng. Pest: vùng, vấn đề, lịch khảo sát, báo giá. Handmade: công suất, duyệt mẫu.
Phi chức năng: VN/VND, UTC lưu và Asia/Ho_Chi_Minh hiển thị, accessibility, backup, rollback, SSR. Mục tiêu p75 LCP ≤2.5s, INP ≤200ms, CLS ≤0.1; chưa đo.
