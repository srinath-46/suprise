"use client";

import { useRef, useState } from "react";

interface VirtualJoystickProps {
  onChange: (vec: { x: number; y: number }) => void;
}

export function VirtualJoystick({ onChange }: VirtualJoystickProps) {
  const baseRef = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const maxRadius = 36;

  const updateStick = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxRadius);
    const angle = Math.atan2(dy, dx);
    const kx = Math.cos(angle) * clamped;
    const ky = Math.sin(angle) * clamped;
    setKnob({ x: kx, y: ky });
    onChange({ x: kx / maxRadius, y: ky / maxRadius });
  };

  const resetStick = () => {
    setActive(false);
    setKnob({ x: 0, y: 0 });
    onChange({ x: 0, y: 0 });
  };

  return (
    <div
      ref={baseRef}
      aria-label="Movement joystick"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        setActive(true);
        updateStick(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (!active) return;
        updateStick(e.clientX, e.clientY);
      }}
      onPointerUp={resetStick}
      onPointerCancel={resetStick}
      className="fixed bottom-3 left-3 z-30 flex h-24 w-24 touch-none select-none items-center justify-center rounded-full border-2 border-slate-400/50 bg-slate-900/60 shadow-xl sm:bottom-5 sm:left-5 sm:h-28 sm:w-28"
    >
      <div
        className="h-10 w-10 rounded-full border-2 border-white/80 bg-slate-300/80 shadow-md sm:h-12 sm:w-12"
        style={{
          transform: `translate(${knob.x}px, ${knob.y}px)`,
        }}
      />
    </div>
  );
}
