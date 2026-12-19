"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage, useT } from "@/components/providers/LanguageProvider";
import { useSiteSettings } from "@/hooks/useSiteSettings";

const slides: { title: [string, string]; subtitle: [string, string]; text: [string, string]; image: string }[] = [
  { title: ["فن النجارة ...", "The Art of Wood ..."], subtitle: ["بلمسة إبداعية مختلفة", "With a creative touch"], text: ["تصاميم عصرية بجودة عالية... ومنتجات مميزة تجمع بين الجمال والمتانة", "Modern, high-quality designs that combine beauty and durability."], image: "/design/hero.jpg" },
  { title: ["مطابخ على ذوقك", "Kitchens your way"], subtitle: ["تفصيل بمقاسات بيتك", "Made to measure"], text: ["خامات مختارة وتشطيب دقيق يعيش معاك سنين", "Selected materials and a precise finish that lasts."], image: "/design/kitchen.jpg" },
  { title: ["أبواب ونوافذ", "Doors & Windows"], subtitle: ["خشب طبيعي وصناعة متقنة", "Natural wood, fine craft"], text: ["تصميمات كلاسيك ومودرن تناسب كل مساحة", "Classic and modern designs for every space."], image: "/design/door.jpg" },
];

export default function Hero() {
  const [i, setI] = useState(0);
  const t = useT();
    const settings = useSiteSettings();
  const { direction } = useLanguage();
  const Arrow = direction === "rtl" ? ArrowLeft : ArrowRight;
  const go = (n: number) => setI((n + slides.length) % slides.length);
  const s = slides[i];

  return (
    <section className="wood-bg relative overflow-hidden">
      <div dir="ltr" className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl items-center gap-8 px-6 py-12 pb-28 md:grid-cols-2">
        <div dir={direction}>
          <h1 className="text-4xl font-bold leading-tight lg:text-6xl">
            <span className="block text-gold">{t(...s.title)}</span>
            <span className="mt-2 block text-3xl text-gold-light lg:text-4xl">{t(...s.subtitle)}</span>
          </h1>
          <p className="mt-5 max-w-md text-lg leading-loose text-white/85">{t(...s.text)}</p>
          <Link href="/gallery" className="btn-gold mt-8">{t("استكشف المعرض", "Explore Gallery")} <Arrow size={18} /></Link>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-lg">
          <div className="absolute -inset-3 rounded-full border-t-2 border-r-2 border-gold/60" />
          <Image key={s.image} src={s.image} alt={t(...s.subtitle)} fill priority sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover [mask-image:radial-gradient(circle,black_55%,transparent_72%)]" />
        </div>
      </div>
      <div dir="ltr" className="absolute bottom-6 left-6 flex gap-2">
        <button onClick={() => go(i - 1)} aria-label={t("السابق", "Previous")} className="rounded-full bg-black/50 p-2"><ChevronLeft size={18} /></button>
        <button onClick={() => go(i + 1)} aria-label={t("التالي", "Next")} className="rounded-full bg-black/50 p-2"><ChevronRight size={18} /></button>
      </div>
      <div className="absolute bottom-9 left-1/2 flex -translate-x-1/2 gap-2">
        {slides.map((_, n) => (
          <button key={n} onClick={() => setI(n)} aria-label={`${t("شريحة", "Slide")} ${n + 1}`}
            className={`h-2 rounded-full transition-all ${n === i ? "w-5 bg-gold" : "w-2 bg-white/40"}`} />
        ))}
      </div>
      <div className="absolute bottom-6 right-4 flex flex-col gap-3 md:bottom-1/4">
            {[["f", "Facebook", settings.facebook], ["ig", "Instagram", settings.instagram], ["▶", "YouTube", settings.youtube]].map(([icon, name, url]) => (
        <a key={name} href={url} target="_blank" rel="noopener noreferrer" aria-label={name} className="grid size-9 place-items-center rounded-full bg-black/50 font-bold hover:text-gold">{icon}</a>
        ))}
      </div>
    </section>
  );
}