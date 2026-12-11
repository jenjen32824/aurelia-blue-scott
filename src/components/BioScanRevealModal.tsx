import React, { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { playUiClick, soundEngine } from '../lib/soundEngine';
import type { CreatureDossierDoc } from '../types/horizon';

interface BioScanRevealModalProps {
  open: boolean;
  zoneTitle: string;
  biomeImageSrc?: string;
  primaryColor?: string;
  creature?: CreatureDossierDoc | null;
  compendiumUnlocked?: boolean;
  onAddToCompendium?: (creature: CreatureDossierDoc) => Promise<void> | void;
  onClose: () => void;
}

const SWEEP_DURATION_MS = 3500;
const VIEWING_HOLD_MS = 5000;
const DISCOVER_TIME_MS = SWEEP_DURATION_MS + VIEWING_HOLD_MS;

function getDepthBadgeLabel(zoneTitle: string): string {
  const lower = zoneTitle.toLowerCase();
  if (lower.includes('luminous vault')) return 'DEPTH 5,840 FT · CHAMBERS 10';
  if (lower.includes('geode')) return 'DEPTH 4,290 FT · CHAMBER 09';
  if (lower.includes('nova gloom')) return 'DEPTH 2,950 FT · CHAMBER 08';
  if (lower.includes('abyssal')) return 'DEPTH 1,420 FT · SECTOR 07';
  if (lower.includes('liminal')) return 'DEPTH 760 FT · SECTOR 06';
  if (lower.includes('shipyard')) return 'DEPTH 540 FT · SECTOR 05';
  if (lower.includes('sanctum')) return 'DEPTH 420 FT · SECTOR 04';
  if (lower.includes('crystal')) return 'DEPTH 310 FT · SECTOR 03';
  if (lower.includes('verdant')) return 'DEPTH 185 FT · SECTOR 02';
  return 'DEPTH 95 FT · SECTOR 01';
}

export const BioScanRevealModal: React.FC<BioScanRevealModalProps> = ({
  open,
  zoneTitle,
  biomeImageSrc,
  primaryColor = '#10B981',
  creature,
  compendiumUnlocked = false,
  onAddToCompendium,
  onClose,
}) => {
  const [progress, setProgress] = useState(0); // 0 -> 100
  const [stage, setStage] = useState<'scanning' | 'viewing' | 'discovered'>('scanning');
  const [saving, setSaving] = useState(false);

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    setProgress(0);
    setStage('scanning');
    setSaving(false);

    const cleanupNodes: Array<{ stop: () => void }> = [];
    if (!soundEngine.isMuted()) {
      soundEngine.playSonarPing();
      const ctx = soundEngine.getUnlockedContext();
      if (ctx) {
        const vol = Math.max(0.05, soundEngine.getVolume());
        const now = ctx.currentTime;

        const humGain = ctx.createGain();
        humGain.gain.setValueAtTime(0.0001, now);
        humGain.gain.exponentialRampToValueAtTime(0.16 * vol, now + 0.35);
        humGain.gain.setValueAtTime(0.16 * vol, now + 3.1);
        humGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);
        humGain.connect(ctx.destination);

        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(64, now);
        osc.frequency.exponentialRampToValueAtTime(94, now + 3.5);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(220, now);

        osc.connect(filter);
        filter.connect(humGain);
        osc.start(now);
        osc.stop(now + 3.65);
        cleanupNodes.push(osc);
      }
    }

    const startTime = performance.now();
    let rafId = 0;
    let enteredViewing = false;
    let enteredDiscovered = false;

    const tick = (now: number) => {
      const elapsed = now - startTime;

      if (elapsed < SWEEP_DURATION_MS) {
        setProgress(Math.min(100, (elapsed / SWEEP_DURATION_MS) * 100));
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      if (elapsed < DISCOVER_TIME_MS) {
        if (!enteredViewing) {
          enteredViewing = true;
          setProgress(100);
          setStage('viewing');
          soundEngine.playScannerSweep();
        }
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      if (!enteredDiscovered) {
        enteredDiscovered = true;
        soundEngine.playCapsuleChime();
        setStage('discovered');
      }
    };

    rafId = window.requestAnimationFrame(tick);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKey);
      cleanupNodes.forEach((n) => {
        try {
          n.stop();
        } catch {
          // Ignore already stopped nodes
        }
      });
    };
  }, [open]);

  if (!open) return null;

  const handleSaveToCompendium = async () => {
    playUiClick();
    if (creature && onAddToCompendium) {
      setSaving(true);
      try {
        await onAddToCompendium(creature);
        soundEngine.playCapsuleChime();
      } finally {
        setSaving(false);
      }
    }
    onCloseRef.current();
  };

  // Stage 3 (8.5s+): Strict 3-Row Non-Overlapping Creature Discovered Screen
  if (stage === 'discovered') {
    const displaySrc = creature?.dataUrl || biomeImageSrc;
    return (
      <div
        className="fixed inset-0 z-[85] h-screen w-screen flex flex-col items-center justify-between py-6 px-6 bg-slate-950/95 backdrop-blur-xl select-none"
        role="dialog"
        aria-modal="true"
        aria-label="New Creature Discovered!"
      >
        {/* Top Row */}
        <div className="shrink-0 mb-4 text-center">
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-[0.06em] text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-cyan-200 to-amber-200">
            New Creature Discovered!
          </h2>
        </div>

        {/* Middle Row */}
        <div className="flex-1 min-h-0 flex items-center justify-center w-full">
          {displaySrc ? (
            <img
              src={displaySrc}
              alt={creature?.creatureName || zoneTitle}
              className="max-h-[64vh] max-w-[88vw] w-auto h-auto object-contain rounded-lg shadow-2xl"
            />
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 text-center px-6">
              <Sparkles className="w-12 h-12 text-emerald-300" />
              <p className="font-display text-2xl font-bold text-white">
                {creature?.creatureName || zoneTitle}
              </p>
            </div>
          )}
        </div>

        {/* Bottom Row */}
        <div className="shrink-0 mt-4 flex items-center justify-center">
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSaveToCompendium()}
            className="min-h-[50px] inline-flex items-center justify-center rounded-xl border-2 border-emerald-400/85 bg-emerald-500/25 px-8 py-3 font-display text-sm sm:text-base font-bold tracking-wider text-emerald-50 shadow-[0_0_26px_rgba(16,185,129,0.4)] transition-all hover:bg-emerald-500/35 disabled:opacity-60"
          >
            {saving
              ? 'Saving...'
              : compendiumUnlocked
                ? 'Add to Field Compendium'
                : 'Archive Specimen Dossier'}
          </button>
        </div>
      </div>
    );
  }

  const isScanning = stage === 'scanning';
  const depthBadge = getDepthBadgeLabel(zoneTitle);

  // Stages 1 & 2 (0.0s -> 8.5s): Continuous Curved Submarine Dive Visor HUD
  // During 0.0s-3.5s: laser sweeps top-to-bottom over dark scan tint.
  // During 3.5s-8.5s: laser stops & dark scan tint fades smoothly to 0%, keeping the full vivid zone image framed inside the dive visor HUD.
  return (
    <div
      className="fixed inset-0 z-[85] bg-[#020811] flex items-center justify-center px-4 sm:px-10 py-6 select-none"
      role="dialog"
      aria-modal="true"
      aria-label={`Bio-Scan Dive Visor HUD for ${zoneTitle}`}
    >
      <div className="relative w-full max-w-5xl aspect-video rounded-[2rem] overflow-hidden border-2 border-cyan-400/60 bg-[#01050c] shadow-[0_0_80px_rgba(16,185,129,0.28)]">
        {/* Continuous Vivid Zone Image (always bright & vivid behind scan veil) */}
        {biomeImageSrc ? (
          <img
            src={biomeImageSrc}
            alt={`${zoneTitle} Bio-Scan Dive Visor View`}
            className="absolute inset-0 h-full w-full object-cover opacity-100 brightness-100"
          />
        ) : (
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{
              background: `radial-gradient(circle at 50% 45%, ${primaryColor}55, #052236 55%, #020912 100%)`,
            }}
          >
            <p className="font-display text-2xl sm:text-4xl font-extrabold uppercase tracking-widest text-white">
              {zoneTitle}
            </p>
          </div>
        )}

        {/* Dark Unscanned Area Veil Below Sweeping Laser (0.0s -> 3.5s only) */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-[#020811] transition-opacity duration-500"
          style={{
            top: `${progress}%`,
            opacity: isScanning ? 0.96 : 0,
          }}
        >
          <div
            className="h-full w-full opacity-30"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(16,185,129,0.3) 1px, transparent 1px), linear-gradient(to bottom, rgba(92,225,230,0.25) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
        </div>

        {/* Full-Frame Dark Scan Tint Overlay — smoothly fades ONLY this dark tint to 0% at 3.5s */}
        <div
          className={`pointer-events-none absolute inset-0 z-10 bg-slate-950/55 transition-opacity duration-500 ${
            isScanning ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Sweeping Cyan/Green Laser Scan Bar (visible only 0.0s -> 3.5s) */}
        <div
          className={`pointer-events-none absolute inset-x-0 z-20 -translate-y-1/2 transition-opacity duration-300 ${
            isScanning ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ top: `${progress}%` }}
        >
          <div
            className="h-14 -mb-7 opacity-85"
            style={{
              background:
                'linear-gradient(to bottom, rgba(16,185,129,0) 0%, rgba(16,185,129,0.45) 55%, rgba(92,225,230,0.9) 92%, rgba(255,255,255,0.95) 100%)',
            }}
          />
          <div
            className="h-3.5 w-full shadow-[0_0_28px_#10B981,0_0_48px_#5CE1E6]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, #10B981 0px, #10B981 10px, #5CE1E6 10px, #5CE1E6 20px, #A7F3D0 20px, #A7F3D0 26px)',
            }}
          />
        </div>

        {/* Subtle Edge-Only Visor Glass Vignette (keeps center 100% vivid & unobstructed at 3.5s+) */}
        <div
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            boxShadow: 'inset 0 0 70px rgba(2, 11, 18, 0.72)',
          }}
        />

        {/* Continuous Curved Dive Visor Telemetry Brackets & Readouts (mounted 0.0s -> 8.5s) */}
        <svg
          viewBox="0 0 1200 675"
          className="pointer-events-none absolute inset-0 h-full w-full z-30"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <rect
            x="16"
            y="16"
            width="1168"
            height="643"
            rx="44"
            fill="none"
            stroke="rgba(92,225,230,0.5)"
            strokeWidth="2.5"
          />
          <path d="M 48 92 L 48 48 L 96 48" fill="none" stroke="#10B981" strokeWidth="4" />
          <path d="M 1104 48 L 1152 48 L 1152 92" fill="none" stroke="#10B981" strokeWidth="4" />
          <path d="M 48 583 L 48 627 L 96 627" fill="none" stroke="#5CE1E6" strokeWidth="4" />
          <path d="M 1104 627 L 1152 627 L 1152 583" fill="none" stroke="#5CE1E6" strokeWidth="4" />
        </svg>

        {/* Continuous Corner HUD Labels (Depth Readout + Bio-Scan Lock Status) */}
        <div className="pointer-events-none absolute top-4 left-6 right-6 z-40 flex items-center justify-between gap-2 font-mono text-[10px] sm:text-xs font-bold tracking-wider">
          <span className="rounded-md border border-cyan-400/50 bg-slate-950/75 px-2.5 py-1 text-cyan-200 backdrop-blur-sm">
            {zoneTitle.toUpperCase()} · {depthBadge}
          </span>
          <span
            className={`rounded-md border px-2.5 py-1 backdrop-blur-sm transition-colors duration-300 ${
              isScanning
                ? 'border-emerald-400/60 bg-slate-950/75 text-emerald-300'
                : 'border-cyan-300/75 bg-slate-950/75 text-cyan-100'
            }`}
          >
            {isScanning
              ? `SCANNING SECTOR BIOME... ${Math.round(progress)}%`
              : 'BIOME LOCK ESTABLISHED — ISOLATING FAUNA SIGNATURE...'}
          </span>
        </div>
      </div>
    </div>
  );
};
