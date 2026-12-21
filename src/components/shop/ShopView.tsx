"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, ChevronLeft, ChevronRight, Gift, House, LayoutGrid, ShoppingCart, Star, Wrench, X } from "lucide-react";
import { useLanguage, useT } from "@/components/providers/LanguageProvider";
import { addToCart, useCart } from "@/lib/DataCart/cart";
import { createClient } from "@/lib/supabase/client";
import type { Product } from "@/types/product";

type ShopProduct = Product & { price?: number };

const PER_PAGE = 8;

const categories = [
  { id: "all", ar: "جميع المنتجات", en: "All Products", icon: LayoutGrid },
  { id: "decor", ar: "ديكور خشبي", en: "Wood Decor", icon: House },
  { id: "tools", ar: "أدوات نجارة", en: "Tools", icon: Wrench },
  { id: "accessories", ar: "إكسسوارات", en: "Accessories", icon: Gift },
  { id: "art", ar: "قطع فنية", en: "Art Pieces", icon: Star },
];

export default function ShopView() {
  // useSearchParams needs a Suspense boundary
  return (
    <Suspense>
      <Shop />
    </Suspense>
  );
}

function Shop() {
  const t = useT();
  const { direction } = useLanguage();
  const router = useRouter();
  const q = useSearchParams().get("q")?.trim().toLowerCase() ?? "";
  const cart = useCart();
  const topRef = useRef<HTMLDivElement>(null);
  const [cat, setCat] = useState("all");
  const [page, setPage] = useState(1);
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [addedId, setAddedId] = useState<number | null>(null);

  useEffect(() => {
    createClient()
      .from("products")
      .select("id, name_ar, name_en, category, price, image_url")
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
            price: r.price == null ? undefined : Number(r.price),
          })),
        );
        setLoading(false);
      });
  }, []);

  function add(p: ShopProduct) {
    addToCart({ id: p.id, name_ar: p.nameAr, name_en: p.nameEn, price: p.price, image_url: p.image });
    setAddedId(p.id);
    setTimeout(() => setAddedId((id) => (id === p.id ? null : id)), 1200);
  }

  function pickCategory(id: string) {
    setCat(id);
    setPage(1);
    if (q) router.replace("/shop", { scroll: false });
  }

  function goTo(n: number) {
    setPage(n);
    topRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  const filtered = q
    ? products.filter((p) => p.nameAr.toLowerCase() === q || p.nameEn.toLowerCase() === q)
    : products.filter((p) => cat === "all" || p.category === cat);

  const pages = Math.ceil(filtered.length / PER_PAGE);
  const current = Math.min(page, Math.max(pages, 1));
  const shown = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  const pageButton = "flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm font-bold transition";

  return (
    <div ref={topRef} dir="ltr" className="mt-8 flex scroll-mt-20 flex-col gap-4 md:flex-row">
      <aside dir={direction} className="panel flex h-fit gap-1 overflow-x-auto p-2 md:w-52 md:shrink-0 md:flex-col">
        {categories.map(({ id, ar, en, icon: Icon }) => {
          const activeCat = !q && id === cat;
          return (
            <button key={id} onClick={() => pickCategory(id)} aria-pressed={activeCat}
              className={`flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-3 text-sm font-semibold ${activeCat ? "bg-gold text-wood-950" : "hover:bg-white/5"}`}>
              <Icon size={18} /> {t(ar, en)}
            </button>
          );
        })}
      </aside>

      <div dir={direction} className="flex-1">
        <div className="grid content-start gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {q && (
            <button onClick={() => router.replace("/shop", { scroll: false })}
              className="col-span-full flex items-center gap-1 justify-self-start rounded-full bg-gold/15 px-4 py-2 text-sm text-gold-light">
              <X size={14} /> {t("عرض كل المنتجات", "Show all products")}
            </button>
          )}
          {loading && <p className="col-span-full py-10 text-center text-white/60">{t("جاري التحميل...", "Loading...")}</p>}
          {!loading && filtered.length === 0 && (
            <p className="col-span-full py-10 text-center text-white/60">{t("لا توجد منتجات هنا حالياً", "No products here yet")}</p>
          )}
          {shown.map((p) => {
            const added = addedId === p.id;
            const inCart = cart.find((i) => i.id === p.id)?.quantity;
            return (
              <article key={p.id} className="overflow-hidden rounded-xl bg-cream text-wood-950">
                <div className="relative aspect-square">
                  <Image src={p.image} alt={t(p.nameAr, p.nameEn)} fill sizes="(min-width: 1024px) 20vw, 50vw" className="object-cover" />
                </div>
                <div className="p-3 text-center">
                  <h3 className="text-sm font-bold">{t(p.nameAr, p.nameEn)}</h3>
                  {p.price != null && <p className="mt-1 text-sm">{p.price} {t("ج.م", "EGP")}</p>}
                  <button onClick={() => add(p)}
                    aria-label={`${t("أضف للسلة", "Add to cart")}: ${t(p.nameAr, p.nameEn)}`}
                    className="mt-2 inline-flex items-center gap-2 rounded-lg bg-gold px-3 py-2 text-xs font-bold transition active:scale-95">
                    {added ? <Check size={16} /> : <ShoppingCart size={16} />}
                    {added ? t("تمت الإضافة", "Added") : t("أضف للسلة", "Add to cart")}
                    {inCart && !added ? ` (${inCart})` : ""}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {pages > 1 && (
          <nav aria-label={t("صفحات المنتجات", "Product pages")} className="mt-8 flex flex-wrap items-center justify-center gap-2">
            <button onClick={() => goTo(current - 1)} disabled={current === 1}
              aria-label={t("السابق", "Previous")} className={`${pageButton} hover:bg-white/10 disabled:opacity-30`}>
              {direction === "rtl" ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            </button>
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <button key={n} onClick={() => goTo(n)} aria-current={n === current ? "page" : undefined}
                className={`${pageButton} ${n === current ? "bg-gold text-wood-950" : "border border-white/15 hover:border-gold"}`}>
                {n}
              </button>
            ))}
            <button onClick={() => goTo(current + 1)} disabled={current === pages}
              aria-label={t("التالي", "Next")} className={`${pageButton} hover:bg-white/10 disabled:opacity-30`}>
              {direction === "rtl" ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}