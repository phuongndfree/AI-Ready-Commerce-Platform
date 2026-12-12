import { readFile } from "node:fs/promises";

export const cartCookie = "arcp-cart";
export const orderCookie = "arcp-order";
export const isCartId = (value) => /^cart_[a-zA-Z0-9]+$/.test(value ?? "");

export async function openShop({
  backend = process.env.MEDUSA_BACKEND_URL,
  configPath = process.env.POC_CONFIG_PATH,
  fetchCatalog = fetch,
} = {}) {
  const { publishableKey, regionId } = JSON.parse(await readFile(configPath, "utf8"));
  if (!publishableKey || !regionId) throw new Error("Run the PoC seed first.");

  async function request(path, body) {
    const method = body === undefined ? "GET" : body === null ? "DELETE" : "POST";
    const response = await fetchCatalog(new URL(path, backend), {
      method,
      headers: { "x-publishable-api-key": publishableKey, "content-type": "application/json" },
      body: method === "POST" ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      const error = new Error(`Medusa request returned HTTP ${response.status}`);
      error.status = response.status;
      throw error;
    }
    return response.json();
  }

  return { regionId, request };
}
