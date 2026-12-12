import "./styles.css";
import Link from "next/link";

export const metadata = {
  title: "Mộc Việt · Cửa hàng thử nghiệm",
  description: "Danh mục sản phẩm mẫu của PoC AI-Ready Commerce Platform.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }) {
  return <html lang="vi">
    <body>
      <nav className="navigation" aria-label="Điều hướng cửa hàng">
        <Link href="/">Mộc Việt</Link>
        <Link href="/gio-hang">Giỏ hàng</Link>
      </nav>
      {children}
    </body>
  </html>;
}
