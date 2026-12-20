"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronDown } from "lucide-react";
import { useT } from "@/components/providers/LanguageProvider";

gsap.registerPlugin(ScrollTrigger);

type Pair = [string, string];
const chapters: { label: Pair; title: Pair; text: Pair; facts: Pair[] }[] = [
  {
    label: ["الفصل الأول · الخامة", "Chapter 1 · Material"],
    title: ["اختيار الخشب", "Choosing the wood"],
    text: [
      "كل نوع خشب له طبيعته: الزان والسنديان والجوز أخشاب صلبة تتحمل سنين الاستخدام، أما الأخشاب اللينة فأخف وأسهل في التشكيل. والخشب لازم يتجفف لنسبة رطوبة حوالي 8–12% قبل التصنيع عشان ما يتشقق أو يتقوس بعد التسليم.",
      "Every wood has its own character: beech, oak and walnut are hardwoods that last for years, while softwoods are lighter and easier to shape. Wood should be dried to roughly 8–12% moisture before building so it doesn't crack or warp after delivery.",
    ],
    facts: [["أخشاب صلبة للأثاث", "Hardwoods for furniture"], ["رطوبة 8–12%", "8–12% moisture"]],
  },
  {
    label: ["الفصل الثاني · القياس", "Chapter 2 · Measuring"],
    title: ["القياس والقص", "Measuring & cutting"],
    text: [
      "القاعدة الذهبية في النجارة: قيس مرتين وقص مرة واحدة. فرق ملّيمتر واحد ممكن يفتح فجوة في الوصلة، علشان كده بنراعي اتجاه ألياف الخشب وبنشتغل بأدوات دقيقة.",
      "The golden rule of carpentry: measure twice, cut once. A single millimetre can open a gap in a joint, so we follow the direction of the grain and work with precise tools.",
    ],
    facts: [["دقة بالملّيمتر", "Millimetre precision"], ["القص مع الألياف", "Cutting with the grain"]],
  },
  {
    label: ["الفصل الثالث · التجميع", "Chapter 3 · Joinery"],
    title: ["الوصلات والتجميع", "Joinery & assembly"],
    text: [
      "الوصلات التقليدية زي ذيل الحمامة والنقر واللسان بتتشابك فيها قطع الخشب مع بعضها، ومع الغراء والمشابك بتطلع القطعة أقوى وبتعيش أكتر من التثبيت بالمسامير لوحدها.",
      "Traditional joints such as dovetail and mortise-and-tenon interlock the pieces of wood. Together with glue and clamps they give a stronger, longer-lasting piece than fixing with nails alone.",
    ],
    facts: [["ذيل الحمامة", "Dovetail"], ["النقر واللسان", "Mortise & tenon"]],
  },
  {
    label: ["الفصل الرابع · التشطيب", "Chapter 4 · Finishing"],
    title: ["الصنفرة والتشطيب", "Sanding & finishing"],
    text: [
      "بنصنفر على مراحل من الخشن للناعم، وبعدها نحط طبقة حماية من زيت أو ورنيش أو لاكيه. التشطيب مش بس بيجمّل الخشب، ده كمان بيحميه من الرطوبة والخدوش.",
      "We sand in stages from coarse to fine, then apply an oil, varnish or lacquer finish. A finish doesn't only beautify the wood, it also protects it from moisture and scratches.",
    ],
    facts: [["صنفرة على مراحل", "Staged sanding"], ["حماية من الرطوبة", "Moisture protection"]],
  },
];

export default function ScrollVideo() {
  const t = useT();
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = section.current;
    const vid = video.current;
    if (!el || !vid) return;
    const mm = gsap.matchMedia();

    mm.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        const items = gsap.utils.toArray<HTMLElement>("[data-chapter]");
        const bars = gsap.utils.toArray<HTMLElement>("[data-bar]");
        const n = items.length;

        // الفيديو بيتحرك بنعومة ورا السكرول (lerp) بدل ما يقفز
        const proxy = { p: 0 };
        const smooth = gsap.quickTo(proxy, "p", { duration: 0.5, ease: "power3" });
        const tick = () => {
          const d = vid.duration;
          if (Number.isFinite(d) && d > 0) {
            const target = proxy.p * d;
            if (Math.abs(vid.currentTime - target) > 0.02) vid.currentTime = target;
          }
        };
        gsap.ticker.add(tick);

        // iOS: الفيديو لازم يتفعّل بلمسة واحدة قبل ما نقدر نحرك currentTime
        const unlock = () => vid.play().then(() => vid.pause()).catch(() => {});
        window.addEventListener("touchstart", unlock, { once: true, passive: true });

        gsap.set(items.slice(1), { opacity: 0, y: 40 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: `+=${n * 100}%`,
            pin: true,
            scrub: 0.5,
            anticipatePin: 1,
            onUpdate: (self) => smooth(self.progress),
          },
        });

        items.forEach((ch, k) => {
          if (k > 0) tl.fromTo(ch, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.25, ease: "power2.out" }, k + 0.05);
          if (k < n - 1) tl.to(ch, { opacity: 0, y: -40, duration: 0.2, ease: "power2.in" }, k + 0.8);
          tl.fromTo(bars[k], { scaleX: 0 }, { scaleX: 1, duration: 1 }, k);
        });
        tl.to("[data-scroll-hint]", { opacity: 0, duration: 0.2 }, 0);

        return () => {
          gsap.ticker.remove(tick);
          window.removeEventListener("touchstart", unlock);
        };
      },
      el,
    );

    return () => mm.revert();
  }, []);

  return (
    <section ref={section} data-section className="relative h-[100svh] overflow-hidden bg-black">
      <video
        ref={video}
        muted
        playsInline
        preload="auto"
        poster="/design/carpenter.jpg"
        aria-hidden="true"
        className="absolute inset-0 size-full object-cover"
      >
        <source src="/video/carpentry.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-black/35" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/45 to-transparent rtl:bg-gradient-to-l" />

      <div className="container-main relative flex h-full flex-col justify-center py-24">
        <p className="absolute top-24 text-sm font-semibold tracking-wide text-gold">{t("رحلة القطعة الخشبية", "THE LIFE OF A WOODEN PIECE")}</p>

        <div className="relative mt-8 min-h-[30rem] max-w-xl md:min-h-[22rem]">
          {chapters.map((c, k) => (
            <article
              key={c.title[1]}
              data-chapter
              className={`absolute inset-x-0 top-0 motion-reduce:static motion-reduce:mb-10 ${k ? "opacity-0 motion-reduce:opacity-100" : ""}`}
            >
              <p className="text-sm font-bold text-gold-light">{t(...c.label)}</p>
              <h2 className="mt-3 text-4xl font-bold leading-tight md:text-6xl">{t(...c.title)}</h2>
              <p className="mt-5 text-base leading-8 text-white/85 md:text-lg md:leading-9">{t(...c.text)}</p>
              <ul className="mt-6 flex flex-wrap gap-2">
                {c.facts.map((f) => (
                  <li key={f[1]} className="rounded-full border border-gold/50 bg-black/30 px-4 py-1.5 text-xs font-semibold text-gold-light backdrop-blur">{t(...f)}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="absolute inset-x-0 bottom-8 container-main mx-auto">
          <div className="flex gap-2" aria-hidden="true">
            {chapters.map((c) => (
              <div key={c.title[1]} className="h-1 flex-1 overflow-hidden rounded-full bg-white/20">
                <div data-bar className="h-full origin-left bg-gold rtl:origin-right motion-reduce:scale-x-100" />
              </div>
            ))}
          </div>
        </div>

        <div data-scroll-hint className="absolute bottom-14 end-6 flex flex-col items-center gap-1 text-xs text-white/70 motion-reduce:hidden">
          {t("اسكرول", "Scroll")}
          <ChevronDown size={18} className="animate-bounce" />
        </div>
      </div>
    </section>
  );
}