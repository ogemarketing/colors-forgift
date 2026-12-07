import { createFileRoute, Link } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { site, waLink } from "@/data/site";
import { Butterfly } from "@/components/Butterfly";
import { useSeason } from "@/lib/season";

export const Route = createFileRoute("/story")({
  head: () => ({
    meta: [
      { title: "Our Story — Meet Yostina, Founder of Colors" },
      {
        name: "description",
        content:
          "Colors is a handmade studio in Egypt founded by Yostina — clay mugs, jewelry and car charms shaped by hand, one piece at a time.",
      },
      { property: "og:title", content: "Our Story — Colors Handmade Studio" },
      { property: "og:description", content: "Meet Yostina and the story behind every handmade Colors piece." },
    ],
  }),
  component: StoryPage,
});

const faqs = [
  {
    q: { en: "How long does an order take?", ar: "الأوردر بياخد قد إيه؟" },
    a: {
      en: "Ready pieces ship in 1–3 days. Personalized and custom pieces take 3–7 days depending on the detail.",
      ar: "القطع الجاهزة بتتشحن في ١–٣ أيام. القطع المخصوصة بتاخد ٣–٧ أيام حسب التفاصيل.",
    },
  },
  {
    q: { en: "Do you deliver all over Egypt?", ar: "بتوصلوا كل مصر؟" },
    a: {
      en: "Yes — delivery covers all governorates. Shipping cost is confirmed on WhatsApp before we start.",
      ar: "أيوة — بنوصل لكل المحافظات. سعر الشحن بيتأكد على واتساب قبل ما نبدأ.",
    },
  },
  {
    q: { en: "How do I order?", ar: "بطلب إزاي؟" },
    a: {
      en: "Add pieces to your bag and send the order on WhatsApp, or just message us directly — we'll take it from there.",
      ar: "ضيف القطع في الشنطة وابعت الأوردر على واتساب، أو كلمنا على طول واحنا نكمّل.",
    },
  },
  {
    q: { en: "Can I personalize any piece?", ar: "أقدر أخصص أي قطعة؟" },
    a: {
      en: "Most pieces can carry a name, initial, favourite colour, flower, animal or a tiny symbol. The product page says which.",
      ar: "أغلب القطع تقدر تضيف عليها اسم أو حرف أو لون أو وردة أو حيوان أو رمز صغير. صفحة المنتج بتوضح.",
    },
  },
  {
    q: { en: "Returns & care", ar: "الاسترجاع والعناية" },
    a: {
      en: "Every piece is handmade, so tiny variations are part of it. Damaged on arrival? Send a photo within 48 hours and we'll remake it. Hand-wash clay pieces, keep them away from heat.",
      ar: "كل قطعة معمولة بالإيد، فالاختلافات الصغيرة جزء من جمالها. لو وصلت مكسورة ابعتلنا صورة خلال ٤٨ ساعة وهنعيدها. اغسل الصلصال بإيدك وابعده عن الحرارة.",
    },
  },
];

function StoryPage() {
  const season = useSeason();
  const { t, lang } = useLang();
  const ar = lang === "ar";

  return (
    <div>
      <section className="relative overflow-hidden border-b-2 border-ink/10 bg-yellow/30 py-16">
        <Butterfly className="pointer-events-none absolute -end-8 top-6 h-44 w-44 text-ink/10 animate-float-soft" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-orange">{t("nav.story")}</p>
          <h1 className="mt-3 display-huge text-4xl sm:text-6xl">
            {ar ? "الحكاية بتبدأ بقطعة صلصال" : "It all starts with a block of clay"}
          </h1>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-2">
        <img src={site.founderUrl} alt="Yostina, founder of Colors" className="w-full rounded-[2rem] border-2 border-ink object-cover" />
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-orange">{t("s.founder")}</p>
          <h2 className="mt-3 display-huge text-3xl sm:text-5xl">Yostina</h2>
          <div className="mt-4 space-y-4 text-ink-soft">
            <p>
              {ar
                ? "بدأت Colors من على ترابيزة صغيرة في البيت، وشوية ألوان وصلصال. أول قطعة عملتها كانت هدية لصاحبتي، ومن ساعتها وأنا بحاول كل قطعة تحكي عن الشخص اللي هياخدها."
                : "Colors started on a small table at home with a few colours and a block of clay. The first piece I ever made was a gift for a friend — and ever since, every piece tries to say something about the person receiving it."}
            </p>
            <p>
              {ar
                ? "دلوقتي بنشتغل مجّات وإكسسوارات وتعليقات عربية ومفروشات، كلها بالإيد. مفيش قطعتين زي بعض، وده بالظبط المقصود."
                : "Today we make mugs, jewelry, car charms and cozy textiles — all by hand. No two pieces are alike, and that's exactly the point."}
            </p>
          </div>
          <a
            href={waLink(ar ? "أهلاً يوستينا! عايز أسأل عن هدية" : "Hi Yostina! I'd like to ask about a gift.")}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-bold text-cream"
          >
            <MessageCircle className="h-4 w-4" /> {site.whatsappDisplay}
          </a>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-20 sm:px-6">
        <h2 className="display-huge text-3xl sm:text-4xl">{ar ? "أسئلة بتتسأل كتير" : "Frequently asked"}</h2>
        <div className="mt-6 space-y-3">
          {faqs.map((f) => (
            <details key={f.q.en} className="group rounded-2xl border-2 border-ink/10 bg-card p-5 open:border-ink">
              <summary className="cursor-pointer list-none font-display text-lg">{ar ? f.q.ar : f.q.en}</summary>
              <p className="mt-3 text-sm text-ink-soft">{ar ? f.a.ar : f.a.en}</p>
            </details>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            to="/shop"
            className={`rounded-full px-6 py-3 font-bold ${season.active ? "xmas-btn" : "bg-ink text-cream"}`}
          >
            {t("nav.shop")}
          </Link>
          <Link
            to="/custom"
            className={`rounded-full px-6 py-3 font-bold ${season.active ? "xmas-btn--cream" : "border-2 border-ink hover:bg-ink hover:text-cream"}`}
          >
            {t("nav.custom")}
          </Link>
        </div>
      </section>
    </div>
  );
}
