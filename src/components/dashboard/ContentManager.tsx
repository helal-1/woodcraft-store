"use client";
import { useConfirm } from "@/components/shared/ConfirmDialog";
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Eye, EyeOff, Trash2 } from "lucide-react";
import { useT } from "@/components/providers/LanguageProvider";
import { createClient } from "@/lib/supabase/client";


export type ManagerConfig = {
  table: "products" | "projects";
  titleAr: string;
  titleEn: string;
  arCol: string;
  enCol: string;
  hasPrice?: boolean;
  categories: { id: string; ar: string; en: string }[];
};

type Row = { id: number; category: string; image_url: string | null; is_active: boolean } & Record<string, unknown>;

const BUCKET = "media";
const MARKER = `/storage/v1/object/public/${BUCKET}/`;
const MAX_SIZE = 5 * 1024 * 1024;

export default function ContentManager({ cfg }: { cfg: ManagerConfig }) {
  const t = useT();
    const { confirm, dialog } = useConfirm();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const { data } = await createClient().from(cfg.table).select("*").order("id", { ascending: false });
    setRows((data as Row[]) ?? []);
    setLoading(false);
  }, [cfg.table]);

  useEffect(() => {
    load();
  }, [load]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    const supabase = createClient();
    setError("");
    setSaving(true);

    let imageUrl: string | null = null;
    const file = form.get("image") as File | null;

    if (file && file.size > 0) {
      if (file.size > MAX_SIZE) {
        setSaving(false);
        return setError(t("حجم الصورة أكبر من 5MB", "Image is larger than 5MB"));
      }
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
      const path = `${cfg.table}/${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type });
      if (upErr) {
        setSaving(false);
        return setError(t("فشل رفع الصورة", "Image upload failed") + `: ${upErr.message}`);
      }
      imageUrl = supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
    }

    const price = String(form.get("price") ?? "");
    const payload: Record<string, unknown> = {
      [cfg.arCol]: String(form.get("ar")),
      [cfg.enCol]: String(form.get("en")),
      category: String(form.get("category")),
      image_url: imageUrl,
    };
    if (cfg.hasPrice && price) payload.price = Number(price);

    const { error: insErr } = await supabase.from(cfg.table).insert(payload);
    setSaving(false);
    if (insErr) return setError(insErr.message);

    formEl.reset();
    load();
  }

  async function toggle(row: Row) {
    await createClient().from(cfg.table).update({ is_active: !row.is_active }).eq("id", row.id);
    load();
  }

  async function remove(row: Row) {
        const ok = await confirm({
      title: t("حذف العنصر؟", "Delete this item?"),
      message: t("هيتم الحذف نهائياً ومش هتقدر تتراجع.", "This will be permanently deleted and cannot be undone."),
      confirmLabel: t("حذف", "Delete"),
    });
    if (!ok) return;
    const supabase = createClient();
    await supabase.from(cfg.table).delete().eq("id", row.id);

    // لو الصورة مرفوعة على Supabase امسحها من التخزين كمان
    const url = row.image_url ?? "";
    const i = url.indexOf(MARKER);
    if (i >= 0) await supabase.storage.from(BUCKET).remove([url.slice(i + MARKER.length)]);
    load();
  }

  const input = "w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2.5 text-sm outline-none focus:border-gold";

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">{t(cfg.titleAr, cfg.titleEn)}</h1>

      <form onSubmit={onSubmit} className="panel grid gap-3 p-4 md:grid-cols-2">
        <input name="ar" required maxLength={120} placeholder={t("الاسم بالعربي", "Name (Arabic)")} className={input} />
        <input name="en" required maxLength={120} placeholder={t("الاسم بالإنجليزي", "Name (English)")} className={input} />
        <select name="category" required className={`${input} bg-wood-900`}>
          {cfg.categories.map((c) => (
            <option key={c.id} value={c.id}>{t(c.ar, c.en)}</option>
          ))}
        </select>
        {cfg.hasPrice && <input name="price" type="number" min="0" step="0.01" placeholder={t("السعر (اختياري)", "Price (optional)")} className={input} />}
        <input name="image" type="file" accept="image/jpeg,image/png,image/webp" className={`${input} file:me-3 file:rounded file:border-0 file:bg-gold file:px-3 file:py-1 file:text-wood-950`} />
        <div className="md:col-span-2">
          <button disabled={saving} className="btn-gold disabled:opacity-60">{saving ? "..." : t("إضافة", "Add")}</button>
          {error && <p role="alert" className="mt-2 text-sm text-red-400">{error}</p>}
        </div>
      </form>

      {loading && <p className="text-white/60">{t("جاري التحميل...", "Loading...")}</p>}
      {!loading && rows.length === 0 && <p className="panel p-8 text-center text-muted">{t("لا توجد عناصر بعد", "Nothing here yet")}</p>}

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {rows.map((r) => {
          const cat = cfg.categories.find((c) => c.id === r.category);
          return (
            <li key={r.id} className={`panel overflow-hidden ${r.is_active ? "" : "opacity-50"}`}>
              <div className="relative aspect-[4/3] bg-black/30">
                {r.image_url && <Image src={r.image_url} alt="" fill sizes="25vw" className="object-cover" />}
              </div>
              <div className="flex items-center justify-between gap-2 p-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{t(String(r[cfg.arCol]), String(r[cfg.enCol]))}</p>
                  <p className="text-xs text-white/50">{cat ? t(cat.ar, cat.en) : r.category}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button onClick={() => toggle(r)} aria-label={r.is_active ? t("إخفاء", "Hide") : t("إظهار", "Show")} className="rounded-lg bg-white/10 p-2 hover:bg-gold hover:text-wood-950">
                    {r.is_active ? <Eye size={15} /> : <EyeOff size={15} />}
                  </button>
                  <button onClick={() => remove(r)} aria-label={t("حذف", "Delete")} className="rounded-lg bg-white/10 p-2 hover:bg-red-600"><Trash2 size={15} /></button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {dialog}
    </div>
  );
}