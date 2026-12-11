import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Eye,
  Film,
  HelpCircle,
  Maximize2,
  MessageSquare,
  Pause,
  Play,
  Radar,
  RotateCcw,
  Sparkles,
  Volume2,
  Waves,
  X,
} from 'lucide-react';
import type { VisualAssetsMap } from '../lib/assetStore';
import {
  getLocationCarouselSlides,
  SECTOR_TO_BOX1_PREFIX,
  type AssetVaultSlotKey,
  type CloudAssetsMap,
} from '../lib/assetVaultSlots';
import type { ExtractedInsigniasMap } from '../lib/insigniaExtractor';
import { BUILT_IN_LIST_DEFS, ensureBuiltInLists } from '../lib/listUtils';
import { PROTOCOLS, ZONE_TELEMETRY_WEIGHTS, scaleZoneDelta } from '../lib/protocols';
import { SECTOR_DOSSIERS } from '../lib/sectorData';
import { soundEngine } from '../lib/soundEngine';
import {
  playAirlockLaunch,
  playSonarPing as playCanonSonarPing,
  playStepScanComplete,
} from '../services/shipSfx';
import {
  HorizonShipState,
  type Box2VaultState,
  type CreatureDossierDoc,
  type HorizonListItem,
  type HorizonUserList,
  type PillRefillProgress,
  type ProtocolId,
  type SectorId,
  type TargetRoutineId,
  type ZoneKey,
} from '../types/horizon';
import { getQuotaSaverVaultMode } from '../data/blueVoiceVault';
import { STAGE0_COPILOT_SCRIPTS, TARGET_ROUTINE_LABELS } from '../data/routineCommsBeats';
import { formatCalmWindowSummary } from '../services/aureliaCanonEngine';
import {
  logActCltTrap,
  logChronometerCalibration,
  logProstheticSelection,
  type ActCltTrapTag,
  type DeskProstheticType,
} from '../lib/execTelemetryStore';
import { CanonImage } from './CanonImage';
import type { BlueVaultSpeakRequest } from './BlueIntercomOrb';
import { SECTOR_META, SectorEmblemBadge } from './HorizonEmblems';
import { PillRefillSheet } from './PillRefillSheet';
import { SectorListWidget } from './SectorListWidget';

interface ZoneDetailViewProps {
  sectorId: SectorId;
  shipState: HorizonShipState;
  assets: VisualAssetsMap;
  vaultAssets: CloudAssetsMap;
  extractedInsignias: ExtractedInsigniasMap;
  box2: Box2VaultState;
  sanctumMode: boolean;
  onReturnToMap: () => void;
  onLaunchProtocol: (pid: ProtocolId) => void;
  onEnterSanctum: () => void;
  onLogQuickEva: (payload: {
    zoneKey: ZoneKey;
    title: string;
    detail: string;
    boost: number;
  }) => Promise<void>;
  onAskBluePrompt: (prompt: string) => void;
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
  onOpenTransmissions?: () => void;
  onSpeakVault?: (req: BlueVaultSpeakRequest) => void;
  onHelpShiftToStage0?: (routineId: TargetRoutineId) => void;
  onRecordRoutinePass?: (routineId: TargetRoutineId) => void;
  onRecordRoutineMiss?: (routineId: TargetRoutineId) => void;
}

const SECTOR_VAULT_SLOTS: Record<
  SectorId,
  { biome: AssetVaultSlotKey; divider: AssetVaultSlotKey }
> = {
  horizon: { biome: 'ss_horizon_scene_1', divider: 'ss_horizon_divider' },
  glowfinLagoon: { biome: 'glowfin_scene_1', divider: 'glowfin_divider' },
  verdantShoals: { biome: 'verdant_scene_1', divider: 'verdant_divider' },
  crystalReef: { biome: 'crystal_reef_scene_1', divider: 'crystal_reef_divider' },
  tidecallersSanctum: { biome: 'tidecaller_scene_1', divider: 'tidecaller_divider' },
  shipyardSector: { biome: 'shipyard_scene_1', divider: 'shipyard_divider' },
  liminalLabyrinth: { biome: 'liminal_scene_1', divider: 'liminal_divider' },
  abyssalFrontier: { biome: 'abyssal_scene_1', divider: 'abyssal_divider' },
};

export const ZoneDetailView: React.FC<ZoneDetailViewProps> = ({
  sectorId,
  shipState,
  assets,
  vaultAssets,
  extractedInsignias,
  box2,
  sanctumMode,
  onReturnToMap,
  onLaunchProtocol,
  onEnterSanctum,
  onLogQuickEva,
  onAskBluePrompt,
  onUpdatePillRefill,
  onUpdateList,
  hasBioScanVideo,
  onPlayBioScanVideo,
  hasOpeningVideo,
  onPlayOpeningVideo,
  onOpenBioScanReveal,
  onOpenTransmissions,
  onSpeakVault,
  onHelpShiftToStage0,
  onRecordRoutinePass,
  onRecordRoutineMiss,
}) => {
  void onRecordRoutineMiss;
  const meta = SECTOR_META[sectorId];
  const dossier = SECTOR_DOSSIERS[sectorId];
  const slots = SECTOR_VAULT_SLOTS[sectorId];
  const croppedInsigniaSrc = extractedInsignias[sectorId];
  const pacing = shipState.zonePacingMultiplier ?? 1;

  const [zoomOpen, setZoomOpen] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);
  const [slideshowPaused, setSlideshowPaused] = useState(false);
  const [evaInput, setEvaInput] = useState('');
  const [evaSaved, setEvaSaved] = useState<string | null>(null);

  // Shipyard "Call Your Shot" Chore Chronometer state
  const SHIPYARD_CHORE_OPTIONS = [
    'Put Away / Start Laundry Load',
    'Daily Household Chore (Dishes, Vacuum, Trash, Yard)',
    'Pack Lunch for Tomorrow (After Dinner)',
    'Bedroom / Bathroom Tidy',
  ] as const;
  const [shipyardChore, setShipyardChore] = useState<string>(SHIPYARD_CHORE_OPTIONS[0]);
  const [shipyardCalledMinutes, setShipyardCalledMinutes] = useState<number>(15);
  const [shipyardCustomMin, setShipyardCustomMin] = useState<string>('');
  const [shipyardTimerRunning, setShipyardTimerRunning] = useState<boolean>(false);
  const [shipyardStartMs, setShipyardStartMs] = useState<number | null>(null);
  const [shipyardAccumulatedSec, setShipyardAccumulatedSec] = useState<number>(0);
  const [shipyardElapsedSec, setShipyardElapsedSec] = useState<number>(0);
  const [shipyardCompletionBanner, setShipyardCompletionBanner] = useState<{
    task: string;
    calledMinutes: number;
    actualMinutes: number;
    withinTarget: boolean;
  } | null>(null);

  // Crystal Reef Pre-EVA Prosthetic Gear Check & Academic EVA state
  const CRYSTAL_PROSTHETICS: Array<{ id: DeskProstheticType; emoji: string; label: string }> = [
    { id: 'Graph Paper', emoji: '📐', label: 'Graph Paper' },
    { id: 'Paper Line Blinder', emoji: '📄', label: 'Paper Line Blinder' },
    { id: '3-Keyword Outline', emoji: '📝', label: '3-Keyword Outline' },
    { id: 'Speech-to-Text', emoji: '🎙️', label: 'Speech-to-Text' },
  ];
  const [crystalMode, setCrystalMode] = useState<'flvs_spanish' | 'act_clt_prep'>('flvs_spanish');
  const [crystalProsthetic, setCrystalProsthetic] = useState<DeskProstheticType | null>(null);
  const [crystalCalledMinutes, setCrystalCalledMinutes] = useState<number>(20);
  const [crystalCustomMin, setCrystalCustomMin] = useState<string>('');
  const [crystalEvaRunning, setCrystalEvaRunning] = useState<boolean>(false);
  const [crystalStartMs, setCrystalStartMs] = useState<number | null>(null);
  const [crystalAccumulatedSec, setCrystalAccumulatedSec] = useState<number>(0);
  const [crystalElapsedSec, setCrystalElapsedSec] = useState<number>(0);
  const [crystalAwaitingTrapTag, setCrystalAwaitingTrapTag] = useState<boolean>(false);
  const [crystalCompletionMsg, setCrystalCompletionMsg] = useState<string | null>(null);

  // Calm Wall Clock + Self-Advocacy Stage 0 Co-Pilot + Proactive Stall Radar (Shipyard & Crystal Reef)
  const [calmClockNowMs, setCalmClockNowMs] = useState<number>(() => Date.now());
  const [zoneSessionStartedAtMs, setZoneSessionStartedAtMs] = useState<number>(() => Date.now());
  const lastZoneActivityAtMsRef = useRef<number>(Date.now());
  const [zoneStallPromptVisible, setZoneStallPromptVisible] = useState<boolean>(false);
  const [zoneStallSnoozedUntilMs, setZoneStallSnoozedUntilMs] = useState<number>(0);
  const [zoneTwoMinStarterVisible, setZoneTwoMinStarterVisible] = useState<boolean>(false);

  // Shipyard Stage 0 Room Reset / Laundry Co-Pilot
  const [shipyardActiveRoutine, setShipyardActiveRoutine] = useState<'bedroom' | 'laundry'>(
    'bedroom'
  );
  const [shipyardCoPilotExpanded, setShipyardCoPilotExpanded] = useState<boolean>(() =>
    shipState.targetRoutineStages?.bedroom === 0 || shipState.targetRoutineStages?.laundry === 0
  );
  const [shipyardCheckedSteps, setShipyardCheckedSteps] = useState<Record<string, boolean>>({});
  const [shipyardAbSelections, setShipyardAbSelections] = useState<Record<string, 'A' | 'B'>>({});
  const [shipyardAbAck, setShipyardAbAck] = useState<string | null>(null);

  // Crystal Reef Stage 0 Study Co-Pilot & Quiet 5-Minute Study Sprints
  const [crystalCoPilotExpanded, setCrystalCoPilotExpanded] = useState<boolean>(() =>
    shipState.targetRoutineStages?.studying === 0
  );
  const [crystalDeskCleared, setCrystalDeskCleared] = useState<boolean>(false);
  const [crystalAbSelections, setCrystalAbSelections] = useState<Record<string, 'A' | 'B'>>({});
  const [crystalAbAck, setCrystalAbAck] = useState<string | null>(null);
  const [studySprintActive, setStudySprintActive] = useState<boolean>(false);
  const [studySprintTargetEndMs, setStudySprintTargetEndMs] = useState<number | null>(null);
  const [studySprintPausedRemMs, setStudySprintPausedRemMs] = useState<number | null>(null);
  const [studySprintRemainingSec, setStudySprintRemainingSec] = useState<number>(300);
  const [studySprintCheckInOpen, setStudySprintCheckInOpen] = useState<boolean>(false);
  const [studySprintCompletedCount, setStudySprintCompletedCount] = useState<number>(0);

  const markZoneActivity = useCallback(() => {
    lastZoneActivityAtMsRef.current = Date.now();
    setZoneStallPromptVisible(false);
  }, []);

  const dividerLocalSrc = vaultAssets[slots.divider];

  const environmentSlides = useMemo(() => {
    const ordered = getLocationCarouselSlides(SECTOR_TO_BOX1_PREFIX[sectorId], vaultAssets);
    if (ordered.length > 0) {
      return ordered.map((s) => s.src);
    }
    const legacy =
      sectorId === 'horizon'
        ? assets.horizonInterior
        : sectorId === 'abyssalFrontier'
        ? undefined
        : assets[sectorId];
    return legacy ? [legacy] : [];
  }, [sectorId, vaultAssets, assets]);

  useEffect(() => {
    setZoomOpen(false);
    setSlideIndex(0);
    setSlideshowPaused(false);
    setZoneSessionStartedAtMs(Date.now());
    lastZoneActivityAtMsRef.current = Date.now();
    setZoneStallPromptVisible(false);
    setZoneTwoMinStarterVisible(false);
    if (sectorId === 'shipyardSector') {
      setShipyardCoPilotExpanded(
        shipState.targetRoutineStages?.bedroom === 0 || shipState.targetRoutineStages?.laundry === 0
      );
    }
    if (sectorId === 'crystalReef') {
      setCrystalCoPilotExpanded(shipState.targetRoutineStages?.studying === 0);
    }
  }, [sectorId, shipState.targetRoutineStages?.bedroom, shipState.targetRoutineStages?.laundry, shipState.targetRoutineStages?.studying]);

  useEffect(() => {
    if (sectorId !== 'shipyardSector' && sectorId !== 'crystalReef') return;
    setCalmClockNowMs(Date.now());
    const id = window.setInterval(() => setCalmClockNowMs(Date.now()), 10000);
    return () => window.clearInterval(id);
  }, [sectorId]);

  // Proactive Stall Watchdog: 150s on Shipyard, 240s on Crystal Reef Initiation (zero harsh alarms)
  useEffect(() => {
    if (
      (sectorId !== 'shipyardSector' && sectorId !== 'crystalReef') ||
      sanctumMode ||
      shipyardTimerRunning ||
      crystalEvaRunning ||
      studySprintActive ||
      studySprintCheckInOpen
    ) {
      return;
    }
    const thresholdMs = sectorId === 'crystalReef' ? 240 * 1000 : 150 * 1000;
    const id = window.setInterval(() => {
      const now = Date.now();
      if (now < zoneStallSnoozedUntilMs) return;
      if (now - lastZoneActivityAtMsRef.current >= thresholdMs && !zoneStallPromptVisible) {
        setZoneStallPromptVisible(true);
        if (getQuotaSaverVaultMode()) {
          onSpeakVault?.({ category: 'stall_checkin_prompt' });
        }
      }
    }, 10000);
    return () => window.clearInterval(id);
  }, [
    sectorId,
    sanctumMode,
    shipyardTimerRunning,
    crystalEvaRunning,
    studySprintActive,
    studySprintCheckInOpen,
    zoneStallSnoozedUntilMs,
    zoneStallPromptVisible,
    onSpeakVault,
  ]);

  // Quiet 5-Minute Study Sprint Date.now() engine (100% silent Blue during focus; 1 calm check-in at 5:00)
  useEffect(() => {
    if (!studySprintActive) return;
    if (sanctumMode) {
      if (studySprintTargetEndMs !== null) {
        setStudySprintPausedRemMs(Math.max(1000, studySprintTargetEndMs - Date.now()));
        setStudySprintTargetEndMs(null);
      }
      return;
    }
    if (studySprintTargetEndMs === null) {
      const remMs = studySprintPausedRemMs ?? 300 * 1000;
      setStudySprintPausedRemMs(null);
      setStudySprintTargetEndMs(Date.now() + remMs);
      return;
    }
    const tick = () => {
      const remMs = Math.max(0, studySprintTargetEndMs - Date.now());
      const remSec = Math.ceil(remMs / 1000);
      setStudySprintRemainingSec(remSec);
      if (remSec <= 0) {
        setStudySprintActive(false);
        setStudySprintTargetEndMs(null);
        setStudySprintCheckInOpen(true);
        setStudySprintCompletedCount((c) => c + 1);
        markZoneActivity();
        playCanonSonarPing({ sanctumMode });
        if (getQuotaSaverVaultMode()) {
          onSpeakVault?.({ category: 'study_sprint_checkin_5m' });
        }
      }
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [
    studySprintActive,
    sanctumMode,
    studySprintTargetEndMs,
    studySprintPausedRemMs,
    markZoneActivity,
    onSpeakVault,
  ]);

  useEffect(() => {
    if (!shipyardTimerRunning) return;
    if (sanctumMode) {
      if (shipyardStartMs !== null) {
        const delta = Math.max(0, Math.floor((Date.now() - shipyardStartMs) / 1000));
        setShipyardAccumulatedSec((prev) => prev + delta);
        setShipyardStartMs(null);
      }
      return;
    }
    if (shipyardStartMs === null) {
      setShipyardStartMs(Date.now());
      return;
    }
    const tick = () => {
      const liveDelta = Math.max(0, Math.floor((Date.now() - shipyardStartMs) / 1000));
      setShipyardElapsedSec(shipyardAccumulatedSec + liveDelta);
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [shipyardTimerRunning, sanctumMode, shipyardStartMs, shipyardAccumulatedSec]);

  useEffect(() => {
    if (!crystalEvaRunning) return;
    if (sanctumMode) {
      if (crystalStartMs !== null) {
        const delta = Math.max(0, Math.floor((Date.now() - crystalStartMs) / 1000));
        setCrystalAccumulatedSec((prev) => prev + delta);
        setCrystalStartMs(null);
      }
      return;
    }
    if (crystalStartMs === null) {
      setCrystalStartMs(Date.now());
      return;
    }
    const tick = () => {
      const liveDelta = Math.max(0, Math.floor((Date.now() - crystalStartMs) / 1000));
      setCrystalElapsedSec(crystalAccumulatedSec + liveDelta);
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [crystalEvaRunning, sanctumMode, crystalStartMs, crystalAccumulatedSec]);

  useEffect(() => {
    if (environmentSlides.length <= 1 || slideshowPaused || zoomOpen) {
      return;
    }
    const id = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % environmentSlides.length);
    }, 8000);
    return () => window.clearInterval(id);
  }, [environmentSlides.length, slideshowPaused, zoomOpen]);

  useEffect(() => {
    if (!zoomOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomOpen]);

  const zonePctRaw =
    sectorId === 'horizon'
      ? (shipState.zones.glowfinLagoon +
          shipState.zones.verdantShoals +
          shipState.zones.crystalReef +
          shipState.zones.tidecallersSanctum +
          shipState.zones.shipyardSector +
          shipState.zones.liminalLabyrinth) /
        6
      : shipState.zones[sectorId];
  const zonePct = Math.max(0, Math.min(100, Math.round(zonePctRaw)));

  const safeSlideIndex =
    environmentSlides.length > 0 ? slideIndex % environmentSlides.length : 0;
  const activeImgSrc = environmentSlides[safeSlideIndex];

  const biomeDriveId =
    sectorId === 'horizon'
      ? shipState.driveImageIds?.horizonInterior
      : shipState.driveImageIds?.[sectorId];

  const activeDriveId = environmentSlides.length === 0 ? biomeDriveId : undefined;
  const hasActiveVisual = Boolean(activeImgSrc || activeDriveId);

  const emblemCustomSrc =
    sectorId === 'horizon' && !vaultAssets.ss_horizon_divider
      ? vaultAssets.ss_horizon_insignia ?? assets.horizonInsignia
      : undefined;
  const emblemDriveId =
    sectorId === 'horizon' && !vaultAssets.ss_horizon_divider
      ? shipState.driveImageIds?.horizonInsignia
      : undefined;

  const handleQuickLog = async (
    zoneKey: ZoneKey,
    title: string,
    defaultDetail: string,
    baseBoost: number
  ) => {
    soundEngine.playScannerSweep();
    const detail = evaInput.trim() || defaultDetail;
    const effective = scaleZoneDelta(baseBoost, pacing);
    await onLogQuickEva({
      zoneKey,
      title,
      detail,
      boost: baseBoost,
    });
    setEvaInput('');
    setEvaSaved(`${title} logged (+${effective}% ${meta.name})`);
    window.setTimeout(() => setEvaSaved(null), 3000);
  };

  const formatChronometerClock = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const handleStartShipyardShot = () => {
    soundEngine.playUiClick();
    playAirlockLaunch({ sanctumMode });
    setShipyardCompletionBanner(null);
    setShipyardAccumulatedSec(0);
    setShipyardElapsedSec(0);
    setShipyardStartMs(Date.now());
    setShipyardTimerRunning(true);
    if (getQuotaSaverVaultMode()) {
      onSpeakVault?.({
        category: 'call_your_shot_prompt',
        playComedyCategories: ['Chores', 'Task Start'],
      });
    }
  };

  const handleCompleteShipyardShot = async () => {
    soundEngine.playScannerSweep();
    playStepScanComplete({ sanctumMode });
    const finalSeconds =
      shipyardAccumulatedSec +
      (shipyardStartMs !== null ? Math.max(0, Math.floor((Date.now() - shipyardStartMs) / 1000)) : 0);
    const actualMinutes = Math.max(1, Math.round(finalSeconds / 60));
    const withinTarget = Math.abs(actualMinutes - shipyardCalledMinutes) <= 5;
    setShipyardTimerRunning(false);
    setShipyardStartMs(null);
    logChronometerCalibration({
      sector: 'shipyardSector',
      task: shipyardChore,
      estimatedMin: shipyardCalledMinutes,
      actualMin: actualMinutes,
      actualSeconds: finalSeconds,
    });
    setShipyardCompletionBanner({
      task: shipyardChore,
      calledMinutes: shipyardCalledMinutes,
      actualMinutes,
      withinTarget,
    });
    const isMajor =
      shipyardChore.includes('Laundry') ||
      shipyardChore.includes('Daily Household') ||
      shipyardChore.includes('Lunch');
    await onLogQuickEva({
      zoneKey: 'shipyardSector',
      title: `Call Your Shot · ${shipyardChore}`,
      detail: `Called: ${shipyardCalledMinutes} min | Actual: ${actualMinutes} min — 100% Quality Gate verified.`,
      boost: isMajor
        ? ZONE_TELEMETRY_WEIGHTS.shipyardSector.majorChoreSequencing
        : ZONE_TELEMETRY_WEIGHTS.shipyardSector.quickRoomTrashSpeedrun,
    });
    if (shipyardChore.includes('Laundry')) {
      onRecordRoutinePass?.('laundry');
    } else if (shipyardChore.includes('Bedroom')) {
      onRecordRoutinePass?.('bedroom');
    }
    if (getQuotaSaverVaultMode()) {
      onSpeakVault?.({
        category: 'call_your_shot_complete',
        playComedyCategories: ['Chores', 'Completion', 'Celebrations'],
      });
    }
  };

  const handleBreachCrystalReefEva = () => {
    if (!crystalProsthetic) return;
    soundEngine.playUiClick();
    playAirlockLaunch({ sanctumMode });
    setCrystalCompletionMsg(null);
    setCrystalAwaitingTrapTag(false);
    logProstheticSelection({
      missionType: crystalMode === 'flvs_spanish' ? 'FLVS Spanish' : 'ACT/CLT Prep',
      prosthetic: crystalProsthetic,
    });
    setCrystalAccumulatedSec(0);
    setCrystalElapsedSec(0);
    setCrystalStartMs(Date.now());
    setCrystalEvaRunning(true);
    if (getQuotaSaverVaultMode()) {
      onSpeakVault?.({
        category: crystalMode === 'flvs_spanish' ? 'call_your_shot_prompt' : 'prosthetic_gear_check',
        playComedyCategories: ['Vocabulary', 'Focus', 'Task Start'],
      });
    }
  };

  const handleFinishCrystalReefEva = async () => {
    soundEngine.playScannerSweep();
    playStepScanComplete({ sanctumMode });
    const finalSeconds =
      crystalAccumulatedSec +
      (crystalStartMs !== null ? Math.max(0, Math.floor((Date.now() - crystalStartMs) / 1000)) : 0);
    const actualMinutes = Math.max(1, Math.round(finalSeconds / 60));
    setCrystalEvaRunning(false);
    setCrystalStartMs(null);

    if (crystalMode === 'flvs_spanish') {
      logChronometerCalibration({
        sector: 'crystalReef',
        task: 'FLVS Spanish',
        estimatedMin: crystalCalledMinutes,
        actualMin: actualMinutes,
        actualSeconds: finalSeconds,
        prosthetic: crystalProsthetic ?? undefined,
      });
      await onLogQuickEva({
        zoneKey: 'crystalReef',
        title: 'FLVS Spanish · Call Your Shot EVA',
        detail: `Prosthetic: ${crystalProsthetic ?? 'Selected'} | Called: ${crystalCalledMinutes} min | Actual: ${actualMinutes} min.`,
        boost: ZONE_TELEMETRY_WEIGHTS.crystalReef.dedicatedStudyEva,
      });
      setCrystalCompletionMsg(
        `Called: ${crystalCalledMinutes} min | Actual: ${actualMinutes} min — Chronometer Calibration Logged!`
      );
      onRecordRoutinePass?.('studying');
      if (getQuotaSaverVaultMode()) {
        onSpeakVault?.({
          category: 'call_your_shot_complete',
          playComedyCategories: ['Vocabulary', 'Completion', 'Complements'],
        });
      }
      return;
    }

    setCrystalAwaitingTrapTag(true);
    if (getQuotaSaverVaultMode()) {
      onSpeakVault?.({ category: 'act_clt_trap_check' });
    }
  };

  const handleSelectActCltTrap = async (trap: ActCltTrapTag) => {
    soundEngine.playScannerSweep();
    playStepScanComplete({ sanctumMode });
    logActCltTrap({
      trap,
      prosthetic: crystalProsthetic ?? undefined,
    });
    setCrystalAwaitingTrapTag(false);
    await onLogQuickEva({
      zoneKey: 'crystalReef',
      title: `ACT/CLT Prep · Sensor Trap: ${trap}`,
      detail: `Prosthetic: ${crystalProsthetic ?? 'Selected'} | Sensor Trap Tag: ${trap} (zero score inquiry).`,
      boost: ZONE_TELEMETRY_WEIGHTS.crystalReef.dedicatedStudyEva,
    });
    onRecordRoutinePass?.('studying');
    setCrystalCompletionMsg(
      `Sensor Trap Logged: ${trap} (Prosthetic: ${crystalProsthetic ?? 'Set'}) — Zero Score Pressure.`
    );
    if (getQuotaSaverVaultMode()) {
      onSpeakVault?.({
        category: 'step_confirmations',
        playComedyCategories: ['Focus', 'Complements', 'Completion'],
      });
    }
  };

  const launchQuietFiveMinStudySprint = () => {
    void soundEngine.resumeAudioContext();
    markZoneActivity();
    setStudySprintCheckInOpen(false);
    setStudySprintPausedRemMs(null);
    setStudySprintRemainingSec(300);
    setStudySprintTargetEndMs(Date.now() + 300 * 1000);
    setStudySprintActive(true);
    playAirlockLaunch({ sanctumMode });
    if (getQuotaSaverVaultMode()) {
      onSpeakVault?.({
        category: 'study_sprint_quiet_start',
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Return Toggle Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          data-tour="sector-return-btn"
          type="button"
          onClick={() => {
            soundEngine.playMapBlip();
            onReturnToMap();
          }}
          className="inline-flex min-h-[46px] items-center gap-2.5 rounded-xl border border-cyan-400/60 bg-cyan-500/15 px-5 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-cyan-100 shadow-[0_0_18px_rgba(0,240,255,0.2)] transition-colors hover:bg-cyan-500/25"
        >
          <ArrowLeft className="h-4 w-4 text-cyan-300" />
          <span>&larr; RETURN TO SURFACE OCEAN MAP</span>
        </button>

        <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-slate-300">
          <span className="text-slate-400">DEPTH: {meta.depthLabel}</span>
        </div>
      </div>

      {/* Canonical Sector Dossier HUD Card */}
      <section
        className={`${sanctumMode ? 'hud-panel-sanctum' : 'hud-panel'} overflow-hidden rounded-2xl`}
        style={{
          borderColor: `${dossier.primaryColor}48`,
          boxShadow: `0 0 36px ${dossier.primaryColor}18`,
        }}
      >
        {/* 16:9 Widescreen Visual Header Showcase: Biome Environment + Compendium Zone Divider */}
        <div
          data-tour="sector-env-scan"
          className="relative aspect-video w-full border-b border-slate-700/70 bg-[#070d1b] overflow-hidden"
          style={{
            background: hasActiveVisual
              ? '#070d1b'
              : `radial-gradient(circle at 25% 25%, ${dossier.primaryColor}35 0%, #090F1D 58%, ${dossier.secondaryColor}30 100%)`,
          }}
        >
          {environmentSlides.length > 1 ? (
            <div className="relative h-full w-full">
              {environmentSlides.map((src, idx) => (
                <img
                  key={`${sectorId}_slide_${idx}`}
                  src={src}
                  alt={`${dossier.title} — ${idx === 0 && dividerLocalSrc ? 'Title Sheet' : `View ${idx + 1}`}`}
                  className={`absolute inset-0 h-full w-full object-contain bg-slate-950 transition-opacity duration-700 ${
                    idx === safeSlideIndex ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              ))}
            </div>
          ) : hasActiveVisual ? (
            <CanonImage
              overrideSrc={activeImgSrc}
              driveFileId={activeDriveId}
              alt={`${dossier.title} — Environment Scan`}
              className="h-full w-full object-contain bg-slate-950"
              fallback={null}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center">
              <SectorEmblemBadge
                sectorId={sectorId}
                primaryColor={dossier.primaryColor}
                secondaryColor={dossier.accentColor}
                croppedInsigniaSrc={croppedInsigniaSrc}
                customSrc={emblemCustomSrc}
                driveFileId={emblemDriveId}
                className="h-20 w-20 opacity-95"
              />
              <p
                className="mt-3 font-mono text-xs font-semibold uppercase tracking-widest"
                style={{ color: dossier.primaryColor }}
              >
                Sector Environment Scan Calibrated
              </p>
              <p className="mt-1 max-w-md text-xs text-slate-400">
                {dossier.visualsAndAtmosphere}
              </p>
            </div>
          )}

          {/* Top Bar inside 16:9 Frame: Environment Scan Badge + Carousel Controls + Fullscreen Zoom */}
          <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-center justify-between gap-2 p-4 sm:p-5">
            <div className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-slate-700/90 bg-slate-950/75 px-3 py-1.5 font-mono text-[11px] font-semibold text-cyan-100 backdrop-blur-md">
              <Eye className="h-3.5 w-3.5 text-cyan-300" />
              <span>Environment Scan</span>
              {dividerLocalSrc && safeSlideIndex === 0 && (
                <span className="text-slate-300">· Title Sheet</span>
              )}
              {hasActiveVisual && <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />}
            </div>

            <div className="pointer-events-auto flex items-center gap-2">
              {environmentSlides.length > 1 && (
                <div className="inline-flex items-center gap-1 rounded-full border border-slate-700/90 bg-slate-950/75 p-1 backdrop-blur-md">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setSlideIndex(
                        (prev) => (prev - 1 + environmentSlides.length) % environmentSlides.length
                      );
                    }}
                    aria-label="Previous environment slide"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-slate-300 hover:bg-slate-800 hover:text-white"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setSlideshowPaused((p) => !p);
                    }}
                    aria-label={slideshowPaused ? 'Resume slideshow' : 'Pause slideshow'}
                    className="inline-flex h-8 items-center gap-1 rounded-full px-2 font-mono text-[11px] font-semibold text-cyan-200 hover:bg-slate-800"
                  >
                    {slideshowPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                    <span className="tabular-nums">
                      {safeSlideIndex + 1}/{environmentSlides.length}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setSlideIndex((prev) => (prev + 1) % environmentSlides.length);
                    }}
                    aria-label="Next environment slide"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-slate-300 hover:bg-slate-800 hover:text-white"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}

              {onOpenBioScanReveal && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playSonarPing();
                    const prefix = SECTOR_TO_BOX1_PREFIX[sectorId];
                    const sceneSrc =
                      vaultAssets[`${prefix}_scene_1`] ||
                      activeImgSrc ||
                      vaultAssets[`${prefix}_divider`];
                    const unlockedCreatureSet = new Set(shipState.unlockedCreatureIds ?? []);
                    const zoneCreaturesList = Object.values(box2.creatures)
                      .filter(
                        (c) =>
                          (c.zoneKey === sectorId || c.zoneNumber === dossier.zoneNumber) &&
                          (!c.isSpoilerZypurium || Boolean(shipState.programMasteryComplete || shipState.finaleUnlocked))
                      )
                      .sort((a, b) => a.creatureName.localeCompare(b.creatureName));
                    const targetCreature =
                      zoneCreaturesList.find((c) => !unlockedCreatureSet.has(c.slug)) ??
                      zoneCreaturesList[0] ??
                      null;
                    onOpenBioScanReveal({
                      zoneTitle: dossier.title,
                      biomeImageSrc: sceneSrc,
                      primaryColor: dossier.primaryColor,
                      creature: targetCreature,
                    });
                  }}
                  aria-label="Run Scuba Visor Bio-Scan Reveal"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-emerald-400/75 bg-emerald-950/80 px-3.5 py-1.5 font-mono text-[11px] font-bold text-emerald-100 backdrop-blur-md shadow-[0_0_16px_rgba(16,185,129,0.28)] hover:bg-emerald-900/85"
                >
                  <Radar className="h-3.5 w-3.5 text-emerald-300" />
                  <span>Bio-Scan Reveal</span>
                </button>
              )}

              {hasActiveVisual && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setZoomOpen(true);
                  }}
                  aria-label="Open full-screen artwork zoom"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-slate-700/90 bg-slate-950/75 px-3.5 py-1.5 font-mono text-[11px] font-semibold text-slate-100 backdrop-blur-md hover:border-cyan-400/60 hover:text-white"
                >
                  <Maximize2 className="h-3.5 w-3.5 text-cyan-300" />
                  <span className="hidden sm:inline">Full-Screen View</span>
                </button>
              )}
            </div>
          </div>

          {/* Clickable Slide Indicator Dots (1–4) */}
          {environmentSlides.length > 1 && (
            <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
              <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-slate-700/85 bg-slate-950/75 px-3 py-1.5 backdrop-blur-md">
                {environmentSlides.map((_, idx) => (
                  <button
                    key={`${sectorId}_dot_${idx}`}
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setSlideIndex(idx);
                    }}
                    aria-label={`View slide ${idx + 1} of ${environmentSlides.length}`}
                    className={`h-2.5 rounded-full transition-all ${
                      idx === safeSlideIndex
                        ? 'w-6 bg-cyan-300 shadow-[0_0_8px_rgba(0,240,255,0.75)]'
                        : 'w-2.5 bg-slate-500 hover:bg-slate-300'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Bottom Corner Pills Overlay: Sector Emblem Badge + Title | Telemetry % (zero full-image dark scrim) */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-4 sm:p-5">
            <div className="pointer-events-auto flex items-center gap-3.5 rounded-2xl border border-slate-700/75 bg-slate-950/75 px-3.5 py-2.5 backdrop-blur-md shadow-lg">
              <SectorEmblemBadge
                sectorId={sectorId}
                primaryColor={dossier.primaryColor}
                secondaryColor={dossier.accentColor}
                croppedInsigniaSrc={croppedInsigniaSrc}
                customSrc={emblemCustomSrc}
                driveFileId={emblemDriveId}
                className="h-12 w-12 sm:h-14 sm:w-14 shrink-0"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                  <span style={{ color: dossier.primaryColor }} className="font-bold">
                    {dossier.tierBadge}
                  </span>
                  <span className="text-slate-300">· {meta.tierLabel}</span>
                </div>
                <h1 className="mt-0.5 font-display text-xl font-bold tracking-wide text-slate-50 sm:text-2xl">
                  {dossier.title}
                </h1>
              </div>
            </div>

            <div className="pointer-events-auto rounded-2xl border border-slate-700/75 bg-slate-950/75 px-4 py-2 text-right font-mono backdrop-blur-md shadow-lg">
              <span className="block text-[10px] tracking-wider text-slate-300">
                SECTOR TELEMETRY
              </span>
              <span
                className="text-2xl font-bold tabular-nums sm:text-3xl"
                style={{ color: dossier.primaryColor }}
              >
                {String(zonePct).padStart(2, '0')}%
              </span>
            </div>
          </div>
        </div>

        {/* Zone Progress Strip */}
        <div className="space-y-6 p-6">
          <div>
            <div className="h-3.5 w-full overflow-hidden rounded-md border border-slate-700/80 bg-slate-950/90 p-0.5">
              <div
                className="h-full rounded-[3px] transition-all duration-500"
                style={{
                  width: `${Math.max(0, Math.min(100, zonePctRaw))}%`,
                  background: `linear-gradient(90deg, ${dossier.primaryColor} 0%, ${dossier.accentColor} 100%)`,
                }}
              />
            </div>
          </div>

          {/* Canonical Sector Data Cards (Theme, Visuals/Atmosphere, Tone, Core Missions, Fauna Signatures) */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Theme, Visuals & Tone */}
            <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-950/75 p-5 space-y-4">
              <div className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-wider text-cyan-300">
                <Compass className="h-4 w-4" style={{ color: dossier.primaryColor }} />
                <span>Sector Dossier Profile</span>
              </div>

              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  Theme
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-100">{dossier.theme}</p>
              </div>

              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  {sectorId === 'horizon' ? 'Atmosphere' : 'Visuals'}
                </p>
                <p className="mt-0.5 text-sm leading-relaxed text-slate-300">
                  {dossier.visualsAndAtmosphere}
                </p>
              </div>

              {dossier.emotionalTone && (
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Emotional Tone
                  </p>
                  <p className="mt-0.5 text-sm text-slate-200">{dossier.emotionalTone}</p>
                </div>
              )}

              {/* Sector Bio-Telemetry (Encrypted until compendiumUnlocked === true; zero spoilers) */}
              {dossier.faunaSignatures.length > 0 && (
                <div className="border-t border-slate-800/80 pt-3.5">
                  {!(shipState.compendiumUnlocked && shipState.streakDays >= 7) ? (
                    <>
                      <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-400/90">
                        <Radar className="h-3.5 w-3.5 text-rose-400/90" />
                        <span>[ SECTOR BIO-TELEMETRY // ERR_SIG_404 ]</span>
                      </div>
                      <div className="mt-2 rounded-lg border border-rose-900/60 bg-gradient-to-br from-rose-950/35 via-slate-950/85 to-amber-950/20 px-3 py-2.5 font-mono text-[11px] leading-relaxed space-y-0.5">
                        <p className="text-rose-300/90">
                          &gt;&gt; DEEP-SCAN SONAR ARRAY: OFFLINE
                        </p>
                        <p className="text-amber-300/90">
                          &gt;&gt; ANOMALOUS ACOUSTIC RETURN DETECTED — SIGNAL SCRAMBLED
                        </p>
                        <p className="font-bold text-rose-400/95">
                          &gt;&gt; STATUS: [ ENCRYPTED DATASTREAM // CALIBRATION REQUIRED ]
                        </p>
                      </div>
                    </>
                  ) : (
                    (() => {
                      const unlockedCreatureSet = new Set(shipState.unlockedCreatureIds ?? []);
                      const zoneCreatures = Object.values(box2.creatures).filter(
                        (c) =>
                          c.zoneKey === sectorId &&
                          unlockedCreatureSet.has(c.slug) &&
                          (!c.isSpoilerZypurium || Boolean(shipState.programMasteryComplete || shipState.finaleUnlocked))
                      );
                      const pendingSlotsCount = Math.max(
                        0,
                        dossier.faunaSignatures.length - zoneCreatures.length
                      );
                      return (
                        <>
                          <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-300">
                            <Radar className="h-3.5 w-3.5" style={{ color: dossier.accentColor }} />
                            <span>FAUNA SIGNATURES</span>
                          </div>
                          <div className="mt-2 space-y-2.5">
                            {zoneCreatures.length > 0 && (
                              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                {zoneCreatures.map((c) => (
                                  <div
                                    key={c.slug}
                                    className="overflow-hidden rounded-lg border border-slate-800 bg-slate-900/75"
                                  >
                                    <div className="aspect-video w-full bg-black">
                                      <img
                                        src={c.dataUrl}
                                        alt={c.creatureName}
                                        className="h-full w-full object-cover"
                                      />
                                    </div>
                                    <p className="px-2.5 py-1.5 font-mono text-[11px] font-semibold text-slate-200 truncate">
                                      {c.creatureName}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            )}

                            {pendingSlotsCount > 0 && (
                              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                {Array.from({ length: pendingSlotsCount }).map((_, idx) => (
                                  <div
                                    key={`pending_sig_${idx}`}
                                    className="rounded-lg border border-slate-800 bg-slate-950/90 px-3 py-3 text-center font-mono text-[11px] font-bold tracking-wider text-slate-400 uppercase"
                                  >
                                    UNSCANNED SIGNAL
                                  </div>
                                ))}
                              </div>
                            )}

                            {hasBioScanVideo && onPlayBioScanVideo && (
                              <button
                                type="button"
                                onClick={() => {
                                  soundEngine.playUiClick();
                                  onPlayBioScanVideo();
                                }}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-2.5 py-1 font-mono text-xs font-semibold text-cyan-100 hover:bg-cyan-500/30"
                              >
                                <Film className="h-3.5 w-3.5 text-cyan-300" />
                                <span>Bio-Scan Reveal</span>
                              </button>
                            )}
                          </div>
                        </>
                      );
                    })()
                  )}
                </div>
              )}
            </div>

            {/* Canonical Core Missions + Launch Zone Mission Buttons */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-5 rounded-xl border border-slate-800 bg-slate-950/75 p-5">
              <div>
                <h2 className="font-display text-xs font-bold uppercase tracking-wider text-slate-200">
                  {sectorId === 'horizon' ? 'Active Operations' : 'Core Sector Missions'}
                </h2>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {dossier.coreMissions.map((mission) => (
                    <div
                      key={mission}
                      className="flex items-start gap-2 rounded-lg border border-slate-800/90 bg-slate-900/70 px-3 py-2 text-xs text-slate-200"
                    >
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: dossier.primaryColor }}
                      />
                      <span>{mission}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  Launch Zone Mission
                </h3>
                <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {meta.linkedProtocols.map((pid) => {
                    const p = PROTOCOLS[pid];
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => {
                          soundEngine.playSonarPing();
                          onLaunchProtocol(pid);
                        }}
                        className="flex min-h-[54px] items-center justify-between gap-3 rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-3 text-left transition-colors hover:border-cyan-400/65 hover:bg-slate-800/90"
                      >
                        <div>
                          <span
                            className="font-mono text-[11px] font-bold"
                            style={{ color: dossier.primaryColor }}
                          >
                            {p.codeName}
                          </span>
                          <p className="text-sm font-semibold text-slate-100">{p.shortName}</p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-cyan-300" />
                      </button>
                    );
                  })}

                  {sectorId === 'tidecallersSanctum' && (
                    <button
                      type="button"
                      onClick={onEnterSanctum}
                      className="flex min-h-[54px] items-center justify-between gap-3 rounded-xl border border-emerald-400/50 bg-emerald-500/15 px-4 py-3 text-left text-emerald-100 transition-colors hover:bg-emerald-500/25"
                    >
                      <div>
                        <span className="font-mono text-[11px] font-bold text-emerald-300">
                          SANCTUM MODE
                        </span>
                        <p className="text-sm font-semibold">Launch Sanctum Resonance Grounding</p>
                      </div>
                      <Waves className="h-4 w-4 shrink-0 text-emerald-300" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {sectorId === 'horizon' && (
            <div className="rounded-xl border border-cyan-500/35 bg-slate-950/80 p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-300">
                    S.S. HORIZON COMMAND COMMS
                  </p>
                  <h3 className="font-display text-sm sm:text-base font-bold uppercase tracking-wider text-white">
                    Ship Transmission Logs
                  </h3>
                </div>
                {onOpenTransmissions && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playSonarPing();
                      onOpenTransmissions();
                    }}
                    className="inline-flex items-center gap-2 rounded-lg border border-cyan-400/60 bg-cyan-500/15 px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/25"
                  >
                    <Radar className="h-3.5 w-3.5 text-cyan-300" />
                    <span>Open Ship Transmissions</span>
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 text-xs font-mono">
                <div className="rounded-lg border border-slate-800 bg-slate-900/75 px-3 py-2 text-cyan-200">
                  TX 00 · Crash &amp; Awakening [ACTIVE]
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900/75 px-3 py-2 text-slate-300">
                  TX 01–03 · Upgrade &amp; Relic Relays
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-900/75 px-3 py-2 text-slate-300">
                  Channels Unlocked: {Math.max(1, shipState.unlockedTransmissions)} / 9
                </div>
              </div>
            </div>
          )}

          {sectorId === 'horizon' && hasOpeningVideo && onPlayOpeningVideo && (
            <div className="rounded-xl border border-cyan-500/40 bg-gradient-to-br from-[#041824] via-slate-950/90 to-[#061421] p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-4">
              <div className="w-full sm:w-56 aspect-video rounded-lg overflow-hidden border border-cyan-400/45 bg-black shrink-0 relative">
                {vaultAssets.transmission_00 || vaultAssets.ss_horizon_exterior ? (
                  <img
                    src={vaultAssets.transmission_00 ?? vaultAssets.ss_horizon_exterior}
                    alt="Transmission 00: S.S. Horizon Crash & Awakening"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#031018]">
                    <Film className="w-8 h-8 text-[#5CE1E6]/80" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0 text-center sm:text-left">
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#5CE1E6]">
                  Opening Sequence Archive · Ready
                </p>
                <h3 className="font-display text-base sm:text-lg font-bold text-white uppercase tracking-wide mt-0.5">
                  Transmission 00: S.S. Horizon Crash &amp; Awakening
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Replay the full-screen Aurelia Blue arrival cutscene and emergency orbital splashdown log at any time.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onPlayOpeningVideo();
                }}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-gradient-to-r from-[#0891B2] to-[#00B8D4] hover:from-[#06B6D4] hover:to-[#22D3EE] border border-[#5CE1E6] text-slate-950 font-mono text-xs font-bold uppercase tracking-[0.16em] flex items-center justify-center gap-2 shadow-[0_0_22px_rgba(92,225,230,0.38)] shrink-0 transition-all"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>PLAY OPENING TRANSMISSION</span>
              </button>
            </div>
          )}

          {sectorId === 'horizon' && onUpdatePillRefill && (
            <div data-tour="sector-special-tool">
              <PillRefillSheet
                loadout={shipState.pillLoadout}
                progress={shipState.pillRefillProgress}
                onUpdateProgress={onUpdatePillRefill}
              />
            </div>
          )}

          {/* Sector-Embedded Dual-Input Checklists (2-way synced with My Lists & Blue Voice) */}
          {onUpdateList && (() => {
            const allLists = ensureBuiltInLists(shipState.userLists);
            const sectorDefs = BUILT_IN_LIST_DEFS.filter(
              (d) => d.sectorId === sectorId || d.visibleSectorIds?.includes(sectorId)
            );
            if (sectorDefs.length === 0) return null;
            return (
              <div
                className={
                  sectorDefs.length > 1
                    ? 'grid grid-cols-1 gap-4 lg:grid-cols-2'
                    : 'space-y-4'
                }
              >
                {sectorDefs.map((def) => {
                  const listObj = allLists.find((l) => l.id === def.id);
                  if (!listObj) return null;
                  return (
                    <SectorListWidget
                      key={def.id}
                      list={listObj}
                      subtitle={def.subtitle}
                      placeholder={def.placeholder}
                      accentColor={dossier.primaryColor}
                      onChangeList={onUpdateList}
                    />
                  );
                })}
              </div>
            );
          })()}

          {/* Shipyard Sector: "Call Your Shot" Chore Chronometer Widget */}
          {sectorId === 'shipyardSector' && (
            <div
              data-tour="sector-special-tool"
              className="rounded-xl border border-amber-400/45 bg-gradient-to-br from-slate-950/90 via-[#0d1626] to-slate-950/90 p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-amber-300">
                    Shipyard Chronometer Calibration · Zero-Penalty Target
                  </p>
                  <h3 className="font-display text-base font-bold uppercase tracking-wide text-white">
                    Call Your Shot — Habitat Maintenance
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    onSpeakVault?.({ category: 'call_your_shot_prompt' });
                  }}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-cyan-400/45 bg-cyan-500/15 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/25"
                >
                  <Volume2 className="h-3.5 w-3.5 text-cyan-300" />
                  <span>Prompt Shot</span>
                </button>
              </div>

              <div className="space-y-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-300">
                  1. Select Chore Mission
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {SHIPYARD_CHORE_OPTIONS.map((opt) => {
                    const active = shipyardChore === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={shipyardTimerRunning}
                        onClick={() => {
                          soundEngine.playUiClick();
                          setShipyardChore(opt);
                        }}
                        className={`min-h-[42px] rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-all ${
                          active
                            ? 'border-amber-300 bg-amber-500/20 text-amber-100 shadow-[0_0_14px_rgba(251,191,36,0.2)]'
                            : 'border-slate-700 bg-slate-900/80 text-slate-300 hover:border-slate-500'
                        } disabled:opacity-60`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-300">
                  2. Call Your Estimated Minutes
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {[10, 15, 20, 30, 45].map((mins) => {
                    const active = shipyardCalledMinutes === mins && !shipyardCustomMin;
                    return (
                      <button
                        key={mins}
                        type="button"
                        disabled={shipyardTimerRunning}
                        onClick={() => {
                          soundEngine.playUiClick();
                          setShipyardCalledMinutes(mins);
                          setShipyardCustomMin('');
                        }}
                        className={`min-h-[40px] rounded-lg border px-3.5 font-mono text-xs font-bold transition-all ${
                          active
                            ? 'border-cyan-300 bg-cyan-500/25 text-cyan-100'
                            : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-400/50'
                        } disabled:opacity-60`}
                      >
                        {mins}m
                      </button>
                    );
                  })}
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={1}
                      max={180}
                      disabled={shipyardTimerRunning}
                      value={shipyardCustomMin}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setShipyardCustomMin(raw);
                        const parsed = Number.parseInt(raw, 10);
                        if (Number.isFinite(parsed) && parsed > 0) {
                          setShipyardCalledMinutes(Math.min(180, parsed));
                        }
                      }}
                      placeholder="Custom"
                      aria-label="Custom estimated minutes"
                      className="min-h-[40px] w-24 rounded-lg border border-slate-700 bg-slate-900 px-2.5 font-mono text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-cyan-400 disabled:opacity-60"
                    />
                    <span className="font-mono text-[11px] text-slate-400">min</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/80 p-3.5">
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-cyan-300" />
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      Called: {shipyardCalledMinutes} min {sanctumMode ? '· Sanctum Paused' : ''}
                    </p>
                    <p className="font-mono text-xl font-bold text-white tabular-nums">
                      {formatChronometerClock(shipyardElapsedSec)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!shipyardTimerRunning ? (
                    <button
                      type="button"
                      onClick={handleStartShipyardShot}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-cyan-400/70 bg-cyan-500/20 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/30"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>Start Called Shot</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => void handleCompleteShipyardShot()}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-emerald-400/70 bg-emerald-500/20 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-emerald-100 hover:bg-emerald-500/30"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Complete &amp; Verify 100% Quality Gate</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playUiClick();
                          setShipyardTimerRunning(false);
                          setShipyardStartMs(null);
                          setShipyardAccumulatedSec(0);
                          setShipyardElapsedSec(0);
                        }}
                        aria-label="Reset chore timer"
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-xs text-slate-300 hover:border-slate-500"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {shipyardCompletionBanner && (
                <div className="rounded-xl border border-emerald-400/50 bg-emerald-950/35 px-4 py-3 text-xs text-emerald-100">
                  <p className="font-mono font-bold text-emerald-300">
                    Called: {shipyardCompletionBanner.calledMinutes} min | Actual:{' '}
                    {shipyardCompletionBanner.actualMinutes} min — Chronometer Calibration Logged!
                  </p>
                  <p className="mt-1 text-slate-300">
                    Task: {shipyardCompletionBanner.task}.{' '}
                    {shipyardCompletionBanner.withinTarget
                      ? 'Sharp time calibration within 5 minutes — clean Shipyard execution.'
                      : 'Calibration data saved with zero penalty — every timing check sharpens your internal clock.'}
                  </p>
                </div>
              )}

              {/* Shipyard Stage 0 Body-Doubling Co-Pilot (Cleaning Bedroom & Laundry) */}
              {(() => {
                const blueprint = STAGE0_COPILOT_SCRIPTS[shipyardActiveRoutine];
                const routineStage = shipState.targetRoutineStages?.[shipyardActiveRoutine] ?? 1;
                const { currentClock, targetWindowClock } = formatCalmWindowSummary(
                  zoneSessionStartedAtMs,
                  TARGET_ROUTINE_LABELS[shipyardActiveRoutine].targetWindowMinutes
                );
                void calmClockNowMs;

                return (
                  <div className="mt-4 border-t border-slate-800/90 pt-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md border border-cyan-400/50 bg-cyan-500/15 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-200">
                          Stage {routineStage} · {blueprint.label}
                        </span>
                        <span className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-[10px] tabular-nums text-teal-200">
                          🕒 Current Clock: {currentClock} | 🎯 Window: {targetWindowClock}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          playCanonSonarPing({ sanctumMode });
                          markZoneActivity();
                          setShipyardCoPilotExpanded(true);
                          setZoneTwoMinStarterVisible(true);
                          onHelpShiftToStage0?.(shipyardActiveRoutine);
                          if (getQuotaSaverVaultMode()) {
                            onSpeakVault?.({ category: 'help_copilot_engage' });
                          }
                        }}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-3 py-1.5 text-xs font-bold text-cyan-100 hover:bg-cyan-500/30"
                      >
                        <HelpCircle className="h-3.5 w-3.5 text-cyan-300" />
                        <span>🛟 Ask Blue: Walk Me Through This</span>
                      </button>
                    </div>

                    {zoneStallPromptVisible && (
                      <div className="rounded-xl border border-cyan-400/55 bg-slate-950/90 p-3.5 space-y-2.5">
                        <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                          ⏳ Calm Sonar Check-In · Timer Rolling
                        </p>
                        <p className="text-xs text-slate-200">
                          Shipyard bay has been quiet—zero streak penalty. Want Blue to walk through Piece 1 together, shrink it to a 2-minute starter, or snooze while you work offline?
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              playCanonSonarPing({ sanctumMode });
                              markZoneActivity();
                              setShipyardCoPilotExpanded(true);
                              setZoneTwoMinStarterVisible(true);
                              onHelpShiftToStage0?.(shipyardActiveRoutine);
                              if (getQuotaSaverVaultMode()) {
                                onSpeakVault?.({ category: 'help_copilot_engage' });
                              }
                            }}
                            className="min-h-[36px] rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-3 text-xs font-bold text-cyan-100 hover:bg-cyan-500/30"
                          >
                            🤝 Yes — Walk Me Through Piece 1 (Co-Pilot)
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              playCanonSonarPing({ sanctumMode });
                              markZoneActivity();
                              setShipyardCoPilotExpanded(true);
                              setZoneTwoMinStarterVisible(true);
                              if (getQuotaSaverVaultMode()) {
                                onSpeakVault?.({ category: 'stall_shrink_2m' });
                              }
                            }}
                            className="min-h-[36px] rounded-lg border border-teal-400/60 bg-teal-500/20 px-3 text-xs font-bold text-teal-100 hover:bg-teal-500/30"
                          >
                            🧩 Shrink It to a 2-Minute Starter
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playUiClick();
                              setZoneStallSnoozedUntilMs(Date.now() + 10 * 60 * 1000);
                              markZoneActivity();
                              if (getQuotaSaverVaultMode()) {
                                onSpeakVault?.({ category: 'stall_snooze_ack' });
                              }
                            }}
                            className="min-h-[36px] rounded-lg border border-slate-600 bg-slate-900 px-3 text-xs font-semibold text-slate-200 hover:border-slate-400"
                          >
                            👍 I&apos;m Working Offline — Snooze Check-In (10m)
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                      {(['bedroom', 'laundry'] as const).map((rId) => (
                        <button
                          key={rId}
                          type="button"
                          onClick={() => {
                            soundEngine.playUiClick();
                            markZoneActivity();
                            setShipyardActiveRoutine(rId);
                            setShipyardCoPilotExpanded(true);
                          }}
                          className={`min-h-[36px] rounded-lg border px-3 py-1.5 font-mono text-[11px] font-bold uppercase ${
                            shipyardActiveRoutine === rId && shipyardCoPilotExpanded
                              ? 'border-cyan-300 bg-cyan-500/25 text-cyan-100'
                              : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-400/50'
                          }`}
                        >
                          {rId === 'bedroom' ? '🛏️ Cleaning Bedroom Co-Pilot' : '🧺 Laundry Co-Pilot'}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setShipyardCoPilotExpanded((prev) => !prev)}
                        className="ml-auto rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-[10px] uppercase text-slate-300 hover:text-white"
                      >
                        {shipyardCoPilotExpanded ? 'Collapse Co-Pilot' : 'Open Co-Pilot'}
                      </button>
                    </div>

                    {shipyardCoPilotExpanded && (
                      <div className="rounded-xl border border-cyan-400/35 bg-slate-950/80 p-4 space-y-3">
                        {zoneTwoMinStarterVisible && (
                          <div className="rounded-lg border border-teal-400/50 bg-teal-950/30 p-3 text-xs text-teal-100">
                            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-teal-300">
                              🧩 2-Minute Micro-Starter
                            </p>
                            <p className="mt-1 leading-relaxed">{blueprint.twoMinStarterInstruction}</p>
                          </div>
                        )}

                        {shipyardAbAck && (
                          <div className="rounded-lg border border-cyan-400/45 bg-cyan-950/30 px-3 py-2 text-xs text-cyan-100">
                            <span className="font-mono font-bold text-cyan-300 mr-1.5">🧭 Route Locked:</span>
                            {shipyardAbAck}
                          </div>
                        )}

                        <div className="space-y-2.5">
                          {blueprint.steps.map((st) => {
                            const checked = Boolean(shipyardCheckedSteps[st.id]);
                            return (
                              <div
                                key={st.id}
                                className={`rounded-lg border p-3 space-y-2 transition-colors ${
                                  checked
                                    ? 'border-emerald-400/45 bg-emerald-950/20'
                                    : 'border-slate-800 bg-slate-900/75'
                                }`}
                              >
                                <label className="flex cursor-pointer items-start gap-2.5">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={(e) => {
                                      playStepScanComplete({ sanctumMode });
                                      markZoneActivity();
                                      setShipyardCheckedSteps((prev) => ({
                                        ...prev,
                                        [st.id]: e.target.checked,
                                      }));
                                    }}
                                    className="mt-0.5 h-4 w-4 rounded border-slate-600 bg-slate-900 accent-cyan-400"
                                  />
                                  <div>
                                    <p className="font-mono text-[11px] font-bold text-cyan-200">
                                      {st.title}
                                    </p>
                                    <p className="text-xs text-slate-300 leading-relaxed">
                                      {st.instruction}
                                    </p>
                                  </div>
                                </label>

                                {st.abChoice && (
                                  <div className="pl-6 space-y-1.5 pt-1">
                                    <p className="text-xs font-semibold text-amber-200">
                                      {st.abChoice.prompt}
                                    </p>
                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                      {(['A', 'B'] as const).map((side) => {
                                        const opt =
                                          side === 'A' ? st.abChoice!.optionA : st.abChoice!.optionB;
                                        const picked = shipyardAbSelections[st.abChoice!.id] === side;
                                        return (
                                          <button
                                            key={side}
                                            type="button"
                                            onClick={() => {
                                              playCanonSonarPing({ sanctumMode });
                                              markZoneActivity();
                                              setShipyardAbSelections((prev) => ({
                                                ...prev,
                                                [st.abChoice!.id]: side,
                                              }));
                                              setShipyardAbAck(opt.ackLine);
                                              if (getQuotaSaverVaultMode()) {
                                                onSpeakVault?.({ category: 'stage0_ab_choices' });
                                              }
                                            }}
                                            className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-left text-xs font-semibold ${
                                              picked
                                                ? 'border-cyan-300 bg-cyan-500/25 text-cyan-50'
                                                : 'border-slate-700 bg-slate-950 text-slate-200 hover:border-cyan-400/50'
                                            }`}
                                          >
                                            {opt.label}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={async () => {
                              playStepScanComplete({ sanctumMode });
                              markZoneActivity();
                              onRecordRoutinePass?.(shipyardActiveRoutine);
                              await onLogQuickEva({
                                zoneKey: 'shipyardSector',
                                title: `${blueprint.label} · Co-Pilot Clean Finish`,
                                detail: 'Completed with Stage 0 Body-Doubling Co-Pilot & 100% Quality Gate.',
                                boost:
                                  shipyardActiveRoutine === 'laundry'
                                    ? ZONE_TELEMETRY_WEIGHTS.shipyardSector.majorChoreSequencing
                                    : ZONE_TELEMETRY_WEIGHTS.shipyardSector.quickRoomTrashSpeedrun,
                              });
                              if (getQuotaSaverVaultMode()) {
                                onSpeakVault?.({
                                  category: 'call_your_shot_complete',
                                  playComedyCategories: ['Chores', 'Completion', 'Celebrations'],
                                });
                              }
                            }}
                            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-emerald-400/70 bg-emerald-500/20 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-emerald-100 hover:bg-emerald-500/30"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Complete &amp; Log Quality Pass</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          )}

          {/* Crystal Reef Sector: Pre-EVA Prosthetic Gear Check + Spanish Call Your Shot + ACT/CLT Sensor Trap Tag */}
          {sectorId === 'crystalReef' && (
            <div
              data-tour="sector-special-tool"
              className="rounded-xl border border-sky-400/45 bg-gradient-to-br from-slate-950/90 via-[#07182b] to-slate-950/90 p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-sky-300">
                    Crystal Reef Academic EVA · Stage {shipState.targetRoutineStages?.studying ?? 1} Study Deck &amp; Quiet 5-Min Sprints
                  </p>
                  <h3 className="font-display text-base font-bold uppercase tracking-wide text-white">
                    Academic EVA Calibration Deck
                  </h3>
                  {(() => {
                    const { currentClock, targetWindowClock } = formatCalmWindowSummary(
                      zoneSessionStartedAtMs,
                      TARGET_ROUTINE_LABELS.studying.targetWindowMinutes
                    );
                    void calmClockNowMs;
                    return (
                      <p className="mt-1 font-mono text-[10px] tabular-nums text-teal-200">
                        🕒 Current Clock: {currentClock} | 🎯 Target Window: {targetWindowClock}
                      </p>
                    );
                  })()}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playCanonSonarPing({ sanctumMode });
                      markZoneActivity();
                      setCrystalCoPilotExpanded(true);
                      setZoneTwoMinStarterVisible(true);
                      onHelpShiftToStage0?.('studying');
                      if (getQuotaSaverVaultMode()) {
                        onSpeakVault?.({ category: 'help_copilot_engage' });
                      }
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-3 py-1.5 text-xs font-bold text-cyan-100 hover:bg-cyan-500/30"
                  >
                    <HelpCircle className="h-3.5 w-3.5 text-cyan-300" />
                    <span>🛟 Ask Blue: Walk Me Through This</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      markZoneActivity();
                      onSpeakVault?.({ category: 'prosthetic_gear_check' });
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-sky-400/45 bg-sky-500/15 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-sky-100 hover:bg-sky-500/25"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-sky-300" />
                    <span>Gear Check Cue</span>
                  </button>
                </div>
              </div>

              {zoneStallPromptVisible && (
                <div className="rounded-xl border border-cyan-400/55 bg-slate-950/90 p-3.5 space-y-2.5">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                    ⏳ Calm Study Initiation Check-In · Timer Rolling
                  </p>
                  <p className="text-xs text-slate-200">
                    Desk sensors noticed you haven&apos;t launched yet—zero stress and zero streak penalty. Want Blue to walk through Piece 1 together, shrink it to a 2-minute starter, or snooze so you can work offline?
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        playCanonSonarPing({ sanctumMode });
                        markZoneActivity();
                        setCrystalCoPilotExpanded(true);
                        setZoneTwoMinStarterVisible(true);
                        onHelpShiftToStage0?.('studying');
                        if (getQuotaSaverVaultMode()) {
                          onSpeakVault?.({ category: 'help_copilot_engage' });
                        }
                      }}
                      className="min-h-[36px] rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-3 text-xs font-bold text-cyan-100 hover:bg-cyan-500/30"
                    >
                      🤝 Yes — Walk Me Through Piece 1 (Co-Pilot)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playCanonSonarPing({ sanctumMode });
                        markZoneActivity();
                        setCrystalCoPilotExpanded(true);
                        setZoneTwoMinStarterVisible(true);
                        if (getQuotaSaverVaultMode()) {
                          onSpeakVault?.({ category: 'stall_shrink_2m' });
                        }
                      }}
                      className="min-h-[36px] rounded-lg border border-teal-400/60 bg-teal-500/20 px-3 text-xs font-bold text-teal-100 hover:bg-teal-500/30"
                    >
                      🧩 Shrink It to a 2-Minute Starter
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        setZoneStallSnoozedUntilMs(Date.now() + 10 * 60 * 1000);
                        markZoneActivity();
                        if (getQuotaSaverVaultMode()) {
                          onSpeakVault?.({ category: 'stall_snooze_ack' });
                        }
                      }}
                      className="min-h-[36px] rounded-lg border border-slate-600 bg-slate-900 px-3 text-xs font-semibold text-slate-200 hover:border-slate-400"
                    >
                      👍 I&apos;m Working Offline — Snooze Check-In (10m)
                    </button>
                  </div>
                </div>
              )}

              {/* Stage 0 Study Co-Pilot & Quiet 5-Minute Study Sprint Deck */}
              <div className="rounded-xl border border-cyan-400/35 bg-slate-950/75 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                      Stage 0 Co-Pilot · Quiet 5-Minute Study Sprints ({studySprintCompletedCount} logged)
                    </p>
                    <p className="text-xs text-slate-300">
                      Blue speaks once to launch your choice, stays 100% radio silent during focus, and chimes calmly at 5 minutes.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCrystalCoPilotExpanded((prev) => !prev)}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-[10px] uppercase text-slate-300 hover:text-white"
                  >
                    {crystalCoPilotExpanded ? 'Hide Sprint Co-Pilot' : 'Open Sprint Co-Pilot'}
                  </button>
                </div>

                {zoneTwoMinStarterVisible && (
                  <div className="rounded-lg border border-teal-400/50 bg-teal-950/30 p-3 text-xs text-teal-100">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-teal-300">
                      🧩 2-Minute Micro-Starter
                    </p>
                    <p className="mt-1 leading-relaxed">
                      {STAGE0_COPILOT_SCRIPTS.studying.twoMinStarterInstruction}
                    </p>
                  </div>
                )}

                {crystalCoPilotExpanded && (
                  <div className="space-y-3 pt-1">
                    <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-800 bg-slate-900/75 px-3 py-2 text-xs text-slate-200">
                      <input
                        type="checkbox"
                        checked={crystalDeskCleared}
                        onChange={(e) => {
                          soundEngine.playUiClick();
                          markZoneActivity();
                          setCrystalDeskCleared(e.target.checked);
                        }}
                        className="h-4 w-4 accent-cyan-400"
                      />
                      <span>
                        Step 1 · Desk elbow space cleared + physical prosthetic picked below
                      </span>
                    </label>

                    {(() => {
                      const studyAb = STAGE0_COPILOT_SCRIPTS.studying.steps.find((s) =>
                        Boolean(s.abChoice)
                      )?.abChoice;
                      if (!studyAb) return null;
                      return (
                        <div className="space-y-1.5 rounded-lg border border-slate-800 bg-slate-900/75 p-3">
                          <p className="text-xs font-semibold text-amber-200">{studyAb.prompt}</p>
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {(['A', 'B'] as const).map((side) => {
                              const opt = side === 'A' ? studyAb.optionA : studyAb.optionB;
                              const picked = crystalAbSelections[studyAb.id] === side;
                              return (
                                <button
                                  key={side}
                                  type="button"
                                  onClick={() => {
                                    playCanonSonarPing({ sanctumMode });
                                    markZoneActivity();
                                    setCrystalAbSelections((prev) => ({
                                      ...prev,
                                      [studyAb.id]: side,
                                    }));
                                    setCrystalAbAck(opt.ackLine);
                                    if (getQuotaSaverVaultMode()) {
                                      onSpeakVault?.({ category: 'stage0_ab_choices' });
                                    }
                                  }}
                                  className={`min-h-[40px] rounded-lg border px-3 py-2 text-left text-xs font-semibold ${
                                    picked
                                      ? 'border-cyan-300 bg-cyan-500/25 text-cyan-50'
                                      : 'border-slate-700 bg-slate-950 text-slate-200 hover:border-cyan-400/50'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>
                          {crystalAbAck && (
                            <p className="text-[11px] text-cyan-200 pt-1">🧭 {crystalAbAck}</p>
                          )}
                        </div>
                      );
                    })()}

                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-900/80 p-3">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                          {studySprintActive
                            ? '🤫 Blue Radio Silent During Sprint'
                            : 'Ready for Quiet 5-Min Block'}
                          {sanctumMode ? ' · Sanctum Paused' : ''}
                        </p>
                        <p className="font-mono text-lg font-bold text-white tabular-nums">
                          {formatChronometerClock(studySprintRemainingSec)}
                        </p>
                      </div>
                      {!studySprintActive ? (
                        <button
                          type="button"
                          onClick={launchQuietFiveMinStudySprint}
                          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-cyan-400/70 bg-cyan-500/20 px-4 font-mono text-xs font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/30"
                        >
                          <Play className="h-3.5 w-3.5 fill-current" />
                          <span>Launch Quiet 5-Min Study Sprint</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playUiClick();
                            setStudySprintActive(false);
                            setStudySprintTargetEndMs(null);
                            setStudySprintPausedRemMs(null);
                            setStudySprintRemainingSec(300);
                          }}
                          className="min-h-[38px] rounded-lg border border-slate-700 bg-slate-950 px-3 font-mono text-xs text-slate-300 hover:text-white"
                        >
                          Pause / Stop Sprint
                        </button>
                      )}
                    </div>

                    {studySprintCheckInOpen && (
                      <div className="rounded-lg border border-emerald-400/55 bg-emerald-950/30 p-3 space-y-2">
                        <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                          ✅ 5-Minute Study Sprint Complete — Calm Check-In
                        </p>
                        <p className="text-xs text-slate-200">
                          Nice steady sprint! Ready to roll one more quiet 5-minute sprint or finish cleanly?
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={launchQuietFiveMinStudySprint}
                            className="min-h-[36px] rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-3 font-mono text-xs font-bold text-cyan-100 hover:bg-cyan-500/30"
                          >
                            🔁 Another 5-Min Quiet Sprint
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              playStepScanComplete({ sanctumMode });
                              setStudySprintCheckInOpen(false);
                              markZoneActivity();
                              onRecordRoutinePass?.('studying');
                              await onLogQuickEva({
                                zoneKey: 'crystalReef',
                                title: 'Crystal Reef · Quiet 5-Min Study Sprint',
                                detail: `Completed ${studySprintCompletedCount} calm 5-minute sprint(s)${crystalProsthetic ? ` with ${crystalProsthetic}` : ''}.`,
                                boost: ZONE_TELEMETRY_WEIGHTS.crystalReef.dedicatedStudyEva,
                              });
                              setCrystalCompletionMsg(
                                'Quiet 5-Min Study Sprint wrapped cleanly — Quality Pass recorded!'
                              );
                              if (getQuotaSaverVaultMode()) {
                                onSpeakVault?.({
                                  category: 'call_your_shot_complete',
                                  playComedyCategories: ['Focus', 'Completion', 'Complements'],
                                });
                              }
                            }}
                            className="min-h-[36px] rounded-lg border border-emerald-400/70 bg-emerald-500/20 px-3 font-mono text-xs font-bold text-emerald-100 hover:bg-emerald-500/30"
                          >
                            ✅ Wrap &amp; Log Quality Pass
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={crystalEvaRunning || crystalAwaitingTrapTag}
                  onClick={() => {
                    soundEngine.playUiClick();
                    setCrystalMode('flvs_spanish');
                    setCrystalCompletionMsg(null);
                  }}
                  className={`min-h-[40px] rounded-lg border px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider transition-all ${
                    crystalMode === 'flvs_spanish'
                      ? 'border-cyan-300 bg-cyan-500/20 text-cyan-100'
                      : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                  } disabled:opacity-60`}
                >
                  FLVS Spanish (Untimed · Call Your Shot)
                </button>
                <button
                  type="button"
                  disabled={crystalEvaRunning || crystalAwaitingTrapTag}
                  onClick={() => {
                    soundEngine.playUiClick();
                    setCrystalMode('act_clt_prep');
                    setCrystalCompletionMsg(null);
                  }}
                  className={`min-h-[40px] rounded-lg border px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider transition-all ${
                    crystalMode === 'act_clt_prep'
                      ? 'border-fuchsia-300 bg-fuchsia-500/20 text-fuchsia-100'
                      : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
                  } disabled:opacity-60`}
                >
                  ACT / CLT Prep (Prosthetic + Trap Tag)
                </button>
              </div>

              <div className="space-y-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-300">
                  1. Required Pre-EVA Desk Prosthetic (Select 1 before breaching)
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {CRYSTAL_PROSTHETICS.map((item) => {
                    const active = crystalProsthetic === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={crystalEvaRunning || crystalAwaitingTrapTag}
                        onClick={() => {
                          soundEngine.playUiClick();
                          setCrystalProsthetic(item.id);
                        }}
                        className={`min-h-[44px] rounded-lg border px-3 py-2 text-xs font-bold transition-all ${
                          active
                            ? 'border-sky-300 bg-sky-500/25 text-white shadow-[0_0_14px_rgba(56,189,248,0.28)]'
                            : 'border-slate-700 bg-slate-900/80 text-slate-300 hover:border-sky-400/50'
                        } disabled:opacity-60`}
                      >
                        <span>{item.emoji} {item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {crystalMode === 'flvs_spanish' && (
                <div className="space-y-2">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-slate-300">
                    2. Call Your Shot — Estimated Spanish Block Minutes
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {[10, 15, 20, 30, 45].map((mins) => {
                      const active = crystalCalledMinutes === mins && !crystalCustomMin;
                      return (
                        <button
                          key={mins}
                          type="button"
                          disabled={crystalEvaRunning}
                          onClick={() => {
                            soundEngine.playUiClick();
                            setCrystalCalledMinutes(mins);
                            setCrystalCustomMin('');
                          }}
                          className={`min-h-[38px] rounded-lg border px-3 font-mono text-xs font-bold ${
                            active
                              ? 'border-cyan-300 bg-cyan-500/25 text-cyan-100'
                              : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-400/50'
                          } disabled:opacity-60`}
                        >
                          {mins}m
                        </button>
                      );
                    })}
                    <input
                      type="number"
                      min={1}
                      max={180}
                      disabled={crystalEvaRunning}
                      value={crystalCustomMin}
                      onChange={(e) => {
                        const raw = e.target.value;
                        setCrystalCustomMin(raw);
                        const parsed = Number.parseInt(raw, 10);
                        if (Number.isFinite(parsed) && parsed > 0) {
                          setCrystalCalledMinutes(Math.min(180, parsed));
                        }
                      }}
                      placeholder="Custom min"
                      aria-label="Custom Spanish estimated minutes"
                      className="min-h-[38px] w-28 rounded-lg border border-slate-700 bg-slate-900 px-2.5 font-mono text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-cyan-400 disabled:opacity-60"
                    />
                  </div>
                </div>
              )}

              {!crystalAwaitingTrapTag && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/80 p-3.5">
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-sky-300" />
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                        {crystalProsthetic ? `Gear: ${crystalProsthetic}` : 'Select a Desk Prosthetic to unlock'}
                        {sanctumMode ? ' · Sanctum Paused' : ''}
                      </p>
                      <p className="font-mono text-xl font-bold text-white tabular-nums">
                        {formatChronometerClock(crystalElapsedSec)}
                      </p>
                    </div>
                  </div>

                  {!crystalEvaRunning ? (
                    <button
                      type="button"
                      disabled={!crystalProsthetic}
                      onClick={handleBreachCrystalReefEva}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-sky-400/70 bg-sky-500/20 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-sky-100 hover:bg-sky-500/30 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>Breach Crystal Reef EVA</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleFinishCrystalReefEva()}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-emerald-400/70 bg-emerald-500/20 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-emerald-100 hover:bg-emerald-500/30"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Complete EVA Block</span>
                    </button>
                  )}
                </div>
              )}

              {crystalAwaitingTrapTag && (
                <div className="rounded-xl border border-fuchsia-400/50 bg-fuchsia-950/30 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-xs font-bold uppercase tracking-wider text-fuchsia-200">
                      Post-EVA Sensor Trap Tag (No Score Needed — Tag Friction Only)
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        onSpeakVault?.({ category: 'act_clt_trap_check' });
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-fuchsia-400/40 bg-fuchsia-500/15 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-fuchsia-100"
                    >
                      <Volume2 className="h-3 w-3" />
                      <span>Replay Cue</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => void handleSelectActCltTrap('Thruster Rush')}
                      className="min-h-[46px] rounded-lg border border-amber-400/60 bg-amber-500/15 px-3 py-2 text-xs font-bold text-amber-100 hover:bg-amber-500/25"
                    >
                      ⚡ Thruster Rush (Moved Past 3s Brake)
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleSelectActCltTrap('Visual Fog')}
                      className="min-h-[46px] rounded-lg border border-sky-400/60 bg-sky-500/15 px-3 py-2 text-xs font-bold text-sky-100 hover:bg-sky-500/25"
                    >
                      🌫️ Visual Fog (Text Crowding)
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleSelectActCltTrap('Clear Navigation')}
                      className="min-h-[46px] rounded-lg border border-emerald-400/60 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-100 hover:bg-emerald-500/25"
                    >
                      ✅ Clear Navigation (No Traps)
                    </button>
                  </div>
                </div>
              )}

              {crystalCompletionMsg && (
                <div className="rounded-xl border border-emerald-400/50 bg-emerald-950/35 px-4 py-3 font-mono text-xs font-bold text-emerald-200">
                  {crystalCompletionMsg}
                </div>
              )}

              {/* Module 5: Alien Terminal Decryption (Parent EVA Databank Passage) */}
              <div className="rounded-xl border border-cyan-400/40 bg-slate-950/75 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300">
                      Module 5 · Parent EVA Databank
                    </p>
                    <h4 className="font-display text-sm font-bold uppercase tracking-wide text-white">
                      Alien Terminal Decryption EVA
                    </h4>
                  </div>
                  <span
                    className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                      (shipState.activeEvaPassage ?? '').trim().length > 0
                        ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                        : 'border-slate-700 bg-slate-900 text-slate-400'
                    }`}
                  >
                    {(shipState.activeEvaPassage ?? '').trim().length > 0
                      ? 'Databank Loaded'
                      : 'Standing By'}
                  </span>
                </div>

                {(shipState.activeEvaPassage ?? '').trim().length > 0 ? (
                  <>
                    <div className="max-h-28 overflow-y-auto rounded-lg border border-slate-800 bg-slate-900/90 p-3 text-xs leading-relaxed text-slate-200 whitespace-pre-wrap">
                      {shipState.activeEvaPassage.trim()}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[11px] text-slate-400">
                        Blue pulls your Alien Terminal Decryption challenge strictly from this uploaded passage.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playScannerSweep();
                          onAskBluePrompt(
                            `Launch Alien Terminal Decryption EVA in Crystal Reef. Use ONLY the Active EVA Databank Passage in SHIP CONTEXT (Prosthetic: ${crystalProsthetic ?? '3-Keyword Outline'}) and ask me one focused decryption question to start.`
                          );
                          void onLogQuickEva({
                            zoneKey: 'crystalReef',
                            title: 'Alien Terminal Decryption EVA',
                            detail: `Launched Crystal Reef Alien Terminal Decryption from Parent EVA Databank${crystalProsthetic ? ` (${crystalProsthetic})` : ''}.`,
                            boost: ZONE_TELEMETRY_WEIGHTS.crystalReef.vocabCatchWithBlue,
                          });
                        }}
                        className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-cyan-400/70 bg-cyan-500/20 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/30"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                        <span>Launch Alien Terminal Decryption EVA</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-slate-400">
                    No active EVA passage loaded yet. Chief Engineer (<code className="text-cyan-300">2027</code>) can paste reading passages, Spanish phrases, or ACT/CLT study material under <span className="text-slate-200 font-medium">Curriculum &amp; Scaffolding Control</span> to activate Alien Terminal Decryption.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Calibrated Proportional EVA / Sector Telemetry Logs */}
          {(sectorId === 'verdantShoals' ||
            sectorId === 'crystalReef' ||
            sectorId === 'tidecallersSanctum' ||
            sectorId === 'shipyardSector' ||
            sectorId === 'liminalLabyrinth') && (
            <div className="rounded-xl border border-slate-700/80 bg-slate-950/70 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold uppercase tracking-wider text-cyan-300">
                  {sectorId === 'verdantShoals' && 'Movement & Suit Nutrition EVA Log'}
                  {sectorId === 'crystalReef' && 'Academic EVA / Vocabulary Comm-Link'}
                  {sectorId === 'tidecallersSanctum' && 'Social Sonar Ping & Regulation Log'}
                  {sectorId === 'shipyardSector' && 'Habitat Repair & Maintenance Log'}
                  {sectorId === 'liminalLabyrinth' && 'Calibration Timing & Social Pause Log'}
                </h3>
                {evaSaved && (
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{evaSaved}</span>
                  </span>
                )}
              </div>

              <div className="mt-3 space-y-3">
                <input
                  type="text"
                  value={evaInput}
                  onChange={(e) => setEvaInput(e.target.value)}
                  placeholder={
                    sectorId === 'crystalReef'
                      ? 'Optional note: Spanish, ACT 24/CLT 82 prep, or vocabulary word used today...'
                      : sectorId === 'verdantShoals'
                      ? 'Optional note: workout, yoga, balanced meal, or grocery prep...'
                      : sectorId === 'tidecallersSanctum'
                      ? 'Optional note: friend outreach, DBT skill, or meditation session...'
                      : sectorId === 'shipyardSector'
                      ? 'Optional note: speedrun, laundry, dishes, or vacuuming...'
                      : 'Optional note: 3-second pause, voice calibration, or departure time...'
                  }
                  className="min-h-[44px] w-full rounded-lg border border-slate-700 bg-slate-900 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-cyan-400"
                />

                <div className="flex flex-wrap gap-2.5">
                  {sectorId === 'verdantShoals' && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          void handleQuickLog(
                            'verdantShoals',
                            'Workout / Movement EVA',
                            'Completed Verdant Shoals workout / movement EVA.',
                            ZONE_TELEMETRY_WEIGHTS.verdantShoals.workoutMovementEva
                          )
                        }
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-emerald-400/55 bg-emerald-500/20 px-4 py-2 text-xs font-bold uppercase tracking-wider text-emerald-100 hover:bg-emerald-500/30"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>
                          Workout / Movement (+
                          {scaleZoneDelta(
                            ZONE_TELEMETRY_WEIGHTS.verdantShoals.workoutMovementEva,
                            pacing
                          )}
                          %)
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleQuickLog(
                            'verdantShoals',
                            'Balanced Meal / Supply Log',
                            'Logged balanced suit meal / nutrition / supply planning.',
                            ZONE_TELEMETRY_WEIGHTS.verdantShoals.balancedMealNutrition
                          )
                        }
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-teal-400/55 bg-teal-500/20 px-4 py-2 text-xs font-bold uppercase tracking-wider text-teal-100 hover:bg-teal-500/30"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>
                          Balanced Meal / Supply (+
                          {scaleZoneDelta(
                            ZONE_TELEMETRY_WEIGHTS.verdantShoals.balancedMealNutrition,
                            pacing
                          )}
                          %)
                        </span>
                      </button>
                    </>
                  )}

                  {sectorId === 'crystalReef' && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          void handleQuickLog(
                            'crystalReef',
                            'Classroom Focus Check',
                            'Logged Crystal Reef classroom focus & participation check.',
                            ZONE_TELEMETRY_WEIGHTS.crystalReef.classroomFocusCheck
                          )
                        }
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-sky-400/55 bg-sky-500/20 px-4 py-2 text-xs font-bold uppercase tracking-wider text-sky-100 hover:bg-sky-500/30"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>
                          Classroom Focus (+
                          {scaleZoneDelta(
                            ZONE_TELEMETRY_WEIGHTS.crystalReef.classroomFocusCheck,
                            pacing
                          )}
                          %)
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleQuickLog(
                            'crystalReef',
                            'Vocab Catch with Blue',
                            'Completed vocabulary catch / word upgrade drill with Blue.',
                            ZONE_TELEMETRY_WEIGHTS.crystalReef.vocabCatchWithBlue
                          )
                        }
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-fuchsia-400/55 bg-fuchsia-500/20 px-4 py-2 text-xs font-bold uppercase tracking-wider text-fuchsia-100 hover:bg-fuchsia-500/30"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>
                          Vocab Catch (+
                          {scaleZoneDelta(
                            ZONE_TELEMETRY_WEIGHTS.crystalReef.vocabCatchWithBlue,
                            pacing
                          )}
                          %)
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleQuickLog(
                            'crystalReef',
                            'Spanish / ACT 24 & CLT 82 Study EVA',
                            'Completed dedicated FLVS Spanish or ACT 24/CLT 82 Prep study block.',
                            ZONE_TELEMETRY_WEIGHTS.crystalReef.dedicatedStudyEva
                          )
                        }
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-cyan-400/55 bg-cyan-500/20 px-4 py-2 text-xs font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/30"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>
                          Spanish / ACT &amp; CLT Study (+
                          {scaleZoneDelta(
                            ZONE_TELEMETRY_WEIGHTS.crystalReef.dedicatedStudyEva,
                            pacing
                          )}
                          %)
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playUiClick();
                          onAskBluePrompt(
                            'Blue, give me a quick Crystal Reef vocabulary upgrade challenge or a Spanish / ACT 24 & CLT 82 focus warm-up.'
                          );
                        }}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-600 bg-slate-900 px-4 py-2 text-xs font-bold uppercase tracking-wider text-cyan-100 hover:border-cyan-400/60"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        <span>Ask Blue for Vocab Drill</span>
                      </button>
                    </>
                  )}

                  {sectorId === 'tidecallersSanctum' && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          playCanonSonarPing({ sanctumMode });
                          void handleQuickLog(
                            'tidecallersSanctum',
                            'Friend Sonar Ping Outreach',
                            'Sent a friend sonar ping and practiced social reciprocity.',
                            ZONE_TELEMETRY_WEIGHTS.tidecallersSanctum.friendSonarPing
                          );
                        }}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-emerald-400/55 bg-emerald-500/20 px-4 py-2 text-xs font-bold uppercase tracking-wider text-emerald-100 hover:bg-emerald-500/30"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>
                          Friend Sonar Ping (+
                          {scaleZoneDelta(
                            ZONE_TELEMETRY_WEIGHTS.tidecallersSanctum.friendSonarPing,
                            pacing
                          )}
                          %)
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleQuickLog(
                            'tidecallersSanctum',
                            'Easy Onset / DBT / Meditation Log',
                            'Practiced Easy Onset speech, DBT skill, or calm meditation.',
                            ZONE_TELEMETRY_WEIGHTS.tidecallersSanctum.easyOnsetDbtMeditation
                          )
                        }
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-teal-400/55 bg-teal-500/20 px-4 py-2 text-xs font-bold uppercase tracking-wider text-teal-100 hover:bg-teal-500/30"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>
                          Easy Onset / DBT / Meditation (+
                          {scaleZoneDelta(
                            ZONE_TELEMETRY_WEIGHTS.tidecallersSanctum.easyOnsetDbtMeditation,
                            pacing
                          )}
                          %)
                        </span>
                      </button>
                    </>
                  )}

                  {sectorId === 'shipyardSector' && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          void handleQuickLog(
                            'shipyardSector',
                            'Quick Room / Trash Speedrun',
                            'Completed Shipyard room tidy or trash speedrun.',
                            ZONE_TELEMETRY_WEIGHTS.shipyardSector.quickRoomTrashSpeedrun
                          )
                        }
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-sky-400/55 bg-sky-500/20 px-4 py-2 text-xs font-bold uppercase tracking-wider text-sky-100 hover:bg-sky-500/30"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>
                          Room / Trash Speedrun (+
                          {scaleZoneDelta(
                            ZONE_TELEMETRY_WEIGHTS.shipyardSector.quickRoomTrashSpeedrun,
                            pacing
                          )}
                          %)
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleQuickLog(
                            'shipyardSector',
                            'Major Habitat Chore',
                            'Completed major Shipyard chore (laundry sequencing, dishes, or vacuuming).',
                            ZONE_TELEMETRY_WEIGHTS.shipyardSector.majorChoreSequencing
                          )
                        }
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-amber-400/55 bg-amber-500/20 px-4 py-2 text-xs font-bold uppercase tracking-wider text-amber-100 hover:bg-amber-500/30"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>
                          Laundry / Dishes / Vacuum (+
                          {scaleZoneDelta(
                            ZONE_TELEMETRY_WEIGHTS.shipyardSector.majorChoreSequencing,
                            pacing
                          )}
                          %)
                        </span>
                      </button>
                    </>
                  )}

                  {sectorId === 'liminalLabyrinth' && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          void handleQuickLog(
                            'liminalLabyrinth',
                            'On-Time 8:05 AM Departure',
                            'Hit the 8:05 AM morning departure window on schedule.',
                            ZONE_TELEMETRY_WEIGHTS.liminalLabyrinth.onTimeDeparture
                          )
                        }
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-lime-400/55 bg-lime-500/20 px-4 py-2 text-xs font-bold uppercase tracking-wider text-lime-100 hover:bg-lime-500/30"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>
                          8:05 AM Departure (+
                          {scaleZoneDelta(
                            ZONE_TELEMETRY_WEIGHTS.liminalLabyrinth.onTimeDeparture,
                            pacing
                          )}
                          %)
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleQuickLog(
                            'liminalLabyrinth',
                            'Beat 10-Min Shower Clock',
                            'Beat the 10-minute Glowfin shower clock.',
                            ZONE_TELEMETRY_WEIGHTS.liminalLabyrinth.beatingShowerClock
                          )
                        }
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-teal-400/55 bg-teal-500/20 px-4 py-2 text-xs font-bold uppercase tracking-wider text-teal-100 hover:bg-teal-500/30"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>
                          Beat Shower Clock (+
                          {scaleZoneDelta(
                            ZONE_TELEMETRY_WEIGHTS.liminalLabyrinth.beatingShowerClock,
                            pacing
                          )}
                          %)
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handleQuickLog(
                            'liminalLabyrinth',
                            '3-Second Pause / Volume Check',
                            'Practiced 3-second social pause, voice volume, or awareness check.',
                            ZONE_TELEMETRY_WEIGHTS.liminalLabyrinth.afternoonPauseAwareness
                          )
                        }
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-amber-400/55 bg-amber-500/20 px-4 py-2 text-xs font-bold uppercase tracking-wider text-amber-100 hover:bg-amber-500/30"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>
                          3s Pause / Awareness (+
                          {scaleZoneDelta(
                            ZONE_TELEMETRY_WEIGHTS.liminalLabyrinth.afternoonPauseAwareness,
                            pacing
                          )}
                          %)
                        </span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Full-Screen Zoom Modal */}
      {zoomOpen && hasActiveVisual && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/95 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={`${dossier.title} Full-Screen Artwork`}
          onClick={() => setZoomOpen(false)}
        >
          <div className="mb-3 flex w-full max-w-6xl items-center justify-between gap-4">
            <span className="font-display text-sm font-bold tracking-wider text-slate-100">
              {dossier.title} · Environment Scan
            </span>
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label="Close Full-Screen View"
              className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div
            className="relative aspect-video w-full max-w-6xl overflow-hidden rounded-2xl border border-cyan-400/35 bg-black shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <CanonImage
              overrideSrc={activeImgSrc}
              driveFileId={activeDriveId}
              alt={`${dossier.title} full-screen artwork`}
              className="h-full w-full object-contain"
              fallback={null}
            />
          </div>
        </div>
      )}
    </div>
  );
};
