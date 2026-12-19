"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail, ShoppingCart, UserPlus } from "lucide-react";
import { useLanguage, useT } from "@/components/providers/LanguageProvider";
import { createClient } from "@/lib/supabase/client";

type Notification = {
  id: number;
  type: "order" | "message" | "customer";
  title_ar: string;
  title_en: string;
  is_read: boolean;
  created_at: string;
};
type Message = { id: number; name: string; message: string; is_read: boolean; created_at: string };

const meta = {
  order: { icon: ShoppingCart, color: "text-indigo-600" },
  message: { icon: Mail, color: "text-sky-600" },
  customer: { icon: UserPlus, color: "text-amber-500" },
};

function useFormatDate() {
  const { locale } = useLanguage();
  return (iso: string) =>
    new Date(iso).toLocaleString(locale === "ar" ? "ar-EG" : "en-GB", { dateStyle: "short", timeStyle: "short" });
}

function useLatestNotifications() {
  const [rows, setRows] = useState<Notification[]>([]);
  useEffect(() => {
    createClient()
      .from("notifications")
      .select("id, type, title_ar, title_en, is_read, created_at")
      .order("created_at", { ascending: false })
      .limit(3)
      .then(({ data }) => setRows((data as Notification[]) ?? []));
  }, []);
  return rows;
}

function Box({ title, href, children }: { title: string; href: string; children: React.ReactNode }) {
  const t = useT();
  return (
    <section className="panel p-3">
      <h2 className="mb-3 text-lg font-bold">{title}</h2>
      <div className="rounded-xl bg-cream p-2 text-wood-950">
        {children}
        <Link href={href} className="flex items-center justify-center gap-2 pb-1 pt-3 font-bold text-wood-700">
          {t("عرض الكل", "View all")} <ArrowLeft size={16} className="ltr:rotate-180" />
        </Link>
      </div>
    </section>
  );
}

export function Notifications() {
  const t = useT();
  const fmt = useFormatDate();
  const rows = useLatestNotifications();

  return (
    <Box title={t("الإشعارات", "Notifications")} href="/admin/notifications">
      {rows.length === 0 && <p className="p-4 text-center text-sm text-black/50">{t("لا توجد إشعارات", "No notifications")}</p>}
      {rows.map((n) => {
        const { icon: Icon, color } = meta[n.type];
        return (
          <div key={n.id} className="flex items-center gap-3 border-b border-black/10 p-2">
            <Icon size={22} className={color} />
            <div>
              <p className={`text-sm ${n.is_read ? "" : "font-bold"}`}>{t(n.title_ar, n.title_en)}</p>
              <p className="text-xs text-black/50">{fmt(n.created_at)}</p>
            </div>
          </div>
        );
      })}
    </Box>
  );
}

export function Messages() {
  const t = useT();
  const fmt = useFormatDate();
  const [rows, setRows] = useState<Message[]>([]);

  useEffect(() => {
    createClient()
      .from("messages")
      .select("id, name, message, is_read, created_at")
      .order("created_at", { ascending: false })
      .limit(3)
      .then(({ data }) => setRows((data as Message[]) ?? []));
  }, []);

  return (
    <Box title={t("الرسائل الواردة", "Inbox")} href="/admin/messages">
      {rows.length === 0 && <p className="p-4 text-center text-sm text-black/50">{t("لا توجد رسائل", "No messages")}</p>}
      {rows.map((m) => (
        <div key={m.id} className="flex items-center gap-3 border-b border-black/10 p-2">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-wood-700 font-bold text-white">{m.name.trim().charAt(0).toUpperCase()}</span>
          <div className="min-w-0 flex-1">
            <p className={`truncate text-sm ${m.is_read ? "" : "font-bold"}`}>{m.name}</p>
            <p className="truncate text-xs">{m.message}</p>
          </div>
          <span className="shrink-0 text-xs text-black/50">{fmt(m.created_at)}</span>
        </div>
      ))}
    </Box>
  );
}

export function ActivityList() {
  const t = useT();
  const fmt = useFormatDate();
  const rows = useLatestNotifications();

  return (
    <ul className="space-y-2">
      {rows.length === 0 && <li className="p-3 text-center text-xs text-white/50">{t("لا يوجد نشاط بعد", "No activity yet")}</li>}
      {rows.map((n) => {
        const { icon: Icon } = meta[n.type];
        return (
          <li key={n.id} className="flex items-center gap-3 rounded-lg bg-white/5 p-3 text-xs">
            <Icon size={16} className="shrink-0" />
            <span className="flex-1 font-semibold">{t(n.title_ar, n.title_en)}</span>
            <span className="shrink-0 text-white/50">{fmt(n.created_at)}</span>
          </li>
        );
      })}
    </ul>
  );
}