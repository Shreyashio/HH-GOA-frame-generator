"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Cropper, { MIN_SCALE, MAX_SCALE, clampTransform } from "@/components/Cropper";
import FramePreview from "@/components/FramePreview";
import TeamPreview  from "@/components/TeamPreview";
import { prepareImage, validateFile, DecodedImage } from "@/lib/image";
import { drawFullProfileCard } from "@/lib/frame";
import { drawTeamCard, TeamMember, TEAM_W, TEAM_H } from "@/lib/team";
import { shareToX } from "@/lib/share";
import {
  CAPTION, PFP_FILENAME, TEAM_FILENAME, EXPORT_SIZE,
  Format, BUILDER_TITLES, pickBuilderTitle,
} from "@/lib/constants";
import type { PhotoTransform } from "@/lib/render";

/* ──────────────────────────────────────────────── */
interface BuilderProps { format: Format; }

const DEFAULT_TRANSFORM: PhotoTransform = { scale: 1, offsetX: 0, offsetY: 0, viewSize: 360 };

interface CardInputs { name: string; stack: string; titleSelection: string; }
const DEFAULT_CARD: CardInputs = { name: "", stack: "", titleSelection: "auto" };

function makeSlot(): TeamMember {
  return { image: null, transform: { ...DEFAULT_TRANSFORM }, name: "" };
}

/* ══════════════════════════════════════════════════════
   BUILDER
══════════════════════════════════════════════════════ */
export default function Builder({ format }: BuilderProps) {
  /* ── profile frame state ── */
  const [image,       setImage]       = useState<DecodedImage | null>(null);
  const [transform,   setTransform]   = useState<PhotoTransform>(DEFAULT_TRANSFORM);
  const [card,        setCard]        = useState<CardInputs>(DEFAULT_CARD);
  const [converting,  setConverting]  = useState(false);
  const [interacted,  setInteracted]  = useState(false);

  /* ── team frame state ── */
  const [teamSlots, setTeamSlots] = useState<TeamMember[]>([makeSlot(), makeSlot()]);

  /* ── shared ── */
  const [busy,  setBusy]  = useState<"download" | "share" | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const fileInputRef   = useRef<HTMLInputElement>(null);
  const teamInputRefs  = useRef<(HTMLInputElement | null)[]>([]);
  const toastTimer     = useRef<ReturnType<typeof setTimeout> | null>(null);
  const transformRef   = useRef(transform);
  const imageRef       = useRef(image);
  const cardRef        = useRef(card);
  const teamSlotsRef   = useRef(teamSlots);
  transformRef.current  = transform;
  imageRef.current      = image;
  cardRef.current       = card;
  teamSlotsRef.current  = teamSlots;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 4200);
  }, []);

  /* ── upload handler (profile) ── */
  const handleFile = useCallback(async (file: File) => {
    const err = validateFile(file);
    if (err) { showToast(err); return; }
    let timer: ReturnType<typeof setTimeout> | null = null;
    try {
      timer = setTimeout(() => setConverting(true), 300);
      const { image: img } = await prepareImage(file);
      setImage(img);
      setTransform((prev) => ({ scale: 1, offsetX: 0, offsetY: 0, viewSize: prev.viewSize }));
      setInteracted(false);
    } catch { showToast("Couldn't read that photo — try a different one"); }
    finally { if (timer) clearTimeout(timer); setConverting(false); }
  }, [showToast]);

  /* ── upload handler (team slot) ── */
  const handleTeamFile = useCallback(async (file: File, idx: number) => {
    const err = validateFile(file);
    if (err) { showToast(err); return; }
    try {
      const { image: img } = await prepareImage(file);
      setTeamSlots((prev) => {
        const next = [...prev];
        next[idx] = { ...next[idx], image: img, transform: { ...DEFAULT_TRANSFORM } };
        return next;
      });
    } catch { showToast("Couldn't read that photo — try a different one"); }
  }, [showToast]);

  const pickFile      = () => fileInputRef.current?.click();
  const pickTeamFile  = (idx: number) => teamInputRefs.current[idx]?.click();

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (imageRef.current) return;
      const item = [...(e.clipboardData?.items ?? [])].find((i) => i.type.startsWith("image/"));
      const file = item?.getAsFile();
      if (file) void handleFile(file);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [handleFile]);

  /* ── render PNG ── */
  const renderPng = useCallback(async (): Promise<Blob> => {
    if (format === "frame") {
      const canvas = document.createElement("canvas");
      canvas.width = EXPORT_SIZE; canvas.height = EXPORT_SIZE;
      const ctx = canvas.getContext("2d")!;
      const t   = transformRef.current;
      const c   = cardRef.current;
      drawFullProfileCard(ctx, EXPORT_SIZE, imageRef.current!, t,
        { name: c.name, title: pickBuilderTitle(c.stack, c.titleSelection), stack: c.stack }
      );
      return new Promise((res, rej) => canvas.toBlob((b) => b ? res(b) : rej(new Error("toBlob failed")), "image/png"));
    }
    // team
    const canvas = document.createElement("canvas");
    canvas.width  = TEAM_W;
    canvas.height = TEAM_H;
    const ctx = canvas.getContext("2d")!;
    drawTeamCard(ctx, teamSlotsRef.current);
    return new Promise((res, rej) => canvas.toBlob((b) => b ? res(b) : rej(new Error("toBlob failed")), "image/png"));
  }, [format]);

  const download = async () => {
    try {
      setBusy("download");
      const blob = await renderPng();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href     = url;
      a.download = format === "frame" ? PFP_FILENAME : TEAM_FILENAME;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch { showToast("Something went wrong generating the image"); }
    finally { setBusy(null); }
  };

  const share = async () => {
    try {
      setBusy("share");
      const blob = await renderPng();
      await shareToX(blob, CAPTION, format === "frame" ? PFP_FILENAME : TEAM_FILENAME);
    } catch { showToast("Couldn't upload for sharing. Download the PNG and attach it manually."); }
    finally { setBusy(null); }
  };

  const zoomBy = (factor: number) => {
    const t = transformRef.current;
    const center = t.viewSize / 2;
    const newScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, t.scale * factor));
    const ratio = newScale / t.scale;
    setTransform(clampTransform({ ...t, scale: newScale,
      offsetX: center - (center - t.offsetX) * ratio,
    }));
  };

  const resetCrop = () =>
    setTransform((prev) => ({ scale: 1, offsetX: 0, offsetY: 0, viewSize: prev.viewSize }));

  const title = pickBuilderTitle(card.stack, card.titleSelection);

  /* ── FRAME mode: can download if photo uploaded ── */
  const frameReady = format === "frame" && image !== null;
  /* ── TEAM mode: can download if ≥ 1 photo uploaded ── */
  const teamReady  = format === "team"  && teamSlots.some(s => s.image !== null);
  const canDownload = frameReady || teamReady;

  return (
    <div className="builder-root">
      {/* ════════════════ PROFILE FRAME ════════════════ */}
      {format === "frame" && (
        <div className="builder-panels">
          {/* LEFT — controls */}
          <div className="builder-left">
            {!image ? (
              <DropZone
                onDrop={onDrop}
                onFileSelected={(f) => void handleFile(f)}
                converting={converting}
              />
            ) : (
              <>
                <div className="crop-label">Drag to reposition · scroll/pinch to zoom</div>
                <Cropper
                  image={image}
                  transform={transform}
                  onChange={setTransform}
                  onInteraction={() => setInteracted(true)}
                />
                <ZoomRow onZoomOut={() => zoomBy(0.8)} onReset={resetCrop} onZoomIn={() => zoomBy(1.25)} />
                <DetailsForm card={card} onChange={setCard} title={title} />
                <label className="btn-change-photo-label">
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleFile(f);
                      e.target.value = "";
                    }}
                  />
                  <span>↺ Use a different photo</span>
                </label>
              </>
            )}
          </div>

          {/* RIGHT — live full card preview */}
          <div className="builder-right">
            {image ? (
              <FramePreview image={image} transform={transform} data={{ name: card.name, title, stack: card.stack }} />
            ) : (
              <PreviewPlaceholder label="Profile Frame" sub="1080 × 1080 px" />
            )}
          </div>
        </div>
      )}

      {/* ════════════════ TEAM FRAME ════════════════ */}
      {format === "team" && (
        <div className="builder-panels">
          {/* LEFT — team slot controls */}
          <div className="builder-left">
            <div className="team-slots">
              {teamSlots.map((slot, idx) => (
                <TeamSlot
                  key={idx}
                  index={idx}
                  slot={slot}
                  onFileSelected={(f) => void handleTeamFile(f, idx)}
                  onNameChange={(name) =>
                    setTeamSlots((prev) => {
                      const next = [...prev];
                      next[idx] = { ...next[idx], name };
                      return next;
                    })
                  }
                  onTransformChange={(t) =>
                    setTeamSlots((prev) => {
                      const next = [...prev];
                      next[idx] = { ...next[idx], transform: t };
                      return next;
                    })
                  }
                  onInteraction={() => {}}
                  onRemove={teamSlots.length > 2 ? () =>
                    setTeamSlots((prev) => prev.filter((_, i) => i !== idx))
                    : undefined}
                />
              ))}
            </div>

            {teamSlots.length < 4 && (
              <button
                type="button"
                className="btn-add-teammate"
                onClick={() => setTeamSlots((p) => [...p, makeSlot()])}
              >
                + Add teammate
              </button>
            )}

            {teamSlots.filter(s => s.image).length < 2 && (
              <p className="team-hint">Upload at least 2 photos to generate the team frame</p>
            )}
          </div>

          {/* RIGHT — team preview */}
          <div className="builder-right">
            <TeamPreview slots={teamSlots} />
            <p className="preview-label">1200 × 630 — Team Frame preview</p>
          </div>
        </div>
      )}

      {/* ════════════════ ACTION BUTTONS ════════════════ */}
      <div className="builder-actions">
        <button
          type="button"
          id="btn-download"
          onClick={download}
          disabled={busy !== null || !canDownload}
          className="btn-download"
        >
          {busy === "download" ? <Spinner /> : <DownloadIcon />}
          Download Ultra HD PNG
        </button>
        <button
          type="button"
          id="btn-share"
          onClick={share}
          disabled={busy !== null || !canDownload}
          className="btn-share"
        >
          {busy === "share" ? <Spinner /> : <XIcon />}
          Post on X  #FrameInGoa
        </button>
      </div>

      {toast && <Toast message={toast} />}
    </div>
  );
}

/* ══════════════════════════════════════════════════════
   DROP ZONE
══════════════════════════════════════════════════════ */
function DropZone({
  onDrop, onFileSelected, converting,
}: {
  onDrop: (e: React.DragEvent) => void;
  onFileSelected: (f: File) => void;
  converting: boolean;
}) {
  const [dragging, setDragging] = useState(false);
  return (
    <label
      id="drop-zone"
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { setDragging(false); onDrop(e); }}
      className={`drop-zone${dragging ? " drop-zone--active" : ""}`}
    >
      <input
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFileSelected(f);
          e.target.value = "";
        }}
      />
      <div className="drop-icon"><UploadIcon /></div>
      <p className="drop-title">Drop your photo here</p>
      <p className="drop-sub">tap to choose · JPG, PNG or HEIC</p>
      <p className="drop-mono">// auto-fits to the HH GOA 2026 frame</p>

      {converting && (
        <div className="drop-converting">
          <Spinner />
          <span>Converting HEIC…</span>
        </div>
      )}
    </label>
  );
}

/* ══════════════════════════════════════════════════════
   TEAM SLOT
══════════════════════════════════════════════════════ */
function TeamSlot({
  index, slot, onFileSelected, onNameChange, onTransformChange, onInteraction, onRemove,
}: {
  index: number;
  slot: TeamMember;
  onFileSelected: (f: File) => void;
  onNameChange: (n: string) => void;
  onTransformChange: (t: PhotoTransform) => void;
  onInteraction: () => void;
  onRemove?: () => void;
}) {
  return (
    <div className="team-slot">
      <div className="team-slot-header">
        <span className="team-slot-label">Person {index + 1}</span>
        {onRemove && (
          <button type="button" className="team-slot-remove" onClick={onRemove} aria-label="Remove">✕</button>
        )}
      </div>

      {slot.image ? (
        <div className="team-slot-body">
          <div className="team-slot-cropper">
            <Cropper
              image={slot.image}
              transform={slot.transform}
              onChange={onTransformChange}
              onInteraction={onInteraction}
            />
          </div>
          <input
            className="team-name-input"
            placeholder="Name (shown on card)"
            value={slot.name}
            maxLength={20}
            onChange={(e) => onNameChange(e.target.value)}
          />
          <label className="btn-change-photo-small-label">
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onFileSelected(f);
                e.target.value = "";
              }}
            />
            <span>↺ Change photo</span>
          </label>
        </div>
      ) : (
        <label className="team-slot-upload-label">
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onFileSelected(f);
              e.target.value = "";
            }}
          />
          <UploadIcon />
          <span>Upload photo</span>
        </label>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════
   DETAILS FORM
══════════════════════════════════════════════════════ */
function DetailsForm({
  card, onChange, title,
}: {
  card: { name: string; stack: string; titleSelection: string };
  onChange: (c: typeof card) => void;
  title: string;
}) {
  return (
    <div className="details-form">
      <div className="form-field">
        <label className="form-label">NAME</label>
        <input
          className="form-input"
          placeholder="Ada Lovelace"
          value={card.name}
          maxLength={22}
          onChange={(e) => onChange({ ...card, name: e.target.value })}
        />
      </div>
      <div className="form-field">
        <label className="form-label">ROLE / STACK</label>
        <input
          className="form-input form-input--mono"
          placeholder="solidity · zk · react"
          value={card.stack}
          maxLength={46}
          onChange={(e) => onChange({ ...card, stack: e.target.value })}
        />
      </div>
      <div className="form-field">
        <label className="form-label">BUILDER CLASS</label>
        <select
          className="form-select"
          value={card.titleSelection}
          onChange={(e) => onChange({ ...card, titleSelection: e.target.value })}
        >
          {BUILDER_TITLES.map((t) => (
            <option key={t.value} value={t.value} className="bg-[#0A2818]">{t.label}</option>
          ))}
        </select>
        <span className="form-hint">→ {title}</span>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════
   ZOOM ROW
══════════════════════════════════════════════════════ */
function ZoomRow({
  onZoomOut, onReset, onZoomIn,
}: {
  onZoomOut: () => void;
  onReset: () => void;
  onZoomIn: () => void;
}) {
  return (
    <div className="zoom-row">
      <button className="zoom-btn" aria-label="Zoom out" onClick={onZoomOut}><MinusIcon /></button>
      <button className="zoom-btn zoom-btn--reset" onClick={onReset}>Reset</button>
      <button className="zoom-btn" aria-label="Zoom in"  onClick={onZoomIn}><PlusIcon /></button>
    </div>
  );
}

/* ══════════════════════════════════════════════════════
   PREVIEW PLACEHOLDER
══════════════════════════════════════════════════════ */
function PreviewPlaceholder({ label, sub }: { label: string; sub: string }) {
  return (
    <div className="preview-placeholder">
      <div className="preview-placeholder-inner">
        <div className="preview-ph-icon">✦</div>
        <p className="preview-ph-label">{label}</p>
        <p className="preview-ph-sub">{sub}</p>
        <p className="preview-ph-hint">Upload a photo to see your card</p>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════
   BITS
══════════════════════════════════════════════════════ */
function Toast({ message }: { message: string }) {
  return (
    <div className="toast-wrap">
      <div className="toast">{message}</div>
    </div>
  );
}

function Spinner() {
  return <span className="spinner" />;
}

function UploadIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="M17 8l-5-5-5 5" />
      <path d="M12 3v12" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="M7 10l5 5 5-5" />
      <path d="M12 15V3" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
    </svg>
  );
}

function MinusIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
      <path d="M5 12h14" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
