import { openShop } from "./shop.mjs";

export async function loadCatalog(options) {
  const { request, regionId } = await openShop(options);
  const params = new URLSearchParams({
    region_id: regionId,
    fields: "id,title,handle,*variants.calculated_price,+variants.inventory_quantity",
  });
  const { products } = await request(`/store/products?${params}`);
  if (!Array.isArray(products)) throw new Error("Invalid Medusa catalog response.");
  return products;
}
