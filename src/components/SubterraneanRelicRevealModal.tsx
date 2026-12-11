import React, { useEffect, useState } from 'react';
import { BookOpen, Compass, Radar, Sparkles, X } from 'lucide-react';
import { soundEngine } from '../lib/soundEngine';
import {
  SubterraneanRelicSvg,
  type SubterraneanRelicDef,
} from '../lib/subterraneanRelics';
import type { BookPageDoc, BookPageSlotKey } from '../types/horizon';

interface SubterraneanRelicRevealModalProps {
  open: boolean;
  relic: SubterraneanRelicDef | null;
  bookPages: Partial<Record<BookPageSlotKey, BookPageDoc>>;
  onClose: () => void;
  onOpenRelicVault: () => void;
}

type RevealPhase = 'scanning' | 'burst' | 'revealed';

const SPARK_COORDS = [
  { left: '16%', top: '24%', delay: '0s' },
  { left: '82%', top: '26%', delay: '0.25s' },
  { left: '22%', top: '76%', delay: '0.4s' },
  { left: '78%', top: '72%', delay: '0.15s' },
  { left: '50%', top: '14%', delay: '0.35s' },
  { left: '34%', top: '86%', delay: '0.5s' },
  { left: '68%', top: '18%', delay: '0.2s' },
  { left: '12%', top: '52%', delay: '0.45s' },
];

export const SubterraneanRelicRevealModal: React.FC<SubterraneanRelicRevealModalProps> = ({
  open,
  relic,
  bookPages,
  onClose,
  onOpenRelicVault,
}) => {
  const [phase, setPhase] = useState<RevealPhase>('scanning');

  useEffect(() => {
    if (!open || !relic) {
      setPhase('scanning');
      return;
    }

    setPhase('scanning');
    soundEngine.playSonarPing();

    const pulsePingId = window.setTimeout(() => {
      soundEngine.playScannerSweep();
    }, 1500);

    // Phase 2 (3.5s): Tectonic crystal burst + unseal exit (450ms)
    const burstTimer = window.setTimeout(() => {
      setPhase('burst');
      soundEngine.playCapsuleCelebrationBlast();
    }, 3500);

    // Phase 3 (3.95s): Full specimen reveal materialization
    const revealTimer = window.setTimeout(() => {
      setPhase('revealed');
    }, 3950);

    return () => {
      window.clearTimeout(pulsePingId);
      window.clearTimeout(burstTimer);
      window.clearTimeout(revealTimer);
    };
  }, [open, relic]);

  if (!open || !relic) return null;

  const customArtwork = bookPages[relic.bookSlotKey]?.dataUrl;

  return (
    <div
      className="fixed inset-0 z-[76] flex items-center justify-center bg-[#020612]/95 p-4 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-label="You Discovered a Subterranean Relic!"
      onClick={() => {
        if (phase === 'revealed') onClose();
      }}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-amber-400/55 bg-[radial-gradient(circle_at_50%_20%,rgba(245,158,11,0.16),rgba(5,12,26,0.98)_70%)] p-6 sm:p-8 shadow-[0_0_72px_rgba(245,158,11,0.28)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ambient tectonic spark particles */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {SPARK_COORDS.map((spark, idx) => (
            <span
              key={idx}
              className="absolute h-2 w-2 rounded-full bg-amber-300/75 animate-ping"
              style={{
                left: spark.left,
                top: spark.top,
                animationDelay: spark.delay,
                animationDuration: '2.2s',
              }}
            />
          ))}
        </div>

        {/* Exact Required Top Title */}
        <div className="relative z-10 flex items-start justify-between gap-3 border-b border-amber-400/25 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-amber-300">
              <span>{relic.zoneTitle}</span>
              <span>·</span>
              <span>DEPTH {relic.depthLabel}</span>
              <span>·</span>
              <span>{relic.code}</span>
            </div>
            <h2 className="mt-1 font-display text-xl sm:text-2xl font-extrabold tracking-wide text-amber-100">
              You Discovered a Subterranean Relic!
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onClose();
            }}
            aria-label="Close Relic Discovery"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-900/80 text-slate-300 hover:border-amber-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Main Animation / Reveal Viewport */}
        <div className="relative z-10 mt-5 flex-1 overflow-y-auto space-y-5">
          {phase !== 'revealed' ? (
            <div
              className={`relative flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-cyan-400/35 bg-slate-950/75 p-6 text-center overflow-hidden ${
                phase === 'burst' ? 'capsule-exiting' : ''
              }`}
            >
              {/* Expanding Tectonic Sonar Rings */}
              <div
                className="pointer-events-none absolute h-48 w-48 rounded-full border-2 border-cyan-400/50 animate-ping"
                style={{ animationDuration: '1.8s' }}
              />
              <div
                className="pointer-events-none absolute h-72 w-72 rounded-full border border-amber-400/40 animate-ping"
                style={{ animationDuration: '2.4s', animationDelay: '0.4s' }}
              />

              {/* Flash burst backdrop on burst phase */}
              {phase === 'burst' && (
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgba(251,191,36,0.55),rgba(34,211,238,0.22),transparent_72%)] animate-pulse" />
              )}

              <div className="relative flex h-28 w-28 items-center justify-center rounded-full border-2 border-amber-300/70 bg-slate-900/90 shadow-[0_0_40px_rgba(245,158,11,0.45)]">
                <Radar
                  className={`h-12 w-12 ${
                    phase === 'burst'
                      ? 'text-amber-200 scale-125 transition-transform duration-500'
                      : 'text-cyan-300 animate-spin'
                  }`}
                  style={{ animationDuration: '3s' }}
                />
              </div>

              <p className="mt-6 font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.22em] text-cyan-200">
                {phase === 'burst'
                  ? 'MINERAL RESONANCE BREACH — EXTRACTING...'
                  : `SEISMIC SONAR LOCK · ${relic.depthLabel} · DECRYPTING...`}
              </p>
              <p className="mt-2 font-mono text-xs text-slate-400">
                Isolating subterranean signature inside {relic.zoneTitle}...
              </p>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playCapsuleCelebrationBlast();
                  setPhase('revealed');
                }}
                className="mt-6 rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2 font-mono text-[11px] font-semibold text-slate-300 hover:border-amber-400/60 hover:text-white"
              >
                Skip Scan &amp; Reveal Now
              </button>
            </div>
          ) : (
            <div className="space-y-4 reward-entering">
              {/* Revealed Specimen Card */}
              <div className="overflow-hidden rounded-2xl border border-amber-400/55 bg-slate-950/90 shadow-[0_0_32px_rgba(245,158,11,0.22)]">
                <div className="aspect-[16/10] w-full bg-[#040a18] p-3 flex items-center justify-center">
                  {customArtwork ? (
                    <img
                      src={customArtwork}
                      alt={relic.name}
                      className="h-full w-full rounded-xl object-contain opacity-100"
                    />
                  ) : (
                    <SubterraneanRelicSvg relic={relic} unlocked />
                  )}
                </div>

                <div className="border-t border-slate-800 p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-400/55 bg-amber-500/15 px-2.5 py-1 font-mono text-[11px] font-bold text-amber-200">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>
                        {relic.code} · {relic.category}
                      </span>
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-emerald-300">
                      {relic.rarityLabel} · Archived in Book 3
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-xl font-bold text-white">{relic.name}</h3>
                    <p className="mt-0.5 font-mono text-[11px] text-cyan-300">
                      Composition: {relic.composition}
                    </p>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-200">{relic.fieldNotes}</p>

                  <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/30 px-3.5 py-2.5 text-xs text-cyan-100">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-300 block mb-0.5">
                      Blue&apos;s Field Note
                    </span>
                    &ldquo;{relic.blueDiscoveryLine}&rdquo;
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    onClose();
                  }}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-emerald-400/60 bg-emerald-500/20 px-4 py-2 font-mono text-xs font-bold text-emerald-100 hover:bg-emerald-500/30"
                >
                  <Compass className="h-4 w-4" />
                  <span>[ + ADD TO SUBTERRANEAN VAULT ]</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    onOpenRelicVault();
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-amber-400/75 bg-amber-500/25 px-5 py-2 font-display text-xs font-bold uppercase tracking-wider text-amber-50 hover:bg-amber-500/35"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Open Book 3: Relic Vault</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
