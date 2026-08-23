import { createFileRoute } from "@tanstack/react-router";
import { GiftFinder } from "@/components/GiftFinder";
import { ButterflyField } from "@/components/Butterfly";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/gift-finder")({
  head: () => ({
    meta: [
      { title: "Gift Finder — Colors Handmade Gifts" },
      {
        name: "description",
        content:
          "Answer four quick questions — who, vibe, occasion, budget — and we'll match you with a handmade Colors gift that feels made for them.",
      },
      { property: "og:title", content: "Gift Finder — Colors Handmade Gifts" },
      { property: "og:description", content: "Four questions to the perfect handmade gift." },
    ],
  }),
  component: GiftFinderPage,
});

function GiftFinderPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  return (
    <div className="relative overflow-hidden">
      <ButterflyField count={5} />
      <div className="relative mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <h1 className="display-huge text-4xl sm:text-6xl">
          {ar ? "مش عارف تجيب إيه؟" : "Not sure what to get?"}
        </h1>
        <p className="mt-3 max-w-xl text-lg text-ink-soft">
          {ar
            ? "جاوب على أربع أسئلة صغيرة وهنلاقيلك الهدية اللي شبهه."
            : "Answer four small questions and we'll find the piece that feels like them."}
        </p>
        <div className="mt-10">
          <GiftFinder />
        </div>
      </div>
    </div>
  );
}
