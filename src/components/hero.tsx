"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef, useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

import { HeroScene } from "@/components/hero-scene";

const chapters = [
  {
    label: "Log",
    detail: "Every cost, tagged, dated, and accounted for.",
  },
  {
    label: "Track",
    detail: "Budgets that move with you, not against you.",
  },
  {
    label: "See",
    detail: "Category clarity and project health at a glance.",
  },
];

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const shouldReduce = mounted && reduceMotion === true;
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const sceneY = useTransform(
    scrollYProgress,
    [0, 1],
    ["0%", shouldReduce ? "0%" : "16%"],
  );
  const sceneScale = useTransform(
    scrollYProgress,
    [0, 1],
    [1, shouldReduce ? 1 : 1.16],
  );
  const sceneOpacity = useTransform(scrollYProgress, [0, 0.82, 1], [1, 0.55, 0]);
  const contentY = useTransform(
    scrollYProgress,
    [0, 1],
    ["0%", shouldReduce ? "0%" : "-12%"],
  );
  const contentOpacity = useTransform(
    scrollYProgress,
    [0, 0.7, 1],
    [1, 0.65, 0],
  );

  return (
    <section
      ref={sectionRef}
      className="relative isolate flex min-h-svh flex-col overflow-hidden"
    >
      <motion.div
        style={{ y: sceneY, scale: sceneScale, opacity: sceneOpacity }}
        className="absolute inset-0 -z-10"
      >
        <HeroScene />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_8%,rgba(3,7,18,0.5)_52%,#030712_84%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-linear-to-t from-[#030712] via-[#030712]/60 to-transparent" />
      </motion.div>

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-4 pb-28 pt-36 text-center sm:px-6 lg:px-8"
      >
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/4 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.22em] text-white/60 backdrop-blur-md"
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
          </span>
          Cost intelligence, reimagined
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="mt-7 max-w-5xl text-balance text-5xl font-semibold leading-[0.94] tracking-[-0.045em] text-white sm:text-7xl lg:text-[6.25rem]"
        >
          Make every peso{" "}
          <span className="inline-block font-serif italic tracking-[-0.02em] text-transparent">
            <span className="bg-linear-to-r from-emerald-200 via-teal-100 to-indigo-200 bg-clip-text">
              count.
            </span>
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 max-w-xl text-balance text-base leading-relaxed text-white/55 sm:text-lg"
        >
          A cinematic command center for project budgets. Log spend, watch it
          move, and keep every peso in frame.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mt-16 grid w-full max-w-2xl grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/2 text-left backdrop-blur-sm sm:grid-cols-3"
        >
          {chapters.map((chapter, index) => (
            <div
              key={chapter.label}
              className="group relative bg-[#050b17]/50 px-5 py-5 transition-colors duration-300 hover:bg-white/5"
            >
              <span className="font-mono text-[10px] uppercase tracking-[0.32em] text-emerald-300/70">
                0{index + 1}
              </span>
              <p className="mt-2 text-sm font-semibold text-white">
                {chapter.label}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-white/45">
                {chapter.detail}
              </p>
            </div>
          ))}
        </motion.div>
      </motion.div>

      <motion.div
        style={{ opacity: contentOpacity }}
        className="pointer-events-none absolute inset-x-0 bottom-7 flex justify-center"
      >
        <div className="flex flex-col items-center gap-2 text-[10px] uppercase tracking-[0.35em] text-white/30">
          Scroll
          <span className="relative block h-10 w-px overflow-hidden bg-white/15">
            <motion.span
              animate={shouldReduce ? undefined : { y: [-16, 40] }}
              transition={{
                duration: 2.4,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeInOut",
              }}
              className="absolute inset-x-0 top-0 h-4 bg-linear-to-b from-emerald-300 to-transparent"
            />
          </span>
        </div>
      </motion.div>
    </section>
  );
}
