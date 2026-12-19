"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCheck, ClipboardList, Mail, Trash2, UserPlus } from "lucide-react";
import { useLanguage, useT } from "@/components/providers/LanguageProvider";
import { createClient } from "@/lib/supabase/client";

type Notification = {
  id: number;
  type: "order" | "message" | "customer";
  title_ar: string;
  title_en: string;
  link: string | null;
  is_read: boolean;
  created_at: string;
};

const icons = { order: ClipboardList, message: Mail, customer: UserPlus };

export default function AdminNotificationsPage() {
  const t = useT();
  const { locale } = useLanguage();
  const [rows, setRows] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const { data } = await createClient()
      .from("notifications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    setRows((data as Notification[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const changed = () => {
    window.dispatchEvent(new Event("notifications-changed"));
    load();
  };

  async function markRead(id: number) {
    await createClient().from("notifications").update({ is_read: true }).eq("id", id);
    changed();
  }

  async function markAllRead() {
    await createClient().from("notifications").update({ is_read: true }).eq("is_read", false);
    changed();
  }

  async function remove(id: number) {
    await createClient().from("notifications").delete().eq("id", id);
    changed();
  }

  const unread = rows.filter((r) => !r.is_read).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t("الإشعارات", "Notifications")}</h1>
        {unread > 0 && (
          <button onClick={markAllRead} className="flex items-center gap-2 rounded-full border border-gold/40 px-4 py-2 text-sm hover:bg-gold/10">
            <CheckCheck size={16} /> {t("تمييز الكل كمقروء", "Mark all as read")}
          </button>
        )}
      </div>

      {loading && <p className="text-white/60">{t("جاري التحميل...", "Loading...")}</p>}
      {!loading && rows.length === 0 && <p className="panel p-8 text-center text-muted">{t("لا توجد إشعارات", "No notifications")}</p>}

      <ul className="space-y-2">
        {rows.map((n) => {
          const Icon = icons[n.type];
          return (
            <li key={n.id} className={`panel flex items-center gap-2 pe-2 ${n.is_read ? "opacity-60" : "border-gold/50"}`}>
              <Link href={n.link ?? "/admin"} onClick={() => !n.is_read && markRead(n.id)} className="flex flex-1 items-center gap-3 p-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gold/15 text-gold"><Icon size={18} /></span>
                <span>
                  <span className="block text-sm font-bold">{t(n.title_ar, n.title_en)}</span>
                  <span className="block text-xs text-white/50">{new Date(n.created_at).toLocaleString(locale === "ar" ? "ar-EG" : "en-GB")}</span>
                </span>
              </Link>
              <button onClick={() => remove(n.id)} aria-label={t("حذف", "Delete")} className="rounded-lg bg-white/10 p-2 hover:bg-red-600"><Trash2 size={15} /></button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}