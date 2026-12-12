import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { ExecArgs } from "@medusajs/framework/types";
import { Modules, ProductStatus } from "@medusajs/framework/utils";
import {
  createApiKeysWorkflow,
  createProductsWorkflow,
  createRegionsWorkflow,
  createSalesChannelsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
} from "@medusajs/medusa/core-flows";

const catalog = [
  { handle: "linh-chi-kho", title: "Linh chi khô", sku: "DEMO-LC-01", amount: 250000 },
  { handle: "hop-qua-go", title: "Hộp quà gỗ", sku: "DEMO-HQ-01", amount: 390000 },
  { handle: "thiep-thu-cong", title: "Thiệp thủ công", sku: "DEMO-TC-01", amount: 45000 },
];

export default async function seed({ container }: ExecArgs) {
  const output = process.env.POC_CONFIG_PATH;
  if (!output) throw new Error("POC_CONFIG_PATH is required before seeding.");

  const channels = container.resolve(Modules.SALES_CHANNEL);
  const regions = container.resolve(Modules.REGION);
  const products = container.resolve(Modules.PRODUCT);
  const keys = container.resolve(Modules.API_KEY);

  const channelName = "ARCP PoC";
  let [channel] = await channels.listSalesChannels({ name: channelName });
  if (!channel) {
    const { result } = await createSalesChannelsWorkflow(container).run({
      input: { salesChannelsData: [{ name: channelName }] },
    });
    [channel] = result;
  }

  const regionName = "Việt Nam (PoC)";
  let [region] = await regions.listRegions({ name: regionName });
  if (!region) {
    const { result } = await createRegionsWorkflow(container).run({
      input: { regions: [{ name: regionName, currency_code: "vnd", countries: ["vn"] }] },
    });
    [region] = result;
  }

  const existingProducts = await products.listProducts({
    handle: catalog.map(({ handle }) => handle),
  });
  const existingHandles = new Set(existingProducts.map(({ handle }) => handle));
  const missing = catalog.filter(({ handle }) => !existingHandles.has(handle));
  if (missing.length) {
    await createProductsWorkflow(container).run({
      input: {
        products: missing.map(({ handle, title, sku, amount }) => ({
          handle,
          title,
          status: ProductStatus.PUBLISHED,
          sales_channels: [{ id: channel.id }],
          options: [{ title: "Phiên bản", values: ["Mẫu"] }],
          variants: [{
            title: "Mẫu",
            sku,
            manage_inventory: false,
            options: { "Phiên bản": "Mẫu" },
            prices: [{ currency_code: "vnd", amount }],
          }],
        })),
      },
    });
  }

  const keyTitle = "ARCP local storefront";
  let [key] = await keys.listApiKeys({ title: keyTitle, type: "publishable" });
  if (!key) {
    const { result } = await createApiKeysWorkflow(container).run({
      input: { api_keys: [{ title: keyTitle, type: "publishable", created_by: "" }] },
    });
    [key] = result;
  }
  await linkSalesChannelsToApiKeyWorkflow(container).run({
    input: { id: key.id, add: [channel.id] },
  });

  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, JSON.stringify({ publishableKey: key.token, regionId: region.id }));
}
