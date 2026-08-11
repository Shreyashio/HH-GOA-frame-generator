import { put } from "@vercel/blob";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_BYTES = 15 * 1024 * 1024; // 15MB of PNG is far beyond a 1080 export

/**
 * Accepts the rendered PNG bytes and returns a public URL.
 * Backed by Vercel Blob when BLOB_READ_WRITE_TOKEN is configured.
 */
export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") || "image/png";
    const buf = await request.arrayBuffer();
    if (!buf.byteLength) {
      return NextResponse.json({ error: "empty_body" }, { status: 400 });
    }
    if (buf.byteLength > MAX_BYTES) {
      return NextResponse.json({ error: "too_large" }, { status: 413 });
    }

    const pathname = `hhgoa/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.png`;
    const { url } = await put(pathname, new Blob([buf], { type: contentType }), {
      access: "public",
      addRandomSuffix: false,
    });
    return NextResponse.json({ url });
  } catch (err) {
    console.error("[api/upload]", err);
    const message =
      (err as Error)?.message?.includes("BLOB_READ_WRITE_TOKEN") ||
      (err as Error)?.message?.includes("blob")
        ? "storage_not_configured"
        : "upload_failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
