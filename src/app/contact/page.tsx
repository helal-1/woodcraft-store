"use client";

import { useState } from "react";
import { useT } from "@/components/providers/LanguageProvider";
import SectionTitle from "@/components/shared/SectionTitle";
import { createClient } from "@/lib/supabase/client";

export default function ContactPage() {
  const t = useT();
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const field = "w-full rounded-lg border border-white/15 bg-white/5 px-3 py-3 outline-none focus:border-gold";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    setStatus("sending");

    const { error } = await createClient().from("messages").insert({
      name: String(form.get("name")),
      phone: String(form.get("phone")),
      message: String(form.get("message")),
    });

    if (error) return setStatus("error");
    formEl.reset();
    setStatus("sent");
  }

  return (
    <section className="wood-bg min-h-[calc(100vh-4rem)] px-4 py-10">
      <SectionTitle title={t("تواصل معنا", "Contact Us")} subtitle={t("يسعدنا نسمع منك", "We would love to hear from you")} />
      <form onSubmit={onSubmit} className="mx-auto mt-8 max-w-lg space-y-4">
        <input name="name" required maxLength={100} placeholder={t("الاسم", "Name")} className={field} />
        <input name="phone" type="tel" required maxLength={30} placeholder={t("رقم الموبايل", "Phone")} className={field} />
        <textarea name="message" required maxLength={2000} rows={5} placeholder={t("رسالتك", "Your message")} className={field} />
        <button disabled={status === "sending"} className="btn-gold w-full disabled:opacity-60">
          {status === "sending" ? "..." : t("إرسال", "Send")}
        </button>
        {status === "sent" && <p role="status" className="text-center text-sm text-gold">{t("تم إرسال رسالتك، شكراً لك", "Message sent, thank you")}</p>}
        {status === "error" && <p role="alert" className="text-center text-sm text-red-400">{t("حصلت مشكلة، حاول مرة تانية", "Something went wrong, please try again")}</p>}
      </form>
    </section>
  );
}