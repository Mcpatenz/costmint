import Link from "next/link";

export default function ProjectNotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-6xl items-center justify-center px-4 py-28 sm:px-6 lg:px-8">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-white/[0.025] p-10 text-center backdrop-blur-xl">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/70 to-transparent" />
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-emerald-300/70">
          404
        </p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white">
          Project not found
        </h1>
        <p className="mt-2 text-sm text-white/45">
          This project may have been deleted or the link is incorrect.
        </p>
        <Link
          href="/#dashboard"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-200"
        >
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
