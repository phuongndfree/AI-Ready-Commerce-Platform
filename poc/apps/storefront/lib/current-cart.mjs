import { cookies } from "next/headers";
import { cartCookie, isCartId, openShop } from "./shop.mjs";

export async function currentCart() {
  const cartId = (await cookies()).get(cartCookie)?.value;
  if (!isCartId(cartId)) return null;
  try {
    const { request } = await openShop();
    const { cart } = await request(`/store/carts/${cartId}?fields=+completed_at`);
    return cart.completed_at ? null : cart;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}
