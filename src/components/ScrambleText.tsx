"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";

interface ScrambleTextProps {
  text: string;
  className?: string;
  trigger?: boolean;
}

const GLYPHS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ/#*+";

/**
 * Active Theory signature alphanumeric glyph scramble on hover (e.g. WORK -> W6RK, CLOSE -> CL8SE-X)
 */
export function ScrambleText({ text, className = "", trigger }: ScrambleTextProps) {
  const [display, setDisplay] = useState(text);
  const rafRef = useRef<number | null>(null);

  const runScramble = useCallback(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setDisplay(text);
      return;
    }

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const start = performance.now();
    const duration = 320;

    const frame = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const revealedCount = Math.floor(progress * text.length);

      let out = "";
      for (let i = 0; i < text.length; i++) {
        if (text[i] === " " || i < revealedCount) {
          out += text[i];
        } else {
          out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }
      setDisplay(out);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        setDisplay(text);
      }
    };

    rafRef.current = requestAnimationFrame(frame);
  }, [text]);

  useEffect(() => {
    setDisplay(text);
  }, [text]);

  useEffect(() => {
    if (trigger) runScramble();
  }, [trigger, runScramble]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <span onMouseEnter={runScramble} className={className}>
      {display}
    </span>
  );
}
