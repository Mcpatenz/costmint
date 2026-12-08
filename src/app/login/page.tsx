import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { PasswordInput } from "@/components/password-input";
import { loginAction } from "./actions";

export const instant = false;

export default async function LoginPage() {
  const session = await auth();
  if (session?.user) redirect("/dashboard");

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col justify-center px-4 py-24">
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl">
        <p className="text-xs font-medium uppercase tracking-[0.3em] text-emerald-300/70">
          Welcome back
        </p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white">
          Sign in
        </h1>
        <p className="mt-1 text-sm text-white/45">
          Continue to your dashboard.
        </p>
        <form action={loginAction} className="mt-6 space-y-4">
          <label className="block text-sm text-white/70">
            Email
            <input
              name="email"
              type="email"
              required
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 text-white outline-none focus:border-emerald-400/50"
            />
          </label>
          <div className="space-y-2">
            <PasswordInput
              name="password"
              label="Password"
              autoComplete="current-password"
            />
            <div className="flex justify-end">
              <Link
                href="/forgot-password"
                className="text-xs text-emerald-300 transition hover:text-emerald-200"
              >
                Forgot password?
              </Link>
            </div>
          </div>
          <button
            type="submit"
            className="w-full rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-200"
          >
            Sign in
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-white/45">
          No account?{" "}
          <Link
            href="/register"
            className="text-emerald-300 hover:text-emerald-200"
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}