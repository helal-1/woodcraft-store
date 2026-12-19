"use client";

import { useSiteSettings } from "@/hooks/useSiteSettings";
import WhatsAppIcon from "@/components/shared/WhatsAppIcon";
import { whatsappLink } from "@/lib/utils/whatsapp";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useT } from "@/components/providers/LanguageProvider";
import { navLinks, siteConfig } from "@/config/site";

export default function Footer() {
  const t = useT();
  const s = useSiteSettings();
  const [year, setYear] = useState(2026);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="border-t border-border bg-wood-950">
      <div className="container-main grid gap-10 py-12 md:grid-cols-3">
        <div>
          <h2 className="text-2xl font-bold">{siteConfig.name}</h2>
          <p className="text-xs text-gold">{siteConfig.tagline}</p>
          <p className="mt-4 max-w-sm text-sm leading-7 text-muted">
            {t("نصنع قطعاً خشبية تجمع بين الإبداع والجودة والتفاصيل الفريدة.", "We create wooden pieces combining creativity, quality and unique details.")}
          </p>
        </div>
        <div>
          <h3 className="mb-4 font-semibold">{t("روابط سريعة", "Quick Links")}</h3>
          <div className="flex flex-col gap-2 text-sm text-muted">
            {navLinks.slice(1).map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-gold">{t(l.ar, l.en)}</Link>
            ))}
          </div>
        </div>
        <div>
          <h3 className="mb-4 font-semibold">{t("تواصل معنا", "Contact Us")}</h3>
          <p className="text-sm leading-7 text-muted">{t("يسعدنا استقبال استفساراتكم وطلباتكم.", "We would love to hear about your ideas and projects.")}</p>
               <p className="mt-3 text-sm text-gold">{s.email}</p>
        {s.phone && <p dir="ltr" className="mt-1 text-start text-sm text-muted">{s.phone}</p>}
        {s.whatsapp && (
          <a href={whatsappLink(s.whatsapp)} target="_blank" rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-2 text-sm text-[#25D366] hover:opacity-80">
            <WhatsAppIcon size={18} /> {t("راسلنا على واتساب", "Chat on WhatsApp")}
          </a>
        )}
        </div>
      </div>
      <p className="border-t border-border py-5 text-center text-xs text-muted">
        © {year} {siteConfig.name}. {t("جميع الحقوق محفوظة.", "All Rights Reserved.")}
      </p>
    </footer>
  );
}