"use client";

import { useState } from "react";
import Image from "next/image";
import { Hammer, PencilRuler, TreePine } from "lucide-react";
import { useT } from "@/components/providers/LanguageProvider";
import SectionHead from "@/components/shared/SectionHead";

export default function Features() {
  const t = useT();
  const [active, setActive] = useState(0);

  const features = [
    { icon: PencilRuler, image: "/design/kitchen.jpg", title: t("تصميم مخصص", "Custom Design"), text: t("بنصمم القطعة على ذوقك ومقاسات مساحتك بالظبط.", "Every piece designed around your taste and your exact space.") },
    { icon: TreePine, image: "/design/door.jpg", title: t("خامات مميزة", "Premium Materials"), text: t("اختيار بعناية لأفضل أنواع الخشب والإكسسوارات.", "Carefully selected woods and hardware, built to last.") },
    { icon: Hammer, image: "/design/carpenter.jpg", title: t("حرفية عالية", "Expert Craftsmanship"), text: t("اهتمام بكل تفصيلة من أول القص لحد التسليم.", "Attention to every detail, from the first cut to delivery.") },
  ];

  return (
    <section data-section className="section-padding">
      <div className="container-main">
        <SectionHead eyebrow={t("إبداعنا", "OUR CRAFT")} title={t("الجودة تبدأ من التفاصيل", "Quality Starts With Details")} />

        <div data-stagger-group className="mt-14 flex flex-col gap-3 md:h-[32rem] md:flex-row">
          {features.map(({ icon: Icon, image, title, text }, i) => {
            const open = active === i;
            return (
              <article
                key={image}
                data-stagger-item
                onMouseEnter={() => setActive(i)}
                className={`relative isolate h-72 min-w-0 overflow-hidden rounded-2xl md:h-full md:basis-0 md:transition-[flex-grow] md:duration-700 md:ease-out motion-reduce:transition-none ${open ? "md:grow-[2.6]" : "md:grow"}`}
              >
                <Image
                  src={image}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 60vw, 100vw"
                  className={`-z-20 object-cover transition duration-700 motion-reduce:transition-none ${open ? "" : "md:scale-110 md:grayscale-[60%]"}`}
                />
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />

                <div className="flex h-full flex-col justify-end p-6 md:p-7">
                  <Icon size={30} strokeWidth={1.5} className="mb-4 text-gold" aria-hidden />
                  <h3 className="text-2xl font-bold text-white">{title}</h3>
                  <p className={`mt-2 max-w-xs text-sm leading-7 text-white/80 transition-opacity duration-500 md:w-72 ${open ? "md:opacity-100 md:delay-200" : "md:opacity-0"}`}>
                    {text}
                  </p>
                </div>

                <span className={`absolute inset-x-0 bottom-0 h-1 bg-gold transition-opacity duration-500 ${open ? "opacity-100" : "opacity-0"}`} />

                <button
                  type="button"
                  aria-label={title}
                  aria-pressed={open}
                  onClick={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className="absolute inset-0 rounded-2xl focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-gold"
                />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}