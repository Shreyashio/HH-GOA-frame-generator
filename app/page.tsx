"use client";

import { useState } from "react";
import Builder from "@/components/Builder";
import type { Format } from "@/lib/constants";

export default function Home() {
  const [activeFormat, setActiveFormat] = useState<Format>("frame");

  return (
    <div className="page-wrap">
      {/* ── NAV ── */}
      <header className="site-header">
        <div className="header-inner">
          <div className="logo-lockup">
            <div className="logo-mark">
              <div className="logo-icon">
                <svg viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                  {/* Palm tree mark */}
                  <path d="M10 16 Q9 10 10 6" stroke="#F2C230" strokeWidth="1.8" strokeLinecap="round" fill="none"/>
                  <path d="M10 6 Q6 4 4 6 Q6 6 9 8" stroke="#F2C230" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
                  <path d="M10 6 Q13 3 16 5 Q13 5 11 7" stroke="#F2C230" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
                  <path d="M10 6 Q10 2 10 0" stroke="#F2C230" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
                  <line x1="7" y1="16" x2="13" y2="16" stroke="#F2C230" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </div>
            </div>
            <div className="logo-text-col">
              <strong>Hacker House</strong>
              <span>गोवा · GOA 2026</span>
            </div>
          </div>

          <nav className="header-nav">
            <a
              href="#generator"
              className="nav-pill"
              onClick={(e) => { e.preventDefault(); document.getElementById("generator")?.scrollIntoView({ behavior: "smooth" }); }}
            >
              Frame Generator
            </a>
            <a href="https://hhgoa.com" target="_blank" rel="noopener" className="nav-text">Check Hype ↗</a>
            <a href="https://hhgoa.com/apply" target="_blank" rel="noopener" className="btn-apply">Apply →</a>
          </nav>
        </div>
      </header>

      {/* ── HERO ── */}
      <section className="hero-section" aria-label="Hero">
        <div className="hero-bg">
          {/* Background image with green tint */}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(10,40,24,0.92) 0%, rgba(15,61,46,0.60) 55%, rgba(10,40,24,0.75) 100%)" }} />
          {/* Retro dot pattern overlay */}
          <svg
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.055 }}
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern id="dot-grid" x="0" y="0" width="28" height="28" patternUnits="userSpaceOnUse">
                <circle cx="1.5" cy="1.5" r="1.5" fill="#F2C230" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#dot-grid)" />
          </svg>
        </div>

        <div className="hero-inner">
          {/* Eyebrow */}
          <div className="eyebrow">
            <span className="blink-dot" aria-hidden="true" />
            GOA · INDIA · OCT 28–31 2026
          </div>

          {/* Title */}
          <h1 className="hero-title">
            HACKER
            <span className="hero-accent">
              HOUSE <em>गोवा</em>
            </span>
            2026
          </h1>

          {/* Subtitle */}
          <p className="hero-sub">
            The <strong>official frame generator</strong> for HH Goa 2026 builders.
            Upload your photo, add your details, download your builder ID frame — 
            and let the world know you&apos;re in.
          </p>

          {/* Format preview cards */}
          <div className="format-cards" role="list">
            {[
              { id: "frame" as Format, name: "Profile Frame",  dim: "1080 × 1080" },
              { id: "team"  as Format, name: "Team Frame",     dim: "1200 × 630"  },
              { id: "frame" as Format, name: "Builder Badge",  dim: "Coming soon" },
              { id: "frame" as Format, name: "Story Format",   dim: "Coming soon" },
            ].map((f, i) => (
              <button
                key={i}
                className="format-card"
                role="listitem"
                onClick={() => {
                  if (i < 2) {
                    setActiveFormat(f.id);
                    document.getElementById("generator")?.scrollIntoView({ behavior: "smooth" });
                  }
                }}
              >
                <span className="card-name">{f.name}</span>
                <span className="card-dim">{f.dim}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── ABOUT STRIP ── */}
      <section className="about-strip" aria-label="About">
        <div className="about-inner">
          <div className="about-text">
            <p className="about-label">// What is this?</p>
            <h2 className="about-title">Build. Ship.<br/>Frame it.</h2>
            <p>
              Hacker House Goa 2026 is an invite-only gathering of <strong>247 elite builders</strong> — 
              engineers, hackers, founders — spending a week shipping in Goa, India.
            </p>
            <p>
              This tool generates your official <strong>builder ID frame</strong> — a retro travel-stamp 
              style card you can share on X (Twitter) to show you&apos;re part of the cohort.
            </p>
          </div>
          <div className="about-stats">
            {[
              { n: "247", l: "ELITE BUILDERS" },
              { n: "4",   l: "DAYS IN GOA" },
              { n: "∞",   l: "THINGS BUILT" },
              { n: "1",   l: "ICONIC FRAME" },
            ].map(({ n, l }) => (
              <div className="stat-item" key={l}>
                <span className="stat-n">{n}</span>
                <span className="stat-l">{l}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── GENERATOR ── */}
      <section id="generator" className="generator-section" aria-label="Frame generator">
        <div className="generator-inner">
          {/* Header */}
          <div className="gen-header">
            <p className="gen-mono">// FRAME GENERATOR · 2:47 PM STUDIO</p>
            <h2 className="gen-title">
              Get your <em>गोवा</em><br />
              <span className="gold">Builder Frame</span>
            </h2>
            <p className="gen-meta">HACKER HOUSE GOA 2026 · OFFICIAL</p>

            {/* Format tabs */}
            <div className="format-tabs" role="tablist" aria-label="Output format">
              <button
                role="tab"
                aria-selected={activeFormat === "frame"}
                className={`tab-btn${activeFormat === "frame" ? " tab-active" : ""}`}
                onClick={() => setActiveFormat("frame")}
                id="tab-frame"
              >
                Profile Frame
                <span className="tab-btn-dim">1080 × 1080</span>
              </button>
              <button
                role="tab"
                aria-selected={activeFormat === "team"}
                className={`tab-btn${activeFormat === "team"  ? " tab-active" : ""}`}
                onClick={() => setActiveFormat("team")}
                id="tab-team"
              >
                Team Frame
                <span className="tab-btn-dim">1200 × 630</span>
              </button>
            </div>
          </div>

          {/* Builder */}
          <Builder format={activeFormat} />
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="site-footer">
        <div className="footer-inner">
          <p className="footer-brand">Hacker House <em style={{ fontStyle: "normal", color: "#E8377A" }}>गोवा</em> 2026</p>
          <div className="footer-links">
            <span>#FrameInGoa</span>
            <span>·</span>
            <a href="https://hhgoa.com" target="_blank" rel="noopener">hhgoa.com</a>
            <span>·</span>
            <span>GOA, INDIA · OCT 28–31 2026</span>
            <span>·</span>
            <span style={{ color: "#F2C230" }}>2:47 PM STUDIO</span>
          </div>
          <p className="footer-legal">
            Frame generator · All output is generated client-side · No photos are uploaded or stored.
          </p>
        </div>
      </footer>
    </div>
  );
}
