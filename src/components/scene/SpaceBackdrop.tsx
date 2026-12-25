"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface SpaceBackdropProps {
  celebrationMode: boolean;
  reducedMotion: boolean;
}

interface FireworkBurst {
  origin: THREE.Vector3;
  color: THREE.Color;
  phase: number;
  speed: number;
}

export function SpaceBackdrop({ celebrationMode, reducedMotion }: SpaceBackdropProps) {
  const starsRef = useRef<THREE.Points>(null);
  const fireworksRef = useRef<THREE.Points>(null);

  const starData = useMemo(() => {
    const count = 900;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 24 + Math.random() * 45;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = -Math.abs(r * Math.cos(phi)) - 6;

      const tint = 0.75 + Math.random() * 0.25;
      colors[i * 3] = tint;
      colors[i * 3 + 1] = tint;
      colors[i * 3 + 2] = 1.0;
    }
    return { positions, colors, count };
  }, []);

  const bursts = useMemo<FireworkBurst[]>(
    () => [
      { origin: new THREE.Vector3(-6.5, 4.5, -18), color: new THREE.Color("#38e8ff"), phase: 0.0, speed: 0.45 },
      { origin: new THREE.Vector3(6.8, 5.2, -20), color: new THREE.Color("#f5c451"), phase: 0.35, speed: 0.42 },
      { origin: new THREE.Vector3(0.5, 6.4, -22), color: new THREE.Color("#ec4899"), phase: 0.68, speed: 0.48 },
      { origin: new THREE.Vector3(-3.2, 3.0, -16), color: new THREE.Color("#39e75f"), phase: 0.18, speed: 0.5 },
    ],
    []
  );

  const fireworkParticles = useMemo(() => {
    const perBurst = 48;
    const total = perBurst * bursts.length;
    const positions = new Float32Array(total * 3);
    const dirs = new Float32Array(total * 3);
    const colors = new Float32Array(total * 3);

    bursts.forEach((burst, bIdx) => {
      for (let i = 0; i < perBurst; i++) {
        const idx = bIdx * perBurst + i;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 1.5 + Math.random() * 2.2;
        dirs[idx * 3] = Math.sin(phi) * Math.cos(theta) * speed;
        dirs[idx * 3 + 1] = Math.sin(phi) * Math.sin(theta) * speed;
        dirs[idx * 3 + 2] = Math.cos(phi) * speed * 0.4;

        colors[idx * 3] = burst.color.r;
        colors[idx * 3 + 1] = burst.color.g;
        colors[idx * 3 + 2] = burst.color.b;
      }
    });

    return { positions, dirs, colors, perBurst, total };
  }, [bursts]);

  useFrame((state, delta) => {
    if (starsRef.current && !reducedMotion) {
      starsRef.current.rotation.y += delta * 0.006;
    }

    if (fireworksRef.current) {
      const posAttr = fireworksRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const t = state.clock.elapsedTime;
      const activeBursts = celebrationMode ? bursts.length : 2;

      for (let bIdx = 0; bIdx < bursts.length; bIdx++) {
        const burst = bursts[bIdx];
        const cycle = ((t * burst.speed + burst.phase) % 1);
        const scale = bIdx < activeBursts ? cycle : 0;

        for (let i = 0; i < fireworkParticles.perBurst; i++) {
          const idx = bIdx * fireworkParticles.perBurst + i;
          if (bIdx >= activeBursts || reducedMotion) {
            posAttr.setXYZ(idx, 0, -100, -100);
          } else {
            const dx = fireworkParticles.dirs[idx * 3];
            const dy = fireworkParticles.dirs[idx * 3 + 1];
            const dz = fireworkParticles.dirs[idx * 3 + 2];
            const gravity = -1.2 * scale * scale;
            posAttr.setXYZ(
              idx,
              burst.origin.x + dx * scale * 1.6,
              burst.origin.y + dy * scale * 1.6 + gravity,
              burst.origin.z + dz * scale * 1.6
            );
          }
        }
      }
      posAttr.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Twinkling Deep Space Stars */}
      <points ref={starsRef} userData={{ noAO: true }}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[starData.positions, 3]}
          />
          <bufferAttribute
            attach="attributes-color"
            args={[starData.colors, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.13}
          vertexColors
          transparent
          opacity={0.9}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      {/* Subtle Distant Nebula Glows */}
      <mesh position={[-12, 6, -34]} userData={{ noAO: true }}>
        <sphereGeometry args={[7, 24, 24]} />
        <meshBasicMaterial color="#1d2b64" transparent opacity={0.18} depthWrite={false} />
      </mesh>
      <mesh position={[11, -3, -32]} userData={{ noAO: true }}>
        <sphereGeometry args={[8, 24, 24]} />
        <meshBasicMaterial color="#4a1d4f" transparent opacity={0.14} depthWrite={false} />
      </mesh>

      {/* 2027 Space Fireworks outside the Observation Deck */}
      <points ref={fireworksRef} userData={{ noAO: true }}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[fireworkParticles.positions, 3]}
          />
          <bufferAttribute
            attach="attributes-color"
            args={[fireworkParticles.colors, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={celebrationMode ? 0.22 : 0.14}
          vertexColors
          transparent
          opacity={celebrationMode ? 0.95 : 0.55}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  );
}
