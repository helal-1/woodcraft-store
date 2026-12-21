"use client";

import { useRouter } from "next/navigation";
import AccountModal from "@/app/account/AccountModal";

export default function AccountPage() {
  const router = useRouter();
  return <AccountModal onClose={() => router.push("/")} />;
}