"use client";

import { useActionState } from "react";

import { createCost, type ActionState } from "@/lib/actions";

const initialState: ActionState = { status: "idle" };

const inputClass =
  "mt-1.5 block w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white shadow-inner outline-none transition placeholder:text-white/25 focus:border-emerald-400/50 focus:bg-white/[0.06] focus:ring-2 focus:ring-emerald-400/20";

const labelClass =
  "block text-xs font-medium uppercase tracking-[0.12em] text-white/50";

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages?.length) {
    return null;
  }

  return <p className="mt-1 text-xs text-rose-300">{messages[0]}</p>;
}

export function CostForm({
  projectId,
  categories,
  defaultDate,
}: {
  projectId: string;
  categories: { id: string; name: string }[];
  defaultDate: string;
}) {
  const [state, formAction, pending] = useActionState(createCost, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="projectId" value={projectId} />

      {state.status === "error" && state.message ? (
        <p className="rounded-xl border border-rose-400/20 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
          {state.message}
        </p>
      ) : null}

      <div>
        <label htmlFor="cost-description" className={labelClass}>
          Description
        </label>
        <input
          id="cost-description"
          name="description"
          type="text"
          required
          placeholder="e.g. Design retainer"
          className={inputClass}
        />
        <FieldError messages={state.fieldErrors?.description} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="amount" className={labelClass}>
            Amount
          </label>
          <input
            id="amount"
            name="amount"
            type="number"
            min="0"
            step="0.01"
            required
            placeholder="0.00"
            className={inputClass}
          />
          <FieldError messages={state.fieldErrors?.amount} />
        </div>

        <div>
          <label htmlFor="incurredAt" className={labelClass}>
            Date
          </label>
          <input
            id="incurredAt"
            name="incurredAt"
            type="date"
            defaultValue={defaultDate}
            className={inputClass}
          />
          <FieldError messages={state.fieldErrors?.incurredAt} />
        </div>
      </div>

      <div>
        <label htmlFor="vendor" className={labelClass}>
          Vendor <span className="text-slate-400">(optional)</span>
        </label>
        <input
          id="vendor"
          name="vendor"
          type="text"
          placeholder="e.g. Acme Studio"
          className={inputClass}
        />
        <FieldError messages={state.fieldErrors?.vendor} />
      </div>

      <div>
        <label htmlFor="categoryId" className={labelClass}>
          Category
        </label>
        <select id="categoryId" name="categoryId" className={inputClass}>
          <option value="">Uncategorized</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <FieldError messages={state.fieldErrors?.categoryId} />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-200 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_30px_-10px_rgba(52,211,153,0.9)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Adding..." : "Add cost"}
      </button>
    </form>
  );
}
