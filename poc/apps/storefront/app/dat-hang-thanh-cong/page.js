import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { orderCookie } from "../../lib/shop.mjs";

export default async function OrderConfirmed() {
  const order = (await cookies()).get(orderCookie)?.value;
  if (!order) redirect("/");
  return <main className="flow">
    <h1>Đã đặt đơn thử nghiệm</h1>
    <p>Mã đơn <strong>#{order}</strong> đã ghi nhận trong Medusa Admin.</p>
    <Link href="/">Về danh mục</Link>
  </main>;
}
