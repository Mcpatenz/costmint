import Link from "next/link";
import { connection } from "next/server";

import { getOptionalSession } from "@/auth";
import { AuthModal } from "@/components/auth-modal";
import { FeatureRibbon } from "@/components/feature-ribbon";
import { Hero } from "@/components/hero";
import { Reveal } from "@/components/reveal";
import { redirect } from "next/navigation";

const features = [
  {
    title: "Budget guardrails",
    description:
      "Set a ceiling for every project. Watch spend approach it before it becomes a surprise.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M9 12l2 2 4-4"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    title: "Live ledger",
    description:
      "Log a cost and see the project total, category split, and remaining budget update instantly.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M4 18V9m5 9V5m5 13v-7m5 7V8"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    title: "Category clarity",
    description:
      "Know exactly where the money goes — labor, materials, software, travel, or overhead.",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M12 4v8l5.5 5.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

export const instant = false;

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ auth?: string; error?: string; registered?: string }>;
}) {
  await connection();
  const session = await getOptionalSession();
  if (session?.user) redirect("/dashboard");
  const sp = await searchParams;
  const authMode = sp.auth === "register" ? "register" : sp.auth === "login" ? "login" : null;

  return (
    <>
      {authMode ? <AuthModal mode={authMode} /> : null}
      <Hero />
      <FeatureRibbon />

      <section
        id="dashboard"
        className="relative mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8"
      >
        <Reveal>
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-emerald-300/70">
            The difference
          </p>
          <h2 className="mt-4 max-w-2xl text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Built for the way money actually moves through a project.
          </h2>
        </Reveal>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {features.map((feature, index) => (
            <Reveal key={feature.title} delay={index * 0.1}>
              <div className="group relative h-full overflow-hidden rounded-2xl border border-white/10 bg-white/2.5 p-6 backdrop-blur-xl transition-colors duration-300 hover:border-emerald-300/30 hover:bg-white/4.5">
                <div className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-linear-to-br from-white/10 to-transparent text-emerald-300">
                  {feature.icon}
                </div>
                <h3 className="mt-5 text-sm font-semibold text-white">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/45">
                  {feature.description}
                </p>
                <div className="pointer-events-none absolute -bottom-16 -right-16 h-40 w-40 rounded-full bg-emerald-400/0 blur-3xl transition-colors duration-500 group-hover:bg-emerald-400/10" />
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-14 flex flex-col items-center gap-4 text-center">
          <p className="text-white/50">Ready to track your projects?</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/register"
              className="rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-200"
            >
              Create account
            </Link>
            <Link
              href="/login"
              className="rounded-full border border-white/15 px-6 py-2.5 text-sm font-semibold text-white/90 transition hover:bg-white/6"
            >
              Log in
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
