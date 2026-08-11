"use client";

import { useCallback, useEffect, useRef } from "react";
import { drawPfpScene, PhotoTransform } from "@/lib/render";

interface CropperProps {
  image: CanvasImageSource;
  transform: PhotoTransform;
  onChange: (t: PhotoTransform) => void;
  onInteraction?: () => void;
}

export const MIN_SCALE = 1;
export const MAX_SCALE = 5;

function clampNum(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}

export function clampTransform(t: PhotoTransform): PhotoTransform {
  const { scale, offsetX, offsetY, viewSize } = t;
  const s = clampNum(scale, MIN_SCALE, MAX_SCALE);
  const slack = (viewSize * (s - 1)) / 2;
  return {
    scale: s,
    offsetX: clampNum(offsetX, -slack, slack),
    offsetY: clampNum(offsetY, -slack, slack),
    viewSize,
  };
}

interface Point {
  x: number;
  y: number;
}

/**
 * Square crop window: drag to reposition, pinch / scroll-wheel to zoom.
 * Live preview is re-composited on every animation frame via requestAnimationFrame
 * (only the final export does the high-res composite).
 */
export default function Cropper({ image, transform, onChange, onInteraction }: CropperProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef(transform);
  const rafRef = useRef(0);
  const pointers = useRef<Map<number, Point>>(new Map());
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const pinch = useRef<{
    dist: number;
    midX: number;
    midY: number;
    scale: number;
    ox: number;
    oy: number;
  } | null>(null);
  const cssRef = useRef(0);

  useEffect(() => {
    stateRef.current = transform;
  }, [transform]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const ro = new ResizeObserver(() => {
      const r = wrap.getBoundingClientRect();
      cssRef.current = r.width;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = canvas.width;
      canvas.style.width = `${r.width}px`;
      canvas.style.height = `${r.width}px`;
      if (stateRef.current.viewSize !== r.width) {
        onChange({ ...stateRef.current, viewSize: r.width });
      }
    });
    ro.observe(wrap);

    const loop = () => {
      const ctx = canvas.getContext("2d");
      const css = cssRef.current;
      if (ctx && css > 0) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, css, css);
        drawPfpScene(ctx, css, image, { ...stateRef.current, viewSize: css });
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [image]);

  const update = useCallback(
    (t: PhotoTransform) => {
      const next = clampTransform(t);
      stateRef.current = next;
      onChange(next);
    },
    [onChange]
  );

  const applyScale = useCallback(
    (factor: number, anchorX: number, anchorY: number) => {
      const t = stateRef.current;
      const center = t.viewSize / 2;
      const newScale = clampNum(t.scale * factor, MIN_SCALE, MAX_SCALE);
      const ratio = newScale / t.scale;
      const ox = anchorX - center - (anchorX - center - t.offsetX) * ratio;
      const oy = anchorY - center - (anchorY - center - t.offsetY) * ratio;
      update({ ...t, scale: newScale, offsetX: ox, offsetY: oy });
    },
    [update]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
      onInteraction?.();
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.current.size === 1) {
        const t = stateRef.current;
        drag.current = { x: e.clientX, y: e.clientY, ox: t.offsetX, oy: t.offsetY };
      } else if (pointers.current.size === 2) {
        drag.current = null;
        const [a, b] = [...pointers.current.values()];
        pinch.current = {
          dist: Math.hypot(a.x - b.x, a.y - b.y),
          midX: (a.x + b.x) / 2,
          midY: (a.y + b.y) / 2,
          scale: stateRef.current.scale,
          ox: stateRef.current.offsetX,
          oy: stateRef.current.offsetY,
        };
      }
    },
    [onInteraction]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!pointers.current.has(e.pointerId)) return;
      onInteraction?.();
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointers.current.size === 2) {
        const [a, b] = [...pointers.current.values()];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        const p = pinch.current;
        if (!p || p.dist === 0) {
          pinch.current = {
            dist,
            midX,
            midY,
            scale: stateRef.current.scale,
            ox: stateRef.current.offsetX,
            oy: stateRef.current.offsetY,
          };
          return;
        }
        const factor = dist / p.dist;
        const t = stateRef.current;
        const center = t.viewSize / 2;
        const newScale = clampNum(p.scale * factor, MIN_SCALE, MAX_SCALE);
        const ratio = newScale / p.scale;
        const ox = midX - center - (midX - center - p.ox) * ratio;
        const oy = midY - center - (midY - center - p.oy) * ratio;
        update({ ...t, scale: newScale, offsetX: ox, offsetY: oy });
      } else if (drag.current && pointers.current.size === 1) {
        const dx = e.clientX - drag.current.x;
        const dy = e.clientY - drag.current.y;
        update({
          ...stateRef.current,
          offsetX: drag.current.ox + dx,
          offsetY: drag.current.oy + dy,
        });
      }
    },
    [onInteraction, update]
  );

  const endPointer = useCallback((e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    drag.current = null;
    if (pointers.current.size < 2) pinch.current = null;
  }, []);

  const handleWheel = useCallback(
    (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < 1) return;
      e.preventDefault();
      onInteraction?.();
      const rect = wrapRef.current?.getBoundingClientRect();
      if (!rect) return;
      const factor = Math.exp(-e.deltaY * 0.002);
      applyScale(factor, e.clientX - rect.left, e.clientY - rect.top);
    },
    [applyScale, onInteraction]
  );

  // native non-passive listener so preventDefault() actually blocks page scroll
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    wrap.addEventListener("wheel", handleWheel, { passive: false });
    return () => wrap.removeEventListener("wheel", handleWheel);
  }, [handleWheel]);

  return (
    <div
      ref={wrapRef}
      className="relative mx-auto aspect-square w-full max-w-[min(86vw,420px)] select-none touch-none"
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full rounded-full"
        style={{
          boxShadow:
            "0 0 55px -10px rgba(242, 194, 48, 0.38), 0 0 100px -28px rgba(242, 194, 48, 0.16)",
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
      />
    </div>
  );
}
