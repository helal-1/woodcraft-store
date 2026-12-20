"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage, useT } from "@/components/providers/LanguageProvider";
import { useSiteSettings } from "@/hooks/useSiteSettings";

gsap.registerPlugin(ScrollTrigger);

const slides: { title: [string, string]; subtitle: [string, string]; text: [string, string]; image: string }[] = [
  { title: ["فن النجارة ...", "The Art of Wood ..."], subtitle: ["بلمسة إبداعية مختلفة", "With a creative touch"], text: ["تصاميم عصرية بجودة عالية... ومنتجات مميزة تجمع بين الجمال والمتانة", "Modern, high-quality designs that combine beauty and durability."], image: "/design/hero.jpg" },
  { title: ["مطابخ على ذوقك", "Kitchens your way"], subtitle: ["تفصيل بمقاسات بيتك", "Made to measure"], text: ["خامات مختارة وتشطيب دقيق يعيش معاك سنين", "Selected materials and a precise finish that lasts."], image: "/design/kitchen.jpg" },
  { title: ["أبواب ونوافذ", "Doors & Windows"], subtitle: ["خشب طبيعي وصناعة متقنة", "Natural wood, fine craft"], text: ["تصميمات كلاسيك ومودرن تناسب كل مساحة", "Classic and modern designs for every space."], image: "/design/door.jpg" },
];

const reduceMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Hero() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const t = useT();
  const { direction } = useLanguage();
  const settings = useSiteSettings();
  const root = useRef<HTMLElement>(null);
  const firstRun = useRef(true);
  const Arrow = direction === "rtl" ? ArrowLeft : ArrowRight;
  const go = (n: number) => setI((n + slides.length) % slides.length);
  const s = slides[i];

  // حركة الدخول + بارالاكس الماوس + اختفاء تدريجي مع السكرول (مرة واحدة)
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();

    mm.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        gsap
          .timeline({ defaults: { ease: "power4.out" } })
          .from("[data-hero-ring]", { rotate: -140, opacity: 0, duration: 1.8, ease: "power3.out" }, 0.1)
          .from("[data-hero-img]", { scale: 1.25, opacity: 0, duration: 1.6, ease: "power3.out" }, 0)
          .from("[data-hero-line]", { yPercent: 115, duration: 1.1, stagger: 0.13 }, 0.2)
          .from("[data-hero-text]", { y: 24, opacity: 0, duration: 0.9 }, 0.7)
          .from("[data-hero-cta]", { y: 24, opacity: 0, duration: 0.8 }, 0.9)
          .from("[data-hero-social] > *", { x: 24, opacity: 0, stagger: 0.1, duration: 0.7 }, 1);

        gsap.to("[data-hero-float]", { y: -14, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1 });

        gsap.to("[data-hero-content]", {
          yPercent: -14,
          opacity: 0.15,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to("[data-hero-scroll]", {
          yPercent: 12,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
        });

        const mouse = el.querySelector("[data-hero-mouse]");
        const xTo = gsap.quickTo(mouse, "x", { duration: 0.9, ease: "power3" });
        const yTo = gsap.quickTo(mouse, "y", { duration: 0.9, ease: "power3" });
        const onMove = (e: MouseEvent) => {
          const r = el.getBoundingClientRect();
          xTo(((e.clientX - r.left) / r.width - 0.5) * 34);
          yTo(((e.clientY - r.top) / r.height - 0.5) * 34);
        };
        el.addEventListener("mousemove", onMove);
        return () => el.removeEventListener("mousemove", onMove);
      },
      el,
    );

    return () => mm.revert();
  }, []);

  // حركة تغيير الشريحة
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    if (reduceMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo("[data-hero-line]", { yPercent: 115 }, { yPercent: 0, duration: 0.9, stagger: 0.1, ease: "power4.out" });
      gsap.fromTo("[data-hero-text]", { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, delay: 0.25, ease: "power3.out" });
      gsap.fromTo("[data-hero-img]", { scale: 1.15, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.2, ease: "power3.out" });
    }, root);
    return () => ctx.revert();
  }, [i]);

  // تشغيل تلقائي، بيقف مع الـ hover ومع "تقليل الحركة"
  useEffect(() => {
    if (paused || reduceMotion()) return;
    const id = setInterval(() => setI((n) => (n + 1) % slides.length), 7000);
    return () => clearInterval(id);
  }, [i, paused]);

  return (
    <section
      ref={root}
      data-section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="wood-bg relative overflow-hidden"
    >
      <div dir="ltr" className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl items-center gap-8 px-6 py-12 pb-28 md:grid-cols-2">
        <div dir={direction} data-hero-content>
          <h1 className="text-4xl font-bold leading-tight lg:text-6xl">
            <span className="block overflow-hidden py-1">
              <span data-hero-line className="block text-gold">{t(...s.title)}</span>
            </span>
            <span className="mt-2 block overflow-hidden py-1">
              <span data-hero-line className="block text-3xl text-gold-light lg:text-4xl">{t(...s.subtitle)}</span>
            </span>
          </h1>
          <p data-hero-text className="mt-5 max-w-md text-lg leading-loose text-white/85">{t(...s.text)}</p>
          <Link data-hero-cta href="/gallery" className="btn-gold mt-8">{t("استكشف المعرض", "Explore Gallery")} <Arrow size={18} /></Link>
        </div>

        <div data-hero-scroll className="relative mx-auto aspect-square w-full max-w-lg">
          <div data-hero-float className="absolute inset-0">
            <div data-hero-mouse className="absolute inset-0">
              <div data-hero-ring className="absolute -inset-3 rounded-full border-r-2 border-t-2 border-gold/60" />
              <Image
                data-hero-img
                key={s.image}
                src={s.image}
                alt={t(...s.subtitle)}
                fill
                priority
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover [mask-image:radial-gradient(circle,black_55%,transparent_72%)]"
              />
            </div>
          </div>
        </div>
      </div>

      <div dir="ltr" className="absolute bottom-6 left-6 flex gap-2">
        <button onClick={() => go(i - 1)} aria-label={t("السابق", "Previous")} className="rounded-full bg-black/50 p-2 hover:bg-gold hover:text-wood-950"><ChevronLeft size={18} /></button>
        <button onClick={() => go(i + 1)} aria-label={t("التالي", "Next")} className="rounded-full bg-black/50 p-2 hover:bg-gold hover:text-wood-950"><ChevronRight size={18} /></button>
      </div>
      <div className="absolute bottom-9 left-1/2 flex -translate-x-1/2 gap-2">
        {slides.map((_, n) => (
          <button key={n} onClick={() => setI(n)} aria-label={`${t("شريحة", "Slide")} ${n + 1}`}
            className={`h-2 rounded-full transition-all ${n === i ? "w-6 bg-gold" : "w-2 bg-white/40"}`} />
        ))}
      </div>
      <div data-hero-social className="absolute bottom-6 right-4 flex flex-col gap-3 md:bottom-1/4">
        {[["f", "Facebook", settings.facebook], ["ig", "Instagram", settings.instagram], ["▶", "YouTube", settings.youtube]].map(([icon, name, url]) => (
          <a key={name} href={url} target="_blank" rel="noopener noreferrer" aria-label={name} className="grid size-9 place-items-center rounded-full bg-black/50 font-bold hover:bg-gold hover:text-wood-950">{icon}</a>
        ))}
      </div>
    </section>
  );
}