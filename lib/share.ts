export type ShareResult = "shared" | "opened";

async function uploadForOg(blob: Blob): Promise<string> {
  const res = await fetch("/api/upload", {
    method: "POST",
    headers: { "Content-Type": blob.type || "image/png" },
    body: blob,
  });
  if (!res.ok) throw new Error("upload_failed");
  const data: { url?: string; error?: string } = await res.json();
  if (!data.url) throw new Error("no_url");
  return data.url;
}

/**
 * Share the rendered image to X.
 *
 * 1. Mobile path: Web Share API with the image file + pre-filled caption.
 *    Best on phones — drops the image straight into the X composer.
 * 2. Fallback (desktop / unsupported): upload to storage, build the /p/[id]
 *    OG page URL, and open a twitter.com/intent/tweet pointing at it.
 */
export async function shareToX(blob: Blob, caption: string, filename: string): Promise<ShareResult> {
  // --- path 1: native share with the file ---------------------------------
  if (typeof navigator !== "undefined" && "share" in navigator && "canShare" in navigator) {
    const file = new File([blob], filename, { type: blob.type || "image/png" });
    try {
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], text: caption });
        return "shared";
      }
    } catch (err) {
      // user cancelled the sheet — that's not an error
      if ((err as DOMException)?.name === "AbortError") return "shared";
    }
  }

  // --- path 2: OG page + X intent -----------------------------------------
  const url = await uploadForOg(blob);
  const ogUrl = `${window.location.origin}/p/${encodeURIComponent(url)}`;
  const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(caption)}&url=${encodeURIComponent(ogUrl)}`;
  window.open(tweetUrl, "_blank", "noopener,noreferrer");
  return "opened";
}
