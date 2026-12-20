"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLanguage, useT } from "@/components/providers/LanguageProvider";
import SectionHead from "@/components/shared/SectionHead";

const works = [
  { ar: "غرفة نوم", en: "Bedroom", catAr: "أثاث منزلي", catEn: "Furniture", image: "/design/bedroom.jpg", cls: "md:col-span-2 md:row-span-2" },
  { ar: "مطبخ عصري", en: "Modern Kitchen", catAr: "مطابخ", catEn: "Kitchens", image: "/design/kitchen.jpg", cls: "md:col-span-2" },
  { ar: "باب خشب طبيعي", en: "Solid Wood Door", catAr: "أبواب ونوافذ", catEn: "Doors & Windows", image: "/design/door.jpg", cls: "" },
  { ar: "مكتبة تلفزيون", en: "TV Unit", catAr: "ديكور خشبي", catEn: "Wood Decor", image: "/design/tv.jpg", cls: "" },
];

export default function FeaturedWorks() {
  const t = useT();
  const { direction } = useLanguage();
  const Arrow = direction === "rtl" ? ArrowLeft : ArrowRight;

  return (
    <section data-section className="section-padding wood-bg">
      <div className="container-main">
        <SectionHead
          eyebrow={t("معرض الأعمال", "PORTFOLIO")}
          title={t("أعمال نفخر بها", "Work We're Proud Of")}
          subtitle={t("لمحة من مشاريعنا المنفذة بأيادي ورشتنا.", "A glimpse of projects built by our workshop.")}
        />

        <div className="mt-14 grid gap-4 md:grid-cols-4 md:grid-rows-[270px_270px]">
          {works.map((w) => (
            <figure key={w.en} data-clip className={`group relative aspect-[4/3] overflow-hidden rounded-2xl border border-gold/40 md:aspect-auto ${w.cls}`}>
              <div data-clip-in className="absolute inset-0">
                <Image src={w.image} alt={t(w.ar, w.en)} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
                <span>
                  <span className="mb-1 block text-xs text-gold">{t(w.catAr, w.catEn)}</span>
                  <span className="text-lg font-bold">{t(w.ar, w.en)}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>

        <div data-fade className="mt-10 text-center">
          <Link href="/gallery" className="btn-gold">{t("عرض كل الأعمال", "View all work")} <Arrow size={18} /></Link>
        </div>
      </div>
    </section>
  );
}