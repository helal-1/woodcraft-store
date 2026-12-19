"use client";

import { useCallback, useEffect, useState } from "react";
import { useLanguage, useT } from "@/components/providers/LanguageProvider";
import { orderStatuses } from "@/config/orders";
import { createClient } from "@/lib/supabase/client";
import WhatsAppIcon from "@/components/shared/WhatsAppIcon";
import { whatsappLink } from "@/lib/utils/whatsapp";

type OrderRow = {
  id: number;
  quantity: number;
  status: string;
  created_at: string;
  products: { name_ar: string; name_en: string } | null;
  profiles: { full_name: string | null; phone: string | null } | null;
};

export default function AdminOrdersPage() {
  const t = useT();
  const { locale } = useLanguage();
  const [rows, setRows] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const { data } = await createClient()
      .from("orders")
      .select("id, quantity, status, created_at, products(name_ar, name_en), profiles(full_name, phone)")
      .order("created_at", { ascending: false });
    setRows((data as unknown as OrderRow[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function setStatus(id: number, status: string) {
    await createClient().from("orders").update({ status }).eq("id", id);
    load();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t("الطلبات", "Orders")}</h1>

      {loading && <p className="text-white/60">{t("جاري التحميل...", "Loading...")}</p>}
      {!loading && rows.length === 0 && <p className="panel p-8 text-center text-muted">{t("لا توجد طلبات بعد", "No orders yet")}</p>}

      <ul className="space-y-3">
        {rows.map((o) => (
          <li key={o.id} className="panel flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-bold">{o.products ? t(o.products.name_ar, o.products.name_en) : t("منتج محذوف", "Deleted product")} × {o.quantity}</p>
              <p className="text-sm text-white/70">
                {o.profiles?.full_name ?? "—"} <span dir="ltr" className="text-white/50">{o.profiles?.phone ?? ""}</span>
                {o.profiles?.phone && (
                  <a
                    href={whatsappLink(
                      o.profiles.phone,
                      t(`مرحباً ${o.profiles.full_name ?? ""}، بخصوص طلبك على موقع Helal Wood:`, `Hello ${o.profiles.full_name ?? ""}, regarding your order on Helal Wood:`),
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t("مراسلة على واتساب", "Chat on WhatsApp")}
                    className="ms-2 inline-block align-middle text-[#25D366] hover:opacity-80"
                  >
                    <WhatsAppIcon size={16} />
                  </a>
                )}
              </p>
              <p className="text-xs text-white/50">{new Date(o.created_at).toLocaleString(locale === "ar" ? "ar-EG" : "en-GB")}</p>
            </div>
            <select value={o.status} onChange={(e) => setStatus(o.id, e.target.value)} aria-label={t("حالة الطلب", "Order status")}
              className="rounded-lg border border-white/15 bg-wood-900 px-3 py-2 text-sm outline-none focus:border-gold">
              {orderStatuses.map((s) => (
                <option key={s.id} value={s.id}>{t(s.ar, s.en)}</option>
              ))}
            </select>
          </li>
        ))}
      </ul>
    </div>
  );
}