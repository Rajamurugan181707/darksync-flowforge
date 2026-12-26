"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ArrowUpRight, Radio, X } from "lucide-react";
import { ScrambleText } from "./ScrambleText";

/**
 * 1. Specular Light-Trail Cursor Canvas (Active Theory white/emerald/lime streak trail)
 */
export function SpecularCursorTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("(pointer: coarse)").matches
    ) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    interface TrailPoint {
      x: number;
      y: number;
      age: number;
      vx: number;
      vy: number;
    }

    const points: TrailPoint[] = [];
    let lastX = -100;
    let lastY = -100;

    const onMove = (e: PointerEvent) => {
      const vx = e.clientX - lastX;
      const vy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      points.push({ x: e.clientX, y: e.clientY, age: 0, vx, vy });
      if (points.length > 26) points.shift();
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = points.length - 1; i >= 0; i--) {
        points[i].age += 0.055;
        if (points[i].age >= 1) {
          points.splice(i, 1);
        }
      }

      if (points.length > 1) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let i = 1; i < points.length; i++) {
          const p0 = points[i - 1];
          const p1 = points[i];
          const alpha = Math.max(0, (1 - p1.age) * 0.42);
          const speed = Math.min(18, Math.hypot(p1.vx, p1.vy));

          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          const grad = ctx.createLinearGradient(p0.x, p0.y, p1.x, p1.y);
          grad.addColorStop(0, `rgba(34, 211, 238, ${alpha * 0.6})`);
          grad.addColorStop(0.5, `rgba(210, 255, 0, ${alpha})`);
          grad.addColorStop(1, `rgba(255, 255, 255, ${alpha * 0.9})`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = Math.max(1, (1 - p1.age) * (1.8 + speed * 0.14));
          ctx.lineCap = "round";
          ctx.stroke();
        }
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60]"
    />
  );
}

/**
 * 2. Interactive Audio Waveform Toggle + Active Theory MusicPlayerDOM Ticker
 * Uses Web Audio API procedural ambient telemetry drone (starts muted, activates on click)
 */
const AMBIENT_TRACKS = [
  "01. DARKSYNC — QUANTUM HUB PULSE",
  "02. BLR GRID — BAYESIAN DRIFT",
  "03. PEENYA ASRS — MIDNIGHT WAVE",
];

export function AudioWaveformPill() {
  const [audioOn, setAudioOn] = useState(false);
  const [trackIdx, setTrackIdx] = useState(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const toggleAudio = () => {
    if (!audioOn) {
      try {
        const AudioCtx =
          window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!audioCtxRef.current && AudioCtx) {
          const ctx = new AudioCtx();
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.001, ctx.currentTime);
          gain.connect(ctx.destination);

          // Warm sub-bass + harmonic shimmer drone
          const osc1 = ctx.createOscillator();
          osc1.type = "sine";
          osc1.frequency.setValueAtTime(55, ctx.currentTime);

          const osc2 = ctx.createOscillator();
          osc2.type = "triangle";
          osc2.frequency.setValueAtTime(110.2, ctx.currentTime);

          const filter = ctx.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.setValueAtTime(240, ctx.currentTime);

          osc1.connect(filter);
          osc2.connect(filter);
          filter.connect(gain);

          osc1.start();
          osc2.start();

          audioCtxRef.current = ctx;
          gainRef.current = gain;
        }
        if (audioCtxRef.current?.state === "suspended") {
          audioCtxRef.current.resume();
        }
        gainRef.current?.gain.exponentialRampToValueAtTime(
          0.035,
          (audioCtxRef.current?.currentTime ?? 0) + 0.45
        );
      } catch {
        // Fallback visual-only waveform if audio blocked
      }
      setAudioOn(true);
    } else {
      try {
        gainRef.current?.gain.exponentialRampToValueAtTime(
          0.0001,
          (audioCtxRef.current?.currentTime ?? 0) + 0.3
        );
      } catch {
        // ignore
      }
      setAudioOn(false);
    }
  };

  useEffect(() => {
    return () => {
      audioCtxRef.current?.close().catch(() => {});
    };
  }, []);

  return (
    <div className="relative flex items-center">
      <button
        type="button"
        onClick={toggleAudio}
        title={audioOn ? "Mute ambient telemetry audio" : "Enable ambient telemetry audio"}
        aria-label={audioOn ? "Mute ambient audio" : "Play ambient audio"}
        className="group flex h-8 items-center gap-0.5 rounded-full border border-white/15 bg-black/50 px-3 transition hover:border-[#d2ff00]/70"
      >
        {[0, 1, 2, 3, 4, 5, 6].map((bar) => (
          <motion.span
            key={bar}
            animate={
              audioOn
                ? {
                    scaleY: [0.3, 1.15 - (bar % 3) * 0.2, 0.45, 0.95, 0.3],
                  }
                : { scaleY: 0.14 }
            }
            transition={
              audioOn
                ? {
                    duration: 0.9 + bar * 0.11,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
                : { duration: 0.25 }
            }
            className={`h-3.5 w-[2px] origin-center rounded-full transition-colors ${
              audioOn ? "bg-[#d2ff00]" : "bg-zinc-500 group-hover:bg-zinc-300"
            }`}
          />
        ))}
      </button>

      {/* Active Theory MusicPlayerDOM floating ticker when audio is active */}
      <AnimatePresence>
        {audioOn && (
          <motion.div
            initial={{ opacity: 0, y: -6, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
            transition={{ duration: 0.25 }}
            className="fixed right-4 top-[72px] z-40 hidden items-center gap-2 rounded-full border border-[#d2ff00]/30 bg-black/75 px-3 py-1 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#d2ff00] backdrop-blur-md mix-blend-plus-lighter sm:flex"
          >
            <button
              type="button"
              onClick={() =>
                setTrackIdx((i) => (i - 1 + AMBIENT_TRACKS.length) % AMBIENT_TRACKS.length)
              }
              className="text-zinc-400 hover:text-white"
              aria-label="Previous ambient channel"
            >
              &lt;&lt;
            </button>
            <Radio className="h-3 w-3 animate-pulse text-cyan-400" />
            <span className="max-w-[210px] truncate">{AMBIENT_TRACKS[trackIdx]}</span>
            <button
              type="button"
              onClick={() => setTrackIdx((i) => (i + 1) % AMBIENT_TRACKS.length)}
              className="text-zinc-400 hover:text-white"
              aria-label="Next ambient channel"
            >
              &gt;&gt;
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * 3. Active Theory CONTACT / SYSTEM Frosted Refractive Glass Overlay with 3D Wireframe Globe & QR
 */
function WireframeGlobe3D() {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 0.28;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        state.pointer.y * 0.35 + 0.2,
        0.06
      );
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= dt * 0.45;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <sphereGeometry args={[1.65, 24, 18]} />
        <meshBasicMaterial color="#d2ff00" wireframe transparent opacity={0.28} />
      </mesh>
      <mesh>
        <sphereGeometry args={[1.25, 16, 12]} />
        <meshBasicMaterial color="#22d3ee" wireframe transparent opacity={0.18} />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 2.6, 0.3, 0]}>
        <torusGeometry args={[2.15, 0.015, 12, 80]} />
        <meshBasicMaterial color="#f4f4ee" transparent opacity={0.5} />
      </mesh>
    </group>
  );
}

interface SystemContactOverlayProps {
  open: boolean;
  onClose: () => void;
  onOpenGeminiModal: () => void;
}

export function SystemContactOverlay({
  open,
  onClose,
  onOpenGeminiModal,
}: SystemContactOverlayProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="at-contact-overlay"
          initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
          animate={{ opacity: 1, backdropFilter: "blur(24px)" }}
          exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[75] flex flex-col justify-between overflow-hidden bg-[#08090c]/82 p-6 text-[#f4f4ee] sm:p-10"
        >
          {/* Refractive noise grain sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                "radial-gradient(circle at 50% 45%, rgba(210, 255, 0, 0.14), transparent 52%), radial-gradient(circle at 20% 80%, rgba(34, 211, 238, 0.12), transparent 45%)",
            }}
          />

          {/* Top Bar */}
          <div className="relative z-10 flex items-center justify-between">
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.26em] text-zinc-400">
              <span className="text-[#d2ff00]">DARKSYNC</span> // GLOBAL TELEMETRY NETWORK
            </div>
            <button
              type="button"
              onClick={onClose}
              className="t-btn-press inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/50 px-5 py-2 font-mono-tech text-xs font-bold uppercase tracking-[0.22em] text-white hover:border-[#d2ff00] hover:text-[#d2ff00]"
            >
              <ScrambleText text="CLOSE-X" />
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Center 3D Wireframe Globe + Route Coordinates */}
          <div className="relative z-10 my-auto flex flex-col items-center justify-center text-center">
            <div className="h-56 w-56 sm:h-72 sm:w-72">
              <Canvas
                dpr={[1, 1.5]}
                camera={{ position: [0, 0, 5.2], fov: 45 }}
                gl={{ antialias: true, alpha: true }}
              >
                <WireframeGlobe3D />
              </Canvas>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 }}
              className="mt-2 font-mono-tech text-xs uppercase tracking-[0.34em] text-cyan-300"
            >
              BLR &rarr; MUM &rarr; DEL &rarr; HYD
            </motion.p>

            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.18 }}
              className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl"
            >
              FLOWFORGE<span className="font-editorial italic font-normal text-[#d2ff00]">@DARKSYNC.OS</span>
            </motion.h2>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="mt-6 flex flex-wrap items-center justify-center gap-3"
            >
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenGeminiModal();
                }}
                className="t-btn-press inline-flex items-center gap-2 rounded-full bg-[#d2ff00] px-6 py-2.5 font-mono-tech text-xs font-bold uppercase tracking-widest text-[#111111]"
              >
                Configure Gemini 2.5 Flash <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          </div>

          {/* Bottom Bar: Links Left + [ MOBILE SYNC ] QR Code Right */}
          <div className="relative z-10 flex flex-wrap items-end justify-between gap-6 border-t border-white/10 pt-5 font-mono-tech text-[10px] uppercase tracking-[0.22em] text-zinc-400">
            <div className="flex flex-wrap items-center gap-5">
              <span>HARMONIA27 · TRACK 04</span>
              <span className="text-zinc-600">/</span>
              <span>OWASP LLM TOP 10 GUARDED</span>
              <span className="text-zinc-600">/</span>
              <span className="text-[#d2ff00]">99.98% UPTIME</span>
            </div>

            {/* Active Theory [ MOBILE SYNC ] QR Block */}
            <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-black/60 p-2.5 backdrop-blur-md">
              <svg
                width="44"
                height="44"
                viewBox="0 0 21 21"
                fill="none"
                aria-label="Mobile Sync QR Matrix"
                className="rounded bg-white p-1"
              >
                {/* Clean geometric QR finder + data pattern */}
                <path
                  d="M0 0h7v7H0V0zm1 1v5h5V1H1zm1 1h3v3H2V2zm12-2h7v7h-7V0zm1 1v5h5V1h-5zm1 1h3v3h-3V2zM0 14h7v7H0v-7zm1 1v5h5v-5H1zm1 1h3v3H2v-3zm7-14h2v2H9V2zm3 1h1v3h-1V3zM9 6h2v2H9V6zm0 4h3v2H9v-2zm4-1h2v3h-2V9zm3 0h2v2h-2V9zm3 2h2v3h-2v-3zm-9 3h2v3h-2v-3zm3 2h3v2h-3v-2zm4 2h3v3h-3v-3zm-7 1h2v2H10v-2z"
                  fill="#111111"
                />
              </svg>
              <div className="pr-1">
                <p className="text-[10px] font-bold text-[#d2ff00]">[ MOBILE SYNC ]</p>
                <p className="mt-0.5 text-[9px] text-zinc-400">DARKSYNC-FLOWFORGE</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
