"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";

/**
 * Active Theory Multi-Act Persistent WebGL World
 * Synced to normalized scroll progress (0.0 -> 1.0) & scroll velocity:
 * - Base: Full-viewport GLSL liquid topographic terrain + caustic/hexagonal transition
 * - Act 1-2 (0.00 - 0.35): Volumetric Particle Portal rings expanding as you scroll down
 * - Act 3   (0.35 - 0.65): Glowing 3D Telemetry Spine (Active Theory /work vertebra centerpiece)
 * - Act 4   (0.65 - 0.85): Sci-Fi Containment Chamber wireframe cage + particle storm
 * - Act 5   (0.85 - 1.00): Underwater // THE LAB -> caustic hex glow & mirrored figure-8 loop
 */
const GROUND_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScrollY;
  uniform float uScrollProgress;
  uniform float uScrollVelocity;
  uniform vec2 uMouse;
  uniform float uMouseVelocity;

  varying vec2 vUv;
  varying float vElevation;
  varying float vMouseDist;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float scrollFlow = uScrollY * 0.0022;
    float velBoost = clamp(abs(uScrollVelocity) * 0.0014, 0.0, 1.5);

    // Multi-octave liquid wave + spherical lab bulge near bottom of page
    float waveA = sin(pos.x * 0.55 + uTime * 0.45) * cos((pos.y + scrollFlow * 4.0) * 0.5 + uTime * 0.3);
    float waveB = sin(pos.x * 1.15 - uTime * 0.7 + pos.y * 0.75) * 0.35;

    // Spherical bulge activates in Act 5 (// THE LAB ->)
    float labBlend = smoothstep(0.76, 0.96, uScrollProgress);
    float radial = length(pos.xy * vec2(0.11, 0.15));
    float hexBulge = exp(-radial * radial * 1.6) * 1.35 * labBlend;

    // Scroll-velocity warp bend
    float velocityWarp = sin(pos.x * 0.45 + scrollFlow * 3.0) * velBoost * 0.65;

    // Pointer fluid ripple
    vec2 mouseWorld = vec2(uMouse.x * 8.5, uMouse.y * 5.2);
    float dist = length(pos.xy - mouseWorld);
    vMouseDist = dist;
    float ripple = exp(-dist * 0.48) * sin(dist * 3.2 - uTime * 4.6) * (0.28 + uMouseVelocity * 0.75);

    float elevation = (waveA * 0.36 + waveB * 0.22) * (1.0 + velBoost * 0.65) + velocityWarp + ripple + hexBulge;
    pos.z += elevation;
    vElevation = elevation;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const GROUND_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScrollY;
  uniform float uScrollProgress;
  uniform float uScrollVelocity;
  uniform float uMouseVelocity;

  varying vec2 vUv;
  varying float vElevation;
  varying float vMouseDist;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  // Hexagonal distance field for Active Theory // THE LAB -> tile wall
  float hexDist(vec2 p) {
    p = abs(p);
    float c = dot(p, normalize(vec2(1.0, 1.73205)));
    return max(c, p.x);
  }

  float hexGrid(vec2 uv) {
    vec2 r = vec2(1.0, 1.73205);
    vec2 h = r * 0.5;
    vec2 a = mod(uv, r) - h;
    vec2 b = mod(uv - h, r) - h;
    vec2 gv = dot(a, a) < dot(b, b) ? a : b;
    float d = 0.5 - hexDist(gv);
    return 1.0 - smoothstep(0.0, 0.045, d);
  }

  void main() {
    vec3 inkBase = vec3(0.055, 0.058, 0.068);
    vec3 slateRidge = vec3(0.115, 0.122, 0.138);
    vec3 acidLime = vec3(0.824, 1.0, 0.0);       // #d2ff00
    vec3 biolumCyan = vec3(0.13, 0.83, 0.93);    // #22d3ee
    vec3 spineViolet = vec3(0.66, 0.33, 0.97);   // #a855f7

    // Act-driven color temperature shift across the scroll journey
    float workPhase = smoothstep(0.28, 0.45, uScrollProgress) * (1.0 - smoothstep(0.62, 0.78, uScrollProgress));
    float labPhase = smoothstep(0.75, 0.95, uScrollProgress);

    vec3 activeAccent = mix(acidLime, biolumCyan, labPhase * 0.65);
    activeAccent = mix(activeAccent, spineViolet, workPhase * 0.32);

    // Precision coordinate grid (Acts 1-4)
    vec2 gridUv = vec2(vUv.x * 26.0, vUv.y * 18.0 + uScrollY * 0.0045);
    vec2 gridFract = abs(fract(gridUv - 0.5) - 0.5);
    float gridLine = 1.0 - smoothstep(0.0, 0.032, min(gridFract.x, gridFract.y));

    // Hexagonal metallic tile wall (Act 5 // THE LAB ->)
    float hexLine = hexGrid(vec2(vUv.x * 22.0, vUv.y * 14.0 + uTime * 0.08));

    // Topographic elevation contours
    float contour = abs(fract(vElevation * 3.6) - 0.5);
    float contourLine = 1.0 - smoothstep(0.0, 0.048, contour);

    // Underwater caustic shimmer in Act 5
    float caustic = sin(vUv.x * 18.0 + uTime * 1.1) * cos(vUv.y * 14.0 - uTime * 0.9) * 0.5 + 0.5;

    float velGlow = clamp(abs(uScrollVelocity) * 0.0008, 0.0, 0.55);
    float cursorAura = exp(-vMouseDist * 0.45) * (0.35 + uMouseVelocity * 0.55);

    vec3 col = mix(inkBase, slateRidge, smoothstep(-0.2, 0.6, vElevation) * 0.82);
    col += activeAccent * mix(gridLine, hexLine, labPhase) * (0.048 + velGlow * 0.1 + cursorAura * 0.16);
    col += activeAccent * contourLine * (0.065 + velGlow * 0.15 + cursorAura * 0.24);
    col += biolumCyan * caustic * labPhase * 0.08;

    // Fine cinema grain + edge vignette
    float grain = (hash(vUv * 380.0 + fract(uTime)) - 0.5) * 0.024;
    float vig = smoothstep(0.96, 0.14, length(vUv - 0.5));
    col = (col + grain) * (0.5 + 0.5 * vig);

    gl_FragColor = vec4(col, 0.94);
  }
`;

function MultiActScrollWorld() {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const portalGroupRef = useRef<THREE.Group>(null);
  const spineGroupRef = useRef<THREE.Group>(null);
  const chamberGroupRef = useRef<THREE.Group>(null);
  const lastScrollY = useRef(0);
  const smoothScrollVel = useRef(0);
  const smoothProgress = useRef(0);
  const smoothMouse = useRef(new THREE.Vector2(0, 0));
  const prevMouse = useRef(new THREE.Vector2(0, 0));
  const smoothMouseVel = useRef(0);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScrollY: { value: 0 },
      uScrollProgress: { value: 0 },
      uScrollVelocity: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uMouseVelocity: { value: 0 },
    }),
    []
  );

  // Vertebra segments for Active Theory /work 3D spine centerpiece
  const vertebrae = useMemo(
    () =>
      Array.from({ length: 11 }).map((_, i) => ({
        y: (i - 5) * 0.52,
        scale: 1 - Math.abs(i - 5) * 0.09,
        phase: i * 0.42,
      })),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const currentScrollY = typeof window !== "undefined" ? window.scrollY : 0;
    const maxScroll =
      typeof document !== "undefined"
        ? Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
        : 1;
    const rawProgress = THREE.MathUtils.clamp(currentScrollY / maxScroll, 0, 1);
    smoothProgress.current = THREE.MathUtils.lerp(smoothProgress.current, rawProgress, 0.08);

    const rawScrollVel = (currentScrollY - lastScrollY.current) / Math.max(dt, 0.016);
    lastScrollY.current = currentScrollY;
    smoothScrollVel.current = THREE.MathUtils.lerp(
      smoothScrollVel.current,
      THREE.MathUtils.clamp(rawScrollVel, -3200, 3200),
      0.08
    );

    smoothMouse.current.lerp(state.pointer, 0.07);
    const mouseSpeed =
      smoothMouse.current.distanceTo(prevMouse.current) / Math.max(dt, 0.016);
    prevMouse.current.copy(smoothMouse.current);
    smoothMouseVel.current = THREE.MathUtils.lerp(
      smoothMouseVel.current,
      Math.min(1.6, mouseSpeed * 0.2),
      0.1
    );

    const p = smoothProgress.current;
    const t = state.clock.elapsedTime;

    if (matRef.current) {
      matRef.current.uniforms.uTime.value += dt;
      matRef.current.uniforms.uScrollY.value = currentScrollY;
      matRef.current.uniforms.uScrollProgress.value = p;
      matRef.current.uniforms.uScrollVelocity.value = smoothScrollVel.current;
      matRef.current.uniforms.uMouse.value.copy(smoothMouse.current);
      matRef.current.uniforms.uMouseVelocity.value = smoothMouseVel.current;
    }

    // Act 1-2: Volumetric Portal Rings scale up & pass camera as user scrolls 0.05 -> 0.36
    if (portalGroupRef.current) {
      const portalPhase = THREE.MathUtils.clamp((p - 0.04) / 0.32, 0, 1);
      const portalVis = p < 0.42;
      portalGroupRef.current.visible = portalVis;
      if (portalVis) {
        portalGroupRef.current.position.z = -3.8 + portalPhase * 8.5;
        portalGroupRef.current.rotation.z = t * 0.14 + portalPhase * 1.4;
        portalGroupRef.current.rotation.x = smoothMouse.current.y * 0.22;
        portalGroupRef.current.rotation.y = smoothMouse.current.x * 0.26;
      }
    }

    // Act 3: Glowing 3D Telemetry Spine (Active Theory /work centerpiece, 0.28 -> 0.68)
    if (spineGroupRef.current) {
      const spineVis = p > 0.22 && p < 0.74;
      spineGroupRef.current.visible = spineVis;
      if (spineVis) {
        const localP = THREE.MathUtils.clamp((p - 0.24) / 0.48, 0, 1);
        spineGroupRef.current.position.y = (localP - 0.5) * 2.2;
        spineGroupRef.current.position.z = -2.2 + Math.sin(localP * Math.PI) * 1.6;
        spineGroupRef.current.rotation.y = t * 0.35 + localP * Math.PI * 2.2;
        spineGroupRef.current.rotation.z =
          Math.sin(t * 0.6) * 0.12 + smoothScrollVel.current * 0.00009;
      }
    }

    // Act 4-5: Sci-Fi Containment Chamber Wireframe Cage (0.62 -> 1.0)
    if (chamberGroupRef.current) {
      const chamberVis = p > 0.58;
      chamberGroupRef.current.visible = chamberVis;
      if (chamberVis) {
        const localC = THREE.MathUtils.clamp((p - 0.6) / 0.4, 0, 1);
        chamberGroupRef.current.position.z = -4.2 + localC * 2.6;
        chamberGroupRef.current.rotation.y = t * 0.12 - smoothMouse.current.x * 0.2;
        chamberGroupRef.current.rotation.x = smoothMouse.current.y * 0.15;
      }
    }

    // Smooth camera pitch & parallax coupled to scroll velocity + pointer
    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      smoothMouse.current.x * 0.45,
      0.05
    );
    state.camera.rotation.x = THREE.MathUtils.lerp(
      state.camera.rotation.x,
      0.22 - smoothScrollVel.current * 0.000045,
      0.06
    );
  });

  return (
    <>
      {/* Persistent Displaced Terrain / Hex Lab Wall */}
      <mesh position={[0, -0.4, -3.5]} rotation={[-0.32, 0, 0]}>
        <planeGeometry args={[28, 19, 72, 72]} />
        <shaderMaterial
          ref={matRef}
          vertexShader={GROUND_VERTEX_SHADER}
          fragmentShader={GROUND_FRAGMENT_SHADER}
          uniforms={uniforms}
          transparent
        />
      </mesh>

      {/* Act 1-2: Volumetric Particle Portal Rings */}
      <group ref={portalGroupRef} position={[0, 0.2, -3.8]}>
        {[1.6, 2.35, 3.1].map((radius, idx) => (
          <mesh key={idx} position={[0, 0, -idx * 0.9]}>
            <torusGeometry args={[radius, 0.018, 12, 72]} />
            <meshBasicMaterial
              color={idx === 1 ? "#22d3ee" : "#d2ff00"}
              transparent
              opacity={0.16 - idx * 0.03}
            />
          </mesh>
        ))}
      </group>

      {/* Act 3: Active Theory /work 3D Vertebra Telemetry Spine */}
      <group ref={spineGroupRef} visible={false} position={[0, 0, -2.2]}>
        {vertebrae.map((v, idx) => (
          <mesh
            key={idx}
            position={[Math.sin(v.phase) * 0.24, v.y, Math.cos(v.phase) * 0.18]}
            rotation={[Math.PI / 2, 0, v.phase]}
            scale={[v.scale, v.scale, 1]}
          >
            <torusGeometry args={[0.92, 0.035, 10, 6]} />
            <meshBasicMaterial
              color={idx % 2 === 0 ? "#d2ff00" : "#22d3ee"}
              wireframe
              transparent
              opacity={0.22}
            />
          </mesh>
        ))}
      </group>

      {/* Act 4-5: Sci-Fi Containment Chamber Cage */}
      <group ref={chamberGroupRef} visible={false} position={[0, 0, -4.2]}>
        <mesh>
          <cylinderGeometry args={[3.4, 3.4, 5.5, 12, 4, true]} />
          <meshBasicMaterial color="#22d3ee" wireframe transparent opacity={0.11} />
        </mesh>
        <mesh rotation={[0, Math.PI / 6, 0]}>
          <octahedronGeometry args={[1.65, 1]} />
          <meshBasicMaterial color="#d2ff00" wireframe transparent opacity={0.14} />
        </mesh>
      </group>

      {/* Swirling Bioluminescent Bokeh Particles */}
      <Sparkles
        count={68}
        scale={[22, 14, 9]}
        position={[0, 0, -2.4]}
        size={1.45}
        speed={0.24}
        color="#d2ff00"
        opacity={0.28}
      />
      <Sparkles
        count={36}
        scale={[18, 12, 8]}
        position={[0, 0, -1.8]}
        size={1.7}
        speed={0.18}
        color="#22d3ee"
        opacity={0.22}
      />
    </>
  );
}

export function Background3DCanvas() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.8, 6.2], fov: 50 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <MultiActScrollWorld />
      </Canvas>
    </div>
  );
}
