const demoAddress = {
  first_name: "Khách",
  last_name: "Thử nghiệm",
  address_1: "Địa chỉ giả lập",
  city: "Hà Nội",
  province: "Hà Nội",
  country_code: "vn",
  postal_code: "100000",
};

export const deliveryName = "Giao hàng giả lập";

export async function prepareCheckout(request, cartId) {
  const path = `/store/carts/${cartId}`;
  const { cart } = await request(path, {
    email: "checkout@example.invalid",
    shipping_address: demoAddress,
    billing_address: demoAddress,
  });
  const { shipping_options } = await request(`/store/shipping-options?cart_id=${cartId}`);
  const option = shipping_options.find(({ name }) => name === deliveryName);
  if (!option) throw new Error("No demo shipping option is available.");
  if (!cart.shipping_methods?.some(({ shipping_option_id }) => shipping_option_id === option.id)) {
    await request(`${path}/shipping-methods`, { option_id: option.id });
  }
}

export async function completeCheckout(request, cartId) {
  const path = `/store/carts/${cartId}`;
  const { cart } = await request(`${path}?fields=+completed_at,*payment_collection.payment_sessions`);
  if (!cart.completed_at) {
    const collection = cart.payment_collection ?? (
      await request("/store/payment-collections", { cart_id: cartId })
    ).payment_collection;
    if (!collection.payment_sessions?.some(({ provider_id }) => provider_id === "pp_system_default")) {
      await request(`/store/payment-collections/${collection.id}/payment-sessions`, {
        provider_id: "pp_system_default",
      });
    }
  }

  const result = await request(`${path}/complete`, {});
  if (result.type !== "order") throw new Error("Medusa did not confirm the order.");
  return result.order;
}
