import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Heart, MessageCircle, Sparkles, Hand } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useLang, label } from "@/lib/i18n";
import { loadCatalog, useCart, useCatalog, useWishlist } from "@/lib/store";
import { useCloud } from "@/lib/cloud";
import { products } from "@/data/products";
import { waLink } from "@/data/site";
import { ProductCard } from "@/components/ProductCard";
import { useSeason } from "@/lib/season";

export const Route = createFileRoute("/product/$id")({
  loader: ({ params }) => {
    const p = products.find((x) => x.id === params.id);
    return { seed: p ?? null };
  },
  head: ({ loaderData }) => {
    const p = loaderData?.seed;
    if (!p) {
      return {
        meta: [
          { title: "Piece unavailable — Colors" },
          { name: "description", content: "Browse handmade gifts from Colors Studio in Egypt." },
          { property: "og:title", content: "Piece unavailable — Colors" },
          { property: "og:description", content: "Browse handmade gifts from Colors Studio in Egypt." },
          { property: "og:type", content: "website" },
          { name: "twitter:card", content: "summary_large_image" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    return {
      meta: [
        { title: `${p.name} — Colors Handmade` },
        { name: "description", content: p.desc.slice(0, 155) },
        { property: "og:title", content: `${p.name} — Colors Handmade` },
        { property: "og:description", content: p.desc.slice(0, 155) },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ProductPage,
});

function ProductPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate({ from: Route.fullPath });
  const { t, lang } = useLang();
  const catalog = useCatalog();
  const cloud = useCloud();
  const cart = useCart();
  const wish = useWishlist();
  const [note, setNote] = useState("");
  const [qty, setQty] = useState(1);
  const [imageIndex, setImageIndex] = useState(0);
  /* the photo swipe: how far the finger has pulled the strip, and whether a
     drag is in flight, so the strip follows the finger and snaps on release */
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const galleryRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ id: number; startX: number; dx: number } | null>(null);
  const season = useSeason();
  const ar = lang === "ar";

  // useCatalog starts from the built-in list and fills in on its first effect.
  // When you tap a card the cloud data is already loaded, so look in the full
  // catalogue directly instead of throwing "not found" on that first render.
  const p = catalog.find((x) => x.id === id) ?? (cloud.loaded ? loadCatalog().find((x) => x.id === id) : undefined);

  // Products added from the founder dashboard arrive after the first render,
  // so a direct link or refresh waits for them instead of showing "not found".
  useEffect(() => {
    const total = p?.images.length ?? 0;
    if (total > 0 && imageIndex > total - 1) setImageIndex(0);
  }, [p?.images.length, imageIndex]);

  useEffect(() => {
    if (!p) return;
    document.title = `${p.name} — Colors Handmade`;
    setImageIndex(0);
  }, [p?.id, p?.name]);

  if (!p && !cloud.loaded) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center text-ink-soft sm:px-6">
        <p>Loading…</p>
      </div>
    );
  }
  if (!p) throw notFound();

  const related = catalog.filter((x) => x.id !== p.id && x.cat === p.cat).slice(0, 3);
  const name = ar ? p.nameAr : p.name;
  const images = p.images;
  const photoCount = images.length;
  const photoIndex = Math.min(imageIndex, Math.max(0, photoCount - 1));

  /** one photo further or back, held at the ends rather than wrapping round */
  const step = (by: number) => {
    if (photoCount < 2) return;
    setImageIndex((current) => Math.min(photoCount - 1, Math.max(0, Math.min(current, photoCount - 1) + by)));
  };

  /* the photo strip follows the finger and snaps on release, so a visitor can
     swipe through the photos on a phone as well as tap the arrows */
  const startDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (photoCount < 2) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragRef.current = { id: event.pointerId, startX: event.clientX, dx: 0 };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* some browsers refuse capture on a touch pointer; the drag still works */
    }
    setDragging(true);
    setDragX(0);
  };
  const moveDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== event.pointerId) return;
    const raw = event.clientX - d.startX;
    /* at the first and the last photo the strip pulls back instead of sliding
       off into nothing, so the ends feel like ends */
    const atEdge = (raw > 0 && photoIndex === 0) || (raw < 0 && photoIndex === photoCount - 1);
    d.dx = atEdge ? raw * 0.32 : raw;
    setDragX(d.dx);
  };
  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== event.pointerId) return;
    dragRef.current = null;
    const width = galleryRef.current?.clientWidth ?? 1;
    const threshold = Math.max(34, width * 0.14);
    setDragging(false);
    setDragX(0);
    if (d.dx <= -threshold) step(1);
    else if (d.dx >= threshold) step(-1);
  };
  const goBack = () => {
    if (window.history.length > 1) window.history.back();
    else void navigate({ to: "/shop" });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Button type="button" variant="outline" className="mb-6 rounded-full border-2 border-ink" onClick={goBack}>
        {ar ? <ArrowRight aria-hidden="true" /> : <ArrowLeft aria-hidden="true" />}
        {t("p.back")}
      </Button>
      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <div className={`relative aspect-square overflow-hidden rounded-[2rem] border-2 border-ink ${season.active ? "xmas-lineart xmas-lineart--fine p-4" : "bg-yellow/20"}`}>
            {photoCount > 0 ? (
              <div
                ref={galleryRef}
                className={`h-full w-full select-none overflow-hidden touch-pan-y ${season.active ? "rounded-[1.5rem]" : ""}`}
                style={{ cursor: photoCount > 1 ? (dragging ? "grabbing" : "grab") : undefined }}
                onPointerDown={startDrag}
                onPointerMove={moveDrag}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onKeyDown={(event) => {
                  if (event.key === "ArrowRight") {
                    event.preventDefault();
                    step(1);
                  }
                  if (event.key === "ArrowLeft") {
                    event.preventDefault();
                    step(-1);
                  }
                }}
                tabIndex={photoCount > 1 ? 0 : -1}
                role="group"
                aria-roledescription={ar ? "معرض صور" : "photo carousel"}
                aria-label={name}
              >
                <div
                  className="flex h-full w-full"
                  style={{
                    direction: "ltr",
                    transform: `translate3d(calc(${-photoIndex * 100}% + ${dragX}px), 0, 0)`,
                    transition: dragging ? "none" : "transform 340ms cubic-bezier(0.22, 0.61, 0.36, 1)",
                  }}
                >
                  {images.map((image, index) => (
                    <img
                      key={`${image}-${index}`}
                      src={image}
                      alt={index === 0 ? name : `${name} — ${index + 1}`}
                      draggable={false}
                      aria-hidden={index !== photoIndex}
                      className={`h-full w-full shrink-0 object-cover ${season.active ? "rounded-[1.5rem]" : ""}`}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-ink-soft">
                {ar ? "الصورة قريبًا" : "Photo coming soon"}
              </div>
            )}
            {photoCount > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  disabled={photoIndex === 0}
                  aria-label={ar ? "الصورة السابقة" : "Previous photo"}
                  className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border-2 border-ink/15 bg-cream/85 text-ink shadow-sm backdrop-blur transition hover:bg-cream disabled:pointer-events-none disabled:opacity-0"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  disabled={photoIndex === photoCount - 1}
                  aria-label={ar ? "الصورة التالية" : "Next photo"}
                  className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border-2 border-ink/15 bg-cream/85 text-ink shadow-sm backdrop-blur transition hover:bg-cream disabled:pointer-events-none disabled:opacity-0"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
                <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-ink/70 px-2.5 py-1 text-[11px] font-bold text-cream">
                  {photoIndex + 1} / {photoCount}
                </span>
              </>
            )}
          </div>
          {photoCount > 1 && (
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={ar ? "صور المنتج" : "Product photos"}>
              {images.map((image, index) => (
                <Button
                  key={`${image}-${index}`}
                  type="button"
                  variant="ghost"
                  size="icon"
                  className={`h-16 w-16 overflow-hidden rounded-xl border-2 p-0 ${photoIndex === index ? "border-ink" : "border-ink/15"}`}
                  aria-label={ar ? `عرض الصورة ${index + 1}` : `View product image ${index + 1}`}
                  aria-pressed={photoIndex === index}
                  onClick={() => setImageIndex(index)}
                >
                  <img src={image} alt="" className="h-full w-full object-cover" />
                </Button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange">{label("category", p.cat, lang)}</p>
          <h1 className="mt-2 display-huge text-4xl sm:text-5xl">{name}</h1>
          <p className="mt-4 text-lg text-ink-soft">{ar ? p.descAr : p.desc}</p>
          <p className="mt-6 font-display text-3xl">
            {p.price} <span className="text-lg text-ink-soft">{t("p.egp")}</span>
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {[...p.recipients.map((r) => label("recipient", r, lang)), ...p.vibes.map((v) => label("vibe", v, lang)), ...p.occasions.map((o) => label("occasion", o, lang))].map(
              (tag) => (
                <span key={tag} className="rounded-full border border-ink/15 px-3 py-1 text-xs font-semibold text-ink-soft">
                  {tag}
                </span>
              ),
            )}
          </div>

          {p.personalizable && (
            <div className="mt-6 rounded-3xl border-2 border-ink/10 bg-lime/20 p-5">
              <h2 className="inline-flex items-center gap-2 font-display text-lg">
                <Sparkles className="h-4 w-4" /> {t("p.personalizable")}
              </h2>
              <p className="mt-1 text-sm text-ink-soft">{ar ? p.personalizationNoteAr : p.personalizationNote}</p>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                placeholder={ar ? "اكتب الاسم أو التفاصيل هنا..." : "Write the name or details here..."}
                className="mt-3 w-full rounded-2xl border-2 border-ink/15 bg-card p-3 text-sm outline-none focus:border-ink"
              />
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-full border-2 border-ink">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-4 py-2 text-lg" aria-label="minus">−</button>
              <span className="w-8 text-center font-bold">{qty}</span>
              <button onClick={() => setQty((q) => q + 1)} className="px-4 py-2 text-lg" aria-label="plus">+</button>
            </div>
            <button
              onClick={() => {
                cart.add(p.id, qty, note || undefined);
                toast.success(t("p.added"));
              }}
              className={`rounded-full px-7 py-3 font-bold transition-transform hover:-translate-y-0.5 ${season.active ? "xmas-btn" : "bg-ink text-cream"}`}
            >
              {t("p.addToCart")}
            </button>
            <button
              onClick={() => wish.toggle(p.id)}
              className={`inline-flex items-center gap-2 rounded-full border-2 px-5 py-3 font-bold ${
                wish.has(p.id) ? "border-ink bg-pink text-white" : season.active ? "xmas-btn--cream" : "border-ink"
              }`}
            >
              <Heart className={`h-4 w-4 ${wish.has(p.id) ? "fill-current" : ""}`} />
              {wish.has(p.id) ? t("p.saved") : t("p.wishlist")}
            </button>
            <a
              href={waLink(
                ar
                  ? `أهلاً! مهتم بـ ${p.nameAr}\nالكمية: ${qty}\nالإجمالي: ${p.price * qty} جنيه${note.trim() ? `\nالتفاصيل: ${note.trim()}` : ""}`
                  : `Hi Colors! I'm interested in ${p.name}\nQuantity: ${qty}\nTotal: ${p.price * qty} EGP${note.trim() ? `\nPersonalization: ${note.trim()}` : ""}`,
              )}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center gap-2 rounded-full px-5 py-3 font-bold ${season.active ? "xmas-btn--cream" : "bg-lime text-ink"}`}
            >
              <MessageCircle className="h-4 w-4" /> {t("p.ask")}
            </a>
          </div>

          <p className="mt-6 inline-flex items-center gap-2 text-sm text-ink-soft">
            <Hand className="h-4 w-4" /> {t("p.made")}
          </p>
        </div>
      </div>

      {related.length > 0 && (
        <section className={`mt-20 ${season.active ? "xmas-lineart" : ""}`}>
          <h2 className="display-huge text-3xl">{t("p.related")}</h2>
          <div className="mt-6 grid grid-cols-2 gap-5 md:grid-cols-3">
            {related.map((r, i) => (
              <ProductCard key={r.id} product={r} index={i} />
            ))}
          </div>
          <Link to="/shop" className="mt-8 inline-block rounded-full border-2 border-ink px-6 py-3 font-bold hover:bg-ink hover:text-cream">
            {t("shop.title")}
          </Link>
        </section>
      )}
    </div>
  );
}
