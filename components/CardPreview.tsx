"use client";

import { useEffect, useRef } from "react";
import { CARD_W, CARD_H, drawCardScene, CardData } from "@/lib/card";

interface CardPreviewProps {
  image: CanvasImageSource;
  transform: import("@/lib/render").PhotoTransform;
  data: CardData;
}

export default function CardPreview({ image, transform, data }: CardPreviewProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef(image);
  const tRef = useRef(transform);
  const dataRef = useRef(data);
  imageRef.current = image;
  tRef.current = transform;
  dataRef.current = data;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let raf = 0;
    let cssW = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      cssW = canvas.clientWidth || 0;
      canvas.width = Math.max(1, Math.round(cssW * dpr));
      canvas.height = Math.max(1, Math.round(cssW * dpr * (CARD_H / CARD_W)));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const loop = () => {
      const ctx = canvas.getContext("2d");
      if (ctx && cssW > 0) {
        const k = (dpr * cssW) / CARD_W;
        ctx.setTransform(k, 0, 0, k, 0, 0);
        ctx.clearRect(0, 0, CARD_W, CARD_H);
        drawCardScene(ctx, imageRef.current, tRef.current, dataRef.current);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className="block w-full rounded-2xl"
      style={{
        aspectRatio: `${CARD_W} / ${CARD_H}`,
        boxShadow:
          "0 8px 40px -8px rgba(46, 26, 71, 0.65), 0 0 60px -20px rgba(255, 107, 53, 0.18)",
      }}
    />
  );
}
