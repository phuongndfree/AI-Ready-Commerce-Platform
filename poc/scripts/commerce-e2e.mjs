import assert from "node:assert/strict";

const backend = new URL(process.env.SMOKE_BACKEND_URL ?? "http://127.0.0.1:9000");
const storefront = new URL(process.env.SMOKE_STOREFRONT_URL ?? "http://127.0.0.1:8000");
const password = process.env.ARCP_E2E_PASSWORD;
assert.ok(password, "Set ARCP_E2E_PASSWORD for the disposable test admin.");
assert.ok([backend, storefront].every(({ hostname }) => ["localhost", "127.0.0.1"].includes(hostname)),
  "Run this mutating test only against a local disposable PoC.");

async function api(path, body, token) {
  const response = await fetch(new URL(path, backend), {
    method: body === undefined ? "GET" : "POST",
    headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(20000),
  });
  assert.ok(response.ok, `${path}: HTTP ${response.status} ${await response.clone().text()}`);
  return response.json();
}

const cookies = new Map();

async function visit(path, options = {}) {
  const response = await fetch(new URL(path, storefront), {
    ...options,
    headers: {
      origin: storefront.origin,
      cookie: [...cookies.entries()].map(([name, value]) => `${name}=${value}`).join("; "),
    },
    redirect: "manual",
    signal: AbortSignal.timeout(20000),
  });
  for (const cookie of response.headers.getSetCookie()) {
    const [name, ...value] = cookie.split(";", 1)[0].split("=");
    if (value.join("=")) cookies.set(name, value.join("="));
    else cookies.delete(name);
  }
  return response;
}

async function read(path) {
  const response = await visit(path);
  assert.equal(response.status, 200, `Opening ${path}`);
  return response.text();
}

async function submit(path, html, label, nextPath) {
  const form = [...html.matchAll(/<form\b[^>]*>.*?<\/form>/gs)].map(([match]) => match).find((match) =>
    match.includes(label),
  );
  assert.ok(form, `Could not find the form for ${label}`);
  const data = new FormData();
  for (const [input] of form.matchAll(/<input\b[^>]*>/gs)) {
    const name = input.match(/\bname="([^"]+)"/)?.[1];
    const value = input.match(/\bvalue="([^"]*)"/)?.[1] ?? "";
    if (name) data.append(name, value);
  }
  assert.ok([...data.keys()].some((key) => key.startsWith("$ACTION_")), "Expected a Next.js server action");
  const response = await visit(path, { method: "POST", body: data });
  assert.equal(response.status, 303, `Submitting ${label}`);
  assert.equal(response.headers.get("location"), nextPath, `Redirect after ${label}`);
  return { form, data };
}

function productCard(html, title) {
  const card = [...html.matchAll(/<li\b[^>]*>.*?<\/li>/gs)].map(([match]) => match).find((match) =>
    match.includes(title),
  );
  assert.ok(card, `Missing product card for ${title}`);
  return card;
}

const { token } = await api("/auth/user/emailpass", { email: "poc-ci@example.invalid", password });
assert.ok(token);
const admin = (path, body) => api(path, body, token);
const [salesChannels, stockLocations, shippingProfiles] = await Promise.all([
  admin("/admin/sales-channels"),
  admin("/admin/stock-locations"),
  admin("/admin/shipping-profiles"),
]);
const channel = salesChannels.sales_channels.find(({ name }) => name === "ARCP PoC");
const location = stockLocations.stock_locations.find(({ name }) => name === "Kho thử nghiệm Mộc Việt");
const profile = shippingProfiles.shipping_profiles.find(({ type }) => type === "default");
assert.ok(channel && location && profile, "Missing seeded checkout configuration");

const run = Date.now();
const title = `Hộp COD kiểm thử ${run}`;
const sku = `POC-CI-${run}`;
const { product } = await admin("/admin/products", {
  title,
  handle: `hop-cod-test-${run}`,
  status: "published",
  shipping_profile_id: profile.id,
  sales_channels: [{ id: channel.id }],
  options: [{ title: "Phiên bản", values: ["Mẫu"] }],
  variants: [{
    title: "Mẫu",
    sku,
    options: { "Phiên bản": "Mẫu" },
    manage_inventory: true,
    prices: [{ currency_code: "vnd", amount: 100000 }],
  }],
});
const variantId = product.variants[0].id;
const { inventory_items } = await admin(`/admin/inventory-items?sku=${sku}`);
const inventory = inventory_items.find((item) => item.sku === sku);
assert.ok(inventory, "Medusa should create an inventory item for the managed SKU");
await admin(`/admin/inventory-items/${inventory.id}/location-levels`, { location_id: location.id, stocked_quantity: 3 });
assert.match(productCard(await read("/"), title), /100\.000.*Còn 3 sản phẩm/s);

await admin(`/admin/products/${product.id}/variants/${variantId}`, {
  prices: [{ currency_code: "vnd", amount: 123000 }],
});
await admin(`/admin/inventory-items/${inventory.id}/location-levels/${location.id}`, { stocked_quantity: 1 });
const updated = productCard(await read("/"), title);
assert.match(updated, /123\.000.*Còn 1 sản phẩm/s);
await submit("/", updated, "Thêm vào giỏ", "/gio-hang");
const initialCart = await read("/gio-hang");
assert.match(initialCart, /123\.000/);
await submit("/gio-hang", initialCart, "Bỏ sản phẩm", "/gio-hang");
assert.match(await read("/gio-hang"), /Giỏ hàng đang trống/);
await submit("/", updated, "Thêm vào giỏ", "/gio-hang");

// Medusa rejects adding a second unit when the Admin stock is one.
await submit("/", updated, "Thêm vào giỏ", "/gio-hang?loi=them");
const cart = await read("/gio-hang");
assert.match(cart, /Số lượng: .*1/);
await submit("/gio-hang", cart, "Kiểm tra đơn hàng", "/thanh-toan");
const checkout = await read("/thanh-toan");
assert.match(checkout, /25\.000/);
assert.match(checkout, /148\.000/);
const checkoutCart = cookies.get("arcp-cart");
assert.ok(checkoutCart);
const { data } = await submit("/thanh-toan", checkout, "Đặt đơn thử nghiệm", "/dat-hang-thanh-cong");
assert.match(await read("/dat-hang-thanh-cong"), /Đã đặt đơn thử nghiệm/);

// Replay the request with the old cookie as if the first response had been lost.
cookies.set("arcp-cart", checkoutCart);
const repeated = await visit("/thanh-toan", { method: "POST", body: data });
assert.equal(repeated.headers.get("location"), "/dat-hang-thanh-cong");
const { orders } = await admin("/admin/orders?email=checkout%40example.invalid&fields=id,display_id,email,total,*items");
const matches = orders.filter((order) => order.items.some((item) => item.variant_id === variantId));
assert.equal(matches.length, 1);
assert.equal(matches[0].total, 148000);
assert.equal(matches[0].items.find((item) => item.variant_id === variantId).quantity, 1);
const { inventory_levels } = await admin(`/admin/inventory-items/${inventory.id}/location-levels`);
const level = inventory_levels.find(({ location_id }) => location_id === location.id);
assert.equal(level.stocked_quantity, 1, "Physical stock remains unchanged until fulfillment");
assert.equal(level.reserved_quantity, 1, "The confirmed order reserves the last unit");
assert.match(productCard(await read("/"), title), /Hết hàng/);
console.log("PASS: Admin SKU and stock updates, storefront cart and COD, order in Admin and final stock reservation.");
