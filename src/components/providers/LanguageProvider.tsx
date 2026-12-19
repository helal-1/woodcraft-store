"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

type Locale = "en" | "ar";

type LanguageContextType = {
  locale: Locale;
  direction: "ltr" | "rtl";
  toggleLanguage: () => void;
};

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>("ar");

  useEffect(() => {
    const savedLocale = localStorage.getItem("woodcraft-locale");

    if (savedLocale === "ar" || savedLocale === "en") {
      setLocale(savedLocale);
    }
  }, []);

  const direction = locale === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = direction;
  }, [locale, direction]);

  const toggleLanguage = () => {
    const next = locale === "en" ? "ar" : "en";
    localStorage.setItem("woodcraft-locale", next);
    setLocale(next);
  };

  return (
    <LanguageContext.Provider
      value={{ locale, direction, toggleLanguage }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

// t("عربي", "English") بيرجع النص حسب اللغة الحالية
export function useT() {
  const { locale } = useLanguage();
  return (ar: string, en: string) => (locale === "ar" ? ar : en);
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }

  return context;
}