"use client";
import { useEffect, useState } from "react";

import { useLanguage, useT } from "@/components/providers/LanguageProvider";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Briefcase, ClipboardList, House, LogOut, Mail, Package, Settings, Users } from "lucide-react";
import Logo from "@/components/shared/Logo";
import { createClient } from "@/lib/supabase/client";

const items = [
  { href: "/admin", ar: "لوحة التحكم", en: "Dashboard", icon: House },
  { href: "/admin/projects", ar: "إدارة الأعمال", en: "Projects", icon: Briefcase },
  { href: "/admin/products", ar: "المنتجات", en: "Products", icon: Package },
  { href: "/admin/orders", ar: "الطلبات", en: "Orders", icon: ClipboardList },
  { href: "/admin/customers", ar: "العملاء", en: "Customers", icon: Users },
  { href: "/admin/messages", ar: "الرسائل", en: "Messages", icon: Mail },
  { href: "/admin/notifications", ar: "الإشعارات", en: "Notifications", icon: Bell },
  { href: "/admin/settings", ar: "إعدادات الموقع", en: "Settings", icon: Settings },
];

export default function Sidebar() {
  const t = useT();
  const { direction } = useLanguage();
  const path = usePathname();
  const router = useRouter();
    const [unread, setUnread] = useState(0);

  useEffect(() => {
    const fetchUnread = () =>
      createClient()
        .from("notifications")
        .select("*", { count: "exact", head: true })
        .eq("is_read", false)
        .then(({ count }) => setUnread(count ?? 0));

    fetchUnread();
    window.addEventListener("notifications-changed", fetchUnread);
    return () => window.removeEventListener("notifications-changed", fetchUnread);
  }, [path]);

  async function logout() {
    await createClient().auth.signOut();
    router.push("/");
    router.refresh();
  }

  const base = "flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-semibold";

  return (
    <aside dir={direction} className="bg-[#141213] p-3 md:w-56 md:shrink-0">
      <div className="flex justify-center py-3"><Logo /></div>
      <nav className="mt-3 flex gap-1 overflow-x-auto md:flex-col">
        {items.map(({ href, ar, en, icon: Icon }) => (
          <Link key={href} href={href} className={`${base} ${path === href ? "bg-gold text-wood-950" : "hover:bg-white/5"}`}>
            <Icon size={17} /> {t(ar, en)}
                        {href === "/admin/notifications" && unread > 0 && (
              <span className="ms-auto rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white">{unread}</span>
            )}
          </Link>
        ))}
        <button onClick={logout} className={`${base} hover:bg-white/5`}>
          <LogOut size={17} /> {t("تسجيل الخروج", "Log out")}
        </button>
      </nav>
    </aside>
  );
}