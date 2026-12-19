"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Gift, House, LayoutGrid, ShoppingCart, Star, Wrench } from "lucide-react";
import { useLanguage, useT } from "@/components/providers/LanguageProvider";
import LoginModal from "@/components/auth/LoginModal";
import { createClient } from "@/lib/supabase/client";
import type { Product } from "@/types/product";

const categories = [
  { id: "all", ar: "جميع المنتجات", en: "All Products", icon: LayoutGrid },
  { id: "decor", ar: "ديكور خشبي", en: "Wood Decor", icon: House },
  { id: "tools", ar: "أدوات نجارة", en: "Tools", icon: Wrench },
  { id: "accessories", ar: "إكسسوارات", en: "Accessories", icon: Gift },
  { id: "art", ar: "قطع فنية", en: "Art Pieces", icon: Star },
];

export default function ShopView() {
  const t = useT();
  const { direction } = useLanguage();
  const [cat, setCat] = useState("all");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [orderedIds, setOrderedIds] = useState<number[]>([]);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [login, setLogin] = useState(false);

  useEffect(() => {
    createClient()
      .from("products")
      .select("id, name_ar, name_en, category, image_url")
      .eq("is_active", true)
      .order("id")
      .then(({ data }) => {
        setProducts(
          (data ?? []).map((r) => ({
            id: r.id,
            nameAr: r.name_ar,
            nameEn: r.name_en,
            category: r.category as Product["category"],
            image: r.image_url ?? "/design/logo.jpg",
          })),
        );
        setLoading(false);
      });
  }, []);

  async function order(p: Product) {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return setLogin(true);

    setBusyId(p.id);
    setMsg(null);
    const { error } = await supabase.from("orders").insert({ user_id: user.id, product_id: p.id, quantity: 1 });
    setBusyId(null);

    if (error) {
      return setMsg({ ok: false, text: t("تعذر إرسال الطلب، حاول مرة تانية", "Could not place the order, please try again") });
    }
    setOrderedIds((ids) => [...ids, p.id]);
    setMsg({ ok: true, text: t("تم إرسال طلبك، هنتواصل معاك قريباً.", "Order placed, we will contact you soon.") });
  }

  const shown = cat === "all" ? products : products.filter((p) => p.category === cat);

  return (
    <>
      {msg && (
        <p role={msg.ok ? "status" : "alert"} className={`mt-6 rounded-lg px-4 py-3 text-center text-sm ${msg.ok ? "bg-gold/15 text-gold-light" : "bg-red-500/15 text-red-300"}`}>
          {msg.text}{" "}
          {msg.ok && <Link href="/account/orders" className="font-bold underline">{t("طلباتي", "My orders")}</Link>}
        </p>
      )}

      <div dir="ltr" className="mt-8 flex flex-col gap-4 md:flex-row">
        <aside dir={direction} className="panel flex h-fit gap-1 overflow-x-auto p-2 md:w-52 md:shrink-0 md:flex-col">
          {categories.map(({ id, ar, en, icon: Icon }) => (
            <button key={id} onClick={() => setCat(id)} aria-pressed={id === cat}
              className={`flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-3 text-sm font-semibold ${id === cat ? "bg-gold text-wood-950" : "hover:bg-white/5"}`}>
              <Icon size={18} /> {t(ar, en)}
            </button>
          ))}
        </aside>
        <div dir={direction} className="grid flex-1 content-start gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {loading && <p className="col-span-full py-10 text-center text-white/60">{t("جاري التحميل...", "Loading...")}</p>}
          {!loading && shown.length === 0 && (
            <p className="col-span-full py-10 text-center text-white/60">{t("لا توجد منتجات في هذا القسم حالياً", "No products in this category yet")}</p>
          )}
          {shown.map((p) => {
            const done = orderedIds.includes(p.id);
            return (
              <article key={p.id} className="overflow-hidden rounded-xl bg-cream text-wood-950">
                <div className="relative aspect-square">
                  <Image src={p.image} alt={t(p.nameAr, p.nameEn)} fill sizes="(min-width: 1024px) 20vw, 50vw" className="object-cover" />
                </div>
                <div className="p-3 text-center">
                  <h3 className="text-sm font-bold">{t(p.nameAr, p.nameEn)}</h3>
                  <button onClick={() => order(p)} disabled={done || busyId === p.id}
                    aria-label={`${t("اطلب", "Order")}: ${t(p.nameAr, p.nameEn)}`}
                    className="mt-2 rounded-lg bg-gold p-2 disabled:opacity-60">
                    {done ? <Check size={16} /> : <ShoppingCart size={16} />}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {login && <LoginModal onClose={() => setLogin(false)} />}
    </>
  );
}