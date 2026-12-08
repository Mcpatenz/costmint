"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { PasswordInput } from "@/components/password-input";
import { loginAction } from "@/app/login/actions";
import { registerAction } from "@/app/register/actions";

type Mode = "login" | "register";

export function AuthModal({ mode }: { mode: Mode }) {
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") router.push("/");
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router]);

  const isLogin = mode === "login";

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center px-4 py-8"
      role="dialog"
      aria-modal="true"
      aria-label={isLogin ? "Sign in" : "Create account"}
    >
      <button
        type="button"
        aria-label="Close"
        onClick={() => router.push("/")}
        className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/10 bg-[#0b1220] p-6 shadow-2xl">
        <button
          type="button"
          onClick={() => router.push("/")}
          className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full border border-white/10 text-white/50 transition hover:bg-white/[0.06] hover:text-white"
          aria-label="Close"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>

        <p className="text-xs font-medium uppercase tracking-[0.3em] text-emerald-300/70">
          {isLogin ? "Welcome back" : "Get started"}
        </p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white">
          {isLogin ? "Sign in" : "Create account"}
        </h2>
        <p className="mt-1 text-sm text-white/45">
          {isLogin ? "Continue to your dashboard." : "Track projects and costs in PHP."}
        </p>

        {isLogin ? (
          <form action={loginAction} className="mt-6 space-y-4">
            <input type="hidden" name="from" value="modal" />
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
        ) : (
          <form action={registerAction} className="mt-6 space-y-4">
            <input type="hidden" name="from" value="modal" />
            <label className="block text-sm text-white/70">
              Name (optional)
              <input
                name="name"
                maxLength={80}
                className="mt-1.5 w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 text-white outline-none focus:border-emerald-400/50"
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
        )}

        <p className="mt-6 text-center text-sm text-white/45">
          {isLogin ? (
            <>
              No account?{" "}
              <Link href="/?auth=register" className="text-emerald-300 hover:text-emerald-200">
                Create one
              </Link>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <Link href="/?auth=login" className="text-emerald-300 hover:text-emerald-200">
                Sign in
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
