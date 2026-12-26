"use client";

import React from "react";
import { motion, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";

interface ScrollVelocitySectionProps {
  children: React.ReactNode;
  className?: string;
  maxSkew?: number;
  diagonalReveal?: boolean;
}

/**
 * Active Theory-style GPU-composited scroll-velocity skew, inertia, and diagonal mask reveal.
 * Reacts smoothly to scroll speed and springs cleanly back to 0deg on rest.
 */
export function ScrollVelocitySection({
  children,
  className = "",
  maxSkew = 2.6,
  diagonalReveal = true,
}: ScrollVelocitySectionProps) {
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 42,
    stiffness: 320,
    mass: 0.45,
  });

  const skewY = useTransform(
    smoothVelocity,
    [-2200, 0, 2200],
    [-maxSkew, 0, maxSkew]
  );

  if (!diagonalReveal) {
    return (
      <motion.div style={{ skewY, willChange: "transform" }} className={className}>
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 36,
        clipPath: "polygon(0% 10%, 100% 0%, 100% 100%, 0% 100%)",
      }}
      whileInView={{
        opacity: 1,
        y: 0,
        clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
      }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
      style={{ skewY, willChange: "transform, clip-path" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
