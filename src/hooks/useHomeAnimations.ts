"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * كل حركات الصفحة الرئيسية بتتحكم فيها data-attributes:
 *  data-mask / data-mask-in   عنوان بيطلع من تحت قناع
 *  data-fade [data-delay]     ظهور من تحت
 *  data-stagger-group / data-stagger-item   عناصر بتظهر ورا بعض
 *  data-count="500"           عداد أرقام
 *  data-clip / data-clip-in   كشف الصورة بقناع + زوم
 *  data-parallax / data-parallax-in   حركة بارالاكس مع السكرول
 *  data-line                  خط بيترسم مع السكرول
 *  data-marquee               شريط نصوص متحرك بيسرع مع السكرول
 * وكلها بتتوقف تلقائياً لو المستخدم مفعّل "تقليل الحركة".
 */
export function useHomeAnimations() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const all = (sel: string) => gsap.utils.toArray<HTMLElement>(sel, root);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      all("[data-mask]").forEach((el) => {
        gsap.from(el.querySelectorAll("[data-mask-in]"), {
          yPercent: 110,
          duration: 1.1,
          ease: "power4.out",
          stagger: 0.12,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      all("[data-fade]").forEach((el) => {
        gsap.from(el, {
          y: 40,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          delay: Number(el.dataset.delay ?? 0),
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });

      all("[data-stagger-group]").forEach((group) => {
        gsap.from(group.querySelectorAll("[data-stagger-item]"), {
          y: 60,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.13,
          scrollTrigger: { trigger: group, start: "top 85%", once: true },
        });
      });

      all("[data-count]").forEach((el) => {
        const end = Number(el.dataset.count);
        const counter = { v: 0 };
        el.textContent = "0";
        gsap.to(counter, {
          v: end,
          duration: 2.2,
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = String(Math.round(counter.v));
          },
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
        });
      });

      all("[data-clip]").forEach((el) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 88%", once: true } });
        tl.fromTo(el, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "power4.inOut" });
        const inner = el.querySelector("[data-clip-in]");
        if (inner) tl.fromTo(inner, { scale: 1.35 }, { scale: 1, duration: 1.6, ease: "power3.out" }, 0);
      });

      all("[data-parallax]").forEach((el) => {
        const inner = el.querySelector("[data-parallax-in]");
        if (!inner) return;
        gsap.fromTo(
          inner,
          { yPercent: -9 },
          {
            yPercent: 9,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });

      all("[data-line]").forEach((el) => {
        gsap.fromTo(
          el,
          { scaleX: 0 },
          { scaleX: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 75%", end: "+=380", scrub: 0.6 } },
        );
      });

      all("[data-marquee]").forEach((el) => {
        const tween = gsap.to(el, { xPercent: -50, duration: 32, ease: "none", repeat: -1 });
        ScrollTrigger.create({
          trigger: el,
          onToggle: (self) => (self.isActive ? tween.resume() : tween.pause()),
          onUpdate: (self) => {
            tween.timeScale(1 + Math.min(Math.abs(self.getVelocity()) / 400, 5));
            gsap.to(tween, { timeScale: 1, duration: 0.9, overwrite: true });
          },
        });
      });
    });

    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => mm.revert();
  }, []);

  return ref;
}