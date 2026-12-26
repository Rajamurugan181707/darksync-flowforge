"use client";

import { useInView } from "framer-motion";
import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Float,
  Line,
  OrbitControls,
  Sparkles,
} from "@react-three/drei";
import type {
  DarkStore,
  InterStoreTransfer,
  MotherHub,
  ReplenishmentOrder,
} from "@/lib/types";

interface SupplyNetwork3DProps {
  motherHub: MotherHub;
  darkStores: DarkStore[];
  replenishmentOrders: ReplenishmentOrder[];
  interStoreTransfers?: InterStoreTransfer[];
  selectedStoreId: string | null;
  onSelectStore: (id: string) => void;
  heightClass?: string;
  scrollReactive?: boolean;
  allowWheelZoom?: boolean;
}

const STATUS_HEX: Record<DarkStore["status"], string> = {
  OPTIMAL: "#d2ff00", // Lando Norris Acid-Lime
  WARNING: "#f59e0b", // Motorsport Amber
  CRITICAL: "#ff3b30", // Telemetry Red
};

/**
 * Scroll-coupled & pointer-reactive 3D moving hero camera rig
 */
function MovingHeroCameraRig({ scrollReactive }: { scrollReactive: boolean }) {
  const targetVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    if (!scrollReactive) return;
    const scrollY = typeof window !== "undefined" ? window.scrollY : 0;
    const heroFactor = Math.min(1, Math.max(0, scrollY / 680));

    const angle = heroFactor * 0.75 + state.pointer.x * 0.18;
    const radius = 8.4 - heroFactor * 1.4;
    const height = 4.9 - heroFactor * 1.25 + state.pointer.y * 0.35;

    targetVec.set(Math.sin(angle) * radius, height, Math.cos(angle) * radius);
    state.camera.position.lerp(targetVec, 0.045);
    state.camera.lookAt(0, 0.35, 0);
  });

  return null;
}

/**
 * Authored Multi-Part Industrial 3D Mother-Hub Complex (ASRS Tower + Docking Bays + Radar Array)
 */
function MotherHubComplex({ position }: { position: [number, number, number] }) {
  const radarRef = useRef<THREE.Group>(null);
  const pulseRingRef = useRef<THREE.Mesh>(null);
  const coreLightRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (radarRef.current) {
      radarRef.current.rotation.y += dt * 0.85;
    }
    if (pulseRingRef.current) {
      const s = 1 + ((state.clock.elapsedTime * 0.55) % 1) * 0.65;
      pulseRingRef.current.scale.set(s, s, 1);
      const mat = pulseRingRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, 0.55 * (1 - ((state.clock.elapsedTime * 0.55) % 1)));
    }
    if (coreLightRef.current) {
      coreLightRef.current.position.y =
        0.55 + Math.sin(state.clock.elapsedTime * 2.2) * 0.35;
    }
  });

  return (
    <group position={position}>
      {/* Octagonal brushed-titanium foundation plinth */}
      <mesh position={[0, -0.35, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.38, 1.52, 0.24, 8]} />
        <meshStandardMaterial color="#1f2026" metalness={0.82} roughness={0.32} />
      </mesh>

      {/* 4 Architectural Docking Bay Wings */}
      {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((rot, idx) => (
        <group key={idx} rotation={[0, rot, 0]}>
          <mesh position={[0.98, -0.1, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.62, 0.32, 0.44]} />
            <meshStandardMaterial color="#27272a" metalness={0.75} roughness={0.35} />
          </mesh>
          {/* Glowing acid-lime loading-bay strip */}
          <mesh position={[1.3, -0.14, 0]}>
            <boxGeometry args={[0.03, 0.12, 0.3]} />
            <meshBasicMaterial color="#d2ff00" />
          </mesh>
        </group>
      ))}

      {/* Lower ASRS Fulfillment Chassis */}
      <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.88, 0.98, 0.72, 8]} />
        <meshStandardMaterial color="#18181b" metalness={0.85} roughness={0.26} />
      </mesh>

      {/* Vertical Acid-Lime Telemetry Core */}
      <mesh position={[0, 0.58, 0]} castShadow>
        <cylinderGeometry args={[0.56, 0.64, 0.95, 8]} />
        <meshStandardMaterial
          color="#d2ff00"
          emissive="#a3e635"
          emissiveIntensity={0.85}
          metalness={0.55}
          roughness={0.18}
        />
      </mesh>

      {/* Animated Vertical Automated Elevator Ring */}
      <mesh ref={coreLightRef} position={[0, 0.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.66, 0.035, 12, 32]} />
        <meshBasicMaterial color="#fef3c7" />
      </mesh>

      {/* Roof Crown Cap */}
      <mesh position={[0, 1.12, 0]} castShadow>
        <cylinderGeometry args={[0.72, 0.78, 0.14, 8]} />
        <meshStandardMaterial color="#27272a" metalness={0.85} roughness={0.22} />
      </mesh>

      {/* Rotating Dual Radar Mast Array */}
      <group ref={radarRef} position={[0, 1.38, 0]}>
        <mesh>
          <cylinderGeometry args={[0.05, 0.08, 0.42, 8]} />
          <meshStandardMaterial color="#52525b" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.18, 0]}>
          <boxGeometry args={[0.92, 0.05, 0.08]} />
          <meshStandardMaterial color="#d4d4d8" metalness={0.9} roughness={0.18} />
        </mesh>
        <mesh position={[0.46, 0.18, 0]}>
          <sphereGeometry args={[0.06, 12, 12]} />
          <meshBasicMaterial color="#fbbf24" />
        </mesh>
        <mesh position={[-0.46, 0.18, 0]}>
          <sphereGeometry args={[0.06, 12, 12]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
      </group>

      {/* Expanding Ground Radar Sweep */}
      <mesh ref={pulseRingRef} position={[0, -0.45, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.55, 1.66, 48]} />
        <meshBasicMaterial color="#d2ff00" transparent opacity={0.45} side={THREE.DoubleSide} />
      </mesh>

      <pointLight color="#d2ff00" intensity={3.4} distance={10} position={[0, 1.4, 0]} />
    </group>
  );
}

/**
 * Authored Multi-Part Dark-Store Micro-Fulfillment Pod
 * Includes architectural body, roof cooling fins, loading bay, live 3D Rack-CBM meter, and status spire.
 */
function DarkStorePod({
  store,
  selected,
  onSelect,
}: {
  store: DarkStore;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const scaleVec = useMemo(() => new THREE.Vector3(1, 1, 1), []);
  const color = STATUS_HEX[store.status];
  const cbmHeight = Math.max(0.12, (store.rackUtilizationPct / 100) * 0.52);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (groupRef.current) {
      const target = hovered || selected ? 1.16 : 1.0;
      scaleVec.set(target, target, target);
      groupRef.current.scale.lerp(scaleVec, 0.12);
      groupRef.current.rotation.y += dt * (selected ? 0.55 : 0.14);
    }
    if (haloRef.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 3.4) * 0.14;
      haloRef.current.scale.set(pulse, pulse, 1);
    }
  });

  return (
    <group position={store.position3D}>
      <Float speed={1.4} rotationIntensity={0.05} floatIntensity={0.14}>
        <group
          ref={groupRef}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(store.id);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHovered(false);
            document.body.style.cursor = "auto";
          }}
        >
          {/* Pod Base Pad */}
          <mesh position={[0, -0.34, 0]} receiveShadow castShadow>
            <boxGeometry args={[0.88, 0.1, 0.88]} />
            <meshStandardMaterial color="#18181b" metalness={0.8} roughness={0.35} />
          </mesh>

          {/* Main Micro-Fulfillment Structure */}
          <mesh position={[0, -0.02, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.72, 0.54, 0.68]} />
            <meshStandardMaterial color="#27272a" metalness={0.72} roughness={0.3} />
          </mesh>

          {/* Architectural Roof Cooling Fins */}
          {[-0.2, 0, 0.2].map((x) => (
            <mesh key={x} position={[x, 0.29, 0]} castShadow>
              <boxGeometry args={[0.09, 0.08, 0.62]} />
              <meshStandardMaterial color="#3f3f46" metalness={0.85} roughness={0.25} />
            </mesh>
          ))}

          {/* Glowing Status Trim Collar */}
          <mesh position={[0, 0.24, 0]}>
            <boxGeometry args={[0.75, 0.045, 0.71]} />
            <meshBasicMaterial color={color} />
          </mesh>

          {/* Front Loading Dock Shutter */}
          <mesh position={[0, -0.1, 0.35]}>
            <boxGeometry args={[0.38, 0.28, 0.02]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={selected ? 1.4 : 0.75}
              metalness={0.4}
              roughness={0.25}
            />
          </mesh>

          {/* Live 3D Rack-CBM Utilization Bar on Side Facade */}
          <mesh position={[0.37, -0.28 + cbmHeight / 2, 0]}>
            <boxGeometry args={[0.04, cbmHeight, 0.18]} />
            <meshBasicMaterial color="#d2ff00" />
          </mesh>

          {/* Status Beacon Spire */}
          <mesh position={[0.24, 0.52, -0.22]}>
            <cylinderGeometry args={[0.02, 0.03, 0.44, 6]} />
            <meshStandardMaterial color="#71717a" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0.24, 0.76, -0.22]}>
            <sphereGeometry args={[0.065, 12, 12]} />
            <meshBasicMaterial color={color} />
          </mesh>
        </group>
      </Float>

      {/* Ground Status Radar Ring */}
      <mesh ref={haloRef} position={[0, -0.46, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.62, store.status === "CRITICAL" ? 0.84 : 0.72, 36]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={selected ? 0.92 : store.status === "CRITICAL" ? 0.75 : 0.35}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

/**
 * Authored 3D Autonomous Cargo Shuttle flying tangentially along a 3D Bezier logistics arc
 */
function CargoShuttleArc({
  start,
  end,
  color,
  speed,
  active,
  arcHeight = 1.6,
}: {
  start: [number, number, number];
  end: [number, number, number];
  color: string;
  speed: number;
  active: boolean;
  arcHeight?: number;
}) {
  const shuttleRef = useRef<THREE.Group>(null);
  const progressRef = useRef(0.15);
  const currentPos = useMemo(() => new THREE.Vector3(), []);
  const lookAheadPos = useMemo(() => new THREE.Vector3(), []);

  const { curve, points } = useMemo(() => {
    const s = new THREE.Vector3(...start);
    const e = new THREE.Vector3(...end);
    const mid = s.clone().lerp(e, 0.5);
    mid.y += arcHeight;
    const c = new THREE.QuadraticBezierCurve3(s, mid, e);
    return {
      curve: c,
      points: c.getPoints(36).map((p) => [p.x, p.y, p.z] as [number, number, number]),
    };
  }, [start, end, arcHeight]);

  useFrame((_, delta) => {
    if (!shuttleRef.current) return;
    progressRef.current = (progressRef.current + Math.min(delta, 0.05) * speed) % 1;
    curve.getPoint(progressRef.current, currentPos);
    curve.getPoint((progressRef.current + 0.02) % 1, lookAheadPos);
    shuttleRef.current.position.copy(currentPos);
    shuttleRef.current.lookAt(lookAheadPos);
  });

  return (
    <group>
      <Line
        points={points}
        color={color}
        lineWidth={active ? 2.2 : 1.1}
        transparent
        opacity={active ? 0.72 : 0.24}
      />
      {/* Authored 3D Cargo Drone / Autonomous Shuttle */}
      <group ref={shuttleRef} scale={active ? 1.1 : 0.78}>
        <mesh castShadow>
          <boxGeometry args={[0.14, 0.09, 0.26]} />
          <meshStandardMaterial color="#fafaf9" metalness={0.7} roughness={0.22} />
        </mesh>
        {/* Glowing Cargo Container */}
        <mesh position={[0, 0.03, 0]}>
          <boxGeometry args={[0.16, 0.05, 0.14]} />
          <meshBasicMaterial color={color} />
        </mesh>
        {/* Rear Thruster Core */}
        <mesh position={[0, 0, -0.15]}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshBasicMaterial color="#fef3c7" />
        </mesh>
      </group>
    </group>
  );
}

export function SupplyNetwork3D({
  motherHub,
  darkStores,
  replenishmentOrders,
  interStoreTransfers = [],
  selectedStoreId,
  onSelectStore,
  heightClass = "h-[460px] sm:h-[540px]",
  scrollReactive = false,
  allowWheelZoom = false,
}: SupplyNetwork3DProps) {
  const selectedStore =
    darkStores.find((s) => s.id === selectedStoreId) ?? darkStores[0];

  const storePosMap = useMemo(
    () => new Map(darkStores.map((s) => [s.id, s.position3D])),
    [darkStores]
  );

  const boxRef = useRef<HTMLDivElement>(null);
  const inView = useInView(boxRef);

  return (
    <div
      ref={boxRef}
      className={`relative w-full overflow-hidden rounded-3xl border border-amber-500/20 bg-[#0b0b0e] shadow-2xl shadow-black/70 ${heightClass}`}
    >
      <Canvas
        frameloop={inView ? "always" : "never"}
        shadows="percentage"
        dpr={[1, 1.5]}
        camera={{ position: [0, 4.9, 8.4], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={["#0b0b0e"]} />
        <fog attach="fog" args={["#0b0b0e", 10, 24]} />

        {/* Studio 3-Point Industrial Lighting */}
        <ambientLight intensity={0.45} color="#f4f4f5" />
        <directionalLight
          position={[7, 10, 6]}
          intensity={2.2}
          color="#fef3c7"
          castShadow
        />
        <directionalLight position={[-7, 5, -5]} intensity={1.0} color="#34d399" />
        <hemisphereLight args={["#fef3c7", "#18181b", 0.5]} />

        <MovingHeroCameraRig scrollReactive={scrollReactive} />

        {/* Ground plane + precision radar grid */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.48, 0]} receiveShadow>
          <planeGeometry args={[26, 26]} />
          <meshStandardMaterial color="#0d0d11" metalness={0.6} roughness={0.65} />
        </mesh>
        <gridHelper
          args={[18, 24, "#4d5e00", "#1c1c20"]}
          position={[0, -0.47, 0]}
        />
        <ContactShadows
          position={[0, -0.46, 0]}
          opacity={0.55}
          scale={14}
          blur={2.2}
          far={4}
        />

        <Sparkles
          count={70}
          scale={[12, 4, 12]}
          size={1.6}
          speed={0.28}
          color="#d2ff00"
          opacity={0.45}
        />

        <MotherHubComplex position={motherHub.position3D} />

        {darkStores.map((store, idx) => {
          const hasActiveOrder = replenishmentOrders.some(
            (o) => o.darkStoreId === store.id && o.status !== "DELIVERED"
          );
          return (
            <React.Fragment key={store.id}>
              <DarkStorePod
                store={store}
                selected={store.id === selectedStore?.id}
                onSelect={onSelectStore}
              />
              <CargoShuttleArc
                start={motherHub.position3D}
                end={store.position3D}
                color={STATUS_HEX[store.status]}
                speed={hasActiveOrder ? 0.32 + idx * 0.03 : 0.16}
                active={hasActiveOrder || store.id === selectedStore?.id}
              />
            </React.Fragment>
          );
        })}

        {/* Peer-to-Peer IDST Copper-Orange 3D Shuttle Arcs */}
        {interStoreTransfers
          .filter((t) => t.status !== "COMPLETED")
          .map((tr) => {
            const fromPos = storePosMap.get(tr.fromStoreId);
            const toPos = storePosMap.get(tr.toStoreId);
            if (!fromPos || !toPos) return null;
            return (
              <CargoShuttleArc
                key={tr.id}
                start={fromPos}
                end={toPos}
                color="#f97316"
                speed={tr.status === "IN_TRANSIT" ? 0.48 : 0.24}
                active={tr.status === "IN_TRANSIT"}
                arcHeight={2.25}
              />
            );
          })}

        <OrbitControls
          makeDefault
          enablePan={false}
          enableZoom={allowWheelZoom && !scrollReactive}
          minDistance={5.5}
          maxDistance={13.5}
          maxPolarAngle={Math.PI / 2.25}
          autoRotate={!scrollReactive}
          autoRotateSpeed={0.5}
        />
      </Canvas>

      <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d2ff00]/45 bg-[#111111]/90 px-3 py-1 font-mono-tech text-[11px] text-[#d2ff00] backdrop-blur-md">
          <span className="h-2 w-2 rounded-full bg-[#d2ff00] animate-pulse" />
          3D TELEMETRY TWIN · {motherHub.code}
        </span>
        <span className="hidden sm:inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-[#111111]/85 px-3 py-1 text-[11px] text-zinc-300 backdrop-blur-md">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#d2ff00]" /> Optimal
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-amber-400" /> Warning
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-red-500" /> Ghost Critical
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-orange-500" /> Peer IDST
          </span>
        </span>
      </div>

      {/* Bottom-Left Selected Dark-Store HUD */}
      {selectedStore && (
        <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-80 rounded-2xl border border-white/10 bg-zinc-950/88 p-3.5 backdrop-blur-md">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-mono-tech text-[10px] uppercase tracking-wider text-amber-400">
                {selectedStore.code} · {selectedStore.zone}
              </p>
              <p className="font-display text-sm font-semibold text-white">
                {selectedStore.name}
              </p>
            </div>
            <span
              className={`rounded-full px-2 py-0.5 font-mono-tech text-[10px] font-semibold ${
                selectedStore.status === "CRITICAL"
                  ? "bg-red-500/20 text-red-300 ring-1 ring-red-500/40"
                  : selectedStore.status === "WARNING"
                  ? "bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40"
                  : "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40"
              }`}
            >
              {selectedStore.status}
            </span>
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-zinc-900/90 p-1.5">
              <p className="text-[10px] text-zinc-400">Ghost Risk</p>
              <p className="font-mono-tech text-xs font-semibold tabular-nums text-white">
                {selectedStore.ghostRiskScore}%
              </p>
            </div>
            <div className="rounded-lg bg-zinc-900/90 p-1.5">
              <p className="text-[10px] text-zinc-400">Rack CBM</p>
              <p className="font-mono-tech text-xs font-semibold tabular-nums text-amber-300">
                {selectedStore.rackUtilizationPct}%
              </p>
            </div>
            <div className="rounded-lg bg-zinc-900/90 p-1.5">
              <p className="text-[10px] text-zinc-400">True Fill</p>
              <p className="font-mono-tech text-xs font-semibold tabular-nums text-emerald-300">
                {selectedStore.fillRatePct}%
              </p>
            </div>
          </div>
          <p className="mt-2 text-[10px] text-zinc-400">
            {allowWheelZoom
              ? "Drag to orbit · Scroll to zoom · Click any 3D pod to inspect"
              : "Drag to orbit · Click any 3D pod to inspect"}
          </p>
        </div>
      )}
    </div>
  );
}
