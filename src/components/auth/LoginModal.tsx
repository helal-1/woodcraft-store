"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Lock, Mail, Phone, User, X } from "lucide-react";
import { useT } from "@/components/providers/LanguageProvider";
import { createClient } from "@/lib/supabase/client";

export default function LoginModal({ onClose }: { onClose: () => void }) {
  const t = useT();
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    const fullName = String(form.get("name") ?? "");
        const phone = String(form.get("phone") ?? "");

    setLoading(true);
    setError("");
    setInfo("");
    const supabase = createClient();

    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
               options: { data: { full_name: fullName, phone } },
      });
      setLoading(false);
      if (error) return setError(error.message);
      if (!data.session) {
        return setInfo(t("تم إنشاء الحساب، افتح بريدك لتأكيده ثم سجّل الدخول", "Account created. Check your email to confirm, then sign in."));
      }
      router.refresh();
      return onClose();
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      setLoading(false);
      return setError(t("البريد أو كلمة المرور غير صحيحة", "Invalid email or password"));
    }

    const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
    setLoading(false);
    onClose();
    if (profile?.role === "admin") router.push("/admin");
    router.refresh();
  }

  const field = "flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2.5";
  const input = "w-full bg-transparent text-sm outline-none";

  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={t("تسجيل الدخول", "Sign in")} onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-xs rounded-2xl bg-wood-900 p-6 text-center shadow-2xl">
        <button onClick={onClose} aria-label={t("إغلاق", "Close")} className="absolute left-3 top-3"><X size={18} /></button>
        <Image src="/design/logo.jpg" alt="" width={56} height={47} className="mx-auto mix-blend-lighten" />
        <h2 className="mt-2 text-xl font-bold">
          {mode === "login" ? t("تسجيل الدخول", "Sign in") : t("إنشاء حساب", "Create account")}
        </h2>
        <p className="text-sm text-white/70">{t("مرحباً بك مجدداً", "Welcome back")}</p>

        <form className="mt-5 space-y-3" onSubmit={onSubmit}>
          {mode === "signup" && (
            <>
              <label className={field}>
                <input name="name" required placeholder={t("الاسم", "Name")} className={input} />
                <User size={16} />
              </label>
              <label className={field}>
                <input name="phone" type="tel" required maxLength={30} placeholder={t("رقم الموبايل", "Phone")} className={input} />
                <Phone size={16} />
              </label>
            </>
          )}
          <label className={field}>
            <input name="email" type="email" required placeholder={t("البريد الإلكتروني", "Email")} className={input} />
            <Mail size={16} />
          </label>
          <label className={field}>
            <input name="password" type="password" required minLength={6} placeholder={t("كلمة المرور", "Password")} className={input} />
            <Lock size={16} />
          </label>

          {error && <p role="alert" className="text-xs text-red-400">{error}</p>}
          {info && <p role="status" className="text-xs text-gold">{info}</p>}

          <button disabled={loading} className="btn-gold w-full !rounded-lg disabled:opacity-60">
            {loading ? "..." : mode === "login" ? t("دخول", "Log in") : t("إنشاء حساب", "Sign up")}
          </button>
        </form>

        <p className="mt-4 text-xs">
          {mode === "login" ? t("ليس لديك حساب؟", "No account?") : t("لديك حساب بالفعل؟", "Already have an account?")}{" "}
          <button type="button" className="text-gold" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); setInfo(""); }}>
            {mode === "login" ? t("إنشاء حساب", "Sign up") : t("تسجيل الدخول", "Sign in")}
          </button>
        </p>
      </div>
    </div>,
    document.body,
  );
}