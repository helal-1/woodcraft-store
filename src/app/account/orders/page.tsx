"use client";

import { useRouter } from "next/navigation";
import OrdersModal from "@/app/account/orders/OrdersModal";

export default function MyOrdersPage() {
  const router = useRouter();
  return <OrdersModal open onClose={() => router.push("/")} />;
}