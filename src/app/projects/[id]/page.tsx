import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { auth } from "@/auth";
import { AnimatedProgress } from "@/components/animated-progress";
import { ConfirmSubmit } from "@/components/confirm-submit";
import { CostForm } from "@/components/cost-form";
import { Reveal } from "@/components/reveal";
import { StatusBadge } from "@/components/status-badge";
import { deleteCost, deleteProject, updateProjectStatus } from "@/lib/actions";
import { formatCurrency, formatDate } from "@/lib/format";
import { getProjectDetail } from "@/lib/queries";



const statusOptions = [
  { value: "ACTIVE", label: "Active" },
  { value: "ON_HOLD", label: "On hold" },
  { value: "COMPLETED", label: "Completed" },
  { value: "ARCHIVED", label: "Archived" },
];

function ProjectSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-8 w-40 rounded bg-white/[0.06]" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-24 rounded-2xl border border-white/10 bg-white/[0.025]"
          />
        ))}
      </div>
      <div className="h-72 rounded-2xl border border-white/10 bg-white/[0.025]" />
    </div>
  );
}

async function ProjectContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const { id } = await params;
  const data = await getProjectDetail(id, session.user.id);

  if (!data) {
    notFound();
  }

  const { project, spent, categories, costs } = data;
  const remaining = project.budget !== null ? project.budget - spent : null;
  const percent =
    project.budget && project.budget > 0
      ? Math.round((spent / project.budget) * 100)
      : null;
  const progressTone =
    percent !== null && percent > 100
      ? "bg-rose-400"
      : percent !== null && percent > 80
        ? "bg-amber-400"
        : "bg-emerald-400";
  const defaultDate = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6">
      <Reveal>
        <div>
          <Link
            href="/#dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-white/45 transition hover:text-emerald-300"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M13 8H3m4-4L3 8l4 4"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            All projects
          </Link>

          <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
                  {project.name}
                </h1>
                <StatusBadge status={project.status} />
              </div>
              {project.description ? (
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/45">
                  {project.description}
                </p>
              ) : null}
              <p className="mt-3 text-xs text-white/30">
                Created {formatDate(project.createdAt)} · Philippine peso
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <form
                action={updateProjectStatus}
                className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] p-1 backdrop-blur-md"
              >
                <input type="hidden" name="projectId" value={project.id} />
                <select
                  name="status"
                  defaultValue={project.status}
                  className="rounded-full border-0 bg-transparent px-3 py-1.5 text-xs text-white/80 outline-none focus:ring-0"
                >
                  {statusOptions.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                      className="bg-slate-900 text-white"
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
                >
                  Update
                </button>
              </form>

              <form action={deleteProject}>
                <input type="hidden" name="id" value={project.id} />
                <ConfirmSubmit
                  message={`Delete "${project.name}" and all of its costs?`}
                  className="rounded-full border border-rose-400/20 px-4 py-2 text-xs font-medium text-rose-300 transition hover:border-rose-400/40 hover:bg-rose-500/10"
                >
                  Delete
                </ConfirmSubmit>
              </form>
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal delay={0.05}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] p-5 backdrop-blur-xl">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/80 to-transparent" />
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-white/40">
              Spent
            </p>
            <p className="mt-2.5 text-2xl font-semibold tabular-nums text-white">
              {formatCurrency(spent, project.currency)}
            </p>
          </div>
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] p-5 backdrop-blur-xl">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/80 to-transparent" />
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-white/40">
              Budget
            </p>
            <p className="mt-2.5 text-2xl font-semibold tabular-nums text-white">
              {project.budget !== null
                ? formatCurrency(project.budget, project.currency)
                : "—"}
            </p>
          </div>
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] p-5 backdrop-blur-xl">
            <div
              className={`absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent to-transparent ${
                remaining !== null && remaining < 0
                  ? "via-rose-400/80"
                  : "via-cyan-400/80"
              }`}
            />
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-white/40">
              {remaining !== null && remaining < 0 ? "Over budget" : "Remaining"}
            </p>
            <p
              className={`mt-2.5 text-2xl font-semibold tabular-nums ${
                remaining !== null && remaining < 0
                  ? "text-rose-300"
                  : "text-white"
              }`}
            >
              {remaining !== null
                ? formatCurrency(Math.abs(remaining), project.currency)
                : "—"}
            </p>
          </div>
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] p-5 backdrop-blur-xl">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/80 to-transparent" />
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-white/40">
              Entries
            </p>
            <p className="mt-2.5 text-2xl font-semibold tabular-nums text-white">
              {costs.length}
            </p>
          </div>
        </div>
      </Reveal>

      {project.budget !== null ? (
        <Reveal delay={0.1}>
          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5 backdrop-blur-xl">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-white/80">Budget usage</span>
              <span
                className={
                  percent !== null && percent > 100
                    ? "font-semibold text-rose-300"
                    : "text-white/40"
                }
              >
                {percent}%
              </span>
            </div>
            <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-white/[0.06]">
              <AnimatedProgress
                percent={percent ?? 0}
                tone={progressTone}
              />
            </div>
          </div>
        </Reveal>
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <section className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] backdrop-blur-xl lg:col-span-2">
          <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
            <h2 className="text-sm font-semibold text-white">Costs</h2>
            <span className="text-xs text-white/35">
              {costs.length} {costs.length === 1 ? "entry" : "entries"}
            </span>
          </div>

          {costs.length === 0 ? (
            <p className="px-5 py-12 text-center text-sm text-white/40">
              No costs yet. Add the first one using the form.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-white/[0.03] text-[10px] uppercase tracking-[0.18em] text-white/35">
                  <tr>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium">Description</th>
                    <th className="px-5 py-3 font-medium">Category</th>
                    <th className="px-5 py-3 text-right font-medium">Amount</th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {costs.map((cost: {
            id: string;
            description: string;
            vendor: string | null;
            amount: number;
            incurredAt: Date;
            categoryName: string | null;
            categoryColor: string | null;
          }) => (
                    <tr
                      key={cost.id}
                      className="transition-colors hover:bg-white/[0.035]"
                    >
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs text-white/40">
                        {formatDate(cost.incurredAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-white/90">
                          {cost.description}
                        </p>
                        {cost.vendor ? (
                          <p className="mt-0.5 text-xs text-white/35">
                            {cost.vendor}
                          </p>
                        ) : null}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        {cost.categoryName ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-white/65">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{
                                backgroundColor: cost.categoryColor ?? "#94a3b8",
                              }}
                            />
                            {cost.categoryName}
                          </span>
                        ) : (
                          <span className="text-xs text-white/25">
                            Uncategorized
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right font-semibold tabular-nums text-white">
                        {formatCurrency(cost.amount, project.currency)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <form action={deleteCost}>
                          <input type="hidden" name="id" value={cost.id} />
                          <ConfirmSubmit
                            message="Delete this cost entry?"
                            className="text-xs font-medium text-white/25 transition hover:text-rose-300"
                          >
                            Remove
                          </ConfirmSubmit>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <aside className="h-fit rounded-2xl border border-white/10 bg-white/[0.025] p-5 backdrop-blur-xl lg:sticky lg:top-24">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]" />
            <h2 className="text-sm font-semibold text-white">Add cost</h2>
          </div>
          <p className="mt-1 text-xs text-white/35">
            Log spend against this project.
          </p>
          <div className="mt-4">
            <CostForm
              projectId={project.id}
              categories={categories}
              defaultDate={defaultDate}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}

export const instant = false;

export default function ProjectPage({ params }: PageProps<"/projects/[id]">) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-28 sm:px-6 lg:px-8">
      <Suspense fallback={<ProjectSkeleton />}>
        <ProjectContent params={params} />
      </Suspense>
    </div>
  );
}
