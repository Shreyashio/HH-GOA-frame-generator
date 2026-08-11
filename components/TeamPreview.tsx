"use client";

import { useEffect, useRef } from "react";
import { drawTeamCard, drawTeamPlaceholder, TEAM_W, TEAM_H } from "@/lib/team";
import type { TeamMember } from "@/lib/team";

interface TeamPreviewProps {
  slots: TeamMember[];
}

export default function TeamPreview({ slots }: TeamPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const slotsRef  = useRef(slots);
  slotsRef.current = slots;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let raf  = 0;
    let cssW = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      cssW          = canvas.clientWidth || 0;
      canvas.width  = Math.max(1, Math.round(cssW * dpr));
      canvas.height = Math.max(1, Math.round(cssW * dpr * (TEAM_H / TEAM_W)));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const loop = () => {
      const ctx = canvas.getContext("2d");
      if (ctx && cssW > 0) {
        const k = (dpr * cssW) / TEAM_W;
        ctx.setTransform(k, 0, 0, k, 0, 0);
        ctx.clearRect(0, 0, TEAM_W, TEAM_H);
        const hasPhotos = slotsRef.current.some((s) => s.image !== null);
        if (hasPhotos) {
          drawTeamCard(ctx, slotsRef.current);
        } else {
          drawTeamPlaceholder(ctx, slotsRef.current.length);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="block w-full rounded-xl"
      style={{
        aspectRatio: `${TEAM_W} / ${TEAM_H}`,
        boxShadow: "0 8px 48px -8px rgba(242,194,48,0.30), 0 0 80px -24px rgba(242,194,48,0.12)",
      }}
    />
  );
}
