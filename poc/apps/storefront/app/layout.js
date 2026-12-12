import "./styles.css";

export const metadata = {
  title: "Mộc Việt · Cửa hàng thử nghiệm",
  description: "Danh mục sản phẩm mẫu của PoC AI-Ready Commerce Platform.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }) {
  return <html lang="vi"><body>{children}</body></html>;
}
