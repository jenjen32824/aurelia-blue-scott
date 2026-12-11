import React, { useEffect } from 'react';
import { BookOpen, Compass, Download, Radio, Sparkles, Waves, X } from 'lucide-react';
import { downloadCardWithExactFilename } from '../lib/box2Vault';
import { soundEngine } from '../lib/soundEngine';
import type { PendingOvernightDuckDrop } from '../services/aureliaCanonEngine';

interface BuoyancyBeaconModalProps {
  open: boolean;
  drop: PendingOvernightDuckDrop | null;
  photoUrl: string | null;
  isPreview?: boolean;
  sanctumMode?: boolean;
  onClose: () => void;
  onOpenArchive?: () => void;
}

function buildFallbackBeaconSvgMarkup(beaconTitle: string, beaconNum: number): string {
  const safeTitle = beaconTitle.replace(/[<>&"']/g, '');
  const label = `BUOYANCY BEACON #${String(Math.max(1, beaconNum)).padStart(3, '0')} · ${safeTitle.toUpperCase()}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
  <defs>
    <radialGradient id="beaconGlow" cx="50%" cy="46%" r="55%">
      <stop offset="0%" stop-color="#fde047" stop-opacity="0.48" />
      <stop offset="55%" stop-color="#06b6d4" stop-opacity="0.18" />
      <stop offset="100%" stop-color="#020617" stop-opacity="0.98" />
    </radialGradient>
    <linearGradient id="duckGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a" />
      <stop offset="50%" stop-color="#facc15" />
      <stop offset="100%" stop-color="#d97706" />
    </linearGradient>
  </defs>
  <rect width="640" height="360" fill="url(#beaconGlow)" />
  <circle cx="320" cy="175" r="78" fill="none" stroke="#fde047" stroke-width="1.5" stroke-opacity="0.55" stroke-dasharray="6 5" />
  <circle cx="320" cy="175" r="118" fill="none" stroke="#22d3ee" stroke-width="1.2" stroke-opacity="0.4" />
  <circle cx="320" cy="175" r="158" fill="none" stroke="#22d3ee" stroke-width="1" stroke-opacity="0.22" stroke-dasharray="10 8" />
  <g transform="translate(232, 88)">
    <path d="M28 112 C24 88, 52 80, 82 88 C108 95, 134 86, 152 68 C160 88, 152 126, 126 142 C96 160, 40 156, 28 112 Z" fill="url(#duckGold)" stroke="#fef9c3" stroke-width="2.5" />
    <circle cx="62" cy="58" r="28" fill="url(#duckGold)" stroke="#fef9c3" stroke-width="2.5" />
    <path d="M36 56 L12 62 C10 66, 18 72, 36 68 Z" fill="#fb923c" stroke="#fed7aa" stroke-width="1.5" />
    <path d="M78 106 C96 98, 118 106, 114 122 C106 132, 82 128, 78 106 Z" fill="#fef08a" fill-opacity="0.45" stroke="#fef9c3" stroke-width="1.5" />
    <circle cx="52" cy="52" r="4" fill="#0f172a" />
    <circle cx="51" cy="50.5" r="1.4" fill="#ffffff" />
    <line x1="64" y1="30" x2="64" y2="12" stroke="#22d3ee" stroke-width="2.5" stroke-linecap="round" />
    <circle cx="64" cy="10" r="5" fill="#22d3ee" />
  </g>
  <path d="M40 278 Q120 260 200 278 T360 278 T520 278 T620 278" fill="none" stroke="#22d3ee" stroke-width="2.5" stroke-opacity="0.55" />
  <path d="M20 298 Q100 282 180 298 T340 298 T500 298 T620 298" fill="none" stroke="#fde047" stroke-width="2" stroke-opacity="0.45" />
  <text x="320" y="334" text-anchor="middle" fill="#fef08a" font-size="12" font-family="monospace" letter-spacing="3">${label}</text>
</svg>`;
}

const GoldenBuoyancyBeaconCardSvg: React.FC = () => (
  <svg
    viewBox="0 0 640 360"
    className="h-full w-full"
    role="img"
    aria-label="Golden Holographic Buoyancy Beacon Specimen"
  >
    <defs>
      <radialGradient id="beaconGlow" cx="50%" cy="46%" r="55%">
        <stop offset="0%" stopColor="#fde047" stopOpacity="0.48" />
        <stop offset="55%" stopColor="#06b6d4" stopOpacity="0.18" />
        <stop offset="100%" stopColor="#020617" stopOpacity="0.96" />
      </radialGradient>
      <linearGradient id="duckGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="50%" stopColor="#facc15" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
    </defs>
    <rect width="640" height="360" fill="url(#beaconGlow)" />
    {/* Sonar Rings */}
    <circle cx="320" cy="175" r="78" fill="none" stroke="#fde047" strokeWidth="1.5" strokeOpacity="0.55" strokeDasharray="6 5" />
    <circle cx="320" cy="175" r="118" fill="none" stroke="#22d3ee" strokeWidth="1.2" strokeOpacity="0.4" />
    <circle cx="320" cy="175" r="158" fill="none" stroke="#22d3ee" strokeWidth="1" strokeOpacity="0.22" strokeDasharray="10 8" />
    {/* Holographic Buoyancy Beacon Silhouette */}
    <g transform="translate(232, 88)">
      {/* Body */}
      <path
        d="M28 112 C24 88, 52 80, 82 88 C108 95, 134 86, 152 68 C160 88, 152 126, 126 142 C96 160, 40 156, 28 112 Z"
        fill="url(#duckGold)"
        stroke="#fef9c3"
        strokeWidth="2.5"
      />
      {/* Head */}
      <circle cx="62" cy="58" r="28" fill="url(#duckGold)" stroke="#fef9c3" strokeWidth="2.5" />
      {/* Beak */}
      <path
        d="M36 56 L12 62 C10 66, 18 72, 36 68 Z"
        fill="#fb923c"
        stroke="#fed7aa"
        strokeWidth="1.5"
      />
      {/* Wing Highlight */}
      <path
        d="M78 106 C96 98, 118 106, 114 122 C106 132, 82 128, 78 106 Z"
        fill="#fef08a"
        fillOpacity="0.45"
        stroke="#fef9c3"
        strokeWidth="1.5"
      />
      {/* Eye */}
      <circle cx="52" cy="52" r="4" fill="#0f172a" />
      <circle cx="51" cy="50.5" r="1.4" fill="#ffffff" />
      {/* Buoyancy Beacon Antenna Ping */}
      <line x1="64" y1="30" x2="64" y2="12" stroke="#22d3ee" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="64" cy="10" r="5" fill="#22d3ee" />
    </g>
    {/* Holographic Waves */}
    <path
      d="M40 278 Q120 260 200 278 T360 278 T520 278 T620 278"
      fill="none"
      stroke="#22d3ee"
      strokeWidth="2.5"
      strokeOpacity="0.55"
    />
    <path
      d="M20 298 Q100 282 180 298 T340 298 T500 298 T620 298"
      fill="none"
      stroke="#fde047"
      strokeWidth="2"
      strokeOpacity="0.45"
    />
    <text
      x="320"
      y="334"
      textAnchor="middle"
      fill="#fef08a"
      fontSize="13"
      fontFamily="monospace"
      letterSpacing="4"
    >
      BUOYANCY BEACON · GOLDEN HOLOGRAPHIC SPECIMEN
    </text>
  </svg>
);

export const BuoyancyBeaconModal: React.FC<BuoyancyBeaconModalProps> = ({
  open,
  drop,
  photoUrl,
  isPreview = false,
  sanctumMode = false,
  onClose,
  onOpenArchive,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || !drop) return null;

  const beaconNum = drop.beaconNumber ?? drop.unlockedNumber ?? 1;
  const paddedNum = String(Math.max(1, beaconNum)).padStart(3, '0');

  const handleSaveCard = () => {
    soundEngine.playUiClick();
    if (photoUrl) {
      downloadCardWithExactFilename(photoUrl, drop.fileName || `Beacon_${paddedNum}.jpg`);
      return;
    }
    const svg = buildFallbackBeaconSvgMarkup(drop.duckName, beaconNum);
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    downloadCardWithExactFilename(dataUrl, `Beacon_${paddedNum}.svg`);
  };

  return (
    <div
      className={`fixed inset-0 z-[75] flex items-center justify-center p-4 backdrop-blur-md overflow-y-auto ${
        sanctumMode ? 'bg-emerald-950/92' : 'bg-slate-950/92'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Anomalous Buoyancy Beacon Intercepted"
    >
      <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border-2 border-amber-400/75 bg-gradient-to-b from-[#0b182e] via-[#071122] to-[#040a16] shadow-[0_0_60px_rgba(250,204,21,0.28)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-amber-400/30 bg-amber-950/35 px-6 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-amber-300/70 bg-amber-400/20 text-amber-200 shadow-[0_0_20px_rgba(250,204,21,0.35)]">
              <Radio className="h-6 w-6 animate-pulse" />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-amber-300">
                {isPreview
                  ? 'CHIEF ENGINEER PREVIEW · DIGITAL BUOYANCY BEACON'
                  : `S.S. HORIZON SURFACE SONAR · BEACON #${paddedNum}`}
              </p>
              <h2 className="font-display text-lg font-extrabold tracking-wide text-amber-100 sm:text-2xl">
                ANOMALOUS BUOYANCY BEACON INTERCEPTED!
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onClose();
            }}
            aria-label="Close Buoyancy Beacon modal"
            className="flex min-h-[42px] min-w-[42px] shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-300 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[78vh] overflow-y-auto p-6 space-y-5">
          {/* 16:9 Digital Buoyancy Beacon Specimen Card */}
          <div className="overflow-hidden rounded-xl border border-amber-400/45 bg-slate-950 shadow-[0_0_32px_rgba(250,204,21,0.14)]">
            <div className="aspect-video w-full bg-slate-950 flex items-center justify-center overflow-hidden">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={drop.duckName}
                  className="h-full w-full object-contain bg-slate-950"
                />
              ) : (
                <GoldenBuoyancyBeaconCardSvg />
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-amber-400/25 bg-slate-900/90 px-4 py-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-amber-300">
                  Digital Specimen Decrypted · Beacon #{paddedNum}
                </p>
                <h3 className="font-display text-lg font-bold text-white">{drop.duckName}</h3>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-3 py-1 font-mono text-[11px] font-bold text-emerald-200">
                <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
                <span>Saved to Digital Buoyancy Archive ✓</span>
              </span>
            </div>
          </div>

          {/* Exact Reason Celebrated */}
          <div className="rounded-xl border border-emerald-400/45 bg-emerald-950/25 p-4 space-y-1.5">
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-300">
              <Sparkles className="mr-1 inline h-3.5 w-3.5" />
              Why This Buoyancy Beacon Surfaced
            </p>
            <p className="text-sm font-semibold leading-relaxed text-emerald-50">
              {drop.reason}
            </p>
            <p className="text-xs leading-relaxed text-emerald-100/85">
              Speaking up, asking for clarity, and advocating for yourself like a true Mission Commander takes real leadership. This digital specimen is now permanently decrypted inside your Buoyancy Beacon Archive flipbook!
            </p>
          </div>

          {/* Real Oceanography Lore: 1992 Friendly Floatees */}
          <div className="rounded-xl border border-cyan-400/35 bg-cyan-950/20 p-4 space-y-1.5">
            <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest text-cyan-300">
              <Waves className="h-3.5 w-3.5" />
              <span>Real Oceanography Telemetry · 1992 Friendly Floatees</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-200">
              In January 1992, a Pacific storm washed 28,800 bright yellow bath toys (&ldquo;Friendly Floatees&rdquo;) off a cargo ship. Instead of becoming ordinary lost cargo, oceanographers Curt Ebbesmeyer and James Ingraham used every beachcomber sighting to map thousands of miles of North Pacific gyres, currents, and Arctic drift paths!
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-800 bg-slate-950/90 px-6 py-4">
          <div className="flex items-center gap-2 font-mono text-[11px] text-amber-200/80">
            <Compass className="h-4 w-4 text-amber-300 shrink-0" />
            <span>Digital Holographic Buoyancy Archive</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSaveCard}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-cyan-400/60 bg-cyan-500/15 px-4 py-2 font-mono text-xs font-bold text-cyan-100 hover:bg-cyan-500/25"
            >
              <Download className="h-4 w-4" />
              <span>💾 Save Digital Beacon Card</span>
            </button>
            {onOpenArchive && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onClose();
                  onOpenArchive();
                }}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-amber-400/75 bg-amber-500/20 px-4 py-2 font-display text-xs font-bold uppercase tracking-wider text-amber-100 hover:bg-amber-500/30"
              >
                <BookOpen className="h-4 w-4" />
                <span>📖 Open Buoyancy Beacon Archive</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onClose();
              }}
              className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 font-mono text-xs font-semibold text-slate-200 hover:border-amber-300 hover:text-white"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
