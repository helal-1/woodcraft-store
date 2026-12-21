"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { useLanguage, useT } from "@/components/providers/LanguageProvider";
import { clearCart, setQuantity, useCart } from "@/lib/DataCart/cart";
import { createClient } from "@/lib/supabase/client";

type Props = { onClose: () => void; onLogin: () => void; onViewOrders: () => void };

export default function CartModal({ onClose, onLogin, onViewOrders }: Props) {
  const t = useT();
  const { direction } = useLanguage();
  const items = useCart();
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");

  const total = items.reduce((sum, i) => sum + (i.price ?? 0) * i.quantity, 0);

  async function checkout() {
    setStatus("sending");
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setStatus("idle");
      return onLogin();
    }
    const { error } = await supabase
      .from("orders")
      .insert(items.map((i) => ({ user_id: user.id, product_id: i.id, quantity: i.quantity })));
    if (error) return setStatus("error");
    clearCart();
    setStatus("done");
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("سلة المشتريات", "Shopping cart")}
        dir={direction}
        onClick={(e) => e.stopPropagation()}
        className="panel flex max-h-[85dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl shadow-2xl sm:rounded-3xl"
      >
        <header className="flex items-center justify-between border-b border-gold/20 p-5">
          <h2 className="text-xl font-bold text-gold-light">{t("سلة المشتريات", "Shopping cart")}</h2>
          <button onClick={onClose} aria-label={t("إغلاق", "Close")} className="text-white/60 hover:text-gold">
            <X size={20} />
          </button>
        </header>

        {status === "done" ? (
          <div className="p-10 text-center">
            <p className="mb-4 font-bold">{t("تم إرسال طلبك بنجاح ✓", "Your order was sent ✓")}</p>
            <button onClick={onViewOrders} className="rounded-full bg-gold/15 px-5 py-2 text-sm font-bold text-gold-light">
              {t("تابع طلباتي", "Track my orders")}
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-3 p-12 text-muted">
            <ShoppingBag size={36} />
            <p>{t("السلة فاضية", "Your cart is empty")}</p>
          </div>
        ) : (
          <>
            <ul className="space-y-3 overflow-y-auto p-4">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
                  {i.image_url && <img src={i.image_url} alt="" className="h-14 w-14 rounded-xl object-cover" />}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{t(i.name_ar, i.name_en)}</p>
                    {i.price != null && <p className="text-xs text-gold-light">{i.price} {t("ج.م", "EGP")}</p>}
                  </div>
                  <div className="flex items-center gap-2 rounded-full bg-black/30 p-1">
                    <button
                      onClick={() => setQuantity(i.id, i.quantity - 1)}
                      disabled={status === "sending"}
                      aria-label={t("تقليل", "Decrease")}
                      className="rounded-full p-1.5 hover:bg-gold/20"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-5 text-center text-sm font-bold">{i.quantity}</span>
                    <button
                      onClick={() => setQuantity(i.id, i.quantity + 1)}
                      disabled={status === "sending"}
                      aria-label={t("زيادة", "Increase")}
                      className="rounded-full p-1.5 hover:bg-gold/20"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <footer className="border-t border-gold/20 p-4">
              {total > 0 && (
                <div className="mb-3 flex justify-between font-bold">
                  <span>{t("الإجمالي", "Total")}</span>
                  <span className="text-gold-light">{total} {t("ج.م", "EGP")}</span>
                </div>
              )}
              {status === "error" && (
                <p className="mb-2 text-center text-sm text-red-400">{t("حصلت مشكلة، حاول تاني", "Something went wrong, try again")}</p>
              )}
              <button
                onClick={checkout}
                disabled={status === "sending"}
                className="w-full rounded-full bg-gold py-3 font-bold text-black transition active:scale-95 disabled:opacity-50"
              >
                {status === "sending" ? t("جاري الإرسال...", "Sending...") : t("تأكيد الطلب", "Place order")}
              </button>
            </footer>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
}