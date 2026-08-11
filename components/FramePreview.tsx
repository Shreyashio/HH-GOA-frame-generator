"use client";

import { useEffect, useRef } from "react";
import { drawFullProfileCard } from "@/lib/frame";
import type { PhotoTransform } from "@/lib/render";

interface FramePreviewProps {
  image: CanvasImageSource;
  transform: PhotoTransform;
  data: { name: string; title: string; stack?: string };
}

const CARD_SIZE = 1080;

export default function FramePreview({ image, transform, data }: FramePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef  = useRef(image);
  const tRef      = useRef(transform);
  const dataRef   = useRef(data);
  imageRef.current = image;
  tRef.current     = transform;
  dataRef.current  = data;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let raf  = 0;
    let cssW = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      cssW           = canvas.clientWidth || 0;
      canvas.width   = Math.max(1, Math.round(cssW * dpr));
      canvas.height  = canvas.width; // square
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const loop = () => {
      const ctx = canvas.getContext("2d");
      if (ctx && cssW > 0) {
        const k = (dpr * cssW) / CARD_SIZE;
        ctx.setTransform(k, 0, 0, k, 0, 0);
        ctx.clearRect(0, 0, CARD_SIZE, CARD_SIZE);
        drawFullProfileCard(ctx, CARD_SIZE, imageRef.current, tRef.current, dataRef.current);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="block w-full rounded-2xl"
      style={{
        aspectRatio: "1 / 1",
        boxShadow: "0 8px 48px -8px rgba(242,194,48,0.35), 0 0 80px -24px rgba(242,194,48,0.15)",
      }}
    />
  );
}
