"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Props = { children: ReactNode; dir: "ltr" | "rtl"; className?: string };

export default function DesktopIsland({ children, dir, className = "" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<HTMLElement | null>(null);
  const [lens, setLens] = useState({ x: 0, width: 0 });

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const measure = () => {
      const el = hovered?.isConnected ? hovered : box.querySelector<HTMLElement>("[data-active=true]");
      const x = el?.offsetLeft;
      const width = el?.offsetWidth ?? 0;
      // Keep the last position while fading out
      setLens((prev) => {
        const next = { x: x ?? prev.x, width };
        return prev.x === next.x && prev.width === next.width ? prev : next;
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    box.querySelectorAll("[data-island-item]").forEach((el) => observer.observe(el));
    measure();
    return () => observer.disconnect();
  });

  const pick = (target: EventTarget) => {
    const el = (target as HTMLElement).closest<HTMLElement>("[data-island-item]");
    if (el) setHovered(el);
  };

  return (
    <div
      ref={ref}
      dir={dir}
      onPointerOver={(e) => pick(e.target)}
      onPointerLeave={() => setHovered(null)}
      onFocus={(e) => pick(e.target)}
      onBlur={() => setHovered(null)}
      className={`pointer-events-auto relative items-center gap-1 rounded-full border border-white/10 bg-black/75 p-1 shadow-xl shadow-black/40 backdrop-blur-xl ${className}`}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-1 left-0 rounded-full border border-white/25 bg-gradient-to-b from-white/20 to-white/5 shadow-[inset_0_1px_8px_rgba(255,255,255,0.3)] transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none"
        style={{ translate: `${lens.x}px 0`, width: lens.width, opacity: lens.width ? 1 : 0 }}
      />
      {children}
    </div>
  );
}