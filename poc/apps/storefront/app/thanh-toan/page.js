import Link from "next/link";
import { redirect } from "next/navigation";
import { currentCart } from "../../lib/current-cart.mjs";
import { vnd } from "../../lib/money.mjs";
import { placeDemoOrder } from "../actions.js";
import { Submit } from "../submit.js";

export default async function CheckoutPage({ searchParams }) {
  const cart = await currentCart();
  if (!cart?.items?.length || !cart.shipping_methods?.length) redirect("/gio-hang");
  const { loi } = await searchParams;
  return (
    <main className="flow">
      <h1>Xác nhận đơn COD</h1>
      <p>Giao hàng và địa chỉ đều là dữ liệu giả lập. Đơn thử nghiệm không thu tiền.</p>
      {loi === "dat-hang" && <p className="notice" role="alert">Medusa chưa xác nhận đơn. Kiểm tra giỏ hàng hoặc thử lại.</p>}
      <ul className="lines">
        {cart.items.map((item) => <li key={item.id}>
          <span>{item.product_title ?? item.title} × {item.quantity}</span>
          <strong>{vnd.format(item.subtotal ?? item.unit_price * item.quantity)}</strong>
        </li>)}
      </ul>
      <p className="sum">Phí giao hàng <strong>{vnd.format(cart.shipping_total)}</strong></p>
      <p className="sum">Tổng đơn <strong>{vnd.format(cart.total)}</strong></p>
      <form action={placeDemoOrder}><Submit>Đặt đơn thử nghiệm</Submit></form>
      <p><Link href="/gio-hang">Quay lại giỏ hàng</Link></p>
    </main>
  );
}
