"use client";

import { useLanguage } from "@/components/providers/LanguageProvider";
import Sidebar from "@/components/dashboard/Sidebar";

// TODO: احمي /admin بتسجيل دخول قبل ما ترفع الموقع
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { direction } = useLanguage();
  return (
    <div dir="ltr" className="flex min-h-screen flex-col bg-[#222021] md:flex-row">
      <Sidebar />
      <main dir={direction} className="min-w-0 flex-1 p-4 md:p-6">{children}</main>
    </div>
  );
}