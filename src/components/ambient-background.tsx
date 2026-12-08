export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(79,70,229,0.22),transparent_58%)]" />
      <div className="absolute -left-56 top-1/4 h-[34rem] w-[34rem] rounded-full bg-emerald-500/10 blur-[130px]" />
      <div className="absolute -right-56 bottom-0 h-[38rem] w-[38rem] rounded-full bg-indigo-600/15 blur-[150px]" />
      <div className="absolute inset-0 bg-grid opacity-40" />
      <div className="noise-overlay absolute inset-0 opacity-[0.035] mix-blend-soft-light" />
    </div>
  );
}
