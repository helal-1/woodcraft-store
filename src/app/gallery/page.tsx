"use client";

import { useT } from "@/components/providers/LanguageProvider";
import GalleryGrid from "@/components/gallery/GalleryGrid";
import { useGsapReveal } from "@/hooks/useGsapReveal";
import SectionTitle from "@/components/shared/SectionTitle";

export default function GalleryPage() {
  const t = useT();
  const ref = useGsapReveal();
  return (
    <section ref={ref as React.RefObject<HTMLElement>} className="wood-bg min-h-[calc(100vh-4rem)] px-4 py-10">
      <div className="mx-auto max-w-7xl">
        <div data-reveal><SectionTitle title={t("معرض الأعمال", "Our Gallery")} subtitle={t("أعمالنا التي نفخر بها", "Work we are proud of")} /></div>
        <GalleryGrid />
      </div>
    </section>
  );
}