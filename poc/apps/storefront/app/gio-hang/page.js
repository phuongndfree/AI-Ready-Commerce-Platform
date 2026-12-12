import Link from "next/link";
import { currentCart } from "../../lib/current-cart.mjs";
import { vnd } from "../../lib/money.mjs";
import { removeItem, reviewOrder } from "../actions.js";
import { Submit } from "../submit.js";

const errors = {
  them: "Chưa thể thêm sản phẩm. Hãy kiểm tra số lượng còn hàng rồi thử lại.",
  "cap-nhat": "Chưa thể cập nhật giỏ hàng. Vui lòng thử lại.",
  "giao-hang": "Chưa xác định được phương thức giao hàng cho giỏ này.",
};

export default async function CartPage({ searchParams }) {
  const cart = await currentCart();
  const { loi } = await searchParams;
  const message = Object.hasOwn(errors, loi) ? errors[loi] : null;
  return (
    <main className="flow">
      <h1>Giỏ hàng</h1>
      {message && <p className="notice" role="alert">{message}</p>}
      {!cart?.items?.length ? <p>Giỏ hàng đang trống. <Link href="/">Xem sản phẩm</Link></p> : <>
        <ul className="lines">
          {cart.items.map((item) => (
            <li key={item.id}>
              <div><strong>{item.product_title ?? item.title}</strong><p>Số lượng: {item.quantity}</p></div>
              <strong>{vnd.format(item.subtotal ?? item.unit_price * item.quantity)}</strong>
              <form action={removeItem}>
                <input type="hidden" name="item" value={item.id} />
                <Submit className="secondary">Bỏ sản phẩm</Submit>
              </form>
            </li>
          ))}
        </ul>
        <p className="sum">Tạm tính <strong>{vnd.format(cart.item_subtotal ?? cart.subtotal)}</strong></p>
        <form action={reviewOrder}><Submit>Kiểm tra đơn hàng</Submit></form>
      </>}
    </main>
  );
}
