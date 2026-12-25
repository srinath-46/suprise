"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface SkeldEnvironmentProps {
  isScanning: boolean;
  wiringDone: boolean;
  reducedMotion: boolean;
  onEmergencyPress?: () => void;
  onSelectRoom?: (room: "medbay" | "memories" | "wiring") => void;
}

function createDeckTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  // Base Skeld slate steel
  ctx.fillStyle = "#232c3f";
  ctx.fillRect(0, 0, 512, 512);

  // Panel grid lines
  ctx.strokeStyle = "#121826";
  ctx.lineWidth = 4;
  const step = 128;
  for (let x = 0; x <= 512; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y <= 512; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Subtle corner rivets
  ctx.fillStyle = "#3b4966";
  for (let x = 0; x < 512; x += step) {
    for (let y = 0; y < 512; y += step) {
      ctx.fillRect(x + 8, y + 8, 5, 5);
      ctx.fillRect(x + step - 13, y + 8, 5, 5);
      ctx.fillRect(x + 8, y + step - 13, 5, 5);
      ctx.fillRect(x + step - 13, y + step - 13, 5, 5);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function SkeldEnvironment({
  isScanning,
  wiringDone,
  reducedMotion,
  onEmergencyPress,
  onSelectRoom,
}: SkeldEnvironmentProps) {
  const scanRingRef = useRef<THREE.Mesh>(null);
  const camLedRef = useRef<THREE.Mesh>(null);
  const deckTexture = useMemo(() => createDeckTexture(), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (scanRingRef.current && isScanning && !reducedMotion) {
      scanRingRef.current.position.y = 1.05 + Math.sin(t * 2.8) * 0.9;
      scanRingRef.current.rotation.z = t * 1.4;
    }
    if (camLedRef.current && !reducedMotion) {
      const mat = camLedRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = Math.sin(t * 4) > 0 ? 2.4 : 0.2;
    }
  });

  const accentGlow = wiringDone ? "#f5c451" : "#38e8ff";

  return (
    <group>
      {/* Textured Skeld Metallic Deck Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[8.5, 64]} />
        <meshStandardMaterial
          map={deckTexture}
          roughness={0.5}
          metalness={0.55}
        />
      </mesh>

      {/* Outer Deck Border Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
        <ringGeometry args={[1.45, 1.53, 48]} />
        <meshStandardMaterial
          color={accentGlow}
          emissive={accentGlow}
          emissiveIntensity={wiringDone ? 1.5 : 0.85}
        />
      </mesh>

      {/* MedBay Scan Pad (Center Stage) */}
      <group
        position={[0, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectRoom?.("medbay");
        }}
      >
        <mesh position={[0, 0.018, 0]} receiveShadow>
          <cylinderGeometry args={[1.15, 1.28, 0.036, 36]} />
          <meshStandardMaterial color="#243047" roughness={0.4} metalness={0.8} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.038, 0]}>
          <ringGeometry args={[0.92, 1.02, 36]} />
          <meshStandardMaterial
            color={isScanning ? "#39e75f" : "#38e8ff"}
            emissive={isScanning ? "#39e75f" : "#38e8ff"}
            emissiveIntensity={isScanning ? 2.4 : 0.9}
          />
        </mesh>
        {/* Two MedBay Emitter Pillars */}
        {[-1.08, 1.08].map((xPos, idx) => (
          <group key={idx} position={[xPos, 0.12, -0.35]}>
            <mesh castShadow>
              <boxGeometry args={[0.14, 0.24, 0.14]} />
              <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.85} />
            </mesh>
            <mesh position={[0, 0.13, 0]}>
              <sphereGeometry args={[0.04, 12, 12]} />
              <meshStandardMaterial
                color={isScanning ? "#39e75f" : "#38e8ff"}
                emissive={isScanning ? "#39e75f" : "#38e8ff"}
                emissiveIntensity={isScanning ? 2.2 : 0.7}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Live 3D MedBay Holographic Scan Ring */}
      {isScanning && (
        <mesh ref={scanRingRef} rotation={[Math.PI / 2, 0, 0]} position={[0, 1.05, 0]} userData={{ noAO: true }}>
          <torusGeometry args={[0.96, 0.028, 12, 48]} />
          <meshStandardMaterial
            color="#39e75f"
            emissive="#39e75f"
            emissiveIntensity={2.8}
            transparent
            opacity={0.92}
          />
        </mesh>
      )}

      {/* Iconic Cafeteria Emergency Table (Front-Left Foreground Accent) */}
      <group
        position={[-2.2, 0, 1.85]}
        onClick={(e) => {
          e.stopPropagation();
          onEmergencyPress?.();
        }}
      >
        {/* Pedestal */}
        <mesh position={[0, 0.35, 0]} castShadow>
          <cylinderGeometry args={[0.28, 0.36, 0.7, 24]} />
          <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.75} />
        </mesh>
        {/* Round Table Top */}
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.88, 0.88, 0.08, 32]} />
          <meshStandardMaterial color="#475569" roughness={0.4} metalness={0.65} />
        </mesh>
        {/* Emergency Button Housing */}
        <mesh position={[0, 0.78, 0]}>
          <boxGeometry args={[0.32, 0.06, 0.32]} />
          <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.8} />
        </mesh>
        {/* Red Emergency Button */}
        <mesh position={[0, 0.83, 0]}>
          <cylinderGeometry args={[0.1, 0.11, 0.06, 24]} />
          <meshStandardMaterial
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={0.75}
            roughness={0.25}
          />
        </mesh>
        {/* Clear Glass Cover */}
        <mesh position={[0, 0.86, 0]} userData={{ noAO: true }}>
          <boxGeometry args={[0.28, 0.14, 0.28]} />
          <meshPhysicalMaterial
            color="#e2f1ff"
            transparent
            opacity={0.25}
            roughness={0.05}
            transmission={0.7}
            depthWrite={false}
          />
        </mesh>
        {/* 4 Benches around the table */}
        {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((ang, i) => (
          <mesh
            key={i}
            position={[Math.cos(ang) * 1.15, 0.28, Math.sin(ang) * 1.15]}
            rotation={[0, -ang, 0]}
            castShadow
          >
            <boxGeometry args={[0.28, 0.1, 0.52]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.5} metalness={0.2} />
          </mesh>
        ))}
      </group>

      {/* Authentic Skeld Floor Vent (Right Foreground) */}
      <group position={[2.25, 0.02, 1.5]} rotation={[0, -0.4, 0]}>
        <mesh receiveShadow>
          <boxGeometry args={[0.88, 0.04, 0.62]} />
          <meshStandardMaterial color="#475569" roughness={0.35} metalness={0.85} />
        </mesh>
        {[-0.18, -0.06, 0.06, 0.18].map((zOff, i) => (
          <mesh key={i} position={[0, 0.025, zOff]}>
            <boxGeometry args={[0.72, 0.015, 0.045]} />
            <meshStandardMaterial color="#090d16" roughness={0.85} />
          </mesh>
        ))}
      </group>

      {/* Observation Deck Panoramic Hull Ribs (Back) */}
      {[-4.2, -2.1, 0, 2.1, 4.2].map((xPos, i) => (
        <mesh key={i} position={[xPos, 2.3, -3.7]} castShadow>
          <boxGeometry args={[0.26, 4.8, 0.38]} />
          <meshStandardMaterial color="#252f45" roughness={0.45} metalness={0.75} />
        </mesh>
      ))}

      {/* Lower Bulkhead Wall */}
      <mesh position={[0, 0.5, -3.75]} receiveShadow>
        <boxGeometry args={[11, 1.0, 0.42]} />
        <meshStandardMaterial color="#1b2336" roughness={0.5} metalness={0.7} />
      </mesh>
      <mesh position={[0, 1.02, -3.53]}>
        <boxGeometry args={[10.8, 0.06, 0.04]} />
        <meshStandardMaterial
          color={accentGlow}
          emissive={accentGlow}
          emissiveIntensity={1.5}
        />
      </mesh>

      {/* Upper Bulkhead Header */}
      <mesh position={[0, 4.35, -3.75]}>
        <boxGeometry args={[11, 0.9, 0.45]} />
        <meshStandardMaterial color="#1b2336" roughness={0.5} metalness={0.7} />
      </mesh>

      {/* Wall-Mounted Security Camera (Upper-Left) */}
      <group position={[-3.3, 3.3, -3.2]} rotation={[0.35, 0.5, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.26, 0.2, 0.42]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.35} metalness={0.6} />
        </mesh>
        <mesh ref={camLedRef} position={[0.08, 0.05, 0.22]}>
          <sphereGeometry args={[0.032, 12, 12]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2} />
        </mesh>
      </group>

      {/* Electrical Wire Panel Console (Right) */}
      <group
        position={[2.75, 1.25, -1.45]}
        rotation={[0, -0.58, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectRoom?.("wiring");
        }}
      >
        <mesh castShadow>
          <boxGeometry args={[1.0, 1.4, 0.28]} />
          <meshStandardMaterial color="#28324a" roughness={0.4} metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.1, 0.15]}>
          <planeGeometry args={[0.74, 0.86]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.5} />
        </mesh>
        {/* Colored Conduit Stripes */}
        {[-0.22, -0.07, 0.07, 0.22].map((xOff, idx) => {
          const colors = ["#ef4444", "#38e8ff", "#f5c451", "#ec4899"];
          return (
            <mesh key={idx} position={[xOff, 0.1, 0.156]}>
              <boxGeometry args={[0.05, 0.7, 0.01]} />
              <meshStandardMaterial
                color={colors[idx]}
                emissive={colors[idx]}
                emissiveIntensity={wiringDone ? 1.4 : 0.4}
              />
            </mesh>
          );
        })}
        <mesh position={[0, 0.6, 0.155]}>
          <sphereGeometry args={[0.048, 16, 16]} />
          <meshStandardMaterial
            color={wiringDone ? "#39e75f" : "#ef4444"}
            emissive={wiringDone ? "#39e75f" : "#ef4444"}
            emissiveIntensity={2.0}
          />
        </mesh>
      </group>

      {/* Security / Memory Console (Left) */}
      <group
        position={[-2.75, 1.25, -1.45]}
        rotation={[0, 0.58, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectRoom?.("memories");
        }}
      >
        <mesh castShadow>
          <boxGeometry args={[0.96, 1.32, 0.28]} />
          <meshStandardMaterial color="#28324a" roughness={0.4} metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.14, 0.15]}>
          <planeGeometry args={[0.72, 0.66]} />
          <meshStandardMaterial
            color="#0b1f33"
            emissive="#38e8ff"
            emissiveIntensity={0.55}
            roughness={0.2}
          />
        </mesh>
      </group>
    </group>
  );
}
