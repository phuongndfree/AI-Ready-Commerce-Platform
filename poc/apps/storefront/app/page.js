import { loadCatalog } from "../lib/catalog.mjs";

export const dynamic = "force-dynamic";
const formatPrice = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" });

export default async function Home() {
  const products = await loadCatalog({
    backend: process.env.MEDUSA_BACKEND_URL,
    configPath: process.env.POC_CONFIG_PATH,
  });

  return (
    <main>
      <header>
        <p>Cửa hàng thử nghiệm</p>
        <h1>Mộc Việt</h1>
        <p>Danh mục mẫu lấy trực tiếp từ Medusa.</p>
      </header>
      <section aria-labelledby="catalog-heading">
        <h2 id="catalog-heading">Sản phẩm mẫu</h2>
        {products.length === 0 ? <p>Chưa có sản phẩm mẫu.</p> : (
          <ul>
            {products.map((product) => {
              const price = product.variants?.[0]?.calculated_price?.calculated_amount;
              return (
                <li key={product.id}>
                  <h3>{product.title}</h3>
                  <p>{typeof price === "number" ? formatPrice.format(price) : "Chưa có giá"}</p>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
