"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";

interface DiaTextRevealProps {
  text: string | string[];
  className?: string;
  colors?: string[];
  duration?: number;
  delay?: number;
  repeat?: boolean;
  repeatDelay?: number;
  lockWidth?: boolean;
}

export function DiaTextReveal({
  text,
  className,
  colors = ["#A97CF8", "#F38CB8", "#FDCC92"],
  duration = 0.8,
  delay = 0.1,
  repeat = false,
  repeatDelay = 2,
  lockWidth = false,
}: DiaTextRevealProps) {
  const texts = Array.isArray(text) ? text : [text];
  const [index, setIndex] = useState(0);
  const currentText = texts[index];

  useEffect(() => {
    if (!repeat || texts.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % texts.length);
    }, (duration * 2 + delay + repeatDelay) * 1000);
    return () => clearInterval(timer);
  }, [repeat, texts.length, duration, delay, repeatDelay]);

  const gradient = `linear-gradient(90deg, ${colors.join(", ")})`;

  // lockWidth: reserve space of the widest string to prevent layout shift
  const widestText = lockWidth
    ? texts.reduce((a, b) => (a.length > b.length ? a : b))
    : currentText;

  return (
    /*
     * inline-block + whitespace-nowrap: the span sizes to its text content
     * only — the gradient band will be constrained to this width, never
     * the full container.
     */
    <span className={cn("relative inline-block whitespace-nowrap", className)}>
      <AnimatePresence mode="wait">
        <motion.span
          key={currentText}
          className="relative inline-block"
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          {/* Invisible spacer — reserves correct layout width */}
          <span className="invisible select-none" aria-hidden>
            {widestText}
          </span>

          {/*
           * Layer 1 — Foreground text.
           * Starts hidden, fades in after the gradient sweep finishes.
           */}
          <motion.span
            className="absolute inset-0"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { delay: delay + duration * 0.65, duration: 0.25 },
              },
              exit: { opacity: 0, transition: { duration: 0.15 } },
            }}
          >
            {currentText}
          </motion.span>

          {/*
           * Layer 2 — Gradient-coloured text (bg-clip-text).
           * Uses clip-path to sweep from left → right, exposing the gradient
           * only through the character shapes. Then fades out as Layer 1
           * takes over.
           */}
          <motion.span
            aria-hidden
            className="absolute inset-0 text-transparent bg-clip-text select-none"
            style={{ backgroundImage: gradient }}
            variants={{
              hidden: { clipPath: "inset(0 100% 0 0 round 2px)", opacity: 1 },
              visible: {
                clipPath: [
                  "inset(0 100% 0 0 round 2px)",
                  "inset(0 0% 0 0 round 2px)",
                  "inset(0 0% 0 0 round 2px)",
                ],
                opacity: [1, 1, 0],
                transition: {
                  delay,
                  duration,
                  times: [0, 0.55, 1],
                  ease: "easeInOut",
                },
              },
              exit: { opacity: 0, transition: { duration: 0.15 } },
            }}
          >
            {currentText}
          </motion.span>
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
