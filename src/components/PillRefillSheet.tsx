import React, { useState } from 'react';
import { CalendarCheck2, CheckCircle2, Moon, Pill, RotateCcw, Sun } from 'lucide-react';
import type { PillLoadoutConfig, PillRefillProgress } from '../types/horizon';
import { DEFAULT_PILL_REFILL_PROGRESS } from '../types/horizon';
import { playCapsuleChime, playUiClick } from '../lib/soundEngine';

interface PillRefillSheetProps {
  loadout: PillLoadoutConfig;
  progress: PillRefillProgress;
  onUpdateProgress: (
    next: PillRefillProgress,
    verifiedWeekLabel?: string
  ) => Promise<void> | void;
}

type WeekKey = 'w1' | 'w2' | 'w3' | 'w4';

const WEEKS: Array<{ key: WeekKey; label: string }> = [
  { key: 'w1', label: 'Week 1 Tray' },
  { key: 'w2', label: 'Week 2 Tray' },
  { key: 'w3', label: 'Week 3 Tray' },
  { key: 'w4', label: 'Week 4 Tray' },
];

export const PillRefillSheet: React.FC<PillRefillSheetProps> = ({
  loadout,
  progress,
  onUpdateProgress,
}) => {
  const [saving, setSaving] = useState(false);

  const completedChecks = WEEKS.reduce((sum, w) => {
    const item = progress[w.key];
    return sum + (item.am ? 1 : 0) + (item.pm ? 1 : 0);
  }, 0);

  const handleToggleSlot = async (weekKey: WeekKey, slot: 'am' | 'pm') => {
    if (saving) return;
    playUiClick();
    setSaving(true);
    try {
      const currentWeek = progress[weekKey];
      const nextWeek = {
        ...currentWeek,
        [slot]: !currentWeek[slot],
      };
      const justCompletedBoth =
        nextWeek.am && nextWeek.pm && !(currentWeek.am && currentWeek.pm);
      if (justCompletedBoth) {
        nextWeek.verifiedAt = Date.now();
        playCapsuleChime();
      }

      const nextProgress: PillRefillProgress = {
        ...progress,
        [weekKey]: nextWeek,
      };

      const weekNum = weekKey.replace('w', '');
      await onUpdateProgress(
        nextProgress,
        justCompletedBoth ? `Week ${weekNum} AM & PM Nutrient Tray Refill` : undefined
      );
    } finally {
      setSaving(false);
    }
  };

  const handleMonthChange = (label: string) => {
    void onUpdateProgress({
      ...progress,
      monthLabel: label.slice(0, 40),
    });
  };

  const handleResetMonth = async () => {
    if (saving) return;
    playUiClick();
    setSaving(true);
    try {
      await onUpdateProgress({
        ...DEFAULT_PILL_REFILL_PROGRESS,
        monthLabel: progress.monthLabel,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-xl border border-cyan-500/35 bg-[#04141C]/90 p-5 shadow-[0_0_24px_rgba(0,240,255,0.08)]">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-cyan-500/15 border border-cyan-500/35 text-cyan-300">
            <Pill className="w-5 h-5" />
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-400">
              S.S. Horizon Dispensary · Calibrated Loadout
            </p>
            <h3 className="font-mono text-sm sm:text-base font-bold text-white uppercase tracking-wider">
              Nutrient Capsule Loadout & 4-Week Refill Sheet
            </h3>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-md bg-cyan-950/70 border border-cyan-500/35 font-mono text-xs text-cyan-300">
            {completedChecks} / 8 Trays Verified
          </span>
        </div>
      </div>

      {/* AM / Breakfast / PM Compartment Manifest */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
        <div className="rounded-xl bg-amber-950/15 border border-amber-500/30 p-4">
          <div className="flex items-center gap-2 mb-2.5">
            <Sun className="w-4 h-4 text-amber-300" />
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-amber-300">
              AM Compartments
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {loadout.amItems.map((item, idx) => (
              <span
                key={`${item}_${idx}`}
                className="px-2.5 py-1 rounded-md bg-slate-900/90 border border-amber-400/30 text-amber-100 font-mono text-xs"
              >
                {item}
              </span>
            ))}
          </div>
          {loadout.breakfastNote && (
            <div className="mt-3 pt-2.5 border-t border-amber-500/20">
              <p className="font-mono text-[10px] uppercase tracking-wider text-amber-400/80 mb-0.5">
                With Breakfast Note
              </p>
              <p className="text-xs text-slate-200">{loadout.breakfastNote}</p>
            </div>
          )}
        </div>

        <div className="rounded-xl bg-indigo-950/20 border border-indigo-400/30 p-4">
          <div className="flex items-center gap-2 mb-2.5">
            <Moon className="w-4 h-4 text-indigo-300" />
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-indigo-300">
              PM Compartments
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {loadout.pmItems.map((item, idx) => (
              <span
                key={`${item}_${idx}`}
                className="px-2.5 py-1 rounded-md bg-slate-900/90 border border-indigo-400/30 text-indigo-100 font-mono text-xs"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 4-Week Monthly Refill Checklist */}
      <div className="rounded-xl bg-slate-950/70 border border-slate-700/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <CalendarCheck2 className="w-4 h-4 text-emerald-400" />
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-300">
              Monthly Pill Case Refill Verification
            </span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={progress.monthLabel}
              onChange={(e) => handleMonthChange(e.target.value)}
              placeholder="Cycle / Month (e.g. Nov)"
              className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-xs font-mono text-slate-200 w-36 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="button"
              onClick={() => void handleResetMonth()}
              disabled={saving}
              className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-mono text-[11px] flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              New Month
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {WEEKS.map((week) => {
            const wState = progress[week.key];
            const bothDone = wState.am && wState.pm;
            return (
              <div
                key={week.key}
                className={`rounded-lg border p-3 transition-all ${
                  bothDone
                    ? 'bg-emerald-950/30 border-emerald-500/50'
                    : 'bg-slate-900/70 border-slate-700/70'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs font-bold text-slate-100">
                    {week.label}
                  </span>
                  {bothDone && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                </div>
                <div className="space-y-1.5">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleToggleSlot(week.key, 'am')}
                    className={`w-full px-2.5 py-1.5 rounded text-left font-mono text-[11px] border flex items-center justify-between transition-all ${
                      wState.am
                        ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                        : 'bg-slate-950/70 border-slate-700 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span>AM Tray Filled</span>
                    <span>{wState.am ? '[✓]' : '[ ]'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleToggleSlot(week.key, 'pm')}
                    className={`w-full px-2.5 py-1.5 rounded text-left font-mono text-[11px] border flex items-center justify-between transition-all ${
                      wState.pm
                        ? 'bg-indigo-500/20 border-indigo-400/60 text-indigo-200'
                        : 'bg-slate-950/70 border-slate-700 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span>PM Tray Filled</span>
                    <span>{wState.pm ? '[✓]' : '[ ]'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <p className="font-mono text-[11px] text-slate-400 mt-3">
          Completing both AM & PM trays for a week logs refill verification telemetry to Verdant Shoals.
        </p>
      </div>
    </div>
  );
};
