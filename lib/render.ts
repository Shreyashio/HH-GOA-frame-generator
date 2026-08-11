import { TAU, drawPfpFrame, frameGeom } from "./frame";

/**
 * User-authored photo positioning: zoom multiplier on top of the cover fit
 * plus a pan expressed in pixels of the square preview container.
 */
export interface PhotoTransform {
  scale: number;
  offsetX: number;
  offsetY: number;
  /** CSS size (px) of the square preview the pan/zoom was authored in. */
  viewSize: number;
}

/**
 * Composite the repositioned photo + the HH Goa frame ring onto `ctx`.
 * `size` is the destination canvas CSS size (1080 for export, preview size for live).
 */
export function drawPfpScene(
  ctx: CanvasRenderingContext2D,
  size: number,
  image: CanvasImageSource,
  transform: PhotoTransform
) {
  const { c, rInner } = frameGeom(size);
  const imgW = (image as unknown as { width: number }).width;
  const imgH = (image as unknown as { height: number }).height;
  if (!imgW || !imgH) return;

  const px = size / transform.viewSize; // preview px -> canvas px

  ctx.save();
  ctx.beginPath();
  ctx.arc(c, c, rInner, 0, TAU);
  ctx.clip();

  // cover-fit the photo into the inner circle's bounding square, centered,
  // then apply user pan/zoom
  const cover = Math.max((rInner * 2) / imgW, (rInner * 2) / imgH);
  const dw = imgW * cover * transform.scale;
  const dh = imgH * cover * transform.scale;
  const dx = c - dw / 2 + transform.offsetX * px;
  const dy = c - dh / 2 + transform.offsetY * px;

  ctx.drawImage(image, dx, dy, dw, dh);
  ctx.restore();

  drawPfpFrame(ctx, size);
}
