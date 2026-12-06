import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Lang = "en" | "ar";

type Dict = Record<string, { en: string; ar: string }>;

export const dict = {
  // nav
  "nav.shop": { en: "Shop", ar: "المتجر" },
  "nav.gift": { en: "Gift Finder", ar: "دوّر على الهدية" },
  "nav.under": { en: "Under 200 EGP", ar: "تحت ٢٠٠ جنيه" },
  "nav.custom": { en: "Custom Gift", ar: "هدية مخصوصة" },
  "nav.story": { en: "Our Story", ar: "حكايتنا" },
  "nav.lang": { en: "عربي", ar: "English" },

  // language gate
  "gate.title": { en: "Choose your language", ar: "اختار لغتك" },
  "gate.ar": { en: "عربي مصري", ar: "عربي مصري" },
  "gate.arSub": { en: "كمّل بالمصري", ar: "كمّل بالمصري" },
  "gate.en": { en: "English", ar: "English" },
  "gate.enSub": { en: "Continue in English", ar: "Continue in English" },

  // hero
  "hero.eyebrow": {
    en: "handmade studio · no two alike",
    ar: "استوديو هاند ميد · مفيش قطعتين زي بعض",
  },
  "hero.title1": { en: "Give them something", ar: "اديله حاجة" },
  "hero.title2": { en: "that feels like them.", ar: "شبهه هو بالظبط." },
  "hero.lede": {
    en: "Handmade gifts built around the little things that make people special. Clay, colour and a lot of tiny details.",
    ar: "هدايا معمولة بالإيد حوالين التفاصيل الصغيرة اللي بتفرق. صلصال وألوان وشغل تفاصيل كتير.",
  },
  "hero.cta1": { en: "Find Their Gift", ar: "دوّر على هديته" },
  "hero.cta2": { en: "Shop Colors", ar: "اتفرج على المتجر" },
  "hero.scroll": { en: "scroll", ar: "انزل" },

  // story scroll
  "story1.t": { en: "It starts as a block of clay.", ar: "بتبدأ بقطعة صلصال." },
  "story1.d": {
    en: "Warmed, kneaded and worked by hand until it's soft enough to shape.",
    ar: "بندفيها ونعجنها بالإيد لحد ما تبقى طرية.",
  },
  "story2.t": { en: "Then it becomes them.", ar: "وبعدين بتبقى شبهه." },
  "story2.d": {
    en: "Their cat. Their coffee. Their favourite colour. The joke only you two get.",
    ar: "قطته، قهوته، لونه المفضل، النكتة اللي مالهاش غيركم.",
  },
  "story3.t": { en: '"I saw this and thought of you."', ar: "«شوفتها وافتكرتك.»" },
  "story3.d": { en: "That's the whole point of Colors.", ar: "دي فكرة Colors كلها." },

  // gift finder
  "gf.eyebrow": { en: "gift finder", ar: "دوّر على الهدية" },
  "gf.q1": { en: "Who are you shopping for?", ar: "بتشتري لمين؟" },
  "gf.q2": { en: "What's their vibe?", ar: "شخصيته إيه؟" },
  "gf.q3": { en: "What's the occasion?", ar: "المناسبة إيه؟" },
  "gf.q4": { en: "What's your budget?", ar: "ميزانيتك كام؟" },
  "gf.skip": { en: "I already know what I want", ar: "أنا عارف أنا عايز إيه" },
  "gf.back": { en: "Back", ar: "رجوع" },
  "gf.any": { en: "Any", ar: "أي حاجة" },
  "gf.results": { en: "We found something for them.", ar: "لقينا حاجة تناسبه." },
  "gf.again": { en: "Try Again", ar: "جرّب تاني" },
  "gf.more": { en: "Show Me More", ar: "وريني أكتر" },
  "gf.none": {
    en: "Nothing matched exactly — but these are close.",
    ar: "مفيش مطابقة بالظبط، بس دول قريبين.",
  },

  // product
  "p.back": { en: "Back", ar: "رجوع" },
  "p.addToCart": { en: "Add to bag", ar: "ضيف للشنطة" },
  "p.added": { en: "Added", ar: "اتضاف" },
  "p.view": { en: "View product", ar: "شوف المنتج" },
  "p.wishlist": { en: "Save", ar: "احفظ" },
  "p.saved": { en: "Saved", ar: "اتحفظ" },
  "p.ask": { en: "Ask on WhatsApp", ar: "اسأل على واتساب" },
  "p.personalizable": { en: "Personalizable", ar: "بيتعمل بالاسم" },
  "p.why": { en: "Why they'll love it", ar: "هيحبها ليه" },
  "p.made": { en: "Made by hand", ar: "معمولة بالإيد" },
  "p.related": { en: "You might also like", ar: "ممكن كمان تحب" },
  "p.qty": { en: "Quantity", ar: "الكمية" },
  "p.egp": { en: "EGP", ar: "جنيه" },
  "p.tags": { en: "Good for", ar: "مناسبة لـ" },

  // sections
  "s.person": { en: "Shop by person", ar: "اشتري حسب الشخص" },
  "s.vibe": { en: "Shop by vibe", ar: "اشتري حسب الشخصية" },
  "s.occasion": { en: "Shop by occasion", ar: "اشتري حسب المناسبة" },
  "s.under": { en: "Cute gifts under 200 EGP", ar: "هدايا حلوة تحت ٢٠٠ جنيه" },
  "s.underSub": { en: "Small budget, same handmade detail.", ar: "ميزانية صغيرة، ونفس شغل الإيد." },
  "s.featured": { en: "Featured pieces", ar: "قطع مختارة" },
  "s.personal": { en: "Make it theirs.", ar: "خليها بتاعته." },
  "s.personalSub": {
    en: "Selected pieces can carry a name, an initial, a favourite colour, flower, animal or a tiny symbol only they'd understand.",
    ar: "قطع كتير تقدر تضيف عليها اسم أو حرف أو لون مفضل أو وردة أو حيوان أو رمز صغير مالوش معنى غير عندكم.",
  },
  "s.process": { en: "Made by hand", ar: "معمولة بالإيد" },
  "s.custom": { en: "You describe them. We make the gift.", ar: "انت توصفه. واحنا نعمل الهدية." },
  "s.customSub": {
    en: '"My friend loves cats, coffee, purple and books." That\'s enough for us to start.',
    ar: "«صاحبتي بتحب القطط والقهوة والبمبي والكتب.» كده كفاية نبدأ.",
  },
  "s.reviews": { en: "Straight from our inbox", ar: "من الرسايل اللي بتوصلنا" },
  "pin.title": { en: "Need ideas? Start on Pinterest", ar: "محتاج فكرة؟ ابدأ من Pinterest" },
  "pin.sub": {
    en: "We collect clay, earrings, medals and pillow ideas there. Tap a search, fall in love with an idea, and we'll hand-make it yours.",
    ar: "بنجمع هناك أفكار للصلصال والأقراط والميداليات والمخدات. دوس على أي بحث، اختار اللي يعجبك، واحنا نعملهولك بإيدنا.",
  },
  "pin.cta": { en: "Search on Pinterest", ar: "دوّر على Pinterest" },
  "s.reviewsSub": {
    en: "Real screenshots from real customers — their reactions when the piece arrived.",
    ar: "سكرين شوت حقيقي من عملاء حقيقيين وقت ما وصلتهم القطعة.",
  },
  "s.social": { en: "Follow the studio", ar: "تابع الاستوديو" },
  "s.founder": { en: "Meet the founder", ar: "اتعرف على صاحبة الاستوديو" },
  "s.contact": { en: "Tell us what you're dreaming up", ar: "قولنا انت متخيل إيه" },

  // custom / inquiry form
  "f.name": { en: "Your name", ar: "اسمك" },
  "f.phone": { en: "Your WhatsApp number", ar: "رقم الواتساب" },
  "f.looking": { en: "What are you looking for?", ar: "بتدور على إيه؟" },
  "f.recipient": { en: "Who is it for?", ar: "الهدية لمين؟" },
  "f.occasion": { en: "Occasion", ar: "المناسبة" },
  "f.budget": { en: "Budget (optional)", ar: "الميزانية (اختياري)" },
  "f.message": {
    en: "Anything else? Their favourite colour, animal, joke...",
    ar: "أي تفاصيل تانية؟ لونه، حيوانه، نكتة بينكم...",
  },
  "f.send": { en: "Send on WhatsApp", ar: "ابعت على واتساب" },
  "f.describe": { en: "Describe them", ar: "وصفه لنا" },

  // shop
  "shop.title": { en: "Everything we make", ar: "كل اللي بنعمله" },
  "shop.search": { en: 'Search — try "gift for best friend"', ar: "دوّر — جرّب «هدية لصاحبتي»" },
  "shop.filters": { en: "Filters", ar: "فلاتر" },
  "shop.clear": { en: "Clear all", ar: "امسح الكل" },
  "shop.results": { en: "pieces", ar: "قطعة" },
  "shop.empty": { en: "Nothing here yet. Try fewer filters.", ar: "مفيش حاجة هنا. جرّب فلاتر أقل." },
  "shop.category": { en: "Category", ar: "النوع" },
  "shop.price": { en: "Price", ar: "السعر" },
  "shop.new": { en: "New", ar: "جديد" },
  "shop.limited": { en: "Limited edition", ar: "إصدار محدود" },

  "footer.rights": {
    en: "© 2026 Colors Studio — made with clay & code",
    ar: "© ٢٠٢٦ Colors Studio — معمول بالصلصال والكود",
  },
} satisfies Dict;

export type Key = keyof typeof dict;

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (k: Key) => string;
  chosen: boolean;
  choose: (l: Lang) => void;
};

const LangCtx = createContext<Ctx | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  const [chosen, setChosen] = useState(false);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("colors.lang") as Lang | null;
      if (saved === "en" || saved === "ar") {
        setLangState(saved);
        setChosen(true);
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      sessionStorage.setItem("colors.lang", l);
    } catch {
      /* ignore */
    }
  }, []);

  const choose = useCallback(
    (l: Lang) => {
      setLang(l);
      setChosen(true);
    },
    [setLang],
  );

  const t = useCallback((k: Key) => dict[k][lang], [lang]);

  const value = useMemo(
    () => ({ lang, setLang, t, chosen, choose }),
    [lang, setLang, t, chosen, choose],
  );
  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
}

export function useLang() {
  const ctx = useContext(LangCtx);
  if (!ctx) throw new Error("useLang must be used inside LanguageProvider");
  return ctx;
}

/** Labels for the tag system, in both languages. */
export const tagLabels = {
  recipient: {
    bestfriend: { en: "Best Friend", ar: "صاحب العمر" },
    sister: { en: "Sister", ar: "أختك" },
    mom: { en: "Mom", ar: "ماما" },
    partner: { en: "Partner", ar: "شريك حياتك" },
    teacher: { en: "Teacher", ar: "مدرّس" },
    coworker: { en: "Coworker", ar: "زميل شغل" },
    someone: { en: "Someone Special", ar: "حد مميز" },
  },
  vibe: {
    cute: { en: "Cute", ar: "كيوت" },
    funny: { en: "Funny", ar: "بيضحك" },
    artistic: { en: "Artistic", ar: "فنان" },
    cozy: { en: "Cozy", ar: "دافي" },
    colorful: { en: "Colorful", ar: "ألوان" },
    minimal: { en: "Minimal", ar: "بسيط" },
    chaotic: { en: "Chaotic", ar: "فوضوي" },
  },
  occasion: {
    birthday: { en: "Birthday", ar: "عيد ميلاد" },
    graduation: { en: "Graduation", ar: "تخرّج" },
    thankyou: { en: "Thank You", ar: "شكراً" },
    justbecause: { en: "Just Because", ar: "من غير سبب" },
    friendship: { en: "Friendship", ar: "صحوبية" },
    special: { en: "A Special Moment", ar: "لحظة مميزة" },
  },
  category: {
    mugs: { en: "Mugs", ar: "مجّات" },
    jewelry: { en: "Jewelry & Accessories", ar: "إكسسوارات" },
    cardecor: { en: "Car & Home Hangings", ar: "تعليقات عربية وبيت" },
    textile: { en: "Home & Textile", ar: "بيت ومفروشات" },
    apparel: { en: "Apparel", ar: "ملابس" },
  },
  budget: {
    under200: { en: "Under 200 EGP", ar: "تحت ٢٠٠ جنيه" },
    "200-400": { en: "200 – 400 EGP", ar: "٢٠٠ – ٤٠٠ جنيه" },
    "400plus": { en: "400+ EGP", ar: "أكتر من ٤٠٠ جنيه" },
  },
} as const;

export function label(group: keyof typeof tagLabels, key: string, lang: Lang): string {
  const g = tagLabels[group] as Record<string, { en: string; ar: string }>;
  return g[key]?.[lang] ?? key;
}
