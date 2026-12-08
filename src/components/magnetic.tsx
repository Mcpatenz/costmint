"use client";

import Link from "next/link";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { useSyncExternalStore, type ReactNode } from "react";

const emptySubscribe = () => () => {};

export function Magnetic({
  href,
  children,
  variant = "primary",
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "ghost";
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const shouldReduce = mounted && reduceMotion === true;
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 });

  const base =
    "group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full px-6 py-3 text-sm font-semibold transition-colors duration-300";
  const styles =
    variant === "primary"
      ? "text-slate-950 bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-200 shadow-[0_0_50px_-12px_rgba(52,211,153,0.85)] hover:shadow-[0_0_70px_-10px_rgba(52,211,153,1)]"
      : "text-white/90 border border-white/15 bg-white/[0.04] backdrop-blur-md hover:border-white/30 hover:bg-white/[0.08]";

  return (
    <motion.div
      style={shouldReduce ? undefined : { x: springX, y: springY }}
      onPointerMove={(event) => {
        if (shouldReduce) return;
        const rect = event.currentTarget.getBoundingClientRect();
        x.set((event.clientX - rect.left - rect.width / 2) * 0.18);
        y.set((event.clientY - rect.top - rect.height / 2) * 0.18);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      className="inline-flex"
    >
      <Link href={href} className={`${base} ${styles} ${className}`}>
        {variant === "primary" ? (
          <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/50 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
        ) : null}
        <span className="relative flex items-center gap-2">{children}</span>
      </Link>
    </motion.div>
  );
}
