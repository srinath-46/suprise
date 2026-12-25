"use client";

import { useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { CameraVantage } from "@/config/missionConfig";
import { SpaceBackdrop } from "./SpaceBackdrop";
import { SkeldEnvironment } from "./SkeldEnvironment";
import { CrewmateCharacter } from "./CrewmateCharacter";

interface SkeldCanvasProps {
  suitColor: string;
  vantage: CameraVantage;
  isScanning: boolean;
  wiringDone: boolean;
  celebrate: boolean;
  reducedMotion: boolean;
  onEmergencyPress?: () => void;
  onSelectRoom?: (room: "medbay" | "memories" | "wiring") => void;
}

const VANTAGES: Record<CameraVantage, { pos: [number, number, number]; target: [number, number, number] }> = {
  overview: { pos: [0, 1.85, 5.2], target: [0, 1.15, 0] },
  medbay: { pos: [1.3, 1.55, 3.2], target: [0, 1.1, 0] },
  memories: { pos: [-1.45, 1.65, 3.6], target: [-0.6, 1.2, -0.4] },
  wiring: { pos: [1.45, 1.65, 3.5], target: [0.6, 1.2, -0.4] },
  finale: { pos: [0, 1.62, 2.75], target: [0, 1.38, 0] },
};

function CameraRig({
  vantage,
  reducedMotion,
}: {
  vantage: CameraVantage;
  reducedMotion: boolean;
}) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(...VANTAGES.overview.pos));
  const targetLook = useRef(new THREE.Vector3(...VANTAGES.overview.target));
  const currentLook = useRef(new THREE.Vector3(...VANTAGES.overview.target));

  useEffect(() => {
    const v = VANTAGES[vantage];
    targetPos.current.set(...v.pos);
    targetLook.current.set(...v.target);
    if (reducedMotion) {
      camera.position.copy(targetPos.current);
      camera.lookAt(targetLook.current);
    }
  }, [vantage, reducedMotion, camera]);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const speed = Math.min(1, delta * 3.2);
    camera.position.lerp(targetPos.current, speed);
    currentLook.current.lerp(targetLook.current, speed);
    camera.lookAt(currentLook.current);
  });

  return null;
}

export function SkeldCanvas({
  suitColor,
  vantage,
  isScanning,
  wiringDone,
  celebrate,
  reducedMotion,
  onEmergencyPress,
  onSelectRoom,
}: SkeldCanvasProps) {
  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        shadows="percentage"
        dpr={[1, 2]}
        camera={{ position: VANTAGES.overview.pos, fov: 42, near: 0.1, far: 120 }}
        gl={{ powerPreference: "high-performance" }}
      >
        <color attach="background" args={["#050814"]} />
        <fog attach="fog" args={["#050814", 16, 60]} />

        {/* Studio + Sci-Fi Lighting */}
        <ambientLight intensity={0.35} />
        <directionalLight
          position={[4, 6, 5]}
          intensity={1.9}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-normalBias={0.02}
        />
        <pointLight
          position={[-3, 2.5, 2]}
          intensity={3.5}
          decay={2}
          color={isScanning ? "#39e75f" : "#38e8ff"}
        />
        <pointLight
          position={[3, 2.5, 2]}
          intensity={celebrate ? 5.0 : 2.2}
          decay={2}
          color={celebrate ? "#f5c451" : "#ec4899"}
        />

        <Environment resolution={256}>
          <Lightformer form="rect" intensity={2} position={[0, 5, 3]} scale={[8, 2, 1]} color="#b8e4ff" />
          <Lightformer form="ring" intensity={1.4} position={[-4, 2, -2]} scale={3} color="#38e8ff" />
        </Environment>

        <SpaceBackdrop celebrationMode={celebrate} reducedMotion={reducedMotion} />
        <SkeldEnvironment
          isScanning={isScanning}
          wiringDone={wiringDone}
          reducedMotion={reducedMotion}
          onEmergencyPress={onEmergencyPress}
          onSelectRoom={onSelectRoom}
        />
        <CrewmateCharacter
          suitColor={suitColor}
          isScanning={isScanning}
          celebrate={celebrate}
          reducedMotion={reducedMotion}
        />

        <CameraRig vantage={vantage} reducedMotion={reducedMotion} />
        <OrbitControls
          makeDefault
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
          minDistance={2.2}
          maxDistance={8.0}
          minPolarAngle={Math.PI * 0.25}
          maxPolarAngle={Math.PI * 0.52}
          target={[0, 1.15, 0]}
        />
      </Canvas>
    </div>
  );
}
