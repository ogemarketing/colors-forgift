import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { useLang, tagLabels, label } from "@/lib/i18n";
import { customProducts, saveCustomProducts } from "@/lib/store";
import type { Product, Category, Recipient, Vibe, Occasion } from "@/data/products";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Product Admin — Colors" },
      { name: "description", content: "Add and manage Colors handmade products without touching code." },
      { property: "og:title", content: "Product Admin — Colors" },
      { property: "og:description", content: "Manage the Colors catalogue." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

const empty = (): Product => ({
  id: `c${Date.now()}`,
  name: "",
  nameAr: "",
  desc: "",
  descAr: "",
  price: 0,
  images: [],
  cat: "mugs",
  recipients: [],
  vibes: [],
  occasions: [],
  personalizable: true,
  featured: false,
  isNew: true,
  limited: false,
});

function AdminPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [list, setList] = useState<Product[]>([]);
  const [draft, setDraft] = useState<Product>(empty);
  const [imageText, setImageText] = useState("");

  useEffect(() => setList(customProducts()), []);

  const persist = (next: Product[]) => {
    setList(next);
    saveCustomProducts(next);
  };

  const toggleIn = <K extends "recipients" | "vibes" | "occasions">(key: K, v: string) =>
    setDraft((d) => {
      const arr = d[key] as string[];
      const next = arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
      return { ...d, [key]: next };
    });

  const submit = () => {
    if (!draft.name || draft.price <= 0) return;
    const images = imageText.split(/\n|,/).map((s) => s.trim()).filter(Boolean);
    const product: Product = {
      ...draft,
      images,
      recipients: draft.recipients as Recipient[],
      vibes: draft.vibes as Vibe[],
      occasions: draft.occasions as Occasion[],
    };
    persist([...list.filter((p) => p.id !== product.id), product]);
    setDraft(empty());
    setImageText("");
  };

  const field = "mt-1 w-full rounded-2xl border-2 border-ink/15 bg-card px-4 py-2.5 text-sm outline-none focus:border-ink";
  const chip = (on: boolean) =>
    `rounded-full border px-3 py-1 text-xs font-semibold ${on ? "border-ink bg-ink text-cream" : "border-ink/20"}`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="display-huge text-4xl sm:text-5xl">{ar ? "إدارة المنتجات" : "Product admin"}</h1>
      <p className="mt-3 text-ink-soft">
        {ar
          ? "ضيف منتج جديد من غير ما تلمس كود. بيتحفظ على المتصفح ده."
          : "Add products without touching code. Saved in this browser."}
      </p>

      <div className="mt-8 grid gap-4 rounded-3xl border-2 border-ink/10 bg-card p-6 md:grid-cols-2">
        <label className="text-xs font-bold uppercase tracking-wider text-ink-soft">
          Name (EN)
          <input className={field} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
        </label>
        <label className="text-xs font-bold uppercase tracking-wider text-ink-soft">
          الاسم (AR)
          <input className={field} dir="rtl" value={draft.nameAr} onChange={(e) => setDraft({ ...draft, nameAr: e.target.value })} />
        </label>
        <label className="text-xs font-bold uppercase tracking-wider text-ink-soft">
          Description (EN)
          <textarea className={field} rows={3} value={draft.desc} onChange={(e) => setDraft({ ...draft, desc: e.target.value })} />
        </label>
        <label className="text-xs font-bold uppercase tracking-wider text-ink-soft">
          الوصف (AR)
          <textarea className={field} dir="rtl" rows={3} value={draft.descAr} onChange={(e) => setDraft({ ...draft, descAr: e.target.value })} />
        </label>
        <label className="text-xs font-bold uppercase tracking-wider text-ink-soft">
          Price (EGP)
          <input className={field} type="number" min={0} value={draft.price || ""} onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) })} />
        </label>
        <label className="text-xs font-bold uppercase tracking-wider text-ink-soft">
          Category
          <select className={field} value={draft.cat} onChange={(e) => setDraft({ ...draft, cat: e.target.value as Category })}>
            {Object.keys(tagLabels.category).map((c) => (
              <option key={c} value={c}>{label("category", c, lang)}</option>
            ))}
          </select>
        </label>
        <label className="text-xs font-bold uppercase tracking-wider text-ink-soft md:col-span-2">
          Image URLs (one per line)
          <textarea className={field} rows={2} value={imageText} onChange={(e) => setImageText(e.target.value)} />
        </label>

        {(["recipients", "vibes", "occasions"] as const).map((key) => {
          const group = key === "recipients" ? "recipient" : key === "vibes" ? "vibe" : "occasion";
          return (
            <div key={key} className="md:col-span-2">
              <p className="text-xs font-bold uppercase tracking-wider text-ink-soft">{group}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {Object.keys(tagLabels[group]).map((o) => (
                  <button key={o} type="button" onClick={() => toggleIn(key, o)} className={chip((draft[key] as string[]).includes(o))}>
                    {label(group, o, lang)}
                  </button>
                ))}
              </div>
            </div>
          );
        })}

        <div className="flex flex-wrap gap-4 md:col-span-2">
          {(["personalizable", "featured", "isNew", "limited"] as const).map((k) => (
            <label key={k} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={!!draft[k]} onChange={(e) => setDraft({ ...draft, [k]: e.target.checked })} />
              {k}
            </label>
          ))}
        </div>

        <button onClick={submit} className="rounded-full bg-ink px-6 py-3 text-sm font-bold text-cream md:col-span-2">
          {ar ? "حفظ المنتج" : "Save product"}
        </button>
      </div>

      <h2 className="mt-12 font-display text-2xl">{ar ? "المنتجات المضافة" : "Added products"} ({list.length})</h2>
      <ul className="mt-4 divide-y divide-ink/10 rounded-3xl border-2 border-ink/10">
        {list.length === 0 && <li className="p-6 text-sm text-ink-soft">{ar ? "لسه مفيش." : "None yet."}</li>}
        {list.map((p) => (
          <li key={p.id} className="flex items-center gap-4 p-4">
            {p.images[0] && <img src={p.images[0]} alt="" className="h-12 w-12 rounded-xl object-cover" />}
            <div className="flex-1">
              <p className="font-semibold">{p.name}</p>
              <p className="text-xs text-ink-soft">{p.price} EGP · {label("category", p.cat, lang)}</p>
            </div>
            <button onClick={() => persist(list.filter((x) => x.id !== p.id))} aria-label="Delete" className="rounded-full p-2 text-orange hover:bg-ink/5">
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
