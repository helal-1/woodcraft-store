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

const SLIDE_SECONDS = 7;

const slides: { title: [string, string]; subtitle: [string, string]; text: [string, string]; image: string; mobile?: string; pos: string }[] = [
  { title: ["فن النجارة ...", "The Art of Wood ..."], subtitle: ["بلمسة إبداعية مختلفة", "With a creative touch"], text: ["تصاميم عصرية بجودة عالية... ومنتجات مميزة تجمع بين الجمال والمتانة", "Modern, high-quality designs that combine beauty and durability."], image: "/design/hero.jpg", pos: "50% 50%" },
  { title: ["مطابخ على ذوقك", "Kitchens your way"], subtitle: ["تفصيل بمقاسات بيتك", "Made to measure"], text: ["خامات مختارة وتشطيب دقيق يعيش معاك سنين", "Selected materials and a precise finish that lasts."], image: "/design/kitchen.jpg", pos: "50% 50%" },
  { title: ["أبواب ونوافذ", "Doors & Windows"], subtitle: ["خشب طبيعي وصناعة متقنة", "Natural wood, fine craft"], text: ["تصميمات كلاسيك ومودرن تناسب كل مساحة", "Classic and modern designs for every space."], image: "/design/door.jpg", pos: "50% 50%" },
];

const pad = (n: number) => String(n).padStart(2, "0");

export default function Hero() {
  const t = useT();
  const { direction } = useLanguage();
  const settings = useSiteSettings();
  const isRtl = direction === "rtl";

  const root = useRef<HTMLElement>(null);
  const dirRef = useRef(direction);
  const goRef = useRef<((n: number, forward?: boolean) => void) | null>(null);
  const [active, setActive] = useState(0);

  const Arrow = isRtl ? ArrowLeft : ArrowRight;
  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  useEffect(() => {
    dirRef.current = direction;
  }, [direction]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cur = 0;
    let busy = false;
    let hovering = false;
    let timer: gsap.core.Tween | null = null;
    setActive(0);

    const ctx = gsap.context(() => {
      const els = gsap.utils.toArray<HTMLElement>("[data-slide]");
      const bar = el.querySelector<HTMLElement>("[data-hero-bar]");
      const rtl = () => dirRef.current === "rtl";

      gsap.set(els.slice(1), { autoAlpha: 0, zIndex: 0 });
      gsap.set(els[0], { zIndex: 1 });

      const startTimer = () => {
        timer?.kill();
        if (!bar) return;
        gsap.set(bar, { scaleX: 0, transformOrigin: rtl() ? "100% 50%" : "0% 50%" });
        if (reduce) return;
        timer = gsap.to(bar, {
          scaleX: 1,
          duration: SLIDE_SECONDS,
          ease: "none",
          onComplete: () => go(cur + 1, true),
        });
        if (hovering) timer.pause();
      };

      function go(n: number, forward = true) {
        const next = (n + els.length) % els.length;
        if (busy || next === cur) return;
        busy = true;
        timer?.kill();

        const prevEl = els[cur];
        const nextEl = els[next];
        cur = next;
        setActive(next);

        // الشريحة الجديدة بتتكشف من الجنب اللي بيتحرك منه المحتوى حسب اتجاه اللغة
        const from = rtl() === forward ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)";
        const d = reduce ? 0 : 1;

        gsap.set(nextEl, { autoAlpha: 1, zIndex: 2 });
        gsap.set(prevEl, { zIndex: 1 });

        gsap
          .timeline({
            onComplete: () => {
              gsap.set(prevEl, { autoAlpha: 0, zIndex: 0 });
              gsap.set(nextEl, { zIndex: 1 });
              busy = false;
              startTimer();
            },
          })
          .fromTo(nextEl, { clipPath: from }, { clipPath: "inset(0 0 0 0)", duration: 1.1 * d, ease: "power4.inOut" }, 0)
          .fromTo(nextEl.querySelector("[data-slide-img]"), { scale: 1.12 }, { scale: 1, duration: 1.6 * d, ease: "power3.out" }, 0)
          .to(prevEl.querySelector("[data-slide-img]"), { scale: 1.05, duration: 1.1 * d, ease: "power2.inOut" }, 0)
          .fromTo(nextEl.querySelectorAll("[data-hero-line]"), { yPercent: 115 }, { yPercent: 0, duration: 0.9 * d, stagger: 0.1 * d, ease: "power4.out" }, 0.5 * d)
          .fromTo(
            nextEl.querySelectorAll("[data-hero-text], [data-hero-cta]"),
            { y: 24, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.8 * d, stagger: 0.12 * d, ease: "power3.out" },
            0.8 * d,
          );
      }

      goRef.current = go;

      if (!reduce) {
        // دخول أول شريحة
        gsap
          .timeline({ defaults: { ease: "power4.out" } })
          .from(els[0].querySelector("[data-slide-img]"), { scale: 1.08, duration: 1.8, ease: "power3.out" }, 0)
          .from(els[0].querySelectorAll("[data-hero-line]"), { yPercent: 115, duration: 1.1, stagger: 0.13 }, 0.2)
          .from(els[0].querySelectorAll("[data-hero-text], [data-hero-cta]"), { y: 24, opacity: 0, duration: 0.9, stagger: 0.15 }, 0.7)
          .from("[data-hero-ui]", { y: 20, opacity: 0, duration: 0.8 }, 1)
          .from("[data-hero-social] > *", { x: rtl() ? -24 : 24, opacity: 0, stagger: 0.1, duration: 0.7 }, 1);

        // النص يخف مع السكرول
        gsap.to("[data-hero-content]", {
          yPercent: -10,
          opacity: 0.15,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
        });
      }

      startTimer();
    }, el);

    // وقف التشغيل التلقائي مع الـ hover
    const onEnter = () => {
      hovering = true;
      timer?.pause();
    };
    const onLeave = () => {
      hovering = false;
      timer?.resume();
    };

    // سحب بالإصبع أو الماوس
    let startX = 0;
    const onDown = (e: PointerEvent) => {
      startX = e.clientX;
    };
    const onUp = (e: PointerEvent) => {
      const dx = e.clientX - startX;
      if (Math.abs(dx) < 60) return;
      const forward = dirRef.current === "rtl" ? dx > 0 : dx < 0;
      goRef.current?.(cur + (forward ? 1 : -1), forward);
    };

    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);

    return () => {
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mouseleave", onLeave);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      timer?.kill();
      goRef.current = null;
      ctx.revert();
    };
  }, []);

  const socials = [
    ["f", "Facebook", settings.facebook],
    ["ig", "Instagram", settings.instagram],
    ["▶", "YouTube", settings.youtube],
  ].filter(([, , url]) => url);

  return (
    <section
      ref={root}
      data-section
      dir={direction}
      aria-roledescription="carousel"
      aria-label={t("أبرز أعمالنا", "Featured work")}
      className="relative h-[min(100svh,840px)] min-h-[600px] touch-pan-y overflow-hidden bg-wood-950"
    >
      {slides.map((s, n) => (
        <div
          key={s.image}
          data-slide
          role="group"
          aria-roledescription="slide"
          aria-label={`${n + 1} / ${slides.length}`}
          aria-hidden={n !== active}
          className="absolute inset-0"
          style={n === 0 ? undefined : { visibility: "hidden" }}
        >
          <div data-slide-img className="absolute inset-0">
            <Image
              src={s.image}
              alt=""
              fill
              priority={n === 0}
              sizes="100vw"
              className={`object-cover ${s.mobile ? "hidden md:block" : ""}`}
              style={{ objectPosition: s.pos }}
            />
            {s.mobile && (
              <Image src={s.mobile} alt="" fill sizes="100vw" className="object-cover md:hidden" style={{ objectPosition: s.pos }} />
            )}
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          <div className={`absolute inset-0 ${isRtl ? "bg-gradient-to-l" : "bg-gradient-to-r"} from-black/70 via-black/30 to-transparent`} />

          <div className="relative mx-auto flex h-full max-w-7xl items-center px-6 pb-40 pt-16 lg:pb-24 lg:pt-20">
            <div data-hero-content className="max-w-xl">
              <h1 className="text-4xl font-bold leading-tight lg:text-6xl">
                <span className="block overflow-hidden py-1">
                  <span data-hero-line className="block text-gold">{t(...s.title)}</span>
                </span>
                <span className="mt-2 block overflow-hidden py-1">
                  <span data-hero-line className="block text-3xl text-gold-light lg:text-4xl">{t(...s.subtitle)}</span>
                </span>
              </h1>
              <p data-hero-text className="mt-5 max-w-md text-lg leading-loose text-white/85">{t(...s.text)}</p>
              <Link data-hero-cta href="/gallery" className="btn-gold mt-8">
                {t("استكشف المعرض", "Explore Gallery")} <Arrow size={18} />
              </Link>
            </div>
          </div>
        </div>
      ))}

      <div data-hero-ui className="absolute inset-x-0 bottom-0 z-10">
        <div className="mx-auto flex max-w-7xl items-center gap-5 px-6 pb-24 lg:pb-8">
          <span dir="ltr" className="text-sm tabular-nums text-white/90" aria-live="polite">
            {pad(active + 1)} / {pad(slides.length)}
          </span>
          <div className="h-0.5 flex-1 bg-white/25">
            <div data-hero-bar className="h-full bg-gold" />
          </div>
          <div className="flex gap-2">
            <button onClick={() => goRef.current?.(active - 1, false)} aria-label={t("السابق", "Previous")} className="rounded-full bg-black/50 p-2 hover:bg-gold hover:text-wood-950">
              <PrevIcon size={18} />
            </button>
            <button onClick={() => goRef.current?.(active + 1, true)} aria-label={t("التالي", "Next")} className="rounded-full bg-black/50 p-2 hover:bg-gold hover:text-wood-950">
              <NextIcon size={18} />
            </button>
          </div>
        </div>
      </div>

      {socials.length > 0 && (
        <div data-hero-social className="absolute end-4 top-1/2 z-10 hidden -translate-y-1/2 flex-col gap-3 md:flex">
          {socials.map(([icon, name, url]) => (
            <a key={name} href={url} target="_blank" rel="noopener noreferrer" aria-label={name} className="grid size-9 place-items-center rounded-full bg-black/50 font-bold hover:bg-gold hover:text-wood-950">
              {icon}
            </a>
          ))}
        </div>
      )}
    </section>
  );
}