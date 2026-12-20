"use client";

import { Hammer, MessageSquare, PackageCheck, PencilRuler } from "lucide-react";
import { useT } from "@/components/providers/LanguageProvider";
import SectionHead from "@/components/shared/SectionHead";

export default function Process() {
  const t = useT();
  const steps = [
    { icon: MessageSquare, title: t("فكرة وتواصل", "Idea & Contact"), text: t("بتحكيلنا فكرتك ومقاسات المكان.", "Tell us your idea and the space.") },
    { icon: PencilRuler, title: t("تصميم وعرض سعر", "Design & Quote"), text: t("بنجهزلك تصميم وسعر واضح قبل ما نبدأ.", "A clear design and price before we start.") },
    { icon: Hammer, title: t("تنفيذ في الورشة", "Workshop Build"), text: t("بنصنع القطعة بخامات مختارة وتشطيب دقيق.", "Built with selected materials and a fine finish.") },
    { icon: PackageCheck, title: t("تسليم وتركيب", "Delivery & Install"), text: t("بنوصلها ونركبها ونتأكد إنك راضي.", "We deliver, install and make sure you're happy.") },
  ];

  return (
    <section data-section className="section-padding border-y border-border bg-wood-900/50">
      <div className="container-main">
        <SectionHead eyebrow={t("طريقة العمل", "HOW WE WORK")} title={t("من الفكرة للتسليم في 4 خطوات", "From Idea to Delivery in 4 Steps")} />

        <div className="relative mt-16">
          <div className="absolute inset-x-[12%] top-7 hidden h-px bg-white/10 md:block" />
          <div data-line className="absolute inset-x-[12%] top-7 hidden h-px bg-gold md:block ltr:origin-left rtl:origin-right" />

          <div data-stagger-group className="grid gap-10 md:grid-cols-4">
            {steps.map(({ icon: Icon, title, text }, n) => (
              <div key={title} data-stagger-item className="relative text-center">
                <span className="relative z-10 mx-auto grid size-14 place-items-center rounded-full border border-gold bg-wood-950 text-gold">
                  <Icon size={22} />
                </span>
                <span dir="ltr" className="mt-4 block text-xs font-bold tracking-widest text-gold/70">0{n + 1}</span>
                <h3 className="mt-1 text-lg font-bold">{title}</h3>
                <p className="mx-auto mt-2 max-w-[16rem] text-sm leading-7 text-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}