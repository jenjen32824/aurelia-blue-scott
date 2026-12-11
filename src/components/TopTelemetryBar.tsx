import React from 'react';
import {
  BookOpen,
  Compass,
  Cpu,
  HelpCircle,
  ListTodo,
  Lock,
  ShieldAlert,
  Sparkles,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react';
import type { AuthorizedTitle, HorizonTab } from '../types/horizon';
import type { DatabankModalTab } from './DatabankViewerModal';
import { HorizonInsignia } from './HorizonEmblems';
import { PWAInstallButton } from './PWAInstallButton';
import { soundEngine } from '../lib/soundEngine';

interface TopTelemetryBarProps {
  selectedTitle: AuthorizedTitle;
  croppedInsigniaSrc?: string;
  customInsigniaSrc?: string;
  driveInsigniaId?: string;
  streakDays: number;
  actScore: number;
  cltScore: number;
  cltTarget?: number;
  academicTargetReached?: boolean;
  unlockedUpgradesCount: number;
  sanctumMode: boolean;
  onToggleSanctum: () => void;
  muted: boolean;
  onToggleMute: () => void;
  masterVolume: number;
  onChangeVolume: (next: number) => void;
  onOpenMyLists: () => void;
  onOpenBriefing: () => void;
  activeListCount: number;
  onOpenChiefEngineer: () => void;
  activeTab: HorizonTab;
  onSelectTab: (tab: HorizonTab) => void;
  distractionShieldActive: boolean;
  ledgerUnlocked: boolean;
  compendiumUnlocked: boolean;
  relicBookUnlocked: boolean;
  buoyancyArchiveUnlocked?: boolean;
  upgradesBayUnlocked: boolean;
  onOpenDatabank: (tab: DatabankModalTab) => void;
  onOpenBuoyancyArchive?: () => void;
}

export const TopTelemetryBar: React.FC<TopTelemetryBarProps> = ({
  selectedTitle,
  croppedInsigniaSrc,
  customInsigniaSrc,
  driveInsigniaId,
  streakDays,
  actScore,
  cltScore,
  cltTarget = 82,
  academicTargetReached,
  unlockedUpgradesCount,
  sanctumMode,
  onToggleSanctum,
  muted,
  onToggleMute,
  masterVolume,
  onChangeVolume,
  onOpenMyLists,
  onOpenBriefing,
  activeListCount,
  onOpenChiefEngineer,
  activeTab,
  onSelectTab,
  distractionShieldActive,
  ledgerUnlocked,
  compendiumUnlocked,
  relicBookUnlocked,
  buoyancyArchiveUnlocked = false,
  upgradesBayUnlocked,
  onOpenDatabank,
  onOpenBuoyancyArchive,
}) => {
  const paddedStreak = String(Math.max(0, streakDays)).padStart(3, '0');
  const archipelagoReached = Boolean(academicTargetReached || actScore >= 24 || cltScore >= 82);

  return (
    <header
      className={`sticky top-0 z-30 border-b backdrop-blur-md transition-colors duration-300 ${
        sanctumMode
          ? 'border-emerald-400/25 bg-[#0a181c]/92'
          : 'border-cyan-400/25 bg-[#0b1325]/94'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Primary Single-Row HUD Telemetry Ribbon */}
        <div className="flex items-center justify-between gap-2.5 py-2.5 overflow-x-auto no-scrollbar">
          {/* Canonical Circular Insignia + Static Designation */}
          <div data-tour="top-identity" className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2 shrink-0">
              <HorizonInsignia
                className="h-8 w-8"
                croppedInsigniaSrc={croppedInsigniaSrc}
                customSrc={customInsigniaSrc}
                driveFileId={driveInsigniaId}
              />
              <span className="font-display text-sm sm:text-base font-bold tracking-wider text-slate-50 whitespace-nowrap">
                S.S. HORIZON
              </span>
            </div>

            <div className="h-4 w-px bg-slate-700/80 hidden md:block" aria-hidden="true" />

            <span
              className={`font-mono text-[11px] font-semibold tracking-wider uppercase whitespace-nowrap hidden xl:inline ${
                sanctumMode ? 'text-emerald-200' : 'text-cyan-200'
              }`}
            >
              {selectedTitle.toUpperCase()}
            </span>
          </div>

          {/* Telemetry Status Readouts */}
          <div data-tour="top-streak-scores" className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wider tabular-nums whitespace-nowrap">
              <span className="text-slate-400">STREAK</span>
              <span className={sanctumMode ? 'text-emerald-300' : 'text-cyan-300'}>
                {paddedStreak}D
              </span>
            </div>

            <div className="h-4 w-px bg-slate-700/80" aria-hidden="true" />

            <div
              title={
                archipelagoReached
                  ? 'ACT Target 24 & CLT Target 82 Verified · The Aurelian Archipelago & Creature Creation Lab Active'
                  : `Current: ACT ${actScore} toward ACT Target 24 · CLT ${cltScore} toward CLT Target ${cltTarget} (Bright Futures Threshold)`
              }
              className={`font-mono text-[11px] font-bold tracking-wider tabular-nums whitespace-nowrap px-2 py-0.5 rounded border ${
                archipelagoReached
                  ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                  : 'border-slate-700 bg-slate-900/80 text-cyan-200'
              }`}
            >
              ACT {actScore}/24 · CLT {cltScore}/{cltTarget}
            </div>
          </div>

          {/* Bridge Action Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <PWAInstallButton />

            <div
              data-tour="top-audio"
              className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/80 px-1.5 py-1 shrink-0"
            >
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={muted ? 'Unmute ship audio' : 'Mute ship audio'}
                title={muted ? 'Unmute SFX' : 'Mute SFX'}
                className="flex min-h-[30px] min-w-[30px] items-center justify-center rounded text-slate-300 transition-colors hover:text-white"
              >
                {muted ? (
                  <VolumeX className="h-4 w-4 text-amber-400" />
                ) : (
                  <Volume2 className="h-4 w-4 text-cyan-300" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={muted ? 0 : Math.round(masterVolume * 100)}
                aria-label="Ship Master Audio Volume"
                title={`Volume: ${muted ? 0 : Math.round(masterVolume * 100)}%`}
                onChange={(e) => {
                  const v = Math.max(0, Math.min(1, Number(e.target.value) / 100));
                  onChangeVolume(v);
                }}
                className="w-12 accent-cyan-400 cursor-pointer sm:w-16"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onOpenBriefing();
              }}
              title="Open Interactive S.S. Horizon Bridge Briefing"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#5CE1E6]/60 bg-cyan-500/15 px-2.5 py-1.5 text-xs font-semibold tracking-wide text-[#5CE1E6] shadow-[0_0_12px_rgba(92,225,230,0.22)] transition-all hover:bg-cyan-500/25 whitespace-nowrap shrink-0"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>Briefing</span>
            </button>

            <button
              data-tour="top-my-lists"
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onOpenMyLists();
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-cyan-400/55 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold tracking-wide text-cyan-100 transition-all hover:bg-cyan-500/25 whitespace-nowrap shrink-0"
            >
              <ListTodo className="h-3.5 w-3.5 text-cyan-300" />
              <span>My Lists</span>
              {activeListCount > 0 && (
                <span className="font-mono text-[11px] font-bold text-cyan-300 tabular-nums">
                  ({activeListCount})
                </span>
              )}
            </button>

            <button
              data-tour="top-sanctum"
              type="button"
              onClick={onToggleSanctum}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold tracking-wide transition-all whitespace-nowrap shrink-0 ${
                sanctumMode
                  ? 'border-violet-400/60 bg-violet-500/20 text-violet-100 hover:bg-violet-500/30'
                  : 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
              }`}
            >
              <Waves className="h-3.5 w-3.5" />
              <span>{sanctumMode ? 'EXIT SANCTUM' : 'SANCTUM RESONANCE'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onOpenChiefEngineer();
              }}
              aria-label="Open Chief Engineer Bay"
              title="Chief Engineer Bay (PIN: 2027)"
              className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-slate-700 bg-slate-900/80 text-slate-300 transition-colors hover:border-amber-400/50 hover:text-amber-200 shrink-0"
            >
              <Lock className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Console Tab Navigation */}
        <nav
          data-tour="nav-tabs"
          aria-label="Primary Bridge Consoles"
          className="flex items-center gap-6 border-t border-slate-800/80 py-1.5 overflow-x-auto"
        >
          <button
            type="button"
            onClick={() => {
              soundEngine.playSonarPing();
              onSelectTab('telemetry');
            }}
            className={`min-h-[38px] border-b-2 px-1 py-1.5 font-display text-xs font-semibold tracking-wider uppercase transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'telemetry'
                ? sanctumMode
                  ? 'border-emerald-400 text-emerald-200'
                  : 'border-cyan-400 text-cyan-200'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Main Telemetry
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playSonarPing();
              onSelectTab('missions');
            }}
            className={`min-h-[38px] border-b-2 px-1 py-1.5 font-display text-xs font-semibold tracking-wider uppercase transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'missions'
                ? sanctumMode
                  ? 'border-emerald-400 text-emerald-200'
                  : 'border-cyan-400 text-cyan-200'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Guided Missions
          </button>

          {upgradesBayUnlocked && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playSonarPing();
                onSelectTab('upgrades');
              }}
              className={`min-h-[38px] border-b-2 px-1 py-1.5 font-display text-xs font-semibold tracking-wider uppercase transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                activeTab === 'upgrades'
                  ? sanctumMode
                    ? 'border-emerald-400 text-emerald-200'
                    : 'border-cyan-400 text-cyan-200'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Cpu className="h-3.5 w-3.5" />
              <span>Drydock &amp; Suit Bay</span>
              <span className="font-mono text-[10px] opacity-85 tabular-nums">
                ({unlockedUpgradesCount}/12)
              </span>
            </button>
          )}

          {!distractionShieldActive && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playSonarPing();
                onSelectTab('transmissions');
              }}
              className={`min-h-[38px] border-b-2 px-1 py-1.5 font-display text-xs font-semibold tracking-wider uppercase transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'transmissions'
                  ? sanctumMode
                    ? 'border-emerald-400 text-emerald-200'
                    : 'border-cyan-400 text-cyan-200'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Ship Transmissions
            </button>
          )}

          {ledgerUnlocked && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onOpenDatabank('ledger');
              }}
              className="min-h-[38px] border-b-2 border-transparent px-1 py-1.5 font-display text-xs font-semibold tracking-wider uppercase text-cyan-300 transition-colors hover:border-cyan-400/70 hover:text-cyan-100 whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Resonance Ledger</span>
            </button>
          )}

          {compendiumUnlocked && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onOpenDatabank('compendium');
              }}
              className="min-h-[38px] border-b-2 border-transparent px-1 py-1.5 font-display text-xs font-semibold tracking-wider uppercase text-emerald-300 transition-colors hover:border-emerald-400/70 hover:text-emerald-100 whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Field Compendium</span>
            </button>
          )}

          {relicBookUnlocked && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onOpenDatabank('relics');
              }}
              className="min-h-[38px] border-b-2 border-transparent px-1 py-1.5 font-display text-xs font-semibold tracking-wider uppercase text-amber-300 transition-colors hover:border-amber-400/70 hover:text-amber-100 whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Relic Book</span>
            </button>
          )}

          {buoyancyArchiveUnlocked && onOpenBuoyancyArchive && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onOpenBuoyancyArchive();
              }}
              className="min-h-[38px] border-b-2 border-transparent px-1 py-1.5 font-display text-xs font-semibold tracking-wider uppercase text-yellow-300 transition-colors hover:border-yellow-400/70 hover:text-yellow-100 whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
            >
              <Waves className="h-3.5 w-3.5" />
              <span>Buoyancy Beacon Archive</span>
            </button>
          )}
        </nav>
      </div>

      {/* Zero-Media Distraction Shield Banner */}
      {distractionShieldActive && (
        <div className="border-t border-amber-400/40 bg-gradient-to-r from-cyan-950/90 via-amber-950/70 to-cyan-950/90 px-4 py-2 text-center">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 font-mono text-xs font-semibold tracking-wider text-amber-200">
            <ShieldAlert className="h-4 w-4 shrink-0 text-cyan-300" />
            <span>ZERO-MEDIA DISTRACTION SHIELD ACTIVE — EXTERNAL MEDIA LOCKED</span>
          </div>
        </div>
      )}
    </header>
  );
};
