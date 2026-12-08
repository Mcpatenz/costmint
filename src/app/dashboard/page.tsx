import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { AnimatedNumber } from "@/components/animated-number";
import { AnimatedProgress } from "@/components/animated-progress";
import { ProjectForm } from "@/components/project-form";
import { Reveal } from "@/components/reveal";
import { StatusBadge } from "@/components/status-badge";
import { formatCurrency, formatDate } from "@/lib/format";
import { getDashboardData } from "@/lib/queries";



function StatCard({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: React.ReactNode;
  hint: string;
  accent: string;
}) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] p-5 backdrop-blur-xl transition-colors duration-300 hover:border-white/20 hover:bg-white/[0.045]">
      <div
        className={`absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent ${accent} to-transparent opacity-70`}
      />
      <p className="text-xs font-medium uppercase tracking-[0.16em] text-white/40">
        {label}
      </p>
      <p className="mt-2.5 text-3xl font-semibold tracking-tight text-white">
        {value}
      </p>
      <p className="mt-1 text-xs text-white/35">{hint}</p>
    </div>
  );
}

function ProgressBar({
  spent,
  budget,
  currency,
}: {
  spent: number;
  budget: number | null;
  currency: string;
}) {
  if (!budget) {
    return <p className="text-xs text-white/35">No budget set</p>;
  }
  const percent = Math.round((spent / budget) * 100);
  const tone =
    percent > 100
      ? "bg-rose-400"
      : percent > 80
        ? "bg-amber-400"
        : "bg-emerald-400";
  return (
    <div>
      <div className="flex items-center justify-between text-xs text-white/40">
        <span>
          {formatCurrency(spent, currency)} of {formatCurrency(budget, currency)}
        </span>
        <span
          className={
            percent > 100 ? "font-semibold text-rose-300" : "text-white/40"
          }
        >
          {percent}%
        </span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/[0.06]">
        <AnimatedProgress percent={percent} tone={tone} />
      </div>
    </div>
  );
}

async function DashboardContent({ userId }: { userId: string }) {
  const data = await getDashboardData(userId);
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Tracked spend"
          value={
            <AnimatedNumber
              value={data.totalSpend}
              prefix="₱"
              className="tabular-nums"
            />
          }
          hint={`${data.totalCostCount} cost ${data.totalCostCount === 1 ? "entry" : "entries"}`}
          accent="via-emerald-400/80"
        />
        <StatCard
          label="Total budget"
          value={
            <AnimatedNumber
              value={data.budgetTotal}
              prefix="₱"
              className="tabular-nums"
            />
          }
          hint={`${data.projects.length} ${data.projects.length === 1 ? "project" : "projects"}`}
          accent="via-indigo-400/80"
        />
        <StatCard
          label="Active projects"
          value={
            <AnimatedNumber
              value={data.activeProjectCount}
              className="tabular-nums"
            />
          }
          hint="Currently in progress"
          accent="via-cyan-400/80"
        />
      </div>

      <section className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] backdrop-blur-xl">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
          <h3 className="text-sm font-semibold text-white">Projects</h3>
          <Link
            href="/dashboard#new-project"
            className="text-xs font-medium text-emerald-300 transition hover:text-emerald-200"
          >
            Add project
          </Link>
        </div>

        {data.projects.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-white/40">
            No projects yet. Create your first project below.
          </p>
        ) : (
          <ul className="divide-y divide-white/[0.06]">
            {data.projects.map((project) => (
              <li key={project.id}>
                <Link
                  href={`/projects/${project.id}`}
                  className="group relative block px-5 py-4 transition-colors hover:bg-white/[0.035]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-semibold text-white">
                          {project.name}
                        </p>
                        <StatusBadge status={project.status} />
                      </div>
                      {project.description ? (
                        <p className="mt-1 line-clamp-1 text-xs text-white/40">
                          {project.description}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-3 text-right">
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {formatCurrency(project.spent, project.currency)}
                        </p>
                        <p className="text-xs text-white/35">
                          {project.costCount}{" "}
                          {project.costCount === 1 ? "entry" : "entries"}
                        </p>
                      </div>
                      <span className="grid h-7 w-7 place-items-center rounded-full border border-white/10 text-white/30 transition group-hover:border-emerald-400/40 group-hover:text-emerald-300">
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 16 16"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M4 12L12 4M6 4h6v6"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                    </div>
                  </div>
                  <div className="mt-3">
                    <ProgressBar
                      spent={project.spent}
                      budget={project.budget}
                      currency={project.currency}
                    />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-white/10 bg-white/[0.025] p-5 backdrop-blur-xl">
          <h3 className="text-sm font-semibold text-white">Spend by category</h3>
          {data.categories.length === 0 ? (
            <p className="mt-6 text-sm text-white/40">No categories yet.</p>
          ) : (
            <ul className="mt-4 space-y-3.5">
              {data.categories.map((category) => {
                const percent =
                  data.totalSpend > 0
                    ? Math.round((category.total / data.totalSpend) * 100)
                    : 0;
                return (
                  <li key={category.id}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 font-medium text-white/70">
                        <span
                          className="h-2.5 w-2.5 rounded-full shadow-[0_0_10px_currentColor]"
                          style={{
                            backgroundColor: category.color,
                            color: category.color,
                          }}
                        />
                        {category.name}
                      </span>
                      <span className="tabular-nums text-white/40">
                        {formatCurrency(category.total)} · {percent}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                      <AnimatedProgress
                        percent={percent}
                        tone=""
                        color={category.color}
                        className="shadow-[0_0_12px_rgba(255,255,255,0.15)]"
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-white/10 bg-white/[0.025] p-5 backdrop-blur-xl">
          <h3 className="text-sm font-semibold text-white">Recent costs</h3>
          {data.recentCosts.length === 0 ? (
            <p className="mt-6 text-sm text-white/40">No costs logged yet.</p>
          ) : (
            <ul className="mt-2 divide-y divide-white/[0.06]">
              {data.recentCosts.slice(0, 5).map((cost) => (
                <li
                  key={cost.id}
                  className="flex items-start justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white/90">
                      {cost.description}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-white/35">
                      <Link
                        href={`/projects/${cost.projectId}`}
                        className="transition hover:text-emerald-300"
                      >
                        {cost.projectName}
                      </Link>
                      {" · "}
                      {formatDate(cost.incurredAt)}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold tabular-nums text-white">
                    {formatCurrency(cost.amount, cost.currency)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-28 rounded-2xl border border-white/10 bg-white/[0.025]"
          />
        ))}
      </div>
      <div className="h-72 rounded-2xl border border-white/10 bg-white/[0.025]" />
      <div className="grid gap-6 md:grid-cols-2">
        <div className="h-56 rounded-2xl border border-white/10 bg-white/[0.025]" />
        <div className="h-56 rounded-2xl border border-white/10 bg-white/[0.025]" />
      </div>
    </div>
  );
}

export const instant = false;

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-28 sm:px-6 lg:px-8">
      <Reveal>
        <p className="text-xs font-medium uppercase tracking-[0.3em] text-indigo-300/70">
          Dashboard
        </p>
        <h1 className="mt-4 text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Your projects, in full frame.
        </h1>
        <p className="mt-3 max-w-2xl text-white/45">
          Signed in as {session.user.email}. Log spend against each project and
          see where the budget goes.
        </p>
      </Reveal>

      <div className="mt-10 grid items-start gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Suspense fallback={<DashboardSkeleton />}>
            <DashboardContent userId={session.user.id} />
          </Suspense>
        </div>
        <Reveal delay={0.1}>
          <aside
            id="new-project"
            className="h-fit scroll-mt-28 rounded-2xl border border-white/10 bg-white/[0.025] p-5 backdrop-blur-xl lg:sticky lg:top-24"
          >
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]" />
              <h3 className="text-sm font-semibold text-white">New project</h3>
            </div>
            <p className="mt-1 text-xs text-white/35">
              Set a budget and start tracking costs in Philippine peso.
            </p>
            <div className="mt-4">
              <ProjectForm />
            </div>
          </aside>
        </Reveal>
      </div>
    </div>
  );
}