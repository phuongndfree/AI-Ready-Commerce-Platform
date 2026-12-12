"use client";

import { useFormStatus } from "react-dom";

export function Submit({ children, disabled, className }) {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending || disabled} className={className}>
    {pending ? "Đang xử lý…" : children}
  </button>;
}
