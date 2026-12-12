import assert from "node:assert/strict";

const backend = process.env.SMOKE_BACKEND_URL ?? "http://127.0.0.1:9000";
const storefront = process.env.SMOKE_STOREFRONT_URL ?? "http://127.0.0.1:8000";
const get = (url) => fetch(url, { signal: AbortSignal.timeout(10000) });

const health = await get(new URL("/health", backend));
assert.equal(health.status, 200, "Medusa health");
const admin = await get(new URL("/app", backend));
assert.equal(admin.status, 200, "Medusa Admin");
assert.match(admin.headers.get("content-type"), /text\/html/);
const home = await get(storefront);
assert.equal(home.status, 200, "Next.js storefront");
const html = await home.text();
assert.match(html, /<html[^>]+lang="vi"/);
for (const [product, price] of [["Linh chi khô", "250.000"], ["Hộp quà gỗ", "390.000"], ["Thiệp thủ công", "45.000"]]) {
  assert.match(html, new RegExp(product, "u"));
  assert.ok(html.includes(price), `Missing price for ${product}`);
}
console.log("PASS: Medusa health, Admin HTML and three priced products in Vietnamese storefront HTML.");
