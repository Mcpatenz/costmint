const items = [
  "Budget guardrails",
  "Real-time ledger",
  "Category clarity",
  "Project health",
  "Every peso accounted",
  "Zero spreadsheets",
];

export function FeatureRibbon() {
  return (
    <div className="relative overflow-hidden border-y border-white/10 bg-white/[0.02] py-4">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-[#030712] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-[#030712] to-transparent" />
      <div className="flex w-max animate-marquee items-center gap-10 whitespace-nowrap">
        {[...items, ...items].map((item, index) => (
          <div
            key={`${item}-${index}`}
            className="flex items-center gap-10 text-xs font-medium uppercase tracking-[0.28em] text-white/35"
          >
            <span>{item}</span>
            <span className="h-1 w-1 rounded-full bg-emerald-400/60" />
          </div>
        ))}
      </div>
    </div>
  );
}
