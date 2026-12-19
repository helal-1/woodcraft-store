"use client";

import { useEffect, useState } from "react";
import { useT } from "@/components/providers/LanguageProvider";
import { createClient } from "@/lib/supabase/client";

const fields = [
  { name: "email", ar: "البريد الإلكتروني", en: "Email", type: "email", dir: "ltr" },
  { name: "phone", ar: "رقم الهاتف", en: "Phone", type: "tel", dir: "ltr" },
  { name: "whatsapp", ar: "رقم الواتساب (مثال: 01012345678)", en: "WhatsApp number (e.g. 01012345678)", type: "tel", dir: "ltr" },
  { name: "facebook", ar: "رابط فيسبوك", en: "Facebook URL", type: "url", dir: "ltr" },
  { name: "instagram", ar: "رابط إنستجرام", en: "Instagram URL", type: "url", dir: "ltr" },
  { name: "youtube", ar: "رابط يوتيوب", en: "YouTube URL", type: "url", dir: "ltr" },
] as const;

type Values = Record<(typeof fields)[number]["name"], string>;

const empty: Values = { email: "", phone: "", whatsapp: "", facebook: "", instagram: "", youtube: "" };

export default function AdminSettingsPage() {
  const t = useT();
  const [values, setValues] = useState<Values>(empty);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    createClient()
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .single()
      .then(({ data }) => {
        if (data) {
          setValues({
            email: data.email ?? "",
            phone: data.phone ?? "",
            whatsapp: data.whatsapp ?? "",
            facebook: data.facebook ?? "",
            instagram: data.instagram ?? "",
            youtube: data.youtube ?? "",
          });
        }
        setLoading(false);
      });
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);

    // الحقل الفاضي بيتخزن null
    const payload = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim() || null]));
    const { error } = await createClient().from("site_settings").update(payload).eq("id", 1);
    setSaving(false);

    if (error) {
      const badUrl = error.message.includes("site_settings_urls_http");
      return setStatus({
        ok: false,
        text: badUrl ? t("الروابط لازم تبدأ بـ http:// أو https://", "URLs must start with http:// or https://") : t("تعذر الحفظ، حاول مرة تانية", "Could not save, please try again"),
      });
    }
    setStatus({ ok: true, text: t("تم حفظ الإعدادات", "Settings saved") });
  }

  const input = "w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2.5 text-sm outline-none focus:border-gold";

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t("إعدادات الموقع", "Site settings")}</h1>

      {loading ? (
        <p className="text-white/60">{t("جاري التحميل...", "Loading...")}</p>
      ) : (
        <form onSubmit={onSubmit} className="panel grid max-w-3xl gap-4 p-5 md:grid-cols-2">
          {fields.map((f) => (
            <label key={f.name} className="block">
              <span className="mb-1.5 block text-xs text-white/70">{t(f.ar, f.en)}</span>
              <input
                type={f.type}
                dir={f.dir}
                maxLength={200}
                value={values[f.name]}
                onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
                className={`${input} text-start`}
              />
            </label>
          ))}
          <div className="md:col-span-2">
            <button disabled={saving} className="btn-gold disabled:opacity-60">{saving ? "..." : t("حفظ", "Save")}</button>
            {status && (
              <p role={status.ok ? "status" : "alert"} className={`mt-3 text-sm ${status.ok ? "text-gold" : "text-red-400"}`}>{status.text}</p>
            )}
          </div>
        </form>
      )}
    </div>
  );
}