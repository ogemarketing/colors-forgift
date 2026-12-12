import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import type { Session } from "@supabase/supabase-js";
import { ImagePlus } from "lucide-react";
import { ArrowUp, Instagram, Link2, Send, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useLang, tagLabels, label } from "@/lib/i18n";
import { useCatalog } from "@/lib/store";
import { allCategories, BUCKET, HERO_SLOTS, publicUrl, refreshCloud, toStoragePath, useCloud } from "@/lib/cloud";
import {
  MONTH_NAMES,
  SEASON_KIND,
  isSeasonActive,
  monthDayOf,
  normalizeSeason,
  seasonWindowLabel,
  useSeasonConfig,
  type SeasonMode,
} from "@/lib/season";
import { ensureFounderBucket, requestFounderAccess } from "@/lib/founder.functions";
import { listFounderInstagramPosts } from "@/lib/instagram.functions";
import { CATEGORIES, IG_BUCKET, type InstaCategory } from "@/lib/instagram-cms";
import { site } from "@/data/site";
import type { Product, Recipient, Vibe, Occasion } from "@/data/products";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Founder dashboard — Colors" },
      { name: "description", content: "Colors founder dashboard." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

const field =
  "mt-1 w-full rounded-2xl border-2 border-ink/15 bg-card px-4 py-2.5 text-sm outline-none focus:border-ink";
const btn = "rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-cream disabled:opacity-50";
const btn2 = "rounded-full border-2 border-ink px-5 py-2.5 text-sm font-bold disabled:opacity-50";
const lbl = "text-xs font-bold uppercase tracking-wider text-ink-soft";

type Gate = "loading" | "out" | "setup" | "denied" | "founder";

function AdminPage() {
  const [gate, setGate] = useState<Gate>("loading");
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    const setupMode = new URLSearchParams(window.location.search).get("setup") === "1";
    let alive = true;
    const evaluate = async (s: Session | null, recovery = false) => {
      if (!alive) return;
      setSession(s);
      if (!s) return setGate("out");
      if (recovery || setupMode) return setGate("setup");
      const { data } = await supabase.rpc("is_founder", { _user_id: s.user.id });
      if (alive) setGate(data ? "founder" : "denied");
    };
    void supabase.auth.getSession().then(({ data }) => evaluate(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === "PASSWORD_RECOVERY") void evaluate(s, true);
      else if (event === "SIGNED_OUT") void evaluate(null);
      else if (event === "SIGNED_IN") setTimeout(() => void evaluate(s), 0);
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      {gate === "loading" && <p className="text-ink-soft">…</p>}
      {gate === "out" && <SignIn />}
      {gate === "setup" && (
        <SetPassword
          onDone={() => {
            window.history.replaceState(null, "", "/admin");
            setGate("founder");
          }}
        />
      )}
      {gate === "denied" && (
        <div>
          <h1 className="display-huge text-3xl">Founder access only</h1>
          <p className="mt-3 text-ink-soft">This account is not the Colors founder account.</p>
          <button className={`${btn2} mt-6`} onClick={() => supabase.auth.signOut()}>
            Sign out
          </button>
        </div>
      )}
      {gate === "founder" && session && <Dashboard />}
    </div>
  );
}

function SignIn() {
  const send = useServerFn(requestFounderAccess);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const login = async () => {
    setBusy(true);
    setMsg("");
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) setMsg("Wrong email or password.");
    setBusy(false);
  };
  const link = async () => {
    setBusy(true);
    await send({ data: { origin: window.location.origin } });
    setMsg(
      "If this is the founder account, a secure link was sent to its email. Open it to set your password.",
    );
    setBusy(false);
  };

  return (
    <div className="mx-auto max-w-md">
      <h1 className="display-huge text-4xl">Founder sign in</h1>
      <label className={`${lbl} mt-6 block`}>
        Email
        <input
          className={field}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="username"
        />
      </label>
      <label className={`${lbl} mt-4 block`}>
        Password
        <input
          className={field}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
        />
      </label>
      <div className="mt-5 flex flex-wrap gap-3">
        <button className={btn} disabled={busy || !email || !password} onClick={login}>
          Sign in
        </button>
        <button className={btn2} disabled={busy} onClick={link}>
          First time or forgot password? Email me a secure link
        </button>
      </div>
      {msg && <p className="mt-4 text-sm text-ink-soft">{msg}</p>}
    </div>
  );
}

function SetPassword({ onDone }: { onDone: () => void }) {
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [msg, setMsg] = useState("");
  const save = async () => {
    if (pw.length < 10) return setMsg("Use at least 10 characters.");
    if (pw !== pw2) return setMsg("The two passwords don't match.");
    const { error } = await supabase.auth.updateUser({ password: pw });
    if (error) return setMsg(error.message);
    onDone();
  };
  return (
    <div className="mx-auto max-w-md">
      <h1 className="display-huge text-4xl">Set your password</h1>
      <p className="mt-3 text-ink-soft">Choose your own password. Only you will know it.</p>
      <label className={`${lbl} mt-6 block`}>
        New password
        <input
          className={field}
          type="password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          autoComplete="new-password"
        />
      </label>
      <label className={`${lbl} mt-4 block`}>
        Repeat it
        <input
          className={field}
          type="password"
          value={pw2}
          onChange={(e) => setPw2(e.target.value)}
          autoComplete="new-password"
        />
      </label>
      <button className={`${btn} mt-5`} onClick={save}>
        Save password
      </button>
      {msg && <p className="mt-4 text-sm text-orange">{msg}</p>}
    </div>
  );
}

type Tab = "products" | "categories" | "hero" | "posts" | "settings" | "season";

function Dashboard() {
  const [tab, setTab] = useState<Tab>("products");
  const tabs: [Tab, string][] = [
    ["products", "Products"],
    ["categories", "Categories"],
    ["hero", "Hero videos"],
    ["posts", "Instagram posts"],
    ["settings", "Site settings"],
    ["season", "Season"],
  ];
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="display-huge text-4xl sm:text-5xl">Founder dashboard</h1>
        <button className={btn2} onClick={() => supabase.auth.signOut()}>
          Sign out
        </button>
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        {tabs.map(([k, n]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`rounded-full border-2 px-5 py-2 text-sm font-bold ${tab === k ? "border-ink bg-ink text-cream" : "border-ink/20"}`}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="mt-8">
        {tab === "products" && <Products />}
        {tab === "categories" && <Categories />}
        {tab === "hero" && <Hero />}
        {tab === "posts" && <InstagramPosts />}
        {tab === "settings" && <SiteSettings />}
        {tab === "season" && <Season />}
      </div>
    </div>
  );
}

/**
 * Arabic-Indic and Persian digits never reach a number input (the browser drops
 * them), so prices are typed into a text field and read back through this.
 */
const latinDigits = (value: string): string =>
  value
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[^\d.]/g, "")
    .replace(/^(\d*\.\d*)\./g, "$1");

/** Phone photos arrive at 2-3 MB; shrink and convert them before upload. */
async function shrinkImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.86));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.webp`, { type: "image/webp" });
  } catch {
    return file;
  }
}

const UPLOAD_TIMEOUT_MS = 90_000;

async function uploadTo(path: string, file: File): Promise<string> {
  const request = supabase.storage.from(BUCKET).upload(path, file, { upsert: true, contentType: file.type });
  const timeout = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error("Upload timed out. Check the connection and try again.")), UPLOAD_TIMEOUT_MS),
  );
  const { error } = await Promise.race([request, timeout]);
  if (!error) return path;
  throw new Error(error.message);
}

/** upload that creates the media bucket on first use */
function useUploader() {
  const ensure = useServerFn(ensureFounderBucket);
  return async (path: string, file: File) => {
    try {
      return await uploadTo(path, file);
    } catch (e) {
      if (!/bucket/i.test(String((e as Error).message))) throw e;
      await ensure();
      return uploadTo(path, file);
    }
  };
}

function Status({ s }: { s: string }) {
  return s ? (
    <p className={`mt-3 text-sm ${s.startsWith("Saved") ? "text-ink-soft" : "text-orange"}`}>{s}</p>
  ) : null;
}

function Products() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const catalog = useCatalog();
  useCloud();
  const upload = useUploader();
  const cats = allCategories();
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [prices, setPrices] = useState<Record<string, string>>({});
  const [photoFiles, setPhotoFiles] = useState<Record<string, File[]>>({});
  const [photoSaving, setPhotoSaving] = useState<Record<string, boolean>>({});
  const photoInputs = useRef<Record<string, HTMLInputElement | null>>({});
  const blank = () => ({
    name: "",
    nameAr: "",
    desc: "",
    descAr: "",
    price: "",
    cat: cats[0]?.key ?? "mugs",
    files: [] as File[],
    recipients: [] as string[],
    vibes: [] as string[],
    occasions: [] as string[],
    personalizable: true,
    featured: false,
    isNew: true,
  });
  const [draft, setDraft] = useState(blank);
  const [formMsg, setFormMsg] = useState<{ kind: "error" | "ok"; text: string } | null>(null);
  const nameRef = useRef<HTMLInputElement | null>(null);
  const priceRef = useRef<HTMLInputElement | null>(null);

  const raw = (p: Product): Product => ({ ...p, images: p.images.map(toStoragePath) });
  const [names, setNames] = useState<Record<string, { en: string; ar: string }>>({});

  const suggestedImageName = (p: Product, file: File, number: number) => {
    const slug = p.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const extension = file.name.match(/\.[a-z0-9]{1,8}$/i)?.[0]?.toLowerCase() ?? ".jpg";
    return `${slug || "colors-product"}-${String(number).padStart(2, "0")}${extension}`;
  };

  const addPhotos = async (p: Product) => {
    const files = photoFiles[p.id] ?? [];
    if (saving || photoSaving[p.id] || files.length === 0) return;
    setPhotoSaving((current) => ({ ...current, [p.id]: true }));
    setStatus("");
    try {
      const newPaths: string[] = [];
      for (const [index, file] of files.entries()) {
        const prepared = await shrinkImage(file);
        const name = suggestedImageName(p, prepared, p.images.length + index + 1);
        newPaths.push(await upload(`products/${p.id}/${name}`, prepared));
      }
      const current = raw(p);
      const updated: Product = { ...current, images: [...current.images, ...newPaths] };
      const { error } = await supabase.from("catalog_products").upsert({
        product_id: p.id,
        data: updated,
        updated_at: new Date().toISOString(),
      });
      if (error) throw new Error(error.message);
      await refreshCloud();
      setPhotoFiles((currentFiles) => {
        const next = { ...currentFiles };
        delete next[p.id];
        return next;
      });
      setStatus(ar ? `اتضافت ${files.length} صورة لـ ${p.name}.` : `${files.length} photo${files.length === 1 ? "" : "s"} added to ${p.name}.`);
    } catch (e) {
      setStatus(`${ar ? "ما اتحفظتش الصور" : "Photos not saved"}: ${(e as Error).message}`);
    } finally {
      setPhotoSaving((current) => ({ ...current, [p.id]: false }));
    }
  };

  /** save a new photo order: the first photo is the one the cards and the
      product page open on, so this is also how she picks the cover */
  const savePhotoOrder = async (p: Product, images: string[], message: string) => {
    if (photoSaving[p.id]) return;
    setPhotoSaving((current) => ({ ...current, [p.id]: true }));
    setStatus("");
    try {
      const { error } = await supabase.from("catalog_products").upsert({
        product_id: p.id,
        data: { ...raw(p), images },
        updated_at: new Date().toISOString(),
      });
      if (error) throw new Error(error.message);
      await refreshCloud();
      setStatus(message);
    } catch (e) {
      setStatus(`${ar ? "ما اتحفظش" : "Not saved"}: ${(e as Error).message}`);
    } finally {
      setPhotoSaving((current) => ({ ...current, [p.id]: false }));
    }
  };

  /** move a photo up the list, or straight to the front as the cover */
  const movePhoto = (p: Product, index: number, to: number) => {
    if (to < 0 || to >= p.images.length || to === index) return;
    const images = raw(p).images.slice();
    const [moved] = images.splice(index, 1);
    if (!moved) return;
    images.splice(to, 0, moved);
    void savePhotoOrder(
      p,
      images,
      to === 0
        ? ar
          ? `اتحفظ: الصورة بقت غلاف ${p.name}.`
          : `Saved: that photo is now the cover of ${p.name}.`
        : ar
          ? `اتحفظ: ترتيب صور ${p.name}.`
          : `Saved: photo order for ${p.name}.`,
    );
  };

  /** take one photo off a product. The file stays in the bucket, so nothing is lost. */
  const removePhoto = (p: Product, index: number) => {
    if (photoSaving[p.id]) return;
    if (!window.confirm(ar ? `تشيلي الصورة رقم ${index + 1} من ${p.name}؟` : `Remove photo ${index + 1} from ${p.name}?`)) return;
    const images = raw(p).images.filter((_, i) => i !== index);
    void savePhotoOrder(
      p,
      images,
      ar ? `اتحفظ: اتحذفت صورة من ${p.name}.` : `Saved: photo removed from ${p.name}.`,
    );
  };

  const saveNames = async (p: Product) => {
    const n = names[p.id];
    if (!n) return;
    const en = n.en.trim();
    const ar = n.ar.trim();
    if (!en || !ar) return setStatus("Both names are required.");
    const { error } = await supabase
      .from("catalog_products")
      .upsert({ product_id: p.id, data: { ...raw(p), name: en, nameAr: ar }, updated_at: new Date().toISOString() });
    if (error) return setStatus(`Not saved: ${error.message}`);
    await refreshCloud();
    setNames((x) => {
      const c = { ...x };
      delete c[p.id];
      return c;
    });
    setStatus(`Saved: names updated (${en} / ${ar}).`);
  };

  const savePrice = async (p: Product) => {
    const price = Number(latinDigits(prices[p.id] ?? ""));
    if (!Number.isFinite(price) || price <= 0) return setStatus("Enter a price above 0.");
    const { error } = await supabase
      .from("catalog_products")
      .upsert({ product_id: p.id, data: { ...raw(p), price }, updated_at: new Date().toISOString() });
    if (error) return setStatus(`Not saved: ${error.message}`);
    await refreshCloud();
    setPrices((x) => {
      const n = { ...x };
      delete n[p.id];
      return n;
    });
    setStatus(`Saved: ${p.name} is now ${price} EGP.`);
  };

  /** the Christmas bow: she marks a piece here, and the bow shows on it for the season */
  const saveXmas = async (p: Product) => {
    const next = p.xmas !== true;
    const { error } = await supabase
      .from("catalog_products")
      .upsert({ product_id: p.id, data: { ...raw(p), xmas: next }, updated_at: new Date().toISOString() });
    if (error) return setStatus(`Not saved: ${error.message}`);
    await refreshCloud();
    setStatus(
      next
        ? ar
          ? `اتحفظ: ${p.name} بقت قطعة كريسماس وهتاخد الفيونكة.`
          : `Saved: ${p.name} is a Christmas piece and wears the bow.`
        : ar
          ? `اتحفظ: ${p.name} مابقتش قطعة كريسماس.`
          : `Saved: ${p.name} is no longer a Christmas piece.`,
    );
  };

  const hide = async (p: Product) => {
    if (!window.confirm(`Hide "${p.name}" from the site?`)) return;
    const { error } = await supabase.from("catalog_products").upsert({
      product_id: p.id,
      data: raw(p),
      is_archived: true,
      updated_at: new Date().toISOString(),
    });
    if (error) return setStatus(`Not saved: ${error.message}`);
    await refreshCloud();
    setStatus(`Saved: ${p.name} is hidden.`);
  };

  const add = async () => {
    // one product per click: a second click while the first is saving would
    // upload the photos again and insert a duplicate row
    if (saving) return;
    const price = Number(latinDigits(draft.price));
    if (!draft.name.trim() || !price) {
      const missingName = !draft.name.trim();
      setFormMsg({
        kind: "error",
        text: missingName
          ? ar
            ? "اكتبي اسم المنتج الأول."
            : "Add the product name first."
          : ar
            ? "اكتبي السعر بالأرقام، عربي أو إنجليزي."
            : "Add the price in digits.",
      });
      (missingName ? nameRef : priceRef).current?.focus();
      return;
    }
    setFormMsg(null);
    setSaving(true);
    try {
      const id = `c${Date.now()}`;
      const images: string[] = [];
      for (const f of draft.files) {
        const prepared = await shrinkImage(f);
        images.push(
          await upload(
            `products/${id}/${Date.now()}-${prepared.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`,
            prepared,
          ),
        );
      }
      const product: Product = {
        id,
        name: draft.name,
        nameAr: draft.nameAr || draft.name,
        desc: draft.desc,
        descAr: draft.descAr || draft.desc,
        price,
        images,
        cat: draft.cat,
        recipients: draft.recipients as Recipient[],
        vibes: draft.vibes as Vibe[],
        occasions: draft.occasions as Occasion[],
        personalizable: draft.personalizable,
        featured: draft.featured,
        isNew: draft.isNew,
        /* the date it went up: anything added inside the Christmas window wears
           the bow without her having to mark it */
        addedAt: new Date().toISOString(),
      };
      const { error } = await supabase
        .from("catalog_products")
        .insert({ product_id: id, data: product, sort_order: 0 });
      if (error) throw new Error(error.message);
      await refreshCloud();
      setDraft(blank());
      setStatus(`Saved: ${product.name} added.`);
      setFormMsg({ kind: "ok", text: ar ? `اتضاف: ${product.name}` : `Added: ${product.name}` });
    } catch (e) {
      setStatus(`Not saved: ${(e as Error).message}`);
      setFormMsg({ kind: "error", text: `${ar ? "ما اتحفظش" : "Not saved"}: ${(e as Error).message}` });
    } finally {
      setSaving(false);
    }
  };

  const toggle = (k: "recipients" | "vibes" | "occasions", v: string) =>
    setDraft((d) => ({ ...d, [k]: d[k].includes(v) ? d[k].filter((x) => x !== v) : [...d[k], v] }));
  const chip = (on: boolean) =>
    `rounded-full border px-3 py-1 text-xs font-semibold ${on ? "border-ink bg-ink text-cream" : "border-ink/20"}`;

  return (
    <div>
      <Status s={status} />
      <h2 className="mt-2 font-display text-2xl">Edit prices ({catalog.length} products)</h2>
      <ul className="mt-4 divide-y divide-ink/10 rounded-3xl border-2 border-ink/10">
        {catalog.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-3 p-4">
            {p.images[0] && (
              <img src={p.images[0]} alt="" className="h-12 w-12 rounded-xl object-cover" />
            )}
            <div className="min-w-[10rem] flex-1">
              <p className="font-semibold">{p.name}</p>
              <p className="text-xs text-ink-soft">{label("category", p.cat, lang)}</p>
            </div>
            <input
              className="w-28 rounded-2xl border-2 border-ink/15 bg-card px-3 py-2 text-sm"
              type="text"
              inputMode="numeric"
              value={prices[p.id] ?? String(p.price)}
              onChange={(e) => setPrices({ ...prices, [p.id]: latinDigits(e.target.value) })}
              aria-label={`Price of ${p.name}`}
            />
            <span className="text-xs text-ink-soft">EGP</span>
            <button
              className={btn}
              disabled={prices[p.id] === undefined || Number(latinDigits(prices[p.id] ?? "")) === p.price}
              onClick={() => savePrice(p)}
            >
              Save
            </button>
            <button className={btn2} onClick={() => hide(p)}>
              Hide
            </button>
            <button
              type="button"
              onClick={() => saveXmas(p)}
              aria-pressed={p.xmas === true}
              title={ar ? "الفيونكة بتظهر على قطع الكريسماس بس" : "The bow shows on Christmas pieces only"}
              className={`rounded-full border-2 px-4 py-2 text-sm font-bold ${
                p.xmas === true ? "border-ink bg-ink text-cream" : "border-ink/20"
              }`}
            >
              {p.xmas === true
                ? ar
                  ? "🎀 قطعة كريسماس"
                  : "🎀 Christmas piece"
                : ar
                  ? "خليها قطعة كريسماس"
                  : "Mark as Christmas"}
            </button>
            <div className="flex w-full flex-wrap items-center gap-2 pt-1">
              <input
                className="min-w-[10rem] flex-1 rounded-2xl border-2 border-ink/15 bg-card px-3 py-2 text-sm"
                value={names[p.id]?.en ?? p.name}
                onChange={(e) => setNames({ ...names, [p.id]: { en: e.target.value, ar: names[p.id]?.ar ?? p.nameAr } })}
                aria-label={`English name of ${p.name}`}
                placeholder="Name (EN)"
              />
              <input
                className="min-w-[10rem] flex-1 rounded-2xl border-2 border-ink/15 bg-card px-3 py-2 text-sm"
                dir="rtl"
                value={names[p.id]?.ar ?? p.nameAr}
                onChange={(e) => setNames({ ...names, [p.id]: { en: names[p.id]?.en ?? p.name, ar: e.target.value } })}
                aria-label={`Arabic name of ${p.name}`}
                placeholder="الاسم (AR)"
              />
              <button
                type="button"
                className={btn2}
                onClick={() => setNames({ ...names, [p.id]: { en: names[p.id]?.ar ?? p.nameAr, ar: names[p.id]?.en ?? p.name } })}
              >
                Swap
              </button>
              <button className={btn} disabled={!names[p.id]} onClick={() => saveNames(p)}>
                Save names
              </button>
            </div>
            <details className="w-full border-t border-ink/10 pt-2">
              <summary className="cursor-pointer py-2 text-sm font-bold">
                {ar ? `إدارة الصور (${p.images.length})` : `Manage photos (${p.images.length})`}
              </summary>
              <div className="mt-2">
                <ul className="space-y-2">
                  {p.images.map((image, index) => (
                    <li key={`${image}-${index}`} className="flex items-center gap-3">
                      <img
                        src={image}
                        alt=""
                        className="h-14 w-14 shrink-0 rounded-lg border border-ink/10 object-cover"
                      />
                      <span className="min-w-0 flex-1 text-xs text-ink-soft">
                        {index === 0
                          ? ar
                            ? "الغلاف (أول صورة)"
                            : "Cover (first photo)"
                          : ar
                            ? `صورة ${index + 1}`
                            : `Photo ${index + 1}`}
                      </span>
                      {index > 0 ? (
                        <button
                          type="button"
                          className="rounded-full border-2 border-ink/20 px-3 py-1 text-xs font-bold disabled:opacity-40"
                          disabled={photoSaving[p.id]}
                          onClick={() => movePhoto(p, index, 0)}
                        >
                          {ar ? "غلاف" : "Cover"}
                        </button>
                      ) : null}
                      {index > 0 ? (
                        <button
                          type="button"
                          className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-ink/20 disabled:opacity-40"
                          disabled={photoSaving[p.id]}
                          aria-label={ar ? "قدّم الصورة" : "Move photo earlier"}
                          onClick={() => movePhoto(p, index, index - 1)}
                        >
                          <ArrowUp className="h-4 w-4" aria-hidden="true" />
                        </button>
                      ) : null}
                      {p.images.length > 1 ? (
                        <button
                          type="button"
                          className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-ink/20 text-orange disabled:opacity-40"
                          disabled={photoSaving[p.id]}
                          aria-label={ar ? `تشيلي الصورة ${index + 1}` : `Remove photo ${index + 1}`}
                          onClick={() => removePhoto(p, index)}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      ) : null}
                    </li>
                  ))}
                </ul>
                {p.images.length === 1 ? (
                  <p className="mt-2 text-xs text-ink-soft">
                    {ar
                      ? "لما تضيفي صورة تانية، الزوار يقدروا يقلبوا بينها وبين الأولى على صفحة المنتج."
                      : "Add a second photo and visitors can swipe between them on the product page."}
                  </p>
                ) : null}
                <input
                  ref={(element) => {
                    photoInputs.current[p.id] = element;
                  }}
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  aria-label={ar ? `اختيار صور إضافية لـ ${p.name}` : `Choose more photos for ${p.name}`}
                  disabled={photoSaving[p.id]}
                  onChange={(event) => {
                    setPhotoFiles((current) => ({
                      ...current,
                      [p.id]: Array.from(event.currentTarget.files ?? []),
                    }));
                    event.currentTarget.value = "";
                  }}
                />
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    className="rounded-full border-2 border-ink"
                    disabled={photoSaving[p.id]}
                    onClick={() => photoInputs.current[p.id]?.click()}
                  >
                    <ImagePlus aria-hidden="true" />
                    {ar ? "اختيار صور" : "Choose photos"}
                  </Button>
                  {photoFiles[p.id]?.length ? (
                    <Button
                      type="button"
                      className="rounded-full"
                      disabled={photoSaving[p.id]}
                      onClick={() => void addPhotos(p)}
                    >
                      {photoSaving[p.id] ? (ar ? "جاري الرفع…" : "Uploading…") : ar ? "حفظ الصور" : "Save photos"}
                    </Button>
                  ) : null}
                </div>
                {(photoFiles[p.id] ?? []).length > 0 && (
                  <ul className="mt-3 space-y-1 text-xs text-ink-soft">
                    {(photoFiles[p.id] ?? []).map((file, index) => (
                      <li key={`${file.name}-${index}`} className="break-all">
                        {file.name} <span aria-hidden="true">→</span>{" "}
                        <span className="font-semibold text-ink">
                          {suggestedImageName(p, file, p.images.length + index + 1)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </details>
          </li>
        ))}
      </ul>

      <h2 className="mt-12 font-display text-2xl">Add a new product</h2>
      <div className="mt-4 grid gap-4 rounded-3xl border-2 border-ink/10 bg-card p-6 md:grid-cols-2">
        <label className={lbl}>
          Name (EN)
          <input
            ref={nameRef}
            className={field}
            value={draft.name}
            onChange={(e) => {
              setFormMsg(null);
              setDraft({ ...draft, name: e.target.value });
            }}
          />
        </label>
        <label className={lbl}>
          الاسم (AR)
          <input
            className={field}
            dir="rtl"
            value={draft.nameAr}
            onChange={(e) => setDraft({ ...draft, nameAr: e.target.value })}
          />
        </label>
        <label className={lbl}>
          Description (EN)
          <textarea
            className={field}
            rows={3}
            value={draft.desc}
            onChange={(e) => setDraft({ ...draft, desc: e.target.value })}
          />
        </label>
        <label className={lbl}>
          الوصف (AR)
          <textarea
            className={field}
            dir="rtl"
            rows={3}
            value={draft.descAr}
            onChange={(e) => setDraft({ ...draft, descAr: e.target.value })}
          />
        </label>
        <label className={lbl}>
          Price (EGP)
          <input
            ref={priceRef}
            className={`${field} ${formMsg?.kind === "error" && !latinDigits(draft.price) ? "border-orange" : ""}`}
            type="text"
            inputMode="numeric"
            placeholder="123"
            value={draft.price}
            onChange={(e) => {
              setFormMsg(null);
              setDraft({ ...draft, price: latinDigits(e.target.value) });
            }}
          />
        </label>
        <label className={lbl}>
          Category
          <select
            className={field}
            value={draft.cat}
            onChange={(e) => setDraft({ ...draft, cat: e.target.value })}
          >
            {cats.map((c) => (
              <option key={c.key} value={c.key}>
                {c.en}
              </option>
            ))}
          </select>
        </label>
        <label className={`${lbl} md:col-span-2`}>
          Photos
          <input
            className={field}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => setDraft({ ...draft, files: Array.from(e.target.files ?? []) })}
          />
        </label>
        {(["recipients", "vibes", "occasions"] as const).map((key) => {
          const group = key === "recipients" ? "recipient" : key === "vibes" ? "vibe" : "occasion";
          return (
            <div key={key} className="md:col-span-2">
              <p className={lbl}>{group}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {Object.keys(tagLabels[group]).map((o) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => toggle(key, o)}
                    className={chip(draft[key].includes(o))}
                  >
                    {label(group, o, lang)}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
        <div className="flex flex-wrap gap-4 md:col-span-2">
          {(["personalizable", "featured", "isNew"] as const).map((k) => (
            <label key={k} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={draft[k]}
                onChange={(e) => setDraft({ ...draft, [k]: e.target.checked })}
              />
              {k}
            </label>
          ))}
        </div>
        {formMsg && (
          <p
            role="alert"
            className={`rounded-2xl border-2 px-4 py-2 text-sm font-semibold md:col-span-2 ${
              formMsg.kind === "error" ? "border-orange/40 bg-orange/10 text-orange" : "border-ink/15 bg-cream text-ink"
            }`}
          >
            {formMsg.text}
          </p>
        )}
        <button className={`${btn} md:col-span-2 disabled:opacity-60`} onClick={add} disabled={saving}>
          {saving ? "Adding…" : "Add product"}
        </button>
      </div>
    </div>
  );
}

function Categories() {
  useCloud();
  const cats = allCategories();
  const [status, setStatus] = useState("");
  const [edit, setEdit] = useState<Record<string, { en: string; ar: string }>>({});
  const [nw, setNw] = useState({ en: "", ar: "" });

  const save = async (key: string, en: string, ar: string) => {
    const { error } = await supabase
      .from("product_categories")
      .upsert({ category_key: key, data: { en, ar }, updated_at: new Date().toISOString() });
    if (error) return setStatus(`Not saved: ${error.message}`);
    await refreshCloud();
    setEdit((x) => {
      const n = { ...x };
      delete n[key];
      return n;
    });
    setStatus(`Saved: ${en}.`);
  };

  const addNew = async () => {
    const key =
      nw.en
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || `cat-${Date.now()}`;
    if (!nw.en.trim()) return setStatus("Enter a category name.");
    if (cats.some((c) => c.key === key)) return setStatus("That category already exists.");
    await save(key, nw.en.trim(), nw.ar.trim() || nw.en.trim());
    setNw({ en: "", ar: "" });
  };

  return (
    <div>
      <Status s={status} />
      <ul className="mt-2 divide-y divide-ink/10 rounded-3xl border-2 border-ink/10">
        {cats.map((c) => {
          const e = edit[c.key] ?? { en: c.en, ar: c.ar };
          return (
            <li key={c.key} className="flex flex-wrap items-center gap-3 p-4">
              <input
                className="min-w-[10rem] flex-1 rounded-2xl border-2 border-ink/15 bg-card px-3 py-2 text-sm"
                value={e.en}
                onChange={(x) => setEdit({ ...edit, [c.key]: { ...e, en: x.target.value } })}
                aria-label="English name"
              />
              <input
                className="min-w-[10rem] flex-1 rounded-2xl border-2 border-ink/15 bg-card px-3 py-2 text-sm"
                dir="rtl"
                value={e.ar}
                onChange={(x) => setEdit({ ...edit, [c.key]: { ...e, ar: x.target.value } })}
                aria-label="Arabic name"
              />
              <button
                className={btn}
                disabled={!edit[c.key] || !e.en.trim()}
                onClick={() => save(c.key, e.en.trim(), e.ar.trim() || e.en.trim())}
              >
                Save
              </button>
            </li>
          );
        })}
      </ul>
      <h2 className="mt-10 font-display text-2xl">Add a category</h2>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label className={lbl}>
          Name (EN)
          <input
            className={field}
            value={nw.en}
            onChange={(e) => setNw({ ...nw, en: e.target.value })}
          />
        </label>
        <label className={lbl}>
          الاسم (AR)
          <input
            className={field}
            dir="rtl"
            value={nw.ar}
            onChange={(e) => setNw({ ...nw, ar: e.target.value })}
          />
        </label>
        <button className={btn} onClick={addNew}>
          Add category
        </button>
      </div>
    </div>
  );
}

function Hero() {
  const { heroes } = useCloud();
  const upload = useUploader();
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState<number | null>(null);
  const bySlot = useMemo(() => new Map(heroes.map((h) => [h.slot, h])), [heroes]);

  const swap = async (slot: number, file: File) => {
    if (!/^video\/(mp4|webm|quicktime)$/.test(file.type))
      return setStatus("Pick an mp4 or webm video.");
    setBusy(slot);
    setStatus("");
    try {
      const ext = file.type === "video/webm" ? "webm" : "mp4";
      const path = await upload(`hero/slot${slot}-${Date.now()}.${ext}`, file);
      const old = bySlot.get(slot);
      const { error } = await supabase.from("hero_videos").insert({
        storage_path: path,
        data: { slot, label: HERO_SLOTS[slot] },
        sort_order: slot,
        is_enabled: true,
        show_in_hero: true,
      });
      if (error) throw new Error(error.message);
      if (old) {
        await supabase.from("hero_videos").delete().eq("id", old.id);
        await supabase.storage.from(BUCKET).remove([old.path]);
      }
      await refreshCloud();
      setStatus(`Saved: ${HERO_SLOTS[slot]} video swapped.`);
    } catch (e) {
      setStatus(`Not saved: ${(e as Error).message}`);
    }
    setBusy(null);
  };

  const reset = async (slot: number) => {
    const old = bySlot.get(slot);
    if (!old) return;
    await supabase.from("hero_videos").delete().eq("id", old.id);
    await supabase.storage.from(BUCKET).remove([old.path]);
    await refreshCloud();
    setStatus(`Saved: ${HERO_SLOTS[slot]} is back to the original video.`);
  };

  return (
    <div>
      <p className="text-ink-soft">
        Each window on the homepage hero has a slot. Pick a new video to swap it. Keep clips short,
        mp4 or webm.
      </p>
      <Status s={status} />
      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {HERO_SLOTS.map((name, slot) => {
          const h = bySlot.get(slot);
          return (
            <li key={slot} className="rounded-3xl border-2 border-ink/10 p-4">
              <p className="font-semibold">
                {slot + 1}. {name}
              </p>
              <p className="text-xs text-ink-soft">{h ? "Custom video" : "Original video"}</p>
              {h && (
                <video
                  className="mt-3 aspect-video w-full rounded-2xl object-cover"
                  src={publicUrl(h.path)}
                  muted
                  loop
                  playsInline
                  autoPlay
                />
              )}
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <label className={`${btn} cursor-pointer ${busy === slot ? "opacity-50" : ""}`}>
                  {busy === slot ? "Uploading…" : "Swap video"}
                  <input
                    type="file"
                    accept="video/mp4,video/webm"
                    className="hidden"
                    disabled={busy !== null}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void swap(slot, f);
                      e.target.value = "";
                    }}
                  />
                </label>
                {h && (
                  <button className={btn2} onClick={() => reset(slot)}>
                    Use original
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Season() {
  const stored = useSeasonConfig();
  const [mode, setMode] = useState<SeasonMode>(stored.mode);
  const [startMonth, setStartMonth] = useState(stored.startMonth);
  const [startDay, setStartDay] = useState(stored.startDay);
  const [endMonth, setEndMonth] = useState(stored.endMonth);
  const [endDay, setEndDay] = useState(stored.endDay);
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);

  // fill the form once the stored config has loaded from the backend
  useEffect(() => {
    setMode(stored.mode);
    setStartMonth(stored.startMonth);
    setStartDay(stored.startDay);
    setEndMonth(stored.endMonth);
    setEndDay(stored.endDay);
  }, [stored.mode, stored.startMonth, stored.startDay, stored.endMonth, stored.endDay]);

  const draft = normalizeSeason({ mode, startMonth, startDay, endMonth, endDay });
  const onNow = isSeasonActive(draft, monthDayOf(new Date()));

  const save = async () => {
    setSaving(true);
    setStatus("");
    const data = { kind: SEASON_KIND, ...draft };
    const { data: rows, error } = await supabase.from("seasonal_campaigns").select("id, data");
    if (error) {
      setStatus(`Not saved: ${error.message}`);
      setSaving(false);
      return;
    }
    const existing = (rows ?? []).find((r) => (r.data as { kind?: string } | null)?.kind === SEASON_KIND);
    // The row stays active whatever the mode: visitors can only read active rows,
    // and the mode inside `data` is what actually turns the season on or off.
    const { error: writeError } = existing
      ? await supabase.from("seasonal_campaigns").update({ data, is_active: true }).eq("id", existing.id)
      : await supabase
          .from("seasonal_campaigns")
          .insert({ data, is_active: true, feature_home: false, starts_at: null, ends_at: null, sort_order: 0 });
    if (writeError) {
      setStatus(`Not saved: ${writeError.message}`);
    } else {
      await refreshCloud();
      setStatus("Saved: the season settings are live for visitors.");
    }
    setSaving(false);
  };

  const modes: [SeasonMode, string, string][] = [
    ["auto", "Automatic", `On between ${seasonWindowLabel(draft)}, every year`],
    ["on", "Force on", "Season is shown all year round"],
    ["off", "Force off", "Season is hidden until you switch it back"],
  ];

  return (
    <div className="space-y-6">
      <p className="text-ink-soft">
        The Christmas season is a switch, not a rebuild. Leave it on Automatic and it turns itself on
        and off on the dates below, every year, with nothing for you to do. Force it on or off whenever
        you like. The site goes back to its normal look the moment the season is off.
      </p>

      <div className="space-y-2">
        <p className={lbl}>Mode</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {modes.map(([key, title, hint]) => (
            <button
              key={key}
              onClick={() => setMode(key)}
              className={`rounded-2xl border-2 p-4 text-start ${mode === key ? "border-ink bg-ink text-cream" : "border-ink/15"}`}
            >
              <span className="block font-bold">{title}</span>
              <span className={`mt-1 block text-xs ${mode === key ? "text-cream/75" : "text-ink-soft"}`}>{hint}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border-2 border-ink/10 p-4">
          <p className={lbl}>Season starts</p>
          <div className="mt-2 flex gap-2">
            <select
              value={startMonth}
              onChange={(e) => setStartMonth(Number(e.target.value))}
              className={field}
            >
              {MONTH_NAMES.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              max={31}
              value={startDay}
              onChange={(e) => setStartDay(Number(e.target.value))}
              className={`${field} w-24`}
            />
          </div>
        </div>
        <div className="rounded-2xl border-2 border-ink/10 p-4">
          <p className={lbl}>Season ends</p>
          <div className="mt-2 flex gap-2">
            <select value={endMonth} onChange={(e) => setEndMonth(Number(e.target.value))} className={field}>
              {MONTH_NAMES.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              max={31}
              value={endDay}
              onChange={(e) => setEndDay(Number(e.target.value))}
              className={`${field} w-24`}
            />
          </div>
        </div>
      </div>

      <p className="rounded-2xl bg-muted px-4 py-3 text-sm">
        Right now, with these settings, the season is{" "}
        <strong>{onNow ? "ON" : "OFF"}</strong> for a visitor today
        {mode === "auto" ? ` (window ${seasonWindowLabel(draft)})` : mode === "on" ? " (forced on)" : " (forced off)"}.
      </p>

      <div className="flex items-center gap-3">
        <button className={btn} onClick={save} disabled={saving}>
          {saving ? "Saving…" : "Save season settings"}
        </button>
        <button className={btn2} onClick={() => setMode("auto")}>
          Back to automatic
        </button>
      </div>
      <Status s={status} />
    </div>
  );
}
