"use client";

import { useEffect, useRef, useState } from "react";

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

const MAX_RIPPLES = 8;
const MOVE_THROTTLE_MS = 140;
const RIPPLE_DURATION_MS = 1400;

/**
 * Lightweight, zero-dependency pond ripple overlay.
 * Place inside any `relative overflow-hidden` container; it listens to pointer
 * movement and clicks on its parent without blocking interactions.
 */
export function PondRipple({
  color = "rgba(130, 112, 245, 0.42)",
  maxSize = 260,
}: {
  color?: string;
  maxSize?: number;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const nextIdRef = useRef(1);
  const lastMoveRef = useRef(0);
  const [ripples, setRipples] = useState<Ripple[]>([]);

  useEffect(() => {
    const parent = hostRef.current?.parentElement;
    if (!parent) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    const spawn = (clientX: number, clientY: number, sizeMultiplier = 1) => {
      const rect = parent.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const id = nextIdRef.current++;
      const size = maxSize * sizeMultiplier;

      setRipples((prev) => [...prev.slice(-(MAX_RIPPLES - 1)), { id, x, y, size }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, RIPPLE_DURATION_MS);
    };

    const onPointerDown = (e: PointerEvent) => {
      spawn(e.clientX, e.clientY, 1.15);
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMoveRef.current < MOVE_THROTTLE_MS) return;
      lastMoveRef.current = now;
      spawn(e.clientX, e.clientY, 0.75);
    };

    parent.addEventListener("pointerdown", onPointerDown, { passive: true });
    parent.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      parent.removeEventListener("pointerdown", onPointerDown);
      parent.removeEventListener("pointermove", onPointerMove);
    };
  }, [maxSize]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-[1]"
    >
      {ripples.map((r) => (
        <span
          key={r.id}
          className="animate-pond-ripple absolute rounded-full will-change-transform"
          style={{
            left: r.x,
            top: r.y,
            width: r.size,
            height: r.size,
            border: `1.5px solid ${color}`,
            boxShadow: `0 0 18px ${color}, inset 0 0 12px ${color}`,
          }}
        />
      ))}
    </div>
  );
}
