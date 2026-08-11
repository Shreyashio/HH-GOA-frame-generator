import type heic2any from "heic2any";
import { ALLOWED_MIME, MAX_FILE_SIZE, looksLikeHeic } from "./constants";

export type DecodedImage = ImageBitmap | HTMLImageElement;

export function validateFile(file: File): string | null {
  if (file.size > MAX_FILE_SIZE) return "File is too large (max 30MB)";
  const mime = (file.type || "").toLowerCase();
  const ext = (file.name.split(".").pop() || "").toLowerCase();
  const okMime = mime.startsWith("image/") || ALLOWED_MIME.has(mime);
  const okExt = ["jpg", "jpeg", "png", "webp", "heic", "heif", ""].includes(ext);
  if (!okMime && !okExt) return "Please select a JPG, PNG or HEIC photo";
  return null;
}

/**
 * Normalize an uploaded File into a drawable image. Tries direct decoding first
 * (which handles JPEGs, PNGs, WebP, and iOS auto-converted photos). Falls back to
 * heic2any browser conversion if direct decoding fails on HEIC files.
 */
export async function prepareImage(file: File): Promise<{ image: DecodedImage; shareFile: File }> {
  // Direct decode first (fast & reliable across all mobile browsers)
  try {
    const image = await decode(file);
    return { image, shareFile: file };
  } catch {
    // Fallback: heic2any conversion if file is a raw un-converted HEIC
    if (looksLikeHeic(file)) {
      try {
        const mod = await import("heic2any");
        const converted = await mod.default({ blob: file, toType: "image/jpeg", quality: 0.92 });
        const blob = Array.isArray(converted) ? converted[0] : converted;
        const image = await decode(blob);
        const shareFile = new File(
          [blob],
          file.name.replace(/\.(heic|heif)$/i, ".jpg"),
          { type: "image/jpeg" }
        );
        return { image, shareFile };
      } catch {
        throw new Error("Could not convert HEIC photo");
      }
    }
    throw new Error("Could not decode photo");
  }
}

async function decode(blob: Blob): Promise<DecodedImage> {
  try {
    return await createImageBitmap(blob);
  } catch {
    // Fallback path for browsers without createImageBitmap support.
    return new Promise<DecodedImage>((resolve, reject) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("Could not decode image"));
      };
      img.src = url;
    });
  }
}
