"use client";

import { useState } from "react";
import Image from "next/image";
import { CheckCircle2, Mail, MessageCircle, Phone, Send } from "lucide-react";
import { useT } from "@/components/providers/LanguageProvider";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { createClient } from "@/lib/supabase/client";

export default function ContactPage() {
  const t = useT();
  const { email, phone, whatsapp } = useSiteSettings();
  const waNumber = whatsapp.replace(/\D/g, "");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const field = "mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3.5 text-base outline-none transition focus:border-gold focus:bg-gold/5 focus:ring-4 focus:ring-gold/15";
  const topics = [t("مطبخ", "Kitchen"), t("غرفة نوم", "Bedroom"), t("أبواب", "Doors"), t("ديكور", "Decor"), t("حاجة تانية", "Something else")];
  const contact = "flex items-center gap-3 rounded-xl border border-white/20 bg-black/40 px-4 py-3 text-sm text-white backdrop-blur transition hover:border-gold";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    setStatus("sending");

    const { error } = await createClient().from("messages").insert({
      name: String(form.get("name")),
      phone: String(form.get("phone")),
      message: `[${form.get("topic")}] ${form.get("message")}`,
    });

    if (error) return setStatus("error");
    formEl.reset();
    setStatus("sent");
  }

  return (
    <section className="wood-bg min-h-[calc(100vh-4rem)] px-4 py-10 md:py-16">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl border border-border bg-wood-950 shadow-2xl lg:grid-cols-[5fr_7fr]">
        <aside className="relative isolate flex min-h-96 flex-col justify-end p-6 md:p-10">
          <Image src="/design/carpenter.jpg" alt="" fill priority sizes="(min-width: 1024px) 40vw, 100vw" className="-z-20 object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/60 to-black/10" />

          <h1 className="text-4xl font-black leading-tight text-white md:text-5xl">{t("احكيلنا عن فكرتك", "Tell us your idea")}</h1>
          <p className="mt-3 max-w-sm leading-8 text-white/80">{t("قولنا محتاج إيه والمقاسات لو عندك، وهنرد عليك بتصميم وسعر واضح.", "Tell us what you need, with measurements if you have them, and we'll reply with a clear design and price.")}</p>

          <div className="mt-6 space-y-3">
            {waNumber && (
              <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noopener noreferrer" className={contact}>
                <MessageCircle size={20} className="text-gold" aria-hidden />
                {t("كلمنا على واتساب", "Chat on WhatsApp")}
              </a>
            )}
            {phone && (
              <a href={`tel:${phone.replace(/\s/g, "")}`} className={contact}>
                <Phone size={20} className="text-gold" aria-hidden />
                <span dir="ltr">{phone}</span>
              </a>
            )}
            <a href={`mailto:${email}`} className={contact}>
              <Mail size={20} className="text-gold" aria-hidden />
              <span dir="ltr" className="break-all">{email}</span>
            </a>
          </div>
        </aside>

        <div className="p-6 md:p-10">
          {status === "sent" ? (
            <div role="status" className="grid h-full min-h-96 place-content-center justify-items-center gap-4 text-center">
              <CheckCircle2 size={64} strokeWidth={1.25} className="text-gold" aria-hidden />
              <p className="text-2xl font-bold">{t("تم إرسال رسالتك، شكراً لك", "Message sent, thank you")}</p>
              <button type="button" onClick={() => setStatus("idle")} className="text-sm text-gold underline underline-offset-4">
                {t("ابعت رسالة تانية", "Send another message")}
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-6">
              <fieldset>
                <legend className="text-lg font-bold text-gold-light">{t("محتاج إيه؟", "What do you need?")}</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {topics.map((topic, i) => (
                    <label key={topic} className="cursor-pointer">
                      <input type="radio" name="topic" value={topic} defaultChecked={i === 0} className="peer sr-only" />
                      <span className="block rounded-full border border-white/15 px-5 py-2.5 text-sm transition hover:border-gold/60 peer-checked:border-gold peer-checked:bg-gold peer-checked:font-bold peer-checked:text-wood-950 peer-focus-visible:ring-4 peer-focus-visible:ring-gold/40">
                        {topic}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium">
                  {t("الاسم", "Name")}
                  <input name="name" autoComplete="name" required maxLength={100} className={field} />
                </label>
                <label className="block text-sm font-medium">
                  {t("رقم الموبايل", "Phone")}
                  <input name="phone" type="tel" autoComplete="tel" dir="ltr" required maxLength={30} className={`${field} rtl:text-right`} />
                </label>
              </div>

              <label className="block text-sm font-medium">
                {t("رسالتك", "Your message")}
                <textarea name="message" required maxLength={1900} rows={6} placeholder={t("مثلاً: مطبخ على شكل L، المساحة 3×4 متر", "e.g. L-shaped kitchen, 3×4 m room")} className={`${field} resize-none`} />
              </label>

              <button disabled={status === "sending"} className="btn-gold flex w-full items-center justify-center gap-2 disabled:opacity-60">
                <Send size={18} className="rtl:-scale-x-100" aria-hidden />
                {status === "sending" ? t("جاري الإرسال...", "Sending...") : t("إرسال", "Send")}
              </button>
              {status === "error" && <p role="alert" className="text-center text-sm text-red-400">{t("حصلت مشكلة، حاول مرة تانية", "Something went wrong, please try again")}</p>}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}