"use client";

import { useT } from "@/components/providers/LanguageProvider";
// رسم ثابت كشكل مؤقت — استبدله ببيانات حقيقية
const months = [["يناير", "Jan"], ["فبراير", "Feb"], ["مارس", "Mar"], ["أبريل", "Apr"], ["مايو", "May"], ["يونيو", "Jun"]];

export default function StatsChart() {
  const t = useT();
  const line = "M0 95 C30 50 60 70 100 72 S170 20 210 40 S270 80 320 55 S390 60 420 45 S470 50 500 35";
  return (
    <div dir="ltr">
      <svg viewBox="0 0 500 130" className="w-full text-gold" role="img" aria-label={t("إحصائيات الموقع", "Site statistics")}>
        <path d={`${line} V130 H0 Z`} fill="currentColor" opacity=".15" />
        <path d={line} fill="none" stroke="currentColor" strokeWidth="2.5" />
      </svg>
      <div className="mt-2 flex justify-between text-xs text-white/60">
        {months.map(([ar, en]) => <span key={en}>{t(ar, en)}</span>)}
      </div>
    </div>
  );
}