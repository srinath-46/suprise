"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { MISSION_CONFIG } from "@/config/missionConfig";

interface CrewmateCharacterProps {
  suitColor: string;
  isScanning: boolean;
  celebrate: boolean;
  reducedMotion: boolean;
}

function CustomGLBCrewmate({
  url,
  celebrate,
  reducedMotion,
}: {
  url: string;
  celebrate: boolean;
  reducedMotion: boolean;
}) {
  const { scene, animations } = useGLTF(url);
  const groupRef = useRef<THREE.Group>(null);
  const mixer = useMemo(() => new THREE.AnimationMixer(scene), [scene]);

  useEffect(() => {
    if (animations.length > 0) {
      const action = mixer.clipAction(animations[0]);
      action.play();
      return () => {
        action.stop();
      };
    }
  }, [animations, mixer]);

  useFrame((state, delta) => {
    mixer.update(delta);
    if (!groupRef.current || reducedMotion) return;
    const targetY = state.pointer.x * 0.25;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetY,
      delta * 3
    );
    if (celebrate) {
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 3) * 0.04;
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={scene} />
    </group>
  );
}

function ProceduralSpaceCrewmate({
  suitColor,
  isScanning,
  celebrate,
  reducedMotion,
}: CrewmateCharacterProps) {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Mesh>(null);
  const rightEyeRef = useRef<THREE.Mesh>(null);
  const petRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (!rootRef.current) return;

    if (!reducedMotion) {
      // Subtle breathing
      rootRef.current.position.y = Math.sin(t * 1.8) * 0.025;

      // Head follows pointer gently
      if (headRef.current) {
        const targetYaw = THREE.MathUtils.clamp(state.pointer.x * 0.35, -0.4, 0.4);
        const targetPitch = THREE.MathUtils.clamp(-state.pointer.y * 0.18, -0.2, 0.2);
        headRef.current.rotation.y = THREE.MathUtils.lerp(
          headRef.current.rotation.y,
          targetYaw,
          delta * 4
        );
        headRef.current.rotation.x = THREE.MathUtils.lerp(
          headRef.current.rotation.x,
          targetPitch,
          delta * 4
        );
      }

      // Natural blink every ~3.5 seconds
      const blinkCycle = t % 3.6;
      const eyeScaleY = blinkCycle > 3.45 ? 0.12 : 1.0;
      if (leftEyeRef.current && rightEyeRef.current) {
        leftEyeRef.current.scale.y = THREE.MathUtils.lerp(leftEyeRef.current.scale.y, eyeScaleY, delta * 25);
        rightEyeRef.current.scale.y = THREE.MathUtils.lerp(rightEyeRef.current.scale.y, eyeScaleY, delta * 25);
      }

      // Wave arm when celebrating or scanning
      if (rightArmRef.current) {
        const targetZ = celebrate
          ? 2.3 + Math.sin(t * 6) * 0.28
          : isScanning
            ? 0.45
            : 0.15 + Math.sin(t * 1.5) * 0.03;
        rightArmRef.current.rotation.z = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.z,
          targetZ,
          delta * 5
        );
      }

      // Mini Crewmate Pet gentle hover/bounce
      if (petRef.current) {
        petRef.current.position.y = 0.22 + Math.abs(Math.sin(t * 2.6)) * 0.08;
        petRef.current.rotation.y = Math.sin(t * 0.9) * 0.25;
      }
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Main Crewmate Hero (Human-proportioned Space-Crew Suit with Open Clear Visor) */}
      <group ref={rootRef}>
        {/* Boots */}
        <mesh position={[-0.16, 0.14, 0.02]} castShadow>
          <capsuleGeometry args={[0.11, 0.14, 8, 16]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.3} />
        </mesh>
        <mesh position={[0.16, 0.14, 0.02]} castShadow>
          <capsuleGeometry args={[0.11, 0.14, 8, 16]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.3} />
        </mesh>

        {/* Legs */}
        <mesh position={[-0.16, 0.52, 0]} castShadow>
          <capsuleGeometry args={[0.105, 0.42, 8, 16]} />
          <meshStandardMaterial color={suitColor} roughness={0.38} metalness={0.18} />
        </mesh>
        <mesh position={[0.16, 0.52, 0]} castShadow>
          <capsuleGeometry args={[0.105, 0.42, 8, 16]} />
          <meshStandardMaterial color={suitColor} roughness={0.38} metalness={0.18} />
        </mesh>

        {/* Torso Suit */}
        <mesh position={[0, 1.05, 0]} castShadow>
          <capsuleGeometry args={[0.26, 0.42, 12, 24]} />
          <meshStandardMaterial color={suitColor} roughness={0.35} metalness={0.2} />
        </mesh>

        {/* Chest Utility Trim & Glowing Badge */}
        <mesh position={[0, 1.12, 0.23]} castShadow>
          <boxGeometry args={[0.24, 0.12, 0.06]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.7} />
        </mesh>
        <mesh position={[0.05, 1.12, 0.265]}>
          <boxGeometry args={[0.09, 0.04, 0.01]} />
          <meshStandardMaterial color="#38e8ff" emissive="#38e8ff" emissiveIntensity={1.6} />
        </mesh>

        {/* Iconic Among Us Style Oxygen Backpack */}
        <mesh position={[0, 1.08, -0.27]} castShadow>
          <boxGeometry args={[0.38, 0.52, 0.2]} />
          <meshStandardMaterial color={suitColor} roughness={0.4} metalness={0.22} />
        </mesh>
        <mesh position={[0, 1.18, -0.375]}>
          <boxGeometry args={[0.22, 0.06, 0.02]} />
          <meshStandardMaterial color="#38e8ff" emissive="#38e8ff" emissiveIntensity={0.9} />
        </mesh>

        {/* Left Arm */}
        <group position={[-0.33, 1.24, 0]} rotation={[0, 0, -0.15]}>
          <mesh position={[0, -0.2, 0]} castShadow>
            <capsuleGeometry args={[0.085, 0.34, 8, 16]} />
            <meshStandardMaterial color={suitColor} roughness={0.38} metalness={0.18} />
          </mesh>
          <mesh position={[0, -0.42, 0]} castShadow>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshStandardMaterial color="#1e293b" roughness={0.5} />
          </mesh>
        </group>

        {/* Right Arm (Waves on Finale) */}
        <group ref={rightArmRef} position={[0.33, 1.24, 0]} rotation={[0, 0, 0.15]}>
          <mesh position={[0, -0.2, 0]} castShadow>
            <capsuleGeometry args={[0.085, 0.34, 8, 16]} />
            <meshStandardMaterial color={suitColor} roughness={0.38} metalness={0.18} />
          </mesh>
          <mesh position={[0, -0.42, 0]} castShadow>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshStandardMaterial color="#1e293b" roughness={0.5} />
          </mesh>
        </group>

        {/* Head & Open-Visor Space Helmet */}
        <group ref={headRef} position={[0, 1.62, 0]}>
          {/* Neck Collar Ring */}
          <mesh position={[0, -0.18, 0]} castShadow>
            <torusGeometry args={[0.16, 0.04, 12, 24]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.25} metalness={0.85} />
          </mesh>

          {/* Head */}
          <mesh castShadow>
            <sphereGeometry args={[0.22, 32, 32]} />
            <meshStandardMaterial color="#f2c6a8" roughness={0.62} metalness={0.02} />
          </mesh>

          {/* Stylized Hair Crown + Side Locks */}
          <mesh position={[0, 0.06, -0.04]} castShadow>
            <sphereGeometry args={[0.235, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
            <meshStandardMaterial color="#1b1521" roughness={0.7} />
          </mesh>
          <mesh position={[-0.17, -0.06, -0.05]} castShadow>
            <capsuleGeometry args={[0.065, 0.22, 8, 12]} />
            <meshStandardMaterial color="#1b1521" roughness={0.7} />
          </mesh>
          <mesh position={[0.17, -0.06, -0.05]} castShadow>
            <capsuleGeometry args={[0.065, 0.22, 8, 12]} />
            <meshStandardMaterial color="#1b1521" roughness={0.7} />
          </mesh>

          {/* Eyes */}
          <mesh ref={leftEyeRef} position={[-0.075, 0.02, 0.195]}>
            <sphereGeometry args={[0.028, 16, 16]} />
            <meshStandardMaterial color="#1e1b2e" roughness={0.15} />
          </mesh>
          <mesh ref={rightEyeRef} position={[0.075, 0.02, 0.195]}>
            <sphereGeometry args={[0.028, 16, 16]} />
            <meshStandardMaterial color="#1e1b2e" roughness={0.15} />
          </mesh>

          {/* Warm Smile */}
          <mesh position={[0, -0.07, 0.205]} rotation={[0.15, 0, Math.PI]}>
            <torusGeometry args={[0.042, 0.009, 8, 16, Math.PI * 0.8]} />
            <meshStandardMaterial color="#b4535a" roughness={0.5} />
          </mesh>

          {/* Transparent Bubble Helmet (Face 100% Visible) */}
          <mesh userData={{ noAO: true }}>
            <sphereGeometry args={[0.295, 32, 32]} />
            <meshPhysicalMaterial
              color="#d8f6ff"
              transparent
              opacity={0.18}
              roughness={0.05}
              metalness={0.05}
              transmission={0.65}
              ior={1.35}
              depthWrite={false}
            />
          </mesh>
        </group>
      </group>

      {/* Cute Mini Crewmate Pet beside her */}
      <group ref={petRef} position={[-0.75, 0.22, 0.25]} scale={0.72}>
        <mesh position={[0, 0.18, 0]} castShadow>
          <capsuleGeometry args={[0.18, 0.22, 10, 20]} />
          <meshStandardMaterial color={suitColor} roughness={0.35} />
        </mesh>
        {/* Mini Backpack */}
        <mesh position={[0, 0.18, -0.17]} castShadow>
          <boxGeometry args={[0.22, 0.26, 0.12]} />
          <meshStandardMaterial color={suitColor} roughness={0.4} />
        </mesh>
        {/* Mini Visor */}
        <mesh position={[0, 0.24, 0.15]}>
          <boxGeometry args={[0.22, 0.11, 0.08]} />
          <meshStandardMaterial
            color="#9ce8ff"
            emissive="#38e8ff"
            emissiveIntensity={0.25}
            roughness={0.1}
            metalness={0.3}
          />
        </mesh>
      </group>
    </group>
  );
}

export function CrewmateCharacter(props: CrewmateCharacterProps) {
  const [hasCustomGlb, setHasCustomGlb] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(MISSION_CONFIG.customModelUrl, { method: "HEAD" })
      .then((res) => {
        if (active && res.ok) {
          setHasCustomGlb(true);
        }
      })
      .catch(() => {
        // Fallback to procedural space-crewmate silently
      });
    return () => {
      active = false;
    };
  }, []);

  if (hasCustomGlb) {
    return (
      <Suspense fallback={<ProceduralSpaceCrewmate {...props} />}>
        <CustomGLBCrewmate
          url={MISSION_CONFIG.customModelUrl}
          celebrate={props.celebrate}
          reducedMotion={props.reducedMotion}
        />
      </Suspense>
    );
  }

  return <ProceduralSpaceCrewmate {...props} />;
}
