import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { useLang, label, tagLabels } from "@/lib/i18n";
import { waLink } from "@/data/site";
import { ButterflyField } from "@/components/Butterfly";

export const Route = createFileRoute("/custom")({
  head: () => ({
    meta: [
      { title: "Custom Handmade Gifts — You Describe Them, We Make It | Colors" },
      {
        name: "description",
        content:
          "Tell us about them — their colour, their cat, the joke only you two get — and we'll handmake a one-of-a-kind gift in Egypt.",
      },
      { property: "og:title", content: "Custom Handmade Gifts — Colors" },
      { property: "og:description", content: "You describe them. We make the gift. WhatsApp-based custom orders." },
    ],
  }),
  component: CustomPage,
});

function CustomPage() {
  const { t, lang } = useLang();
  const ar = lang === "ar";
  const [form, setForm] = useState({
    name: "",
    looking: "",
    recipient: "",
    occasion: "",
    budget: "",
    message: "",
  });

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const text = ar
    ? `أهلاً Colors! 🦋
الاسم: ${form.name}
بدور على: ${form.looking}
الهدية لـ: ${form.recipient}
المناسبة: ${form.occasion}
الميزانية: ${form.budget}
تفاصيل: ${form.message}`
    : `Hi Colors! 🦋
Name: ${form.name}
Looking for: ${form.looking}
Gift for: ${form.recipient}
Occasion: ${form.occasion}
Budget: ${form.budget}
Details: ${form.message}`;

  const field =
    "mt-1.5 w-full rounded-2xl border-2 border-ink/15 bg-card px-4 py-3 outline-none transition-colors focus:border-ink";

  return (
    <div>
      <section className="relative overflow-hidden bg-orange py-20 text-white">
        <ButterflyField count={6} />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-white/80">{t("nav.custom")}</p>
          <h1 className="mt-3 display-huge text-4xl uppercase leading-[0.95] sm:text-6xl">{t("s.custom")}</h1>
          <p className="mx-auto mt-4 max-w-xl text-white/85">{t("s.customSub")}</p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="rounded-[2rem] border-2 border-ink bg-card p-6 sm:p-10">
          <h2 className="display-huge text-2xl sm:text-3xl">{t("s.contact")}</h2>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-semibold">
              {t("f.name")}
              <input className={field} value={form.name} onChange={set("name")} />
            </label>
            <label className="text-sm font-semibold">
              {t("f.looking")}
              <input className={field} value={form.looking} onChange={set("looking")} />
            </label>
            <label className="text-sm font-semibold">
              {t("f.recipient")}
              <select className={field} value={form.recipient} onChange={set("recipient")}>
                <option value="">—</option>
                {Object.keys(tagLabels.recipient).map((k) => (
                  <option key={k} value={label("recipient", k, lang)}>
                    {label("recipient", k, lang)}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold">
              {t("f.occasion")}
              <select className={field} value={form.occasion} onChange={set("occasion")}>
                <option value="">—</option>
                {Object.keys(tagLabels.occasion).map((k) => (
                  <option key={k} value={label("occasion", k, lang)}>
                    {label("occasion", k, lang)}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold sm:col-span-2">
              {t("f.budget")}
              <select className={field} value={form.budget} onChange={set("budget")}>
                <option value="">—</option>
                {Object.keys(tagLabels.budget).map((k) => (
                  <option key={k} value={label("budget", k, lang)}>
                    {label("budget", k, lang)}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold sm:col-span-2">
              {t("f.message")}
              <textarea rows={4} className={field} value={form.message} onChange={set("message")} />
            </label>
          </div>

          <a
            href={waLink(text)}
            target="_blank"
            rel="noreferrer"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 font-bold text-cream transition-transform hover:-translate-y-0.5"
          >
            <MessageCircle className="h-4 w-4" /> {t("f.send")}
          </a>
        </div>
      </section>
    </div>
  );
}
