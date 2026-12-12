import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { loadCatalog } from "../apps/storefront/lib/catalog.mjs";

async function config(t, data) {
  const dir = await mkdtemp(join(tmpdir(), "arcp-catalog-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const configPath = join(dir, "store.json");
  await writeFile(configPath, JSON.stringify(data));
  return configPath;
}

test("loads the catalog for the seeded region using the publishable key", async (t) => {
  const configPath = await config(t, { publishableKey: "pk_test", regionId: "reg_test" });
  const products = [{ title: "Hộp quà gỗ" }];
  const result = await loadCatalog({
    backend: "http://backend:9000",
    configPath,
    fetchCatalog: async (url, options) => {
      assert.equal(url.pathname, "/store/products");
      assert.equal(url.searchParams.get("region_id"), "reg_test");
      assert.equal(options.headers["x-publishable-api-key"], "pk_test");
      return Response.json({ products });
    },
  });
  assert.deepEqual(result, products);
});

test("surfaces backend errors and rejects a missing seed key", async (t) => {
  const configPath = await config(t, { publishableKey: "pk_test", regionId: "reg_test" });
  const options = {
    backend: "http://backend:9000",
    configPath,
    fetchCatalog: async () => new Response(null, { status: 503 }),
  };
  await assert.rejects(loadCatalog(options), /HTTP 503/);
  await writeFile(configPath, "{}");
  await assert.rejects(loadCatalog(options), /Run the PoC seed first/);
});
