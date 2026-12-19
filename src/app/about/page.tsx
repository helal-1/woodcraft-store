"use client";

import { useT } from "@/components/providers/LanguageProvider";
import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { ArrowLeft, ArrowRight, SquareCheck, Trophy } from "lucide-react";

export default function AboutPage() {
  const t = useT();
  const { direction } = useLanguage();
  const Arrow = direction === "rtl" ? ArrowLeft : ArrowRight;
  const points = [
    t("خبرة أكثر من 15 عام", "Over 15 years of experience"),
    t("جودة عالية في التنفيذ", "High quality execution"),
    t("تصاميم عصرية ومبتكرة", "Modern, creative designs"),
  ];
  return (
    <section className="wood-bg min-h-[calc(100vh-4rem)] px-6 py-12">
      <div dir="ltr" className="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-2">
        <div dir={direction} className="md:order-last">
          <h1 className="text-4xl font-bold">{t("من نحن", "About Us")}</h1>
          <h2 className="mt-2 text-xl font-bold text-gold">{t("شغف بالنجارة ... وإبداع لا ينتهي", "A passion for wood, endless creativity")}</h2>
          <p className="mt-5 leading-loose text-white/85">
            {t(
              "أنا محمد هلال، نجار محترف بخبرة تزيد عن 15 عاماً في مجال النجارة وتصميم الأثاث الخشبي. أؤمن بأن التفاصيل الصغيرة تصنع فرقاً كبيراً في جمال منزلك ومساحتك.",
              "I am Mohamed Helal, a carpenter with over 15 years of experience in woodwork and furniture design. I believe small details make a big difference to your home.",
            )}
          </p>
          <ul className="mt-5 space-y-2">
            {points.map((p) => (
              <li key={p} className="flex items-center gap-2"><SquareCheck size={18} className="text-gold" /> {p}</li>
            ))}
          </ul>
          <Link href="/contact" className="btn-gold mt-8">{t("تعرف على المزيد", "Learn more")} <Arrow size={18} /></Link>
        </div>
        <div className="relative">
          <Image src="/design/carpenter.jpg" alt={t("محمد هلال في ورشته", "Mohamed Helal in his workshop")} width={646} height={530}
            className="w-full [mask-image:radial-gradient(ellipse,black_60%,transparent_75%)]" />
          <div className="panel absolute bottom-2 left-0 flex items-center gap-3 px-5 py-3">
            <Trophy size={36} className="text-gold" />
            <p className="text-center font-bold"><span className="block text-2xl text-gold" dir="ltr">+500</span>{t("مشروع ناجح", "Projects done")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}