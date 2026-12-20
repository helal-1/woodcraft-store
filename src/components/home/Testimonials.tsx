"use client";

import { Star } from "lucide-react";
import { useT } from "@/components/providers/LanguageProvider";
import SectionHead from "@/components/shared/SectionHead";

// آراء تجريبية: استبدلها بآراء عملائك الحقيقيين
const reviews = [
  { name: ["أحمد محمد", "Ahmed Mohamed"], text: ["اتنفذ المطبخ بالظبط زي التصميم وفي الميعاد. شغل نضيف وخامات ممتازة.", "The kitchen was built exactly as designed and on time. Clean work, excellent materials."] },
  { name: ["سارة علي", "Sara Ali"], text: ["غرفة النوم طلعت أحلى من المتوقع، والتعامل كان محترم من أول يوم.", "The bedroom came out better than expected, and the service was professional from day one."] },
  { name: ["محمد حسن", "Mohamed Hassan"], text: ["الباب الخشب فرق في شكل البيت كله. أنصح بيهم بشدة.", "The wooden door changed the look of the whole house. Highly recommended."] },
];

export default function Testimonials() {
  const t = useT();
  return (
    <section data-section className="section-padding">
      <div className="container-main">
        <SectionHead eyebrow={t("آراء العملاء", "TESTIMONIALS")} title={t("عملاؤنا بيقولوا إيه", "What Our Clients Say")} />
        <div data-stagger-group className="mt-14 grid gap-6 md:grid-cols-3">
          {reviews.map((r) => (
            <figure key={r.name[1]} data-stagger-item className="premium-card p-7">
              <div className="flex gap-1 text-gold" aria-label={t("5 من 5", "5 out of 5")}>
                {Array.from({ length: 5 }).map((_, n) => <Star key={n} size={16} fill="currentColor" />)}
              </div>
              <blockquote className="mt-4 leading-8 text-white/85">{t(...(r.text as [string, string]))}</blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-wood-700 font-bold">{r.name[0].charAt(0)}</span>
                <span className="text-sm font-bold">{t(...(r.name as [string, string]))}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}