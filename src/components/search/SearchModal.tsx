"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Loader2, Search, Sparkles, X } from "lucide-react";
import { useLanguage, useT } from "@/components/providers/LanguageProvider";
import { createClient } from "@/lib/supabase/client";

type Product = {
  id: number;
  name_ar: string;
  name_en: string;
  price?: number;
  image_url?: string;
};

const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/[ىئ]/g, "ي")
    .replace(/ؤ/g, "و")
    .trim();

const words = (s: string) => normalize(s).split(/\s+/).map((w) => w.replace(/^ال(?=.{2})/, ""));

function distance(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  return d[a.length][b.length];
}

// Lower is better, Infinity means no match
function score(query: string, p: Product) {
  const names = words(`${p.name_ar} ${p.name_en}`);
  return words(query).reduce((total, q) => {
    const allowed = q.length <= 2 ? 0 : q.length <= 5 ? 1 : 2;
    const best = Math.min(
      ...names.map((n) => {
        if (n.includes(q)) return 0;
        const dist = Math.min(distance(q, n), distance(q, n.slice(0, q.length)));
        return dist <= allowed ? dist : Infinity;
      }),
    );
    return total + best;
  }, 0);
}

export default function SearchModal({ onClose }: { onClose: () => void }) {
  const t = useT();
  const { direction } = useLanguage();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [query, setQuery] = useState("");
  const [ai, setAi] = useState<{ query: string; ids: number[] } | null>(null);

  useEffect(() => {
    createClient()
      .from("products")
      .select("id, name_ar, name_en, price, image_url")
      .eq("is_active", true)
      .then(({ data }) => setProducts((data as Product[]) ?? []));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const q = query.trim();
  const local = q
    ? (products ?? [])
        .map((p) => ({ p, s: score(q, p) }))
        .filter((r) => r.s !== Infinity)
        .sort((a, b) => a.s - b.s)
        .map((r) => r.p)
    : [];
  const needsAi = !!products && q.length >= 3 && local.length === 0;

  useEffect(() => {
    if (!needsAi) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/smart-search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: q }),
          signal: controller.signal,
        });
        const data = await res.json();
        setAi({ query: q, ids: data.ids ?? [] });
      } catch {
        if (!controller.signal.aborted) setAi({ query: q, ids: [] });
      }
    }, 700);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [q, needsAi]);

  const thinking = needsAi && ai?.query !== q;
  const aiResults = needsAi && ai?.query === q ? (products ?? []).filter((p) => ai.ids.includes(p.id)) : [];
  const results = local.length ? local : aiResults;

  return createPortal(
    <div className="fixed inset-0 z-[100] bg-black/70 px-3 pt-16 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("بحث", "Search")}
        dir={direction}
        onClick={(e) => e.stopPropagation()}
        className="panel mx-auto flex max-h-[75dvh] max-w-xl flex-col overflow-hidden rounded-3xl shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-gold/20 px-5 py-4">
          <Search size={20} className="shrink-0 text-gold" />
          <input
            autoFocus
            value={query}
            maxLength={60}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("ابحث عن منتج...", "Search for a product...")}
            className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-white/40"
          />
          <button type="button" onClick={onClose} aria-label={t("إغلاق", "Close")} className="text-white/60 hover:text-gold">
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto p-3">
          {!products && <p className="py-8 text-center text-muted">{t("جاري التحميل...", "Loading...")}</p>}
          {products && !q && (
            <p className="py-8 text-center text-muted">{t("اكتب اسم المنتج اللي بتدور عليه", "Type a product name")}</p>
          )}
          {thinking && (
            <p className="flex items-center justify-center gap-2 py-8 text-gold-light">
              <Loader2 size={18} className="animate-spin" />
              {t("بحاول أفهم قصدك...", "Figuring out what you mean...")}
            </p>
          )}
          {q && products && !thinking && results.length === 0 && (
            <p className="py-8 text-center text-muted">{t("مفيش نتائج مطابقة", "No matching results")}</p>
          )}
          {aiResults.length > 0 && (
            <p className="flex items-center gap-1 px-2 pb-2 text-xs text-gold-light">
              <Sparkles size={14} /> {t("اقتراحات ذكية", "Smart suggestions")}
            </p>
          )}
          {results.map((p) => (
            <Link
              key={p.id}
              href={`/shop?q=${encodeURIComponent(t(p.name_ar, p.name_en))}`}
              onClick={onClose}
              className="flex items-center gap-3 rounded-2xl p-3 transition hover:bg-white/5"
            >
              {p.image_url ? (
                <img src={p.image_url} alt="" className="h-12 w-12 rounded-xl object-cover" />
              ) : (
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold/15 text-gold">
                  <Search size={18} />
                </span>
              )}
              <span className="flex-1 font-bold">{t(p.name_ar, p.name_en)}</span>
              {p.price != null && <span className="text-sm text-gold-light">{p.price} {t("ج.م", "EGP")}</span>}
            </Link>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}