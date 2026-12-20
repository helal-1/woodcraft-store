"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, SquareCheck, Trophy } from "lucide-react";
import { useLanguage, useT } from "@/components/providers/LanguageProvider";
import MaskText from "@/components/shared/MaskText";

export default function AboutTeaser() {
  const t = useT();
  const { direction } = useLanguage();
  const Arrow = direction === "rtl" ? ArrowLeft : ArrowRight;
  const points = [
    t("خبرة أكثر من 15 عام", "Over 15 years of experience"),
    t("جودة عالية في التنفيذ", "High quality execution"),
    t("تصاميم عصرية ومبتكرة", "Modern, creative designs"),
  ];

  return (
    <section data-section className="section-padding">
      <div dir="ltr" className="container-main grid items-center gap-12 md:grid-cols-2">
        <div className="relative">
          <div data-parallax data-clip className="relative aspect-[5/4] overflow-hidden rounded-3xl border border-gold/40">
            <div data-parallax-in data-clip-in className="absolute inset-x-0 -top-[10%] h-[120%]">
              <Image src="/design/carpenter.jpg" alt={t("محمد هلال في ورشته", "Mohamed Helal in his workshop")} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </div>
          </div>
          <div data-fade data-delay="0.3" className="panel absolute -bottom-5 start-4 flex items-center gap-3 px-5 py-3 shadow-xl">
            <Trophy size={34} className="text-gold" />
            <p className="text-center font-bold"><span dir="ltr" className="block text-2xl text-gold">+500</span>{t("مشروع ناجح", "Projects done")}</p>
          </div>
        </div>

        <div dir={direction}>
          <div data-fade className="text-sm font-semibold text-gold">{t("من نحن", "ABOUT US")}</div>
          <MaskText className="mt-2 text-3xl font-bold md:text-4xl">{t("شغف بالنجارة ... وإبداع لا ينتهي", "A passion for wood, endless creativity")}</MaskText>
          <p data-fade data-delay="0.1" className="mt-5 leading-loose text-white/80">
            {t(
              "أنا محمد هلال، نجار محترف بخبرة تزيد عن 15 عاماً في مجال النجارة وتصميم الأثاث الخشبي. أؤمن بأن التفاصيل الصغيرة تصنع فرقاً كبيراً في جمال منزلك ومساحتك.",
              "I am Mohamed Helal, a carpenter with over 15 years of experience in woodwork and furniture design. I believe small details make a big difference to your home.",
            )}
          </p>
          <ul data-stagger-group className="mt-6 space-y-3">
            {points.map((p) => (
              <li key={p} data-stagger-item className="flex items-center gap-3"><SquareCheck size={20} className="text-gold" /> {p}</li>
            ))}
          </ul>
          <Link data-fade data-delay="0.2" href="/about" className="btn-gold mt-8">{t("تعرف على المزيد", "Learn more")} <Arrow size={18} /></Link>
        </div>
      </div>
    </section>
  );
}