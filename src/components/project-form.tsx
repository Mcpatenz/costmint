"use client";

import { useActionState } from "react";

import { createProject, type ActionState } from "@/lib/actions";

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

export function ProjectForm() {
  const [state, formAction, pending] = useActionState(
    createProject,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4">
      {state.status === "error" && state.message ? (
        <p className="rounded-xl border border-rose-400/20 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
          {state.message}
        </p>
      ) : null}

      <div>
        <label htmlFor="name" className={labelClass}>
          Project name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          placeholder="e.g. Website redesign"
          className={inputClass}
        />
        <FieldError messages={state.fieldErrors?.name} />
      </div>

      <div>
        <label htmlFor="description" className={labelClass}>
          Description <span className="text-slate-400">(optional)</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          placeholder="What is this project about?"
          className={`${inputClass} resize-none`}
        />
        <FieldError messages={state.fieldErrors?.description} />
      </div>

      <div>
        <label htmlFor="budget" className={labelClass}>
          Budget (PHP)
        </label>
        <input
          id="budget"
          name="budget"
          type="number"
          min="0"
          step="0.01"
          placeholder="0"
          className={inputClass}
        />
        <FieldError messages={state.fieldErrors?.budget} />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-200 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_30px_-10px_rgba(52,211,153,0.9)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Creating..." : "Create project"}
      </button>
    </form>
  );
}
