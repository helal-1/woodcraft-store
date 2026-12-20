"use client";

import { useT } from "@/components/providers/LanguageProvider";

// أرقام تجريبية: عدّلها لأرقامك الحقيقية
const items = [
  { value: 15, suffix: "+", ar: "سنة خبرة", en: "Years of experience" },
  { value: 500, suffix: "+", ar: "مشروع ناجح", en: "Successful projects" },
  { value: 300, suffix: "+", ar: "عميل سعيد", en: "Happy clients" },
  { value: 100, suffix: "%", ar: "التزام بالمواعيد", en: "On-time delivery" },
];

export default function Stats() {
  const t = useT();
  return (
    <section data-section className="border-y border-border bg-wood-900/70">
      <div data-stagger-group className="container-main grid grid-cols-2 gap-8 py-12 md:grid-cols-4">
        {items.map((s) => (
          <div key={s.en} data-stagger-item className="text-center">
            <p dir="ltr" className="text-4xl font-bold text-gold md:text-5xl">
              <span data-count={s.value}>{s.value}</span>{s.suffix}
            </p>
            <p className="mt-2 text-sm text-white/70">{t(s.ar, s.en)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}