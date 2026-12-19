"use client";

import { useEffect, useState } from "react";
import { useLanguage, useT } from "@/components/providers/LanguageProvider";
import SectionTitle from "@/components/shared/SectionTitle";
import { orderStatuses } from "@/config/orders";
import { createClient } from "@/lib/supabase/client";

type OrderRow = {
  id: number;
  quantity: number;
  status: string;
  created_at: string;
  products: { name_ar: string; name_en: string } | null;
};

export default function MyOrdersPage() {
  const t = useT();
  const { locale } = useLanguage();
  const [rows, setRows] = useState<OrderRow[]>([]);
  const [state, setState] = useState<"loading" | "guest" | "ready">("loading");

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return setState("guest");

      const { data } = await supabase
        .from("orders")
        .select("id, quantity, status, created_at, products(name_ar, name_en)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      setRows((data as unknown as OrderRow[]) ?? []);
      setState("ready");
    })();
  }, []);

  return (
    <section className="wood-bg min-h-[calc(100vh-4rem)] px-4 py-10">
      <SectionTitle title={t("طلباتي", "My orders")} subtitle={t("تابع حالة طلباتك", "Track your orders")} />
      <div className="mx-auto mt-8 max-w-2xl space-y-3">
        {state === "loading" && <p className="text-center text-white/60">{t("جاري التحميل...", "Loading...")}</p>}
        {state === "guest" && <p className="panel p-8 text-center text-muted">{t("سجّل الدخول لمشاهدة طلباتك", "Sign in to see your orders")}</p>}
        {state === "ready" && rows.length === 0 && <p className="panel p-8 text-center text-muted">{t("لا توجد طلبات بعد", "No orders yet")}</p>}
        {rows.map((o) => {
          const st = orderStatuses.find((s) => s.id === o.status);
          return (
            <div key={o.id} className="panel flex items-center justify-between gap-3 p-4">
              <div>
                <p className="font-bold">{o.products ? t(o.products.name_ar, o.products.name_en) : t("منتج محذوف", "Deleted product")} × {o.quantity}</p>
                <p className="text-xs text-white/50">{new Date(o.created_at).toLocaleString(locale === "ar" ? "ar-EG" : "en-GB")}</p>
              </div>
              <span className="rounded-full bg-gold/15 px-3 py-1 text-xs font-bold text-gold-light">{st ? t(st.ar, st.en) : o.status}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}