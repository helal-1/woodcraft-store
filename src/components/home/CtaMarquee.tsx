"use client";

import Link from "next/link";
import { useT } from "@/components/providers/LanguageProvider";
import MaskText from "@/components/shared/MaskText";

const words = ["Artisan Wood", "فن النجارة", "Carpentry & More", "صناعة بشغف"];

export default function CtaMarquee() {
  const t = useT();
  const loop = [...words, ...words];

  return (
    <section data-section className="overflow-hidden border-t border-border bg-wood-900/60 pb-20 pt-16">
      <div dir="ltr" aria-hidden="true" className="select-none overflow-hidden">
        <div data-marquee className="flex w-max items-center gap-10 whitespace-nowrap text-6xl font-bold md:text-8xl">
          {loop.map((w, n) => (
            <span key={n} className="flex items-center gap-10">
              <span className={n % 2 ? "text-gold" : "text-transparent [-webkit-text-stroke:1.5px_#dfa862]"}>{w}</span>
              <span className="text-gold/60">✦</span>
            </span>
          ))}
        </div>
      </div>

      <div className="container-main mt-16 text-center">
        <MaskText className="text-3xl font-bold md:text-5xl">{t("جاهز تبدأ مشروعك؟", "Ready to start your project?")}</MaskText>
        <p data-fade data-delay="0.1" className="mx-auto mt-4 max-w-xl leading-8 text-muted">
          {t("كلمنا وقولنا فكرتك، وهنرد عليك بتصميم وسعر واضح.", "Tell us your idea and we'll reply with a clear design and price.")}
        </p>
        <div data-fade data-delay="0.2" className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/contact" className="btn-gold">{t("تواصل معنا", "Contact us")}</Link>
          <Link href="/shop" className="rounded-full border border-gold/50 px-7 py-2.5 font-bold hover:bg-gold/10">{t("تصفح المتجر", "Browse the shop")}</Link>
        </div>
      </div>
    </section>
  );
}