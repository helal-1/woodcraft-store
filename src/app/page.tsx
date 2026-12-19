"use client";

import Hero from "@/components/home/Hero";
import { useT } from "@/components/providers/LanguageProvider";
import { useGsapReveal } from "@/hooks/useGsapReveal";

export default function HomePage() {
  const t = useT();
  const revealRef = useGsapReveal();

  const features = [
    { title: t("تصميم مخصص", "Custom Design"), text: t("تصميمات تناسب ذوقك.", "Designed around your vision.") },
    { title: t("خامات مميزة", "Premium Materials"), text: t("اختيار بعناية لأفضل الخامات.", "Carefully selected materials.") },
    { title: t("حرفية عالية", "Expert Craftsmanship"), text: t("اهتمام بكل تفصيلة.", "Attention to every detail.") },
  ];

  return (
    <div ref={revealRef}>
      <Hero />
      <section className="section-padding">
        <div className="container-main text-center">
          <span data-reveal className="block text-sm font-semibold text-gold">{t("إبداعنا", "OUR CRAFT")}</span>
          <h2 data-reveal className="mt-3 text-4xl font-bold">{t("الجودة تبدأ من التفاصيل", "Quality Starts With Details")}</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {features.map((item, i) => (
              <div key={i} data-reveal className="premium-card p-8">
                <div className="mb-5 text-3xl text-gold">✦</div>
                <h3 className="text-xl font-bold text-gold-light">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}