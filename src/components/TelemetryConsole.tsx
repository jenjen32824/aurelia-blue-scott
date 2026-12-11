import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  Box,
  Compass,
  Sparkles,
} from 'lucide-react';
import type { VisualAssetsMap } from '../lib/assetStore';
import {
  resolveActiveProgressiveMap,
  type CloudAssetsMap,
} from '../lib/assetVaultSlots';
import type { ExtractedInsigniasMap } from '../lib/insigniaExtractor';
import {
  ABYSSAL_ZONE,
  PROTOCOLS,
  SURFACE_ZONES,
  getSmartTimeRecommendation,
  type ZoneVisualConfig,
} from '../lib/protocols';
import { soundEngine } from '../lib/soundEngine';
import type {
  ActiveSectorSelection,
  Box2VaultState,
  CreatureDossierDoc,
  HorizonListItem,
  HorizonShipState,
  HorizonUserList,
  PillRefillProgress,
  ProtocolId,
  TargetRoutineId,
  ZoneKey,
} from '../types/horizon';
import type { BlueVaultSpeakRequest } from './BlueIntercomOrb';
import { ArchipelagoLabView } from './ArchipelagoLabView';
import { AureliaBlueMap, type MapDepthLayer } from './AureliaBlueMap';
import type { DatabankModalTab } from './DatabankViewerModal';
import { SectorEmblemBadge } from './HorizonEmblems';
import { SubterraneanZoneView } from './SubterraneanZoneView';
import { ZoneDetailView } from './ZoneDetailView';

interface TelemetryConsoleProps {
  shipState: HorizonShipState;
  assets: VisualAssetsMap;
  vaultAssets: CloudAssetsMap;
  extractedInsignias: ExtractedInsigniasMap;
  archipelagoInsigniaSrc?: string;
  box2: Box2VaultState;
  activeSector: ActiveSectorSelection | null;
  onSelectSector: (sector: ActiveSectorSelection | null) => void;
  sanctumMode: boolean;
  engineerPreview?: boolean;
  isLedgerUnlocked?: boolean;
  isCompendiumUnlocked?: boolean;
  isRelicBookUnlocked?: boolean;
  buoyancyArchiveUnlocked?: boolean;
  buoyancyDucksEarnedCount?: number;
  showCompendiumToScott?: boolean;
  onLaunchProtocol: (protocolId: ProtocolId) => void;
  onEnterSanctum: () => void;
  onLogQuickEva: (payload: {
    zoneKey: ZoneKey;
    title: string;
    detail: string;
    boost: number;
  }) => Promise<void>;
  onAskBluePrompt: (prompt: string) => void;
  onSpeakVault?: (req: BlueVaultSpeakRequest) => void;
  onOpenDatabank: (tab: DatabankModalTab) => void;
  onOpenBuoyancyArchive?: () => void;
  onOpenCreatureLab?: () => void;
  onOpenTransmissions?: () => void;
  onUpdatePillRefill?: (
    next: PillRefillProgress,
    verifiedWeekLabel?: string
  ) => Promise<void> | void;
  onUpdateList?: (
    updatedList: HorizonUserList,
    telemetryCheckInfo?: { completedItem: HorizonListItem }
  ) => void;
  hasBioScanVideo?: boolean;
  onPlayBioScanVideo?: () => void;
  hasOpeningVideo?: boolean;
  onPlayOpeningVideo?: () => void;
  onOpenBioScanReveal?: (payload: {
    zoneTitle: string;
    biomeImageSrc?: string;
    primaryColor?: string;
    creature?: CreatureDossierDoc | null;
  }) => void;
  onDiscoverZoneRelic?: (zoneId: import('../types/horizon').SubterraneanZoneId) => void;
  onHelpShiftToStage0?: (routineId: TargetRoutineId) => void;
  onRecordRoutinePass?: (routineId: TargetRoutineId) => void;
  onRecordRoutineMiss?: (routineId: TargetRoutineId) => void;
}

const ZoneProgressButton: React.FC<{
  zone: ZoneVisualConfig;
  value: number;
  croppedInsigniaSrc?: string;
  sanctumMode: boolean;
  onClick: () => void;
}> = ({ zone, value, croppedInsigniaSrc, sanctumMode, onClick }) => {
  const clampedFloat = Math.max(0, Math.min(100, value));
  const roundedInt = Math.round(clampedFloat);
  const padded = String(roundedInt).padStart(2, '0');

  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-full py-2.5 text-left transition-colors hover:bg-slate-800/35 rounded-lg px-2 -mx-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4"
    >
      <div className="flex items-center gap-3 min-w-0 sm:w-[54%]">
        <SectorEmblemBadge
          sectorId={zone.key}
          primaryColor={sanctumMode ? '#34D399' : zone.primaryColor}
          secondaryColor={zone.secondaryColor}
          croppedInsigniaSrc={croppedInsigniaSrc}
          className="h-7 w-7 shrink-0"
        />
        <span className="font-mono text-xs sm:text-[13px] font-bold tracking-wider text-slate-100 group-hover:text-cyan-300 transition-colors truncate uppercase">
          {zone.label}:{' '}
          <span className="tabular-nums text-cyan-300">{padded}%</span>
        </span>
      </div>

      {/* Sleek hollow progress bar */}
      <div className="h-3.5 w-full sm:w-[46%] overflow-hidden rounded-md border border-slate-700/80 bg-slate-950/90 p-0.5 shrink-0">
        <div
          className="h-full rounded-[3px] transition-all duration-500"
          style={{
            width: `${clampedFloat}%`,
            background: sanctumMode
              ? 'linear-gradient(90deg, #10B981 0%, #34D399 100%)'
              : 'linear-gradient(90deg, #06B6D4 0%, #38BDF8 100%)',
            boxShadow:
              clampedFloat > 0 ? '0 0 10px rgba(56, 189, 248, 0.45)' : 'none',
          }}
        />
      </div>
    </button>
  );
};

export const TelemetryConsole: React.FC<TelemetryConsoleProps> = ({
  shipState,
  assets,
  vaultAssets,
  extractedInsignias,
  archipelagoInsigniaSrc,
  box2,
  activeSector,
  onSelectSector,
  sanctumMode,
  engineerPreview = false,
  isLedgerUnlocked: sharedLedgerUnlocked,
  isCompendiumUnlocked: sharedCompendiumUnlocked,
  isRelicBookUnlocked: sharedRelicBookUnlocked,
  buoyancyArchiveUnlocked = false,
  buoyancyDucksEarnedCount = 0,
  showCompendiumToScott,
  onLaunchProtocol,
  onEnterSanctum,
  onLogQuickEva,
  onAskBluePrompt,
  onSpeakVault,
  onOpenDatabank,
  onOpenBuoyancyArchive,
  onOpenCreatureLab,
  onOpenTransmissions,
  onUpdatePillRefill,
  onUpdateList,
  hasBioScanVideo,
  onPlayBioScanVideo,
  hasOpeningVideo,
  onPlayOpeningVideo,
  onOpenBioScanReveal,
  onDiscoverZoneRelic,
  onHelpShiftToStage0,
  onRecordRoutinePass,
  onRecordRoutineMiss,
}) => {
  const [now, setNow] = useState(() => new Date());
  const [mapLayer, setMapLayer] = useState<MapDepthLayer>('surface');

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const effectiveAct24Unlocked =
    Boolean(shipState.act24Unlocked) ||
    shipState.actScore >= 24 ||
    shipState.cltScore >= 82 ||
    (shipState as { archipelagoUnlocked?: boolean }).archipelagoUnlocked === true;

  if (activeSector === 'archipelago' && effectiveAct24Unlocked) {
    return (
      <ArchipelagoLabView
        shipState={shipState}
        vaultAssets={vaultAssets}
        archipelagoInsigniaSrc={archipelagoInsigniaSrc}
        box2={box2}
        sanctumMode={sanctumMode}
        onReturnToMap={() => {
          setMapLayer('surface');
          onSelectSector(null);
        }}
        onOpenCreatureLab={() => onOpenCreatureLab?.()}
      />
    );
  }

  if (
    (activeSector === 'novaGloom' &&
      (shipState.novaGloomUnlocked || mapLayer === 'subterranean' || engineerPreview)) ||
    (activeSector === 'lucentGeode' &&
      (shipState.lucentGeodeUnlocked || shipState.luminousVaultUnlocked || engineerPreview)) ||
    (activeSector === 'luminousVault' && (shipState.luminousVaultUnlocked || engineerPreview))
  ) {
    return (
      <SubterraneanZoneView
        zoneId={activeSector}
        shipState={shipState}
        vaultAssets={vaultAssets}
        extractedInsignias={extractedInsignias}
        box2={box2}
        sanctumMode={sanctumMode}
        onReturnToMap={() => {
          setMapLayer('subterranean');
          onSelectSector(null);
        }}
        onOpenBioScanReveal={onOpenBioScanReveal}
        onDiscoverZoneRelic={onDiscoverZoneRelic}
        onOpenRelicVault={() => onOpenDatabank('relics')}
      />
    );
  }

  if (
    activeSector &&
    activeSector !== 'archipelago' &&
    activeSector !== 'novaGloom' &&
    activeSector !== 'lucentGeode' &&
    activeSector !== 'luminousVault'
  ) {
    return (
      <ZoneDetailView
        sectorId={activeSector}
        shipState={shipState}
        assets={assets}
        vaultAssets={vaultAssets}
        extractedInsignias={extractedInsignias}
        box2={box2}
        sanctumMode={sanctumMode}
        onReturnToMap={() => {
          setMapLayer('surface');
          onSelectSector(null);
        }}
        onLaunchProtocol={onLaunchProtocol}
        onEnterSanctum={onEnterSanctum}
        onLogQuickEva={onLogQuickEva}
        onAskBluePrompt={onAskBluePrompt}
        onSpeakVault={onSpeakVault}
        onUpdatePillRefill={onUpdatePillRefill}
        onUpdateList={onUpdateList}
        hasBioScanVideo={hasBioScanVideo}
        onPlayBioScanVideo={onPlayBioScanVideo}
        hasOpeningVideo={hasOpeningVideo}
        onPlayOpeningVideo={onPlayOpeningVideo}
        onOpenBioScanReveal={onOpenBioScanReveal}
        onOpenTransmissions={onOpenTransmissions}
        onHelpShiftToStage0={onHelpShiftToStage0}
        onRecordRoutinePass={onRecordRoutinePass}
        onRecordRoutineMiss={onRecordRoutineMiss}
      />
    );
  }

  const rec = getSmartTimeRecommendation(now.getHours());
  const primaryProto = PROTOCOLS[rec.primaryProtocol];
  const secondaryProto = rec.secondaryProtocol ? PROTOCOLS[rec.secondaryProtocol] : null;
  const formattedTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const paddedStreak = String(Math.max(0, shipState.streakDays)).padStart(3, '0');
  const unlockedCreatureCount = (shipState.unlockedCreatureIds ?? []).length;
  const compendiumDisplayCount = unlockedCreatureCount;
  const ledgerUnlockedCount = (shipState.unlockedRewardIds ?? []).length;
  const ledgerDisplayCount = Math.max(shipState.earnedCapsules, ledgerUnlockedCount);

  const activeMap = resolveActiveProgressiveMap(shipState, vaultAssets, assets.aureliaMap);
  const relicRecoveredCount = (shipState.unlockedRelicIds ?? shipState.unlockedRelics ?? []).length;
  const isLedgerOpen = Boolean(
    sharedLedgerUnlocked ?? (shipState.ledgerUnlocked || ledgerUnlockedCount >= 1)
  );
  const isCompendiumOpen = Boolean(
    sharedCompendiumUnlocked ??
      showCompendiumToScott ??
      (shipState.compendiumUnlocked && shipState.streakDays >= 7)
  );
  const isRelicVaultOpen = Boolean(
    sharedRelicBookUnlocked ??
      (shipState.relicBookUnlocked || (shipState.novaGloomUnlocked && relicRecoveredCount >= 1))
  );

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      {/* 1. Full-Size Interactive Aurelia Blue Planetary Map (16:9 centered top showcase) */}
      <div className="w-full">
        <AureliaBlueMap
          shipState={shipState}
          vaultAssets={vaultAssets}
          extractedInsignias={extractedInsignias}
          customMapSrc={activeMap.src}
          stageLabel={activeMap.stageLabel}
          sanctumMode={sanctumMode}
          engineerPreview={engineerPreview}
          activeLayer={mapLayer}
          onChangeLayer={setMapLayer}
          onSelectSector={(sectorId) => onSelectSector(sectorId)}
        />
      </div>

      {/* 2. Clean S.S. HORIZON MAIN TELEMETRY Console */}
      <section
        data-tour="main-telemetry-board"
        className={`${
          sanctumMode ? 'hud-panel-sanctum' : 'hud-panel'
        } rounded-2xl p-5 sm:p-6`}
      >
        {/* Header + System Streak */}
        <div className="border-b border-slate-800/80 pb-4 text-center">
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-[0.14em] text-cyan-300 uppercase">
            S.S. HORIZON MAIN TELEMETRY
          </h1>
          <p className="mt-1 font-mono text-xs sm:text-sm font-bold tracking-[0.2em] text-slate-200 tabular-nums uppercase">
            SYSTEM STREAK: {paddedStreak} DAYS
          </p>
        </div>

        {/* 6 Clickable Surface Zone Rows (+ Zone 7 if visible) */}
        <div className="mt-3 divide-y divide-slate-800/70">
          {SURFACE_ZONES.map((zone) => (
            <ZoneProgressButton
              key={zone.key}
              zone={zone}
              value={shipState.zones[zone.key]}
              croppedInsigniaSrc={extractedInsignias[zone.key]}
              sanctumMode={sanctumMode}
              onClick={() => {
                soundEngine.playMapBlip();
                onSelectSector(zone.key);
              }}
            />
          ))}

          {shipState.abyssalVisible && (
            <ZoneProgressButton
              zone={ABYSSAL_ZONE}
              value={shipState.zones.abyssalFrontier}
              croppedInsigniaSrc={extractedInsignias.abyssalFrontier}
              sanctumMode={sanctumMode}
              onClick={() => {
                soundEngine.playMapBlip();
                onSelectSector('abyssalFrontier');
              }}
            />
          )}
        </div>

        {/* Overnight Containment Pod (visible only once ledger/capsules are active AND a capsule is held) */}
        {isLedgerOpen && shipState.overnightContainmentPod > 0 && (
          <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/75 px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Box className="h-4 w-4 text-cyan-300" />
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-slate-100">
                  Overnight Containment Pod
                </span>
              </div>
              <span className="font-mono text-xs sm:text-sm font-bold tabular-nums text-cyan-300">
                {String(shipState.overnightContainmentPod).padStart(2, '0')} HELD ·{' '}
                {String(shipState.earnedCapsules).padStart(3, '0')} DECRYPTED
              </span>
            </div>
            <p className="mt-1 text-[11px] font-mono text-slate-400">
              Evening capsule safely stabilized. Complete Morning Sync with Blue to release.
            </p>
          </div>
        )}

        {/* Legendary Upgrade Badge (strictly hidden whenever unlockedUpgrades is empty or count <= 0) */}
        {shipState.legendaryUpgradeUnlocked &&
          shipState.legendaryUpgradeCount > 0 &&
          (shipState.unlockedUpgrades ?? []).length > 0 && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-violet-500/40 bg-slate-950/75 px-4 py-2.5 text-xs text-violet-200 font-mono">
              <Award className="h-4 w-4 text-emerald-300 shrink-0" />
              <span>
                Legendary Ship / Suit Upgrade Active ({shipState.legendaryUpgradeCount} cycles)
              </span>
            </div>
          )}

        {/* Bottom Archive Status Rows (100% In-App Flipbooks — zero-spoiler [ SIGNAL ENCRYPTED ] when locked) */}
        <div data-tour="telemetry-archives" className="mt-4 space-y-2.5">
          {!isLedgerOpen ? (
            <div className="rounded-xl border border-slate-800 bg-slate-950/75 px-4 py-2.5 text-center">
              <p className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.1em] text-slate-400 uppercase">
                [ SIGNAL ENCRYPTED ]
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-cyan-400/50 bg-cyan-950/30 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onOpenDatabank('ledger');
                }}
                className="flex items-center gap-2 text-left font-mono text-xs sm:text-[13px] font-bold tracking-[0.08em] text-cyan-200 hover:text-white transition-colors tabular-nums uppercase"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                <span>
                  RESONANCE LEDGER: {String(ledgerDisplayCount).padStart(3, '0')} DECRYPTED
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onOpenDatabank('ledger');
                }}
                className="rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-3 py-1 font-mono text-[11px] font-bold text-cyan-100 hover:bg-cyan-500/30"
              >
                Open Resonance Ledger
              </button>
            </div>
          )}

          {!isCompendiumOpen ? (
            <div className="rounded-xl border border-slate-800 bg-slate-950/75 px-4 py-2.5 text-center">
              <p className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.1em] text-slate-400 uppercase">
                [ SIGNAL ENCRYPTED ]
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-emerald-400/50 bg-emerald-950/30 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onOpenDatabank('compendium');
                }}
                className="flex items-center gap-2 text-left font-mono text-xs sm:text-[13px] font-bold tracking-[0.08em] text-emerald-200 hover:text-white transition-colors tabular-nums uppercase"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                <span>
                  FIELD COMPENDIUM: {String(compendiumDisplayCount).padStart(3, '0')} ENTRIES LOGGED
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onOpenDatabank('compendium');
                }}
                className="rounded-lg border border-emerald-400/60 bg-emerald-500/20 px-3 py-1 font-mono text-[11px] font-bold text-emerald-100 hover:bg-emerald-500/30"
              >
                Open Compendium
              </button>
            </div>
          )}

          {!isRelicVaultOpen ? (
            <div className="rounded-xl border border-slate-800 bg-slate-950/75 px-4 py-2.5 text-center">
              <p className="font-mono text-xs sm:text-[13px] font-bold tracking-[0.1em] text-slate-400 uppercase">
                [ SIGNAL ENCRYPTED ]
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-amber-400/55 bg-amber-950/30 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onOpenDatabank('relics');
                }}
                className="flex items-center gap-2 text-left font-mono text-xs sm:text-[13px] font-bold tracking-[0.08em] text-amber-200 hover:text-white transition-colors tabular-nums uppercase"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                <span>
                  RELIC ARCHIVE: {String(relicRecoveredCount).padStart(2, '0')} RECOVERED
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onOpenDatabank('relics');
                }}
                className="rounded-lg border border-amber-400/65 bg-amber-500/20 px-3 py-1 font-mono text-[11px] font-bold text-amber-100 hover:bg-amber-500/30"
              >
                Open Relic Book
              </button>
            </div>
          )}

          {buoyancyArchiveUnlocked && onOpenBuoyancyArchive && (
            <div className="rounded-xl border border-yellow-400/60 bg-yellow-950/25 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onOpenBuoyancyArchive();
                }}
                className="flex items-center gap-2 text-left font-mono text-xs sm:text-[13px] font-bold tracking-[0.08em] text-yellow-200 hover:text-white transition-colors tabular-nums uppercase"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-yellow-300" />
                <span>
                  BUOYANCY BEACON ARCHIVE: {String(buoyancyDucksEarnedCount).padStart(2, '0')}{' '}
                  RECOVERED
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onOpenBuoyancyArchive();
                }}
                className="rounded-lg border border-yellow-400/70 bg-yellow-500/20 px-3 py-1 font-mono text-[11px] font-bold text-yellow-100 hover:bg-yellow-500/30"
              >
                Open Buoyancy Beacon Archive
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 3. Smart-Time Anytime Launch Card */}
      <section
        data-tour="smart-time-launch"
        className={`${
          sanctumMode ? 'hud-panel-sanctum' : 'hud-panel'
        } rounded-2xl p-5`}
      >
        <div className="flex items-center justify-between gap-2 text-xs font-mono text-cyan-300">
          <span className="flex items-center gap-1.5">
            <Compass className="h-3.5 w-3.5" />
            <span>{rec.windowName}</span>
          </span>
          <span className="text-slate-400 tabular-nums">
            {formattedTime} · {rec.timeRange}
          </span>
        </div>
        <p className="mt-2 font-display text-base font-bold text-slate-50">
          {primaryProto.codeName}: {primaryProto.shortName}
        </p>
        <p className="mt-0.5 text-xs text-slate-400">{rec.syncNote}</p>

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playSonarPing();
              onLaunchProtocol(primaryProto.id);
            }}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-cyan-400/60 bg-cyan-500/20 px-4 py-2 font-mono text-xs font-bold tracking-wider uppercase text-cyan-100 transition-colors hover:bg-cyan-500/30 whitespace-nowrap"
          >
            <span>Launch {primaryProto.codeName}</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          {secondaryProto && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playSonarPing();
                onLaunchProtocol(secondaryProto.id);
              }}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-teal-400/50 bg-teal-500/15 px-4 py-2 font-mono text-xs font-semibold tracking-wider uppercase text-teal-100 transition-colors hover:bg-teal-500/25 whitespace-nowrap"
            >
              <span>Or {secondaryProto.codeName}</span>
            </button>
          )}
        </div>
      </section>
    </div>
  );
};
