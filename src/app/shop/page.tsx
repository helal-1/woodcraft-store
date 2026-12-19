"use client";

import { useT } from "@/components/providers/LanguageProvider";
import ShopView from "@/components/shop/ShopView";
import { useGsapReveal } from "@/hooks/useGsapReveal";
import SectionTitle from "@/components/shared/SectionTitle";

export default function ShopPage() {
  const t = useT();
  const ref = useGsapReveal();
  return (
    <section ref={ref as React.RefObject<HTMLElement>} className="wood-bg min-h-[calc(100vh-4rem)] px-4 py-10">
      <div className="mx-auto max-w-7xl">
        <div data-reveal><SectionTitle title={t("متجر المنتجات", "Product Store")} subtitle={t("منتجات مختارة بعناية", "Carefully selected products")} /></div>
        <ShopView />
      </div>
    </section>
  );
}