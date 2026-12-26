"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import { motion, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";
import { ArrowDown, ArrowUpRight, Flame, Timer } from "lucide-react";
import type { NetworkSnapshot } from "@/lib/types";
import { DarkSyncLogo } from "./DarkSyncLogo";
import { ScrambleText } from "./ScrambleText";

interface ActiveTheoryHeroProps {
  snapshot: NetworkSnapshot;
  waveCountdown: string;
  busyAction: string | null;
  onSimulateSpike: () => void;
  onOpenIdstLab: () => void;
  onOpenTwin: () => void;
}

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uVelocity;
  varying vec2 vUv;
  varying float vElevation;
  varying float vDist;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Multi-octave topographic wave displacement (Active Theory liquid mesh)
    float wave1 = sin(pos.x * 0.72 + uTime * 0.55) * cos(pos.y * 0.65 + uTime * 0.42) * 0.42;
    float wave2 = sin(pos.x * 1.45 - uTime * 0.85 + pos.y * 0.9) * 0.16;

    // Pointer-reactive fluid ripple
    vec2 mouseWorld = vec2(uMouse.x * 6.5, uMouse.y * 3.8);
    float dist = length(pos.xy - mouseWorld);
    vDist = dist;
    float ripple = exp(-dist * 0.55) * sin(dist * 3.8 - uTime * 5.0) * (0.38 + uVelocity * 0.85);

    float elevation = wave1 + wave2 + ripple;
    pos.z += elevation;
    vElevation = elevation;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uVelocity;
  varying vec2 vUv;
  varying float vElevation;
  varying float vDist;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    // Deep Active Theory obsidian ink + subtle teal/amber radial backlight
    vec3 baseDark = vec3(0.042, 0.046, 0.056);
    vec3 midMetal = vec3(0.13, 0.145, 0.17);
    vec3 acidLime = vec3(0.824, 1.0, 0.0);    // #d2ff00
    vec3 biolumCyan = vec3(0.13, 0.83, 0.93); // #22d3ee
    vec3 crispWhite = vec3(0.95, 0.96, 0.94);

    float ridge = smoothstep(0.18, 0.55, vElevation);
    float contour = abs(fract(vElevation * 4.5) - 0.5);
    float lineMask = 1.0 - smoothstep(0.0, 0.052, contour);

    float cursorGlow = exp(-vDist * 0.52) * (0.45 + uVelocity * 0.6);

    // Subtle teal center halo behind the 3D emblem
    float centerHalo = exp(-length(vUv - 0.5) * 3.1);

    vec3 col = mix(baseDark, midMetal, ridge * 0.82);
    col += biolumCyan * centerHalo * 0.14;
    col += mix(acidLime, biolumCyan, 0.25) * lineMask * (0.15 + cursorGlow * 0.58);
    col += crispWhite * smoothstep(0.42, 0.78, vElevation) * 0.16;
    col += acidLime * cursorGlow * 0.24;

    float grain = (hash(vUv * 420.0 + fract(uTime)) - 0.5) * 0.032;
    float vig = smoothstep(0.95, 0.18, length(vUv - 0.5));
    col = (col + grain) * (0.45 + 0.55 * vig);

    gl_FragColor = vec4(col, 1.0);
  }
`;

function FluidShaderBackdrop() {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const emblemRef = useRef<THREE.Group>(null);
  const figure8Ref = useRef<THREE.Mesh>(null);
  const prevMouse = useRef(new THREE.Vector2(0, 0));
  const smoothMouse = useRef(new THREE.Vector2(0, 0));
  const smoothVel = useRef(0);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uVelocity: { value: 0 },
    }),
    []
  );

  // Active Theory signature Figure-8 Ribbon Loop beneath the 3D emblem
  const figure8Geo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 96; i++) {
      const t = (i / 96) * Math.PI * 2;
      const x = Math.sin(t) * 2.15;
      const y = Math.sin(t * 2) * 0.42 - 1.55;
      const z = Math.cos(t) * 0.85;
      pts.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    return new THREE.TubeGeometry(curve, 128, 0.022, 8, true);
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const scrollY = typeof window !== "undefined" ? window.scrollY : 0;
    const heroScroll = THREE.MathUtils.clamp(scrollY / 680, 0, 1);

    smoothMouse.current.lerp(state.pointer, 0.08);
    const speed = smoothMouse.current.distanceTo(prevMouse.current) / Math.max(dt, 0.008);
    prevMouse.current.copy(smoothMouse.current);
    smoothVel.current = THREE.MathUtils.lerp(
      smoothVel.current,
      Math.min(1.8, speed * 0.22),
      0.1
    );

    if (matRef.current) {
      matRef.current.uniforms.uTime.value += dt;
      matRef.current.uniforms.uMouse.value.copy(smoothMouse.current);
      matRef.current.uniforms.uVelocity.value = smoothVel.current;
    }

    // Active Theory Metallic Iridescent Ring Emblem rotates & scales into portal on scroll
    if (emblemRef.current) {
      emblemRef.current.rotation.y += dt * 0.26;
      emblemRef.current.rotation.x = THREE.MathUtils.lerp(
        emblemRef.current.rotation.x,
        smoothMouse.current.y * 0.32 + heroScroll * 0.85,
        0.07
      );
      emblemRef.current.rotation.z = THREE.MathUtils.lerp(
        emblemRef.current.rotation.z,
        -smoothMouse.current.x * 0.22 + heroScroll * 0.5,
        0.07
      );
      const portalScale = 1 + heroScroll * 1.45;
      emblemRef.current.scale.setScalar(
        THREE.MathUtils.lerp(emblemRef.current.scale.x, portalScale, 0.08)
      );
    }

    if (figure8Ref.current) {
      figure8Ref.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.4) * 0.25 + heroScroll * 1.1;
      figure8Ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.9) * 0.08 - heroScroll * 0.6;
    }
  });

  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[3, 3, 4]} intensity={2.2} color="#d2ff00" />
      <pointLight position={[-3.5, -2, 3]} intensity={1.8} color="#22d3ee" />

      <mesh position={[0, 0, -1.6]}>
        <planeGeometry args={[18, 11, 96, 64]} />
        <shaderMaterial
          ref={matRef}
          vertexShader={VERTEX_SHADER}
          fragmentShader={FRAGMENT_SHADER}
          uniforms={uniforms}
        />
      </mesh>

      {/* Active Theory Iridescent Metallic Ring Emblem + Inner Core */}
      <group ref={emblemRef} position={[0, 0.05, 0.55]}>
        <mesh>
          <torusGeometry args={[1.65, 0.055, 24, 96]} />
          <meshStandardMaterial
            color="#e5f995"
            emissive="#d2ff00"
            emissiveIntensity={0.45}
            metalness={0.92}
            roughness={0.14}
          />
        </mesh>
        <mesh rotation={[Math.PI / 3, Math.PI / 5, 0]}>
          <torusGeometry args={[1.42, 0.018, 16, 72]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.42} />
        </mesh>
        <mesh>
          <octahedronGeometry args={[1.18, 1]} />
          <meshBasicMaterial color="#d2ff00" wireframe transparent opacity={0.14} />
        </mesh>
      </group>

      {/* Active Theory Glowing Figure-8 Ribbon Loop */}
      <mesh ref={figure8Ref} geometry={figure8Geo} position={[0, 0, 0.25]}>
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.48} />
      </mesh>

      {/* Swirling Amber/Lime & Cyan Bokeh Particles */}
      <Sparkles
        count={48}
        scale={[10, 6, 4]}
        position={[0, 0, 0.4]}
        size={1.8}
        speed={0.35}
        color="#d2ff00"
        opacity={0.42}
      />
      <Sparkles
        count={32}
        scale={[9, 5.5, 4]}
        position={[0, 0, 0.8]}
        size={1.4}
        speed={0.28}
        color="#22d3ee"
        opacity={0.35}
      />
    </>
  );
}

export function ActiveTheoryHero({
  snapshot,
  waveCountdown,
  busyAction,
  onSimulateSpike,
  onOpenIdstLab,
  onOpenTwin,
}: ActiveTheoryHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  // Scroll-driven Z-depth portal zoom & perspective transformation
  const contentScale = useTransform(scrollYProgress, [0, 1], [1, 1.18]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.72, 1], [1, 0.45, 0]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -72]);
  const scrollPromptOpacity = useTransform(scrollYProgress, [0, 0.16], [1, 0]);

  // Velocity-coupled RGB chromatic aberration on hero typography
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smoothVel = useSpring(velocity, { stiffness: 260, damping: 32 });
  const rgbShift = useTransform(smoothVel, [-2400, 0, 2400], [-6, 0, 6]);
  const textShadow = useTransform(rgbShift, (v) =>
    Math.abs(v) > 0.35
      ? `${v.toFixed(1)}px 0 0 rgba(34, 211, 238, 0.65), ${(-v).toFixed(1)}px 0 0 rgba(210, 255, 0, 0.65)`
      : "0 0 0 transparent"
  );

  return (
    <section
      ref={sectionRef}
      className="relative -mx-4 -mt-8 h-[calc(100vh-64px)] min-h-[640px] w-[calc(100%+2rem)] overflow-hidden bg-[#0a0b0e] sm:-mx-6 sm:w-[calc(100%+3rem)]"
    >
      {/* Full-Viewport 100vw WebGL GLSL Fluid Shader + Emblem + Figure-8 Stage */}
      <div className="absolute inset-0 z-0">
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: [0, 0, 5.4], fov: 46 }}
          gl={{ antialias: true, powerPreference: "high-performance" }}
        >
          <FluidShaderBackdrop />
        </Canvas>
      </div>

      {/* Active Theory Extreme-Corner HUD Framing */}
      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-5 sm:p-8 lg:p-10">
        {/* TOP CORNERS */}
        <div className="flex items-start justify-between gap-4 font-mono-tech text-[10px] uppercase tracking-[0.22em] text-zinc-400">
          <div className="flex items-center gap-3">
            <DarkSyncLogo
              size={30}
              className="shrink-0 rounded-[9px] shadow-lg shadow-[#d2ff00]/25"
            />
            <div className="space-y-1">
              <p className="flex items-center gap-2 text-[#d2ff00]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#d2ff00]" />
                DARKSYNC // SYSTEM 05
              </p>
              <p className="hidden text-zinc-500 sm:block">
                HARMONIA27 · FLOWFORGE PURE SOFTWARE
              </p>
            </div>
          </div>

          <div className="space-y-1 text-right">
            <p className="inline-flex items-center gap-1.5 text-white">
              <Timer className="h-3 w-3 text-[#d2ff00]" />
              NEXT HUB WAVE {waveCountdown}
            </p>
            <p className="hidden text-zinc-500 sm:block">
              12.9716° N · 77.5946° E · BLR GRID
            </p>
          </div>
        </div>

        {/* CENTER MONUMENTAL KINETIC TYPOGRAPHY WITH PORTAL ZOOM & RGB SPLIT */}
        <motion.div
          style={{ scale: contentScale, opacity: contentOpacity, y: contentY }}
          className="pointer-events-auto mx-auto flex max-w-4xl flex-col items-center text-center will-change-transform"
        >
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/50 px-4 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#d2ff00] backdrop-blur-md"
          >
            MOVE CURSOR TO DISTORT TELEMETRY FIELD
          </motion.div>

          <div className="overflow-hidden">
            <motion.h1
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              style={{ textShadow }}
              className="font-display text-5xl font-bold uppercase leading-[0.94] tracking-[-0.04em] text-[#f4f4ee] sm:text-7xl lg:text-[6rem]"
            >
              DARK
              <span className="font-editorial font-normal italic text-[#d2ff00]">SYNC</span>
            </motion.h1>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 max-w-xl text-xs leading-relaxed tracking-wide text-zinc-300 sm:text-sm"
          >
            Eliminating quick-commerce{" "}
            <span className="font-semibold text-white">ghost inventory</span> with Bayesian
            shelf-drift inference, 9-minute peer IDST shuttles, FEFO expiry control, and autonomous
            Mother-Hub replenishment.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="mt-7 flex flex-wrap items-center justify-center gap-3"
          >
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={onSimulateSpike}
              className="t-btn-press inline-flex items-center gap-2 rounded-full bg-[#d2ff00] px-6 py-3 text-xs font-bold uppercase tracking-widest text-[#111111] shadow-lg shadow-[#d2ff00]/20 disabled:opacity-50"
            >
              <Flame className="h-4 w-4" />
              <ScrambleText text="SIMULATE GHOST SPIKE" />
            </button>
            <button
              type="button"
              onClick={onOpenTwin}
              className="t-btn-press inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/45 px-5 py-3 text-xs font-semibold uppercase tracking-widest text-white backdrop-blur-md hover:border-[#d2ff00] hover:text-[#d2ff00]"
            >
              <ScrambleText text="ENTER 3D HUB TWIN" /> <ArrowUpRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onOpenIdstLab}
              className="t-btn-press hidden items-center gap-2 rounded-full border border-white/15 bg-black/35 px-5 py-3 text-xs font-semibold uppercase tracking-widest text-zinc-200 backdrop-blur-md hover:border-[#d2ff00] hover:text-[#d2ff00] sm:inline-flex"
            >
              <ScrambleText text="IDST & FEFO LAB" />
            </button>
          </motion.div>
        </motion.div>

        {/* BOTTOM CORNERS */}
        <div className="flex flex-wrap items-end justify-between gap-4 font-mono-tech text-[10px] uppercase tracking-[0.18em]">
          {/* Bottom-Left Live Telemetry Metrics */}
          <div className="pointer-events-auto flex flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-black/55 px-4 py-2.5 backdrop-blur-md">
            <div>
              <span className="block text-zinc-500">GHOST UNITS</span>
              <span className="text-sm font-bold tabular-nums text-red-400">
                {snapshot.kpis.totalGhostUnitsDetected}
              </span>
            </div>
            <span className="h-6 w-px bg-white/10" />
            <div>
              <span className="block text-zinc-500">INR PROTECTED</span>
              <span className="text-sm font-bold tabular-nums text-[#d2ff00]">
                ₹{snapshot.kpis.revenueProtectedInr.toLocaleString("en-IN")}
              </span>
            </div>
            <span className="h-6 w-px bg-white/10" />
            <div>
              <span className="block text-zinc-500">10M SLA</span>
              <span className="text-sm font-bold tabular-nums text-white">
                {snapshot.kpis.slaCompliancePct}%
              </span>
            </div>
          </div>

          {/* Active Theory SCROLL DOWN prompt that fades out smoothly on scroll */}
          <motion.div
            style={{ opacity: scrollPromptOpacity }}
            className="hidden items-center gap-2.5 text-zinc-400 sm:flex"
          >
            <span>SCROLL DOWN</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 text-[#d2ff00]">
              <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
            </span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
