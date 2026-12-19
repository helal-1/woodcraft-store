"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ClipboardList, LayoutDashboard, LogOut } from "lucide-react";
import { useT } from "@/components/providers/LanguageProvider";
import LoginModal from "@/components/auth/LoginModal";
import SectionTitle from "@/components/shared/SectionTitle";
import { createClient } from "@/lib/supabase/client";

export default function AccountPage() {
  const t = useT();
  const router = useRouter();
  const [state, setState] = useState<"loading" | "guest" | "ready">("loading");
  const [userId, setUserId] = useState("");
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [login, setLogin] = useState(false);

  const load = useCallback(async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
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
    router.push("/");
    router.refresh();
  }

  const input = "w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2.5 text-sm outline-none focus:border-gold";

  return (
    <section className="wood-bg min-h-[calc(100vh-4rem)] px-4 py-10">
      <SectionTitle title={t("حسابي", "My account")} subtitle={t("بياناتك وطلباتك", "Your details and orders")} />

      <div className="mx-auto mt-8 max-w-lg space-y-4">
        {state === "loading" && <p className="text-center text-white/60">{t("جاري التحميل...", "Loading...")}</p>}

        {state === "guest" && (
          <div className="panel p-8 text-center">
            <p className="text-muted">{t("سجّل الدخول للوصول لحسابك", "Sign in to access your account")}</p>
            <button onClick={() => setLogin(true)} className="btn-gold mt-4">{t("تسجيل الدخول", "Sign in")}</button>
          </div>
        )}

        {state === "ready" && (
          <>
            <form onSubmit={save} className="panel space-y-3 p-5">
              <label className="block">
                <span className="mb-1.5 block text-xs text-white/70">{t("الاسم", "Name")}</span>
                <input required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} className={input} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs text-white/70">{t("رقم الموبايل", "Phone")}</span>
                <input type="tel" maxLength={30} dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} className={`${input} text-start`} />
              </label>
              <button disabled={saving} className="btn-gold w-full disabled:opacity-60">{saving ? "..." : t("حفظ", "Save")}</button>
              {status && <p role={status.ok ? "status" : "alert"} className={`text-center text-sm ${status.ok ? "text-gold" : "text-red-400"}`}>{status.text}</p>}
            </form>

            <Link href="/account/orders" className="panel flex items-center gap-3 p-4 font-semibold hover:border-gold/50">
              <ClipboardList size={20} className="text-gold" /> {t("طلباتي", "My orders")}
            </Link>
            {role === "admin" && (
              <Link href="/admin" className="panel flex items-center gap-3 p-4 font-semibold hover:border-gold/50">
                <LayoutDashboard size={20} className="text-gold" /> {t("لوحة التحكم", "Dashboard")}
              </Link>
            )}
            <button onClick={logout} className="panel flex w-full items-center gap-3 p-4 font-semibold hover:border-red-500/50">
              <LogOut size={20} className="text-red-400" /> {t("تسجيل الخروج", "Log out")}
            </button>
          </>
        )}
      </div>

      {login && (
        <LoginModal
          onClose={() => {
            setLogin(false);
            load();
          }}
        />
      )}
    </section>
  );
}