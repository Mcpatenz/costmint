import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";

import { AmbientBackground } from "@/components/ambient-background";
import { AuthToast } from "@/components/auth-toast";
import { NavAuth } from "@/components/nav-auth";
import { ScrollProgress } from "@/components/scroll-progress";
import { SmoothScroll } from "@/components/smooth-scroll";
import { Toaster } from "sonner";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CostMint By Mcpatenz — Project cost tracking",
  description:
    "A cinematic command center for project budgets, costs, and spending in Philippine peso.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#030712] text-slate-100">
        <SmoothScroll />
        <ScrollProgress />
        <AmbientBackground />
        <Toaster richColors position="top-right" />

        <header className="fixed inset-x-0 top-0 z-40 border-b border-white/6 bg-[#030712]/70 backdrop-blur-xl">
          <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <Link
              href="/"
              className="group flex items-center gap-2.5"
              aria-label="CostMint By Mcpatenz home"
            >
              <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-linear-to-br from-emerald-400 via-teal-400 to-cyan-400 text-sm font-bold text-slate-950 shadow-[0_0_30px_-6px_rgba(52,211,153,0.8)] transition-transform duration-500 group-hover:rotate-6">
                C
              </span>
              <span className="text-sm font-semibold tracking-tight text-white">
                CostMint <span className="text-emerald-300">By Mcpatenz</span>
              </span>
            </Link>
            <Suspense fallback={<div className="h-9 w-48" />}>
              <NavAuth />
            </Suspense>
          </div>
        </header>
        <Suspense fallback={null}>
          <AuthToast />
        </Suspense>

        <main className="flex-1">{children}</main>

        <footer className="relative border-t border-white/6 bg-[#030712]">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-end md:justify-between lg:px-8">
            <div>
              <p className="text-lg font-semibold tracking-tight text-white">
                CostMint <span className="text-emerald-300">By Mcpatenz</span>
              </p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-white/40">
                Keep every project, every category, and every peso in perfect
                view.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-5 text-xs text-white/40">
              <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/25">
                ₱ PHP · 2026
              </span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
