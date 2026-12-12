"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cartCookie, isCartId, openShop, orderCookie } from "../lib/shop.mjs";
import { completeCheckout, prepareCheckout } from "../lib/demo-checkout.mjs";

const cookieOptions = { httpOnly: true, sameSite: "lax", secure: process.env.POC_SECURE_COOKIES === "1", path: "/" };
const validId = (value, prefix) => typeof value === "string" && value.startsWith(prefix) && /^[a-zA-Z0-9_]+$/.test(value);

export async function addToCart(form) {
  const variantId = form.get("variant");
  if (!validId(variantId, "variant_")) redirect("/gio-hang?loi=them");
  const jar = await cookies();
  let cartId = jar.get(cartCookie)?.value;
  try {
    const { request, regionId } = await openShop();
    if (isCartId(cartId)) {
      try {
        const { cart } = await request(`/store/carts/${cartId}?fields=+completed_at`);
        if (cart.completed_at) cartId = undefined;
      } catch (error) {
        if (error.status !== 404) throw error;
        cartId = undefined;
      }
    }
    if (!isCartId(cartId)) {
      const { cart } = await request("/store/carts", { region_id: regionId });
      cartId = cart.id;
      jar.set(cartCookie, cartId, cookieOptions);
    }
    await request(`/store/carts/${cartId}/line-items`, { variant_id: variantId, quantity: 1 });
  } catch {
    redirect("/gio-hang?loi=them");
  }
  redirect("/gio-hang");
}

export async function removeItem(form) {
  const itemId = form.get("item");
  const cartId = (await cookies()).get(cartCookie)?.value;
  if (!isCartId(cartId) || !validId(itemId, "cali_")) redirect("/gio-hang?loi=cap-nhat");
  try {
    const { request } = await openShop();
    await request(`/store/carts/${cartId}/line-items/${itemId}`, null);
  } catch {
    redirect("/gio-hang?loi=cap-nhat");
  }
  redirect("/gio-hang");
}

export async function reviewOrder() {
  const cartId = (await cookies()).get(cartCookie)?.value;
  if (!isCartId(cartId)) redirect("/gio-hang");
  try {
    const { request } = await openShop();
    await prepareCheckout(request, cartId);
  } catch {
    redirect("/gio-hang?loi=giao-hang");
  }
  redirect("/thanh-toan");
}

export async function placeDemoOrder() {
  const jar = await cookies();
  const cartId = jar.get(cartCookie)?.value;
  if (!isCartId(cartId)) redirect(jar.has(orderCookie) ? "/dat-hang-thanh-cong" : "/gio-hang");
  try {
    const { request } = await openShop();
    const order = await completeCheckout(request, cartId);
    jar.set(orderCookie, String(order.display_id ?? order.id), cookieOptions);
    jar.delete(cartCookie);
  } catch {
    redirect("/thanh-toan?loi=dat-hang");
  }
  revalidatePath("/");
  redirect("/dat-hang-thanh-cong");
}
