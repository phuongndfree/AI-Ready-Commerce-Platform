import { loadCatalog } from "../lib/catalog.mjs";
import { vnd } from "../lib/money.mjs";
import { addToCart } from "./actions.js";
import { Submit } from "./submit.js";

export const dynamic = "force-dynamic";

export default async function Home() {
  const products = await loadCatalog();

  return (
    <main>
      <header>
        <p>Cửa hàng thử nghiệm</p>
        <h1>Mộc Việt</h1>
        <p>Quà tặng và sản phẩm thủ công</p>
      </header>
      <section aria-labelledby="catalog-heading">
        <h2 id="catalog-heading">Sản phẩm mẫu</h2>
        {products.length === 0 ? <p>Chưa có sản phẩm mẫu.</p> : (
          <ul className="products">
            {products.map((product) => (
              <li key={product.id}>
                <h3>{product.title}</h3>
                {(product.variants ?? []).map((variant) => {
                  const price = variant.calculated_price?.calculated_amount;
                  const stock = variant.inventory_quantity;
                  const available = typeof stock === "number" && stock > 0;
                  return <div key={variant.id} className="variant">
                    {product.variants.length > 1 && <strong>{variant.title}</strong>}
                    <p>{typeof price === "number" ? vnd.format(price) : "Chưa có giá"}</p>
                    <p className="stock">{available ? `Còn ${stock} sản phẩm` : "Hết hàng"}</p>
                    <form action={addToCart}>
                      <input type="hidden" name="variant" value={variant.id} />
                      <Submit disabled={!available || typeof price !== "number"}>Thêm vào giỏ</Submit>
                    </form>
                  </div>;
                })}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
