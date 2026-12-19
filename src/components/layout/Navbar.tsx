"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Search, UserRound, X } from "lucide-react";
import Logo from "@/components/shared/Logo";
import LoginModal from "@/components/auth/LoginModal";
import { navLinks } from "@/config/site";
import { useLanguage, useT } from "@/components/providers/LanguageProvider";
import { createClient } from "@/lib/supabase/client";

export default function Navbar() {
  const path = usePathname();
  const router = useRouter();
  const t = useT();
  const { locale, direction, toggleLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const [login, setLogin] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setLoggedIn(!!data.user));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => setLoggedIn(!!session));
    return () => subscription.unsubscribe();
  }, []);

  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  const links = navLinks.map(({ href, ar, en }) => (
    <Link
      key={href}
      href={href}
      onClick={() => setOpen(false)}
      className={`border-b-2 px-2 py-2 text-sm font-semibold transition-colors ${
        active(href) ? "border-gold text-gold-light" : "border-transparent hover:text-gold"
      }`}
    >
      {t(ar, en)}
    </Link>
  ));

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-wood-950/90 backdrop-blur">
      <div dir="ltr" className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Logo />
        <nav dir={direction} className="hidden gap-6 lg:flex">{links}</nav>
        <div className="flex items-center gap-4">
          <Link href="/shop" aria-label={t("بحث", "Search")}><Search size={20} /></Link>
          <button onClick={toggleLanguage} className="rounded-full border border-border px-3 py-1 text-xs font-bold hover:bg-secondary">
            {locale === "ar" ? "EN" : "عربي"}
          </button>
          <button
            onClick={() => (loggedIn ? router.push("/account") : setLogin(true))}
            aria-label={loggedIn ? t("حسابي", "My account") : t("تسجيل الدخول", "Sign in")}
            className={loggedIn ? "text-gold" : ""}
          >
            <UserRound size={20} />
          </button>
          <button onClick={() => setOpen(!open)} aria-label={t("القائمة", "Menu")} aria-expanded={open} className="lg:hidden">
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {open && <nav className="flex flex-col items-start gap-1 px-4 pb-4 lg:hidden">{links}</nav>}
      {login && <LoginModal onClose={() => setLogin(false)} />}
    </header>
  );
}