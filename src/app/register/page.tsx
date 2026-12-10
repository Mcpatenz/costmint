import Link from "next/link";
import { redirect } from "next/navigation";

import { getOptionalSession } from "@/auth";
import { PasswordInput } from "@/components/password-input";
import { registerAction } from "./actions";

export const instant = false;

export default async function RegisterPage() {
  const session = await getOptionalSession();
  if (session?.user) redirect("/dashboard");

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col justify-center px-4 py-24">
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl">
        <p className="text-xs font-medium uppercase tracking-[0.3em] text-emerald-300/70">
          Get started
        </p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white">
          Create account
        </h1>
        <p className="mt-1 text-sm text-white/45">
          Track projects and costs in PHP.
        </p>
        <form action={registerAction} className="mt-6 space-y-4">
          <label className="block text-sm text-white/70">
            Name (optional)
            <input
              name="name"
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 text-white outline-none focus:border-emerald-400/50"
              maxLength={80}
            />
          </label>
          <label className="block text-sm text-white/70">
            Email
            <input
              name="email"
              type="email"
              required
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 text-white outline-none focus:border-emerald-400/50"
            />
          </label>
          <PasswordInput
            name="password"
            label="Password"
            autoComplete="new-password"
            minLength={6}
          />
          <button
            type="submit"
            className="w-full rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-200"
          >
            Create account
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-white/45">
          Already have an account?{" "}
          <Link href="/login" className="text-emerald-300 hover:text-emerald-200">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
