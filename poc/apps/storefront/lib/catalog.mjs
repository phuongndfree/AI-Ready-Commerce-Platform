import { readFile } from "node:fs/promises";

export async function loadCatalog({ backend, configPath, fetchCatalog = fetch }) {
  const { publishableKey, regionId } = JSON.parse(await readFile(configPath, "utf8"));
  if (!publishableKey || !regionId) throw new Error("Run the PoC seed first.");

  const url = new URL("/store/products", backend);
  url.searchParams.set("region_id", regionId);
  url.searchParams.set("fields", "id,title,handle,*variants.calculated_price");
  const response = await fetchCatalog(url, {
    headers: { "x-publishable-api-key": publishableKey },
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`Medusa catalog request returned HTTP ${response.status}`);
  const { products } = await response.json();
  if (!Array.isArray(products)) throw new Error("Invalid Medusa catalog response.");
  return products;
}
