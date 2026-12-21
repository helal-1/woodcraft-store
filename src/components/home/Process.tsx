"use client";

import { useEffect, useRef, useState } from "react";
import { Hammer, MessageSquare, PackageCheck, PencilRuler } from "lucide-react";
import { useT } from "@/components/providers/LanguageProvider";
import SectionHead from "@/components/shared/SectionHead";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

export default function Process() {
  const t = useT();
  const listRef = useRef<HTMLOListElement>(null);
  const [progress, setProgress] = useState(0);

  const steps = [
    { icon: MessageSquare, title: t("فكرة وتواصل", "Idea & Contact"), text: t("بتحكيلنا فكرتك ومقاسات المكان.", "Tell us your idea and the space.") },
    { icon: PencilRuler, title: t("تصميم وعرض سعر", "Design & Quote"), text: t("بنجهزلك تصميم وسعر واضح قبل ما نبدأ.", "A clear design and price before we start.") },
    { icon: Hammer, title: t("تنفيذ في الورشة", "Workshop Build"), text: t("بنصنع القطعة بخامات مختارة وتشطيب دقيق.", "Built with selected materials and a fine finish.") },
    { icon: PackageCheck, title: t("تسليم وتركيب", "Delivery & Install"), text: t("بنوصلها ونركبها ونتأكد إنك راضي.", "We deliver, install and make sure you're happy.") },
  ];

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const list = listRef.current;
      if (!list) return;
      const first = list.firstElementChild as HTMLElement;
      const last = list.lastElementChild as HTMLElement;
      // Distance between the first and last step.
      const span = last.offsetTop - first.offsetTop || window.innerHeight * 0.45;
      setProgress(clamp((window.innerHeight * 0.75 - list.getBoundingClientRect().top) / span));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section data-section className="section-padding border-y border-border bg-wood-900/50">
      <div className="container-main">
        <SectionHead eyebrow={t("طريقة العمل", "HOW WE WORK")} title={t("من الفكرة للتسليم في 4 خطوات", "From Idea to Delivery in 4 Steps")} />

        <ol ref={listRef} data-stagger-group className="mx-auto mt-16 flex max-w-4xl flex-col gap-6">
          {steps.map(({ icon: Icon, title, text }, n) => {
            const position = progress * (steps.length - 1);
            const lit = progress > 0 && position >= n - 0.02;
            const fill = `${clamp(position - n) * 100}%`;
            // First step on the left in Arabic, then alternate.
            const side = n % 2 === 0 ? "col-start-3" : "col-start-1";

            return (
              <li key={title} data-stagger-item className="relative grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-3 md:gap-8">
                {n < steps.length - 1 && (
                  <span aria-hidden className="absolute left-1/2 top-10 h-[calc(100%-1rem)] w-0.5 -translate-x-1/2 bg-white/10 md:top-14 md:h-[calc(100%-2rem)]">
                    <span className="block w-full bg-gold shadow-[0_0_12px] shadow-gold" style={{ height: fill }} />
                  </span>
                )}

                <span className={`col-start-2 row-start-1 grid size-10 place-items-center rounded-full border-2 transition duration-500 md:size-14 ${lit ? "border-gold bg-gold text-wood-950 shadow-[0_0_28px] shadow-gold/50" : "border-white/15 bg-wood-950 text-muted"}`}>
                  <Icon className="size-[18px] md:size-[22px]" aria-hidden />
                </span>

                <div className={`row-start-1 rounded-2xl border p-3 text-start transition duration-500 md:p-6 ${side} ${lit ? "border-gold/50 bg-gold/10" : "border-border bg-wood-950/60"}`}>
                  <span dir="ltr" aria-hidden className={`inline-block text-2xl font-black leading-none transition-colors duration-500 md:text-4xl ${lit ? "text-gold" : "text-white/15"}`}>
                    0{n + 1}
                  </span>
                  <h3 className="mt-2 text-sm font-bold md:text-lg">{title}</h3>
                  <p className="mt-1 text-xs leading-6 text-muted md:mt-2 md:text-sm md:leading-7">{text}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}