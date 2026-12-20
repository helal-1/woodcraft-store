"use client";

import { Hammer, PencilRuler, TreePine } from "lucide-react";
import { useT } from "@/components/providers/LanguageProvider";
import SectionHead from "@/components/shared/SectionHead";

export default function Features() {
  const t = useT();
  const features = [
    { icon: PencilRuler, title: t("تصميم مخصص", "Custom Design"), text: t("بنصمم القطعة على ذوقك ومقاسات مساحتك بالظبط.", "Every piece designed around your taste and your exact space.") },
    { icon: TreePine, title: t("خامات مميزة", "Premium Materials"), text: t("اختيار بعناية لأفضل أنواع الخشب والإكسسوارات.", "Carefully selected woods and hardware, built to last.") },
    { icon: Hammer, title: t("حرفية عالية", "Expert Craftsmanship"), text: t("اهتمام بكل تفصيلة من أول القص لحد التسليم.", "Attention to every detail, from the first cut to delivery.") },
  ];

  return (
    <section data-section className="section-padding">
      <div className="container-main">
        <SectionHead eyebrow={t("إبداعنا", "OUR CRAFT")} title={t("الجودة تبدأ من التفاصيل", "Quality Starts With Details")} />
        <div data-stagger-group className="mt-14 grid gap-6 md:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} data-stagger-item className="premium-card group p-8 transition-colors hover:border-gold/50">
              <span className="mb-5 grid size-14 place-items-center rounded-2xl bg-gold/10 text-gold transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
                <Icon size={26} />
              </span>
              <h3 className="text-xl font-bold text-gold-light">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-muted">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}