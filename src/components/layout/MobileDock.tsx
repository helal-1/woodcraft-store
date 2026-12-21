"use client";

import { useState, type PointerEvent, type ReactNode } from "react";

const SIZE = 56;
const PAD = 6;

export type DockItem = { id: string; label: string; icon: ReactNode; onSelect: () => void };

export default function MobileDock({ items }: { items: DockItem[] }) {
  const [selected, setSelected] = useState("search");
  const [dragX, setDragX] = useState<number | null>(null);

  const found = items.findIndex((i) => i.id === selected);
  const rest = found === -1 ? 1 : found;
  const dragging = dragX !== null;
  const current = dragging ? Math.round(dragX / SIZE) : rest;

  const position = (e: PointerEvent<HTMLDivElement>) => {
    const x = e.clientX - e.currentTarget.getBoundingClientRect().left - PAD - SIZE / 2;
    return Math.min(Math.max(x, 0), (items.length - 1) * SIZE);
  };

  const choose = (index: number) => {
    setSelected(items[index].id);
    items[index].onSelect();
  };

  return (
    <div className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] z-40 flex justify-center lg:hidden">
      <div
        dir="ltr"
        className="relative flex touch-none select-none rounded-full border border-white/15 bg-black/45 shadow-2xl shadow-black/50 backdrop-blur-xl"
        style={{ padding: PAD }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragX(position(e));
        }}
        onPointerMove={(e) => {
          if (!dragging) return;
          const x = position(e);
          if (Math.round(x / SIZE) !== current) navigator.vibrate?.(8);
          setDragX(x);
        }}
        onPointerUp={(e) => {
          if (!dragging) return;
          setDragX(null);
          choose(Math.round(position(e) / SIZE));
        }}
        onPointerCancel={() => setDragX(null)}
      >
        {/* The glass lens */}
        <span
          aria-hidden
          className={`pointer-events-none absolute rounded-full border border-white/30 bg-gradient-to-b from-white/25 to-white/5 shadow-[inset_0_1px_8px_rgba(255,255,255,0.35),0_4px_16px_rgba(0,0,0,0.35)] motion-reduce:transition-none ${
            dragging
              ? "transition-[scale] duration-200"
              : "transition-[translate,scale] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
          }`}
          style={{
            width: SIZE,
            height: SIZE,
            left: PAD,
            top: PAD,
            translate: `${dragX ?? rest * SIZE}px 0`,
            scale: dragging ? "1.3" : "1",
          }}
        />
        {items.map((item, i) => (
          <button
            key={item.id}
            type="button"
            aria-label={item.label}
            // Keyboard only: touch and mouse are handled by the bar
            onClick={(e) => e.detail === 0 && choose(i)}
            className={`relative flex items-center justify-center rounded-full transition duration-300 ${
              current === i ? "scale-110 text-gold-light" : "text-white/70"
            }`}
            style={{ width: SIZE, height: SIZE }}
          >
            {item.icon}
          </button>
        ))}
      </div>
    </div>
  );
}