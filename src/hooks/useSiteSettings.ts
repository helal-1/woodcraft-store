"use client";

import { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import { createClient } from "@/lib/supabase/client";

export type SiteSettings = {
  email: string;
  phone: string;
  whatsapp: string;
  facebook: string;
  instagram: string;
  youtube: string;
};

const defaults: SiteSettings = {
  email: siteConfig.email,
  phone: "",
  whatsapp: "",
  facebook: siteConfig.social.facebook,
  instagram: siteConfig.social.instagram,
  youtube: siteConfig.social.youtube,
};

// لا يسمح غير بـ http(s) في أي رابط بيتعرض للزوار
const safeUrl = (v: string | null | undefined, fallback: string) => (v && /^https?:\/\//i.test(v) ? v : fallback);

export function useSiteSettings() {
  const [settings, setSettings] = useState<SiteSettings>(defaults);

  useEffect(() => {
    createClient()
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .single()
      .then(({ data }) => {
        if (!data) return;
        setSettings({
          email: data.email || defaults.email,
          phone: data.phone || "+201092882189",
          whatsapp: data.whatsapp || "+201092882189",
          facebook: safeUrl(data.facebook, "#"),
          instagram: safeUrl(data.instagram, "#"),
          youtube: safeUrl(data.youtube, "#"),
        });
      });
  }, []);

  return settings;
}