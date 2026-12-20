"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLanguage, useT } from "@/components/providers/LanguageProvider";
import SectionHead from "@/components/shared/SectionHead";

const products = [
  { ar: "رف جداري خشبي", en: "Wall Shelf", image: "/design/shelf.jpg" },
  { ar: "مصباح خشبي ديكور", en: "Wooden Lamp", image: "/design/lamp.jpg" },
  { ar: "منظم مكتب خشبي", en: "Desk Organizer", image: "/design/organizer.jpg" },
  { ar: "ساعة خشبية فاخرة", en: "Wooden Clock", image: "/design/clock.jpg" },
];

export default function FeaturedProducts() {
  const t = useT();
  const { direction } = useLanguage();
  const Arrow = direction === "rtl" ? ArrowLeft : ArrowRight;

  return (
    <section data-section className="section-padding wood-bg">
      <div className="container-main">
        <SectionHead eyebrow={t("المتجر", "SHOP")} title={t("منتجات مختارة بعناية", "Carefully Selected Products")} />
        <div data-stagger-group className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => (
            <Link key={p.en} href="/shop" data-stagger-item className="group block">
              {/* حركة الـ hover على عنصر داخلي عشان ما تتعارضش مع GSAP على الكارت نفسه */}
              <div className="overflow-hidden rounded-2xl bg-cream text-wood-950 transition-transform duration-500 group-hover:-translate-y-2">
                <div className="relative aspect-square overflow-hidden">
                  <Image src={p.image} alt={t(p.ar, p.en)} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-110" />
                </div>
                <p className="p-4 text-center text-sm font-bold">{t(p.ar, p.en)}</p>
              </div>
            </Link>
          ))}
        </div>
        <div data-fade className="mt-10 text-center">
          <Link href="/shop" className="btn-gold">{t("تصفح المتجر", "Browse the shop")} <Arrow size={18} /></Link>
        </div>
      </div>
    </section>
  );
}