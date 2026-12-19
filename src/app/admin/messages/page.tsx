"use client";
import { useConfirm } from "@/components/shared/ConfirmDialog";
import { useCallback, useEffect, useState } from "react";
import { Check, Trash2 } from "lucide-react";
import { useLanguage, useT } from "@/components/providers/LanguageProvider";
import { createClient } from "@/lib/supabase/client";
import WhatsAppIcon from "@/components/shared/WhatsAppIcon";
import { whatsappLink } from "@/lib/utils/whatsapp";

type Msg = { id: number; name: string; phone: string; message: string; is_read: boolean; created_at: string };

export default function AdminMessagesPage() {
  const t = useT();
    const { confirm, dialog } = useConfirm();
  const { locale } = useLanguage();
  const [rows, setRows] = useState<Msg[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const { data } = await createClient().from("messages").select("*").order("created_at", { ascending: false });
    setRows(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function markRead(id: number) {
    await createClient().from("messages").update({ is_read: true }).eq("id", id);
    load();
  }

  async function remove(id: number) {
       const ok = await confirm({
      title: t("حذف الرسالة؟", "Delete this message?"),
      message: t("هيتم الحذف نهائياً ومش هتقدر تتراجع.", "This will be permanently deleted and cannot be undone."),
      confirmLabel: t("حذف", "Delete"),
    });
    if (!ok) return;
    await createClient().from("messages").delete().eq("id", id);
    load();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t("الرسائل", "Messages")}</h1>

      {loading && <p className="text-white/60">{t("جاري التحميل...", "Loading...")}</p>}
      {!loading && rows.length === 0 && <p className="panel p-8 text-center text-muted">{t("لا توجد رسائل بعد", "No messages yet")}</p>}

      <ul className="space-y-3">
        {rows.map((m) => (
          <li key={m.id} className={`panel p-4 ${m.is_read ? "opacity-70" : "border-gold/50"}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-bold">{m.name} <span className="text-sm font-normal text-white/60" dir="ltr">{m.phone}</span></p>
                <p className="text-xs text-white/50">{new Date(m.created_at).toLocaleString(locale === "ar" ? "ar-EG" : "en-GB")}</p>
              </div>
              <div className="flex gap-2">
                                <a
                  href={whatsappLink(m.phone, t(`مرحباً ${m.name}، بخصوص رسالتك على موقع Helal Wood:`, `Hello ${m.name}, regarding your message on Helal Wood:`))}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => !m.is_read && markRead(m.id)}
                  aria-label={t("مراسلة على واتساب", "Chat on WhatsApp")}
                  className="rounded-lg bg-[#25D366]/15 p-2 text-[#25D366] hover:bg-[#25D366] hover:text-white"
                >
                  <WhatsAppIcon size={16} />
                </a>
                {!m.is_read && (
                  <button onClick={() => markRead(m.id)} aria-label={t("تمت القراءة", "Mark as read")} className="rounded-lg bg-white/10 p-2 hover:bg-gold hover:text-wood-950"><Check size={16} /></button>
                )}
                <button onClick={() => remove(m.id)} aria-label={t("حذف", "Delete")} className="rounded-lg bg-white/10 p-2 hover:bg-red-600"><Trash2 size={16} /></button>
              </div>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-7">{m.message}</p>
          </li>
        ))}
      </ul>
      {dialog}
    </div>
  );
}