"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useT } from "@/components/providers/LanguageProvider";
import { createClient } from "@/lib/supabase/client";
import type { Project } from "@/types/project";

const categories = [
  { id: "all", ar: "جميع الأقسام", en: "All" },
  { id: "furniture", ar: "أثاث منزلي", en: "Furniture" },
  { id: "kitchens", ar: "مطابخ", en: "Kitchens" },
  { id: "decor", ar: "ديكور خشبي", en: "Wood Decor" },
  { id: "doors", ar: "أبواب ونوافذ", en: "Doors & Windows" },
];

export default function GalleryGrid() {
  const t = useT();
  const [cat, setCat] = useState("all");
  const [works, setWorks] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    createClient()
      .from("projects")
      .select("id, title_ar, title_en, category, image_url")
      .eq("is_active", true)
      .order("id")
      .then(({ data }) => {
        setWorks(
          (data ?? []).map((r) => ({
            id: r.id,
            titleAr: r.title_ar,
            titleEn: r.title_en,
            category: r.category as Project["category"],
            image: r.image_url ?? "/design/logo.jpg",
          })),
        );
        setLoading(false);
      });
  }, []);

  const shown = cat === "all" ? works : works.filter((w) => w.category === cat);

  return (
    <>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {categories.map((c) => (
          <button key={c.id} onClick={() => setCat(c.id)} aria-pressed={c.id === cat}
            className={c.id === cat ? "btn-gold text-sm" : "rounded-full border border-gold/40 px-6 py-2.5 text-sm hover:bg-gold/10"}>
            {t(c.ar, c.en)}
          </button>
        ))}
      </div>

      {loading && <p className="mt-10 text-center text-white/60">{t("جاري التحميل...", "Loading...")}</p>}
      {!loading && shown.length === 0 && (
        <p className="mt-10 text-center text-white/60">{t("لا توجد أعمال في هذا القسم حالياً", "No works in this category yet")}</p>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((w) => (
          <figure key={w.id} className="group relative aspect-[8/7] overflow-hidden rounded-xl border border-gold/60">
            <Image src={w.image} alt={t(w.titleAr, w.titleEn)} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-110" />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 p-3 text-sm font-bold opacity-0 transition-opacity group-hover:opacity-100">{t(w.titleAr, w.titleEn)}</figcaption>
          </figure>
        ))}
      </div>
    </>
  );
}