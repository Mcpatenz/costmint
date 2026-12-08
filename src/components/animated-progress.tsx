"use client";

import { motion, useReducedMotion } from "motion/react";
import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

export function AnimatedProgress({
  percent,
  tone = "bg-emerald-400",
  color,
  className = "",
}: {
  percent: number;
  tone?: string;
  color?: string;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const shouldReduce = mounted && reduceMotion === true;
  const width = Math.min(Math.max(percent, 0), 100);

  return (
    <motion.div
      initial={shouldReduce ? { width: `${width}%` } : { width: 0 }}
      whileInView={{ width: `${width}%` }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 1.1, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
      style={color ? { backgroundColor: color } : undefined}
      className={`h-full rounded-full ${tone} ${className}`}
    />
  );
}
