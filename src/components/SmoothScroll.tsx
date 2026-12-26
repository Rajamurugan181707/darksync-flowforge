"use client";

import "lenis/dist/lenis.css";
import { ReactLenis } from "lenis/react";
import { useReducedMotion } from "framer-motion";

export function SmoothScroll() {
  if (useReducedMotion()) return null;
  // allowNestedScroll lets the chat and audit-log boxes keep their own scrolling.
  return <ReactLenis root options={{ autoRaf: true, lerp: 0.1, allowNestedScroll: true }} />;
}
