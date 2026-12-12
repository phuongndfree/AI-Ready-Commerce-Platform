import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { ExecArgs } from "@medusajs/framework/types";
import { ContainerRegistrationKeys, Modules, ProductStatus } from "@medusajs/framework/utils";
import {
  createApiKeysWorkflow,
  createInventoryLevelsWorkflow,
  createProductsWorkflow,
  createRegionsWorkflow,
  createSalesChannelsWorkflow,
  createShippingOptionsWorkflow,
  createShippingProfilesWorkflow,
  createStockLocationsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
  updateProductsWorkflow,
  updateProductVariantsWorkflow,
  updateRegionsWorkflow,
} from "@medusajs/medusa/core-flows";

const catalog = [
  { handle: "linh-chi-kho", title: "Linh chi khô", sku: "DEMO-LC-01", amount: 250000 },
  { handle: "hop-qua-go", title: "Hộp quà gỗ", sku: "DEMO-HQ-01", amount: 390000 },
  { handle: "thiep-thu-cong", title: "Thiệp thủ công", sku: "DEMO-TC-01", amount: 45000 },
];

const manualProvider = "manual_manual";
const codProvider = "pp_system_default";

async function setupFulfillment(container: ExecArgs["container"], channelId: string) {
  const fulfillment = container.resolve(Modules.FULFILLMENT);
  const locations = container.resolve(Modules.STOCK_LOCATION);
  const link = container.resolve(ContainerRegistrationKeys.LINK);
  const name = "Kho thử nghiệm Mộc Việt";
  let [location] = await locations.listStockLocations({ name });
  if (!location) {
    const { result } = await createStockLocationsWorkflow(container).run({
      input: { locations: [{ name, address: { country_code: "vn", city: "Hà Nội", address_1: "Kho giả lập" } }] },
    });
    [location] = result;
  }

  let [profile] = await fulfillment.listShippingProfiles({ type: "default" });
  if (!profile) {
    const { result } = await createShippingProfilesWorkflow(container).run({
      input: { data: [{ name: "Giao tiêu chuẩn", type: "default" }] },
    });
    [profile] = result;
  }

  const setName = "Phạm vi giao hàng thử nghiệm";
  let [set] = await fulfillment.listFulfillmentSets({ name: setName }, { relations: ["service_zones"] });
  if (!set) {
    set = await fulfillment.createFulfillmentSets({
      name: setName,
      type: "shipping",
      service_zones: [{ name: "Việt Nam", geo_zones: [{ type: "country", country_code: "vn" }] }],
    });
  }
  await link.create([
    { [Modules.STOCK_LOCATION]: { stock_location_id: location.id }, [Modules.FULFILLMENT]: { fulfillment_provider_id: manualProvider } },
    { [Modules.STOCK_LOCATION]: { stock_location_id: location.id }, [Modules.FULFILLMENT]: { fulfillment_set_id: set.id } },
  ]);
  await linkSalesChannelsToStockLocationWorkflow(container).run({
    input: { id: location.id, add: [channelId] },
  });

  const zoneId = set.service_zones[0].id;
  const optionName = "Giao hàng giả lập";
  const [option] = await fulfillment.listShippingOptions({ name: optionName });
  if (!option) {
    await createShippingOptionsWorkflow(container).run({
      input: [{
        name: optionName,
        price_type: "flat",
        provider_id: manualProvider,
        service_zone_id: zoneId,
        shipping_profile_id: profile.id,
        type: { label: "Giao hàng giả lập", description: "Đơn PoC", code: "poc-cod" },
        prices: [{ currency_code: "vnd", amount: 25000 }],
        rules: [
          { attribute: "enabled_in_store", value: "true", operator: "eq" },
          { attribute: "is_return", value: "false", operator: "eq" },
        ],
      }],
    });
  }
  return { location, profile };
}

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
      input: { regions: [{ name: regionName, currency_code: "vnd", countries: ["vn"], payment_providers: [codProvider] }] },
    });
    [region] = result;
  }

  await updateRegionsWorkflow(container).run({
    input: { selector: { id: region.id }, update: { payment_providers: [codProvider] } },
  });
  const { location, profile } = await setupFulfillment(container, channel.id);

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
          shipping_profile_id: profile.id,
          sales_channels: [{ id: channel.id }],
          options: [{ title: "Phiên bản", values: ["Mẫu"] }],
          variants: [{
            title: "Mẫu",
            sku,
            manage_inventory: true,
            options: { "Phiên bản": "Mẫu" },
            prices: [{ currency_code: "vnd", amount }],
          }],
        })),
      },
    });
  }

  if (existingProducts.length) {
    await updateProductsWorkflow(container).run({
      input: {
        selector: { id: existingProducts.map(({ id }) => id) },
        update: { shipping_profile_id: profile.id },
      },
    });
  }
  const variants = await products.listProductVariants({ sku: catalog.map(({ sku }) => sku) });
  const unmanaged = variants.filter((variant) => !variant.manage_inventory);
  if (unmanaged.length) {
    await updateProductVariantsWorkflow(container).run({
      input: { product_variants: unmanaged.map(({ id }) => ({ id, manage_inventory: true })) },
    });
  }
  const inventory = container.resolve(Modules.INVENTORY);
  const inventoryItems = await inventory.listInventoryItems({ sku: catalog.map(({ sku }) => sku) });
  const levels = await inventory.listInventoryLevels({
    location_id: location.id, inventory_item_id: inventoryItems.map(({ id }) => id),
  });
  const withStock = new Set(levels.map(({ inventory_item_id }) => inventory_item_id));
  const missingLevels = inventoryItems.filter(({ id }) => !withStock.has(id));
  if (missingLevels.length) {
    await createInventoryLevelsWorkflow(container).run({
      input: {
        inventory_levels: missingLevels.map(({ id }) => ({
          location_id: location.id, stocked_quantity: 8, inventory_item_id: id,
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
