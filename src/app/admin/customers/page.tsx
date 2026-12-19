"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useLanguage, useT } from "@/components/providers/LanguageProvider";
import WhatsAppIcon from "@/components/shared/WhatsAppIcon";
import { whatsappLink } from "@/lib/utils/whatsapp";
import { createClient } from "@/lib/supabase/client";

type Customer = {
  id: string;
  full_name: string | null;
  phone: string | null;
  created_at: string;
  orders: number;
};

export default function AdminCustomersPage() {
  const t = useT();
  const { locale } = useLanguage();
  const [rows, setRows] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const [{ data: profiles }, { data: orders }] = await Promise.all([
        supabase
          .from("profiles")
          .select("id, full_name, phone, created_at")
          .eq("role", "customer")
          .order("created_at", { ascending: false }),
        supabase.from("orders").select("user_id"),
      ]);

      const counts = new Map<string, number>();
      (orders ?? []).forEach((o) => counts.set(o.user_id, (counts.get(o.user_id) ?? 0) + 1));

      setRows((profiles ?? []).map((p) => ({ ...p, orders: counts.get(p.id) ?? 0 })));
      setLoading(false);
    })();
  }, []);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((c) => (c.full_name ?? "").toLowerCase().includes(q) || (c.phone ?? "").includes(q));
  }, [rows, query]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">
          {t("العملاء", "Customers")} <span className="text-base font-normal text-white/50">({rows.length})</span>
        </h1>
        <label className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2">
          <Search size={16} className="text-white/50" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("بحث بالاسم أو الموبايل", "Search by name or phone")}
            className="w-52 bg-transparent text-sm outline-none"
          />
        </label>
      </div>

      {loading && <p className="text-white/60">{t("جاري التحميل...", "Loading...")}</p>}
      {!loading && shown.length === 0 && (
        <p className="panel p-8 text-center text-muted">
          {rows.length === 0 ? t("لا يوجد عملاء بعد", "No customers yet") : t("لا توجد نتائج", "No results")}
        </p>
      )}

      <ul className="space-y-3">
        {shown.map((c) => (
          <li key={c.id} className="panel flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-full bg-wood-700 font-bold text-white">
                {(c.full_name ?? "?").trim().charAt(0).toUpperCase()}
              </span>
              <div>
                <p className="font-bold">{c.full_name || t("بدون اسم", "No name")}</p>
                <p dir="ltr" className="text-start text-sm text-white/60">{c.phone || "—"}</p>
                <p className="text-xs text-white/40">
                  {t("انضم في", "Joined")} {new Date(c.created_at).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-GB")}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-full bg-gold/15 px-3 py-1 text-xs font-bold text-gold-light">
                {c.orders} {t("طلب", c.orders === 1 ? "order" : "orders")}
              </span>
              {c.phone && (
                <a
                  href={whatsappLink(c.phone, t(`مرحباً ${c.full_name ?? ""}`, `Hello ${c.full_name ?? ""}`))}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t("مراسلة على واتساب", "Chat on WhatsApp")}
                  className="rounded-lg bg-[#25D366]/15 p-2 text-[#25D366] hover:bg-[#25D366] hover:text-white"
                >
                  <WhatsAppIcon size={16} />
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}