"use client";

import { useEffect, useState } from "react";
import { Box, Image as ImageIcon, Mail, ShoppingCart } from "lucide-react";
import { useT } from "@/components/providers/LanguageProvider";
import StatsChart from "@/components/dashboard/StatsChart";
import { ActivityList, Messages, Notifications } from "@/components/dashboard/Panels";
import { createClient } from "@/lib/supabase/client";


export default function AdminPage() {
  const t = useT();
  const [counts, setCounts] = useState({ projects: 0, products: 0, messages: 0, orders: 0 });

  useEffect(() => {
    const supabase = createClient();
    const count = async (table: string, unreadOnly = false) => {
      let q = supabase.from(table).select("*", { count: "exact", head: true });
      if (unreadOnly) q = q.eq("is_read", false);
      const { count: n } = await q;
      return n ?? 0;
    };
    Promise.all([count("projects"), count("products"), count("messages", true), count("orders")]).then(
      ([projects, products, messages, orders]) => setCounts({ projects, products, messages, orders }),
    );
  }, []);

  const stats = [
    { ar: "أعمال المعرض", en: "Gallery works", value: counts.projects, icon: ImageIcon, color: "bg-orange-600" },
    { ar: "إجمالي المنتجات", en: "Total products", value: counts.products, icon: Box, color: "bg-green-700" },
    { ar: "الرسائل الجديدة", en: "New messages", value: counts.messages, icon: Mail, color: "bg-blue-600" },
    { ar: "إجمالي الطلبات", en: "Total orders", value: counts.orders, icon: ShoppingCart, color: "bg-violet-600" },
  ];

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("لوحة التحكم", "Dashboard")}</h1>
        <p className="text-sm text-white/70">{t("مرحباً، محمد هلال", "Welcome, Mohamed Helal")}</p>
      </header>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(({ ar, en, value, icon: Icon, color }) => (
          <div key={en} className="panel flex items-center justify-between p-4">
            <div><p className="text-xs text-white/70">{t(ar, en)}</p><p className="text-2xl font-bold">{value}</p></div>
            <span className={`rounded-lg p-2.5 ${color}`}><Icon size={20} /></span>
          </div>
        ))}
      </div>
      <div className="grid gap-3 lg:grid-cols-3">
        <section className="panel p-4 lg:col-span-2">
          <h2 className="mb-3 font-bold">{t("إحصائيات الموقع", "Site statistics")}</h2>
          <StatsChart />
        </section>
        <section className="panel p-4">
          <h2 className="mb-3 font-bold">{t("أحدث النشاطات", "Recent activity")}</h2>
          <ul className="space-y-2">
                   <ActivityList />
          </ul>
        </section>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <Notifications />
        <Messages />
      </div>
    </div>
  );
}