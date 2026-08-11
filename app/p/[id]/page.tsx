import type { Metadata } from "next";
import { SITE_NAME, CAPTION } from "@/lib/constants";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Props = { params: Promise<{ id: string }> };

function decodeId(id: string): string {
  try {
    return decodeURIComponent(id);
  } catch {
    return "";
  }
}

function isHttpUrl(u: string): boolean {
  try {
    const parsed = new URL(u);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Tiny dynamic page whose ONLY job is to carry the og:image/twitter:image
 * meta tags server-side (in the initial HTML, not injected by JS) so X /
 * Slack / WhatsApp can render the framed image as a link preview.
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const imageUrl = decodeId(id);
  const title = "My HH Goa 2026 frame";

  const base: Metadata = {
    title,
    robots: { index: false, follow: false },
    openGraph: {
      title,
      description: CAPTION,
      type: "website",
      siteName: SITE_NAME,
      images: isHttpUrl(imageUrl) ? [{ url: imageUrl, width: 1080, height: 1080, alt: title }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: CAPTION,
      images: isHttpUrl(imageUrl) ? [imageUrl] : undefined,
    },
  };
  return base;
}

export default async function SharePage({ params }: Props) {
  const { id } = await params;
  const imageUrl = decodeId(id);

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center gap-4 overflow-hidden px-4 text-center">
      <div
        aria-hidden
        className="bg-horizon-glow pointer-events-none absolute left-1/2 top-1/3 z-0 h-[26rem] w-[min(90vw,40rem)] -translate-x-1/2"
      />
      <p className="relative z-10 font-plex text-xs tracking-widest text-ember/80">
        {"// "}hh_goa_2026{"/share"}
      </p>
      <h1 className="relative z-10 font-display text-4xl font-semibold uppercase tracking-[0.06em] text-sand sm:text-5xl">
        गोवा GOA <span className="text-gradient-sunrise">2026</span>
      </h1>
      <p className="relative z-10 max-w-sm text-sm text-sand/70">
        This page exists so social platforms can fetch a live preview of the
        image. Framed it with the HH Goa 2026 frame generator.
      </p>

      {isHttpUrl(imageUrl) ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt="My HH Goa 2026 frame"
          className="relative z-10 h-56 w-56 rounded-full border-4 border-ember object-cover shadow-[0_0_60px_-15px_rgba(255,77,109,0.55)]"
        />
      ) : (
        <p className="relative z-10 text-sm text-ember">Could not resolve that image link.</p>
      )}

      <a
        href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(CAPTION)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="bg-sunrise relative z-10 rounded-full px-6 py-3 text-sm font-bold text-night"
      >
        Post it on X
      </a>
      <p className="relative z-10 font-plex text-[11px] tracking-[0.25em] text-muted">
        LESS NOISE. MORE SIGNAL. · #FRAMEINGOA
      </p>
    </main>
  );
}
