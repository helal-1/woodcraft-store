"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ClipboardList, LayoutDashboard, LogOut, X } from "lucide-react";
import { useT } from "@/components/providers/LanguageProvider";
import LoginModal from "@/components/auth/LoginModal";
import { createClient } from "@/lib/supabase/client";

export default function AccountModal({ onClose }: { onClose: () => void }) {
  const t = useT();
  const router = useRouter();
  const [state, setState] = useState<"loading" | "guest" | "ready">("loading");
  const [userId, setUserId] = useState("");
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return setState("guest");

    const { data } = await supabase.from("profiles").select("full_name, phone, role").eq("id", user.id).single();
    setUserId(user.id);
    setName(data?.full_name ?? "");
    setPhone(data?.phone ?? "");
    setRole(data?.role ?? "");
    setState("ready");
  }, []);

  useEffect(() => {
    load();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [load]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    const { error } = await createClient()
      .from("profiles")
      .update({ full_name: name.trim(), phone: phone.trim() || null })
      .eq("id", userId);
    setSaving(false);
    setStatus(
      error
        ? { ok: false, text: t("تعذر الحفظ، حاول مرة تانية", "Could not save, please try again") }
        : { ok: true, text: t("تم حفظ بياناتك", "Your details were saved") },
    );
  }

  async function logout() {
    await createClient().auth.signOut();
    onClose();
    router.push("/");
    router.refresh();
  }

  if (state === "guest") {
    return createPortal(
      <LoginModal
        onClose={async () => {
          const { data: { user } } = await createClient().auth.getUser();
          if (user) load();
          else onClose();
        }}
      />,
      document.body,
    );
  }

  const input = "mt-1 w-full border-b border-white/15 bg-transparent py-2 text-base outline-none transition focus:border-gold";
  const tile = "flex flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-2 py-4 text-center text-xs font-semibold transition hover:border-gold/60 hover:bg-gold/10";

  return (
    <dialog
      ref={(d) => {
        if (d && !d.open) d.showModal();
      }}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-label={t("حسابي", "My account")}
      data-lenis-prevent
      className="mx-auto mb-0 mt-auto max-h-[92dvh] w-full max-w-full overflow-y-auto rounded-t-[2rem] border border-gold/30 bg-wood-950 p-0 text-white shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm sm:my-auto sm:max-w-md sm:rounded-[2rem]"
    >
      <div>
        <header className="relative overflow-hidden bg-gold/10 px-6 pb-6 pt-10 text-center">
          {/* tree rings */}
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-20">
            {[130, 180, 236, 300, 372].map((size, i) => (
              <span key={size} className="absolute -translate-x-1/2 -translate-y-1/2 rounded-[48%_52%_50%_50%] border border-gold/25" style={{ width: size, height: size * 0.94, rotate: `${i * 37}deg` }} />
            ))}
          </div>

          <button type="button" onClick={onClose} aria-label={t("إغلاق", "Close")} className="absolute end-4 top-4 z-10 grid size-9 place-items-center rounded-full bg-black/40 hover:bg-black/70">
            <X size={18} />
          </button>

          <div className="relative mx-auto grid size-20 place-items-center rounded-full bg-gold text-3xl font-black text-wood-950 ring-8 ring-wood-950">
            {name.trim().charAt(0).toUpperCase() || "…"}
          </div>
          <h2 className="relative mt-5 truncate text-2xl font-bold">
            {state === "loading" ? t("جاري التحميل...", "Loading...") : name || t("أهلاً بيك", "Welcome")}
          </h2>
        </header>

        {state === "ready" && (
          <div className="space-y-6 p-6">
            <nav className={`grid gap-3 ${role === "admin" ? "grid-cols-3" : "grid-cols-2"}`}>
              <Link href="/account/orders" onClick={onClose} className={tile}>
                <ClipboardList size={22} className="text-gold" /> {t("طلباتي", "My orders")}
              </Link>
              {role === "admin" && (
                <Link href="/admin" onClick={onClose} className={tile}>
                  <LayoutDashboard size={22} className="text-gold" /> {t("لوحة التحكم", "Dashboard")}
                </Link>
              )}
              <button type="button" onClick={logout} className={tile}>
                <LogOut size={22} className="text-red-400" /> {t("تسجيل الخروج", "Log out")}
              </button>
            </nav>

            <form onSubmit={save} className="space-y-4">
              <label className="block text-xs text-white/60">
                {t("الاسم", "Name")}
                <input required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} className={`${input} text-white`} />
              </label>
              <label className="block text-xs text-white/60">
                {t("رقم الموبايل", "Phone")}
                <input type="tel" maxLength={30} dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} className={`${input} text-white rtl:text-right`} />
              </label>
              <button disabled={saving} className="btn-gold w-full disabled:opacity-60">{saving ? "..." : t("حفظ", "Save")}</button>
              {status && <p role={status.ok ? "status" : "alert"} className={`text-center text-sm ${status.ok ? "text-gold" : "text-red-400"}`}>{status.text}</p>}
            </form>
          </div>
        )}
      </div>
    </dialog>
  );
}