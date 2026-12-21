"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useLanguage, useT } from "@/components/providers/LanguageProvider";
import { orderStatuses } from "@/config/orders";
import { createClient } from "@/lib/supabase/client";

type OrderRow = {
  id: number;
  quantity: number;
  status: string;
  created_at: string;
  products: { name_ar: string; name_en: string } | null;
};

type Props = { open: boolean; onClose: () => void };

const subscribe = () => () => {};

export default function OrdersModal({ open, onClose }: Props) {
  const isClient = useSyncExternalStore(subscribe, () => true, () => false);
  if (!open || !isClient) return null;
  return createPortal(<OrdersDialog onClose={onClose} />, document.body);
}

function OrdersDialog({ onClose }: { onClose: () => void }) {
  const t = useT();
  const { locale } = useLanguage();
  const [rows, setRows] = useState<OrderRow[]>([]);
  const [state, setState] = useState<"loading" | "guest" | "error" | "ready">("loading");

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return setState("guest");

      const { data, error } = await supabase
        .from("orders")
        .select("id, quantity, status, created_at, products(name_ar, name_en)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) return setState("error");
      setRows((data as unknown as OrderRow[]) ?? []);
      setState("ready");
    })();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const message = {
    loading: t("جاري التحميل...", "Loading..."),
    guest: t("سجّل الدخول لمشاهدة طلباتك", "Sign in to see your orders"),
    error: t("حصلت مشكلة، حاول تاني", "Something went wrong, try again"),
    ready: t("لا توجد طلبات بعد", "No orders yet"),
  }[state];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="orders-title"
        dir={locale === "ar" ? "rtl" : "ltr"}
        onClick={(e) => e.stopPropagation()}
        className="panel flex max-h-[85dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl shadow-2xl sm:rounded-3xl"
      >
        <header className="flex items-center justify-between gap-3 border-b border-gold/20 p-5">
          <div>
            <h2 id="orders-title" className="text-xl font-bold text-gold-light">
              {t("طلباتي", "My orders")}
            </h2>
            <p className="text-xs text-white/50">{t("تابع حالة طلباتك", "Track your orders")}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("إغلاق", "Close")}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-xl text-white/70 transition hover:bg-gold/20 hover:text-gold-light"
          >
            ×
          </button>
        </header>

        <div className="space-y-3 overflow-y-auto overscroll-contain p-4">
          {state !== "ready" || rows.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-muted">{message}</p>
              {state === "ready" && (
                <Link
                  href="/shop"
                  onClick={onClose}
                  className="mt-4 inline-block rounded-full bg-gold/15 px-5 py-2 text-sm font-bold text-gold-light hover:bg-gold/25"
                >
                  {t("تصفح المتجر", "Browse the shop")}
                </Link>
              )}
            </div>
          ) : (
            rows.map((o) => {
              const st = orderStatuses.find((s) => s.id === o.status);
              return (
                <article
                  key={o.id}
                  className="rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:border-gold/40"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-bold">
                      {o.products
                        ? t(o.products.name_ar, o.products.name_en)
                        : t("منتج محذوف", "Deleted product")}
                    </p>
                    <span className="shrink-0 rounded-full bg-gold/15 px-3 py-1 text-xs font-bold text-gold-light">
                      {st ? t(st.ar, st.en) : o.status}
                    </span>
                  </div>
                  <div className="mt-3 flex justify-between text-xs text-white/50">
                    <span>{t("الكمية", "Qty")}: {o.quantity}</span>
                    <time dateTime={o.created_at}>
                      {new Date(o.created_at).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-GB", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </time>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}