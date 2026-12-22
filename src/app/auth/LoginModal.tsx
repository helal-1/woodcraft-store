"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { KeyRound, Lock, Mail, Phone, User, X } from "lucide-react";
import { useT } from "@/components/providers/LanguageProvider";
import { createClient } from "@/lib/supabase/client";

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3A12 12 0 1 1 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7A20 20 0 1 0 44 24c0-1.3-.1-2.7-.4-3.9z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8A12 12 0 0 1 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7A20 20 0 0 0 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A12 12 0 0 1 12.7 28l-6.5 5A20 20 0 0 0 24 44z" />
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.7-.4-3.9z" />
    </svg>
  );
}

export default function LoginModal({ onClose }: { onClose: () => void }) {
  const t = useT();
  const router = useRouter();
  const path = usePathname();
  const [mode, setMode] = useState<"login" | "signup" | "verify">("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [pendingEmail, setPendingEmail] = useState("");
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  const generic = t("حصلت مشكلة، حاول تاني", "Something went wrong, try again");

  async function finish(userId: string) {
    const supabase = createClient();
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", userId).single();
    onClose();
    if (profile?.role === "admin") router.push("/admin");
    router.refresh();
  }

async function google() {
  setError("");
  document.cookie = `auth_next=${encodeURIComponent(path)}; path=/; max-age=600; samesite=lax`;
  const { error } = await createClient().auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${window.location.origin}/auth/callback` },
  });
  if (error) setError(generic);
}

  async function sendCode(email: string) {
    const { error } = await createClient().auth.resend({ type: "signup", email });
    if (!error) setCooldown(60);
    return !error;
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setLoading(true);
    setError("");
    setInfo("");
    const supabase = createClient();

    if (mode === "verify") {
      const { data, error } = await supabase.auth.verifyOtp({
        email: pendingEmail,
        token: String(form.get("code") ?? "").trim(),
        type: "email",
      });
      if (error || !data.user) {
        setLoading(false);
        return setError(t("الكود غير صحيح أو انتهت صلاحيته", "The code is wrong or has expired"));
      }
      await finish(data.user.id);
      return setLoading(false);
    }

    const email = String(form.get("email"));
    const password = String(form.get("password"));

    if (mode === "signup") {
      const fullName = String(form.get("name") ?? "");
      const phone = String(form.get("phone") ?? "");
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName, phone } },
      });
      setLoading(false);
      if (error) return setError(error.message);
      // An empty identities list means the email is already registered
      if (data.user?.identities?.length === 0) return setError(t("الإيميل ده مسجل قبل كده", "This email is already registered"));
      if (data.session) {
        router.refresh();
        return onClose();
      }
      setPendingEmail(email);
      setCooldown(60);
      return setMode("verify");
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      // The account exists but its email was never verified: send a fresh code
      if (error?.message.toLowerCase().includes("not confirmed")) {
        const sent = await sendCode(email);
        setLoading(false);
        if (!sent) return setError(generic);
        setPendingEmail(email);
        return setMode("verify");
      }
      setLoading(false);
      return setError(t("البريد أو كلمة المرور غير صحيحة", "Invalid email or password"));
    }

    await finish(data.user.id);
    setLoading(false);
  }

  const field = "flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2.5";
  const input = "w-full bg-transparent text-sm outline-none";

  const title =
    mode === "login" ? t("تسجيل الدخول", "Sign in") : mode === "signup" ? t("إنشاء حساب", "Create account") : t("تأكيد الإيميل", "Verify your email");

  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92dvh] w-full max-w-xs overflow-y-auto rounded-2xl bg-wood-900 p-6 text-center shadow-2xl">
        <button onClick={onClose} aria-label={t("إغلاق", "Close")} className="absolute left-3 top-3"><X size={18} /></button>
        <Image src="/design/logo.jpg" alt="" width={56} height={47} className="mx-auto mix-blend-lighten" />
        <h2 className="mt-2 text-xl font-bold">{title}</h2>
        <p className="text-sm text-white/70">
          {mode === "verify" ? t("كتبنالك كود من 6 أرقام على", "We sent a 6-digit code to") : t("مرحباً بك مجدداً", "Welcome back")}
        </p>
        {mode === "verify" && <p dir="ltr" className="mt-1 break-all text-sm font-bold text-gold">{pendingEmail}</p>}

        {mode !== "verify" && (
          <>
            <button type="button" onClick={google}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-white py-2.5 text-sm font-bold text-black transition active:scale-95">
              <GoogleIcon /> {t("المتابعة بحساب جوجل", "Continue with Google")}
            </button>
            <div className="mt-4 flex items-center gap-3 text-xs text-white/40">
              <span className="h-px flex-1 bg-white/15" /> {t("أو", "or")} <span className="h-px flex-1 bg-white/15" />
            </div>
          </>
        )}

        <form className="mt-4 space-y-3" onSubmit={onSubmit}>
          {mode === "verify" ? (
            <label className={field}>
              <input name="code" required autoFocus inputMode="numeric" autoComplete="one-time-code" dir="ltr" maxLength={10}
                pattern="[0-9]{6,10}" placeholder="000000" className={`${input} text-center text-lg tracking-[0.4em]`} />
              <KeyRound size={16} />
            </label>
          ) : (
            <>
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
            </>
          )}

          {error && <p role="alert" className="text-xs text-red-400">{error}</p>}
          {info && <p role="status" className="text-xs text-gold">{info}</p>}

          <button disabled={loading} className="btn-gold w-full !rounded-lg disabled:opacity-60">
            {loading ? "..." : mode === "login" ? t("دخول", "Log in") : mode === "signup" ? t("إنشاء حساب", "Sign up") : t("تأكيد", "Verify")}
          </button>
        </form>

        {mode === "verify" ? (
          <p className="mt-4 text-xs">
            <button type="button" disabled={cooldown > 0}
              onClick={async () => {
                setError("");
                setInfo((await sendCode(pendingEmail)) ? t("بعتنالك كود جديد", "A new code was sent") : "");
              }}
              className="text-gold disabled:opacity-50">
              {cooldown > 0 ? `${t("إعادة الإرسال بعد", "Resend in")} ${cooldown}${t("ث", "s")}` : t("إعادة إرسال الكود", "Resend code")}
            </button>
          </p>
        ) : (
          <p className="mt-4 text-xs">
            {mode === "login" ? t("ليس لديك حساب؟", "No account?") : t("لديك حساب بالفعل؟", "Already have an account?")}{" "}
            <button type="button" className="text-gold" onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); setInfo(""); }}>
              {mode === "login" ? t("إنشاء حساب", "Sign up") : t("تسجيل الدخول", "Sign in")}
            </button>
          </p>
        )}
      </div>
    </div>,
    document.body,
  );
}