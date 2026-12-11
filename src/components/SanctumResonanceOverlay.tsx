import React, { useEffect, useState } from 'react';
import { Award, PauseCircle, Sparkles } from 'lucide-react';

interface SanctumResonanceOverlayProps {
  visible: boolean;
  onReturnToStandard: (completedCycle: boolean) => void;
  legendaryCount: number;
}

export const SanctumResonanceOverlay: React.FC<SanctumResonanceOverlayProps> = ({
  visible,
  onReturnToStandard,
  legendaryCount,
}) => {
  const [elapsedCycleSec, setElapsedCycleSec] = useState(0);
  const [cyclesCompleted, setCyclesCompleted] = useState(0);

  useEffect(() => {
    if (!visible) {
      setCyclesCompleted(0);
      setElapsedCycleSec(0);
      return;
    }
    const started = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const totalSec = (now - started) / 1000;
      setCyclesCompleted(Math.floor(totalSec / 14));
      setElapsedCycleSec(totalSec % 14);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [visible]);

  if (!visible) return null;

  let phaseLabel = 'Inhale';
  let phaseCountdown = 4;
  let ringScale = 0.68;

  if (elapsedCycleSec < 4) {
    phaseLabel = 'Inhale Slowly';
    phaseCountdown = Math.ceil(4 - elapsedCycleSec);
    const t = elapsedCycleSec / 4;
    // Ease out sine
    const eased = Math.sin((t * Math.PI) / 2);
    ringScale = 0.68 + 0.32 * eased;
  } else if (elapsedCycleSec < 8) {
    phaseLabel = 'Hold Steady';
    phaseCountdown = Math.ceil(8 - elapsedCycleSec);
    ringScale = 1.0;
  } else {
    phaseLabel = 'Exhale Calmly';
    phaseCountdown = Math.ceil(14 - elapsedCycleSec);
    const t = (elapsedCycleSec - 8) / 6;
    const eased = 0.5 - 0.5 * Math.cos(t * Math.PI);
    ringScale = 1.0 - 0.32 * eased;
  }

  const cycleReady = cyclesCompleted >= 1;

  return (
    <section
      aria-label="Sanctum Resonance Grounding Console"
      className="hud-panel-sanctum mb-6 rounded-2xl p-6 sm:p-8"
    >
      <div className="flex flex-col items-center justify-between gap-8 lg:flex-row">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-emerald-300">
            <PauseCircle className="h-4 w-4" />
            <span>SANCTUM RESONANCE MODE ACTIVE · TIMERS PAUSED</span>
          </div>

          <h2 className="mt-2 font-display text-2xl font-bold text-slate-50 sm:text-3xl">
            All timers paused. Emotions are telemetry data, never a burden.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Follow the 4-4-6 submarine pressure-equalization cadence. Take as many cycles as you
            need—nothing is ticking against you while Sanctum Resonance is engaged.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-violet-200">
            <span className="inline-flex items-center gap-1.5">
              <Award className="h-4 w-4 text-emerald-300" />
              <span>
                {cycleReady ? (
                  <>
                    <strong>Regulation cycle complete ({cyclesCompleted}x).</strong> Returning now
                    awards a permanent <strong>Legendary Ship / Suit Upgrade</strong> badge
                    {legendaryCount > 0 ? ` (${legendaryCount} earned)` : ''}.
                  </>
                ) : (
                  <>
                    Complete 1 full 14s 4-4-6 breathing cycle to log regulation &amp; earn a{' '}
                    <strong>Legendary Ship / Suit Upgrade</strong> badge
                    {legendaryCount > 0 ? ` (${legendaryCount} earned)` : ''}.
                  </>
                )}
              </span>
            </span>
          </div>

          <div className="mt-6">
            <button
              type="button"
              onClick={() => onReturnToStandard(cycleReady)}
              className="inline-flex min-h-[50px] items-center gap-2.5 rounded-xl border border-emerald-400/60 bg-gradient-to-r from-emerald-500/20 to-violet-500/20 px-6 py-3 font-display text-xs font-bold uppercase tracking-wider text-emerald-100 transition-colors hover:from-emerald-500/30 hover:to-violet-500/30"
            >
              <Sparkles className="h-4 w-4 text-violet-300" />
              <span>
                {cycleReady
                  ? 'Log Regulation & Return to Telemetry'
                  : 'Return to Standard Telemetry Mode'}
              </span>
            </button>
          </div>
        </div>

        {/* 4s Inhale / 4s Hold / 6s Exhale Visual Pacer */}
        <div className="flex flex-col items-center justify-center shrink-0">
          <div className="relative flex h-56 w-56 items-center justify-center">
            <div
              className="absolute inset-4 rounded-full border border-emerald-400/35 bg-gradient-to-br from-emerald-500/20 to-violet-500/20"
              style={{
                transform: `scale(${ringScale})`,
                boxShadow: '0 0 36px rgba(16, 185, 129, 0.25)',
              }}
            />
            <div
              className="absolute inset-10 rounded-full border border-violet-300/40"
              style={{
                transform: `scale(${ringScale * 0.96})`,
              }}
            />
            <div className="relative z-10 text-center">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-300">
                {phaseLabel}
              </p>
              <p className="mt-1 font-mono text-4xl font-bold tabular-nums text-slate-50">
                {phaseCountdown}s
              </p>
              <p className="mt-1 font-mono text-[10px] text-slate-400">4 · 4 · 6 CADENCE</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
