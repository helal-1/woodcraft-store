"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { TriangleAlert } from "lucide-react";
import { useT } from "@/components/providers/LanguageProvider";

type Options = { title: string; message?: string; confirmLabel?: string };

export function useConfirm() {
  const t = useT();
  const [opts, setOpts] = useState<Options | null>(null);
  const resolver = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback(
    (o: Options) =>
      new Promise<boolean>((resolve) => {
        resolver.current = resolve;
        setOpts(o);
      }),
    [],
  );

  const close = useCallback((value: boolean) => {
    resolver.current?.(value);
    resolver.current = null;
    setOpts(null);
  }, []);

  useEffect(() => {
    if (!opts) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [opts, close]);

  const dialog =
    opts &&
    createPortal(
      <div className="fixed inset-0 z-[60] grid place-items-center bg-black/70 p-4" onClick={() => close(false)}>
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-title"
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-sm rounded-2xl border border-white/10 bg-wood-900 p-6 text-center shadow-2xl"
        >
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-red-500/15 text-red-400">
            <TriangleAlert size={28} />
          </span>
          <h2 id="confirm-title" className="mt-4 text-lg font-bold">{opts.title}</h2>
          {opts.message && <p className="mt-2 text-sm leading-7 text-white/70">{opts.message}</p>}
          <div className="mt-6 flex gap-3">
            <button
              autoFocus
              onClick={() => close(false)}
              className="flex-1 rounded-full border border-white/20 py-2.5 text-sm font-semibold hover:bg-white/10"
            >
              {t("إلغاء", "Cancel")}
            </button>
            <button
              onClick={() => close(true)}
              className="flex-1 rounded-full bg-red-600 py-2.5 text-sm font-bold hover:bg-red-500"
            >
              {opts.confirmLabel ?? t("تأكيد", "Confirm")}
            </button>
          </div>
        </div>
      </div>,
      document.body,
    );

  return { confirm, dialog };
}