import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { BioScanRevealModal } from './components/BioScanRevealModal';
import {
  BlueIntercomOrb,
  type BlueIntercomOrbHandle,
  type BlueTurnResult,
} from './components/BlueIntercomOrb';
import { BridgeBriefingModal } from './components/BridgeBriefingModal';
import { BuoyancyBeaconFlipbookModal } from './components/BuoyancyBeaconFlipbookModal';
import { BuoyancyBeaconModal } from './components/BuoyancyBeaconModal';
import {
  CapsuleRevealModal,
  type CapsuleRevealPayload,
} from './components/CapsuleRevealModal';
import { ChiefEngineerBay } from './components/ChiefEngineerBay';
import { CreatureCreationLabModal } from './components/CreatureCreationLabModal';
import {
  DatabankViewerModal,
  type ActiveBookModal,
  type DatabankModalTab,
} from './components/DatabankViewerModal';
import { DeepSeaParticles } from './components/DeepSeaParticles';
import { FrontDoorLock } from './components/FrontDoorLock';
import { FullScreenVideoPlayer } from './components/FullScreenVideoPlayer';
import {
  GuidedMissions,
  type MissionBridgeContext,
  type SyncFlags,
} from './components/GuidedMissions';
import { HolographicTransmissionModal } from './components/HolographicTransmissionModal';
import { setCloudInsigniasReady, type SectorId } from './components/HorizonEmblems';
import { MyListsModal } from './components/MyListsModal';
import { OnboardingOverlay } from './components/OnboardingOverlay';
import { OfflineIndicator } from './components/PWAInstallButton';
import { ResonanceCapsuleRevealModal } from './components/ResonanceCapsuleRevealModal';
import { SanctumResonanceOverlay } from './components/SanctumResonanceOverlay';
import { ShipTransmissions } from './components/ShipTransmissions';
import { SubterraneanRelicRevealModal } from './components/SubterraneanRelicRevealModal';
import { SuitShipUpgradesBay } from './components/SuitShipUpgradesBay';
import { TelemetryConsole } from './components/TelemetryConsole';
import { TopTelemetryBar } from './components/TopTelemetryBar';
import { VocalSynthModal, type TtsDiagnosticInfo } from './components/VocalSynthModal';
import { useBlueVoice } from './context/BlueVoiceContext';
import {
  ACTIVE_BLUE_VOICE_STORAGE_KEY,
  publishTtsStatus,
  setGlobalActiveBlueVoice,
} from './lib/activeBlueVoiceStore';
import {
  getAllBox1StoredAssets,
  getAllRawAssets,
  repairStoredMapSlotsInIndexedDb,
  saveVaultAssetFilename,
  useVisualAssets,
  saveVisualAsset,
} from './lib/assetStore';
import {
  resolveCanonicalBox1SlotKey,
  type AssetVaultSlotKey,
  type CloudAssetsMap,
} from './lib/assetVaultSlots';
import {
  findCapsulePodAsset,
  isValidCreatureEntry,
  loadAllLocalBox2,
  pickNextRewardsForCapsules,
  saveLocalBox2BookPage,
  saveLocalBox2CollectionPage,
  saveLocalBox2Creature,
  saveLocalBox2Reward,
} from './lib/box2Vault';
import {
  drawVaultScriptWithMeta,
  getQuotaSaverVaultMode,
  getTimeOfDayVaultCategory,
  type RoutineStepKey,
} from './data/blueVoiceVault';
import { TARGET_ROUTINE_LABELS } from './data/routineCommsBeats';
import { pickNextComedyStep1TestLine } from './lib/greetingHumorBank';
import {
  addMissionLog,
  addVaultEntry,
  cleanupMisplacedBox2Vault,
  isAct17Day1FixV1Done,
  isBlue1DefaultV1Done,
  isCltDay1FixV1Done,
  isVZeroFix1LocalDone,
  loadCachedHorizonState,
  markAct17Day1FixV1Done,
  markBlue1DefaultV1Done,
  markCltDay1FixV1Done,
  markVZeroFix1LocalDone,
  migrateLocalStorageToBlue1Default,
  recheckCloudSyncSession,
  resetHorizonForDayOne,
  saveCachedHorizonState,
  saveCloudCreatureDossier,
  saveCloudRewardCard,
  subscribeCloudBookPages,
  subscribeCloudCollectionPages,
  subscribeCloudCreatures,
  subscribeCloudRewards,
  subscribeCloudVaultAssets,
  subscribeHorizonState,
  subscribeRecentLogs,
  subscribeVaultEntries,
  testAndEnsureShipDocument,
  unlockCloudCollectionPage,
  updateCloudRewardFlags,
  updateHorizonState,
} from './lib/firebase';
import { useArchipelagoInsignia, useExtractedInsignias } from './lib/insigniaExtractor';
import {
  applyBlueListOperations,
  ensureBuiltInLists,
  getTelemetryZoneForList,
  loadUserListsLocal,
  saveUserListsLocal,
} from './lib/listUtils';
import { PROTOCOLS, ZONE_TELEMETRY_WEIGHTS, roundZonePct, scaleZoneDelta } from './lib/protocols';
import {
  CANONICAL_GOAL_BY_ID,
  incrementGoalProgressMap,
  mapActivityToGoalIds,
} from './lib/curriculumGoals';
import { soundEngine } from './lib/soundEngine';
import {
  getRelicById,
  pickNextLockedRelic,
  type SubterraneanRelicDef,
} from './lib/subterraneanRelics';
import type { TransmissionId } from './lib/transmissionsCatalog';
import { codesToUpgradeIds, evaluateZoneMilestoneUpgrades } from './lib/upgradesCatalog';
import {
  getLocalVideoRecordWithCloudFallback,
  useStoredVideos,
  type VideoSlot,
} from './lib/videoStore';
import {
  BUOYANCY_ARCHIVE_UPDATED_EVENT,
  EMPTY_BUOYANCY_ARCHIVE_STATE,
  SELF_ADVOCACY_UPDATED_EVENT,
  buildHonestMissDownshiftPatch,
  clearDailySyncContextForDayOne,
  clearLiveBanlist,
  dismissSundayTacticalBriefingToday,
  evaluateStageAutoAdvancement,
  getBuoyancyBeaconCardForDrop,
  getRubberDuckPhoto,
  isSundayTacticalBriefingDue,
  loadBuoyancyArchiveState,
  loadDailySyncContext,
  loadSelfAdvocacyState,
  markSundayTacticalBriefingDoneToday,
  popPendingOvernightDuckDrop,
  recordRoutineQualityMiss,
  recordRoutineQualityPass,
  recordSecretAdvocacyCredit,
  resetSelfAdvocacyForDayOne,
  resolveTargetRoutineForProtocol,
  shiftRoutineToStage0Patch,
  type AdvocacySourceType,
  type BuoyancyArchiveState,
  type DailySyncContext,
  type PendingOvernightDuckDrop,
  type SelfAdvocacySecretState,
} from './services/aureliaCanonEngine';
import {
  playSonarPing as playShipSonarPing,
  playStepScanComplete,
} from './services/shipSfx';
import {
  hydrateCriticalCloudAssetsOnBoot,
  hydrateRemainingCloudVaultAssets,
  syncCloudStorageMediaUrls,
} from './services/cloudAssetVault';
import {
  clearMismatchedVoiceCaches,
  purgeLegacyTtsCaches,
  speakAsBlue,
  stopBlueVoice,
  unlockBlueAudioContextSync,
} from './services/blueVoice';
import {
  AUTHORIZED_TITLES,
  DEFAULT_HORIZON_STATE,
  type ActiveSectorSelection,
  type AuthorizedTitle,
  type Box2VaultState,
  type CollectionPageDoc,
  type CreatureDossierDoc,
  type GeminiVoiceName,
  type HorizonListItem,
  type HorizonShipState,
  type HorizonTab,
  type HorizonUserList,
  type MissionLogEntry,
  type OnboardingProfile,
  type PillRefillProgress,
  type ProtocolId,
  type RewardCardDoc,
  type SubterraneanZoneId,
  type TargetRoutineId,
  type VaultEntry,
  hasProgramMasteryComplete,
  hasReachedAcademicTarget,
  type VoiceSpeedPreset,
  type ZoneKey,
} from './types/horizon';

function getLocalDateKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function App() {
  const { setSelectedBlueVoice, registerCloudPersist } = useBlueVoice();
  const [commsInitialized, setCommsInitialized] = useState(false);
  const blueOrbRef = useRef<BlueIntercomOrbHandle | null>(null);
  const hasSpokenBootGreetingRef = useRef(false);
  const bootGreetingTapMsRef = useRef(0);
  const [shipState, setShipState] = useState<HorizonShipState>(() => {
    const cached = loadCachedHorizonState();
    const localLists = loadUserListsLocal();
    const merged = ensureBuiltInLists(
      cached.userLists && cached.userLists.length > 0 ? cached.userLists : localLists
    );
    return {
      ...cached,
      userLists: merged,
    };
  });
  const [cloudAssets, setCloudAssets] = useState<CloudAssetsMap>({});
  const [cloudAssetFileNames, setCloudAssetFileNames] = useState<Record<string, string>>({});
  const [cloudCleanedDividers, setCloudCleanedDividers] = useState<Record<string, boolean>>({});
  const { assets, vaultAssets, vaultFileNames } = useVisualAssets(cloudAssets);
  const mergedVaultFileNames = useMemo(
    () => ({ ...vaultFileNames, ...cloudAssetFileNames }),
    [vaultFileNames, cloudAssetFileNames]
  );
  const extractedInsignias = useExtractedInsignias(vaultAssets, shipState.insigniaCrops);
  const archipelagoInsignia = useArchipelagoInsignia(vaultAssets);
  const [logs, setLogs] = useState<MissionLogEntry[]>([]);
  const [vaultEntries, setVaultEntries] = useState<VaultEntry[]>([]);
  const [syncDiagnostic, setSyncDiagnostic] = useState<string | null>(null);
  const [cloudSyncNonce, setCloudSyncNonce] = useState(0);

  const [activeTab, setActiveTab] = useState<HorizonTab>('telemetry');
  const [activeSector, setActiveSector] = useState<ActiveSectorSelection | null>(null);
  const [requestedProtocol, setRequestedProtocol] = useState<ProtocolId | null>(null);
  const [distractionShieldActive, setDistractionShieldActive] = useState(false);
  const [sanctumMode, setSanctumMode] = useState(false);
  const [muted, setMuted] = useState(false);
  const [masterVolume, setMasterVolume] = useState(() => soundEngine.getVolume());
  const [chiefBayOpen, setChiefBayOpen] = useState(false);
  const [chiefBayPreverified, setChiefBayPreverified] = useState(false);
  const [vocalSynthOpen, setVocalSynthOpen] = useState(false);
  const [ttsDiagnostic, setTtsDiagnostic] = useState<TtsDiagnosticInfo | null>(null);
  const [bridgeOpeningText, setBridgeOpeningText] = useState<string>('');
  const [myListsOpen, setMyListsOpen] = useState(false);
  const [listToast, setListToast] = useState<string | null>(null);
  const listToastTimerRef = useRef<number | null>(null);

  // Box 2 Vault & Zero-Spoiler Reward Modals
  const [box2, setBox2] = useState<Box2VaultState>({
    rewards: {},
    collectionPages: {},
    creatures: {},
    bookPages: {},
  });
  const box2Ref = useRef<Box2VaultState>(box2);
  useEffect(() => {
    box2Ref.current = box2;
  }, [box2]);

  const [capsuleReveal, setCapsuleReveal] = useState<CapsuleRevealPayload | null>(null);
  const [activeBookModal, setActiveBookModal] = useState<ActiveBookModal>('none');
  const [databankLedgerView, setDatabankLedgerView] = useState<
    'pages' | 'checklist' | 'checklist_pdf'
  >('pages');
  const [databankSandboxBypass, setDatabankSandboxBypass] = useState(false);
  const [engineerMasterView, setEngineerMasterView] = useState(false);
  const [previewUnlockLedger, setPreviewUnlockLedger] = useState(false);
  const [chiefEngineerPreviewCompendium, setChiefEngineerPreviewCompendium] = useState(false);
  const [previewUnlockRelicBook, setPreviewUnlockRelicBook] = useState(false);

  const openBookModal = useCallback(
    (
      tab: DatabankModalTab,
      opts?: { ledgerView?: 'pages' | 'checklist' | 'checklist_pdf'; sandbox?: boolean }
    ) => {
      const nextBook: ActiveBookModal =
        tab === 'relics'
          ? 'relic_vault'
          : tab === 'compendium'
            ? 'compendium'
            : 'resonance_ledger';
      setDatabankLedgerView(opts?.ledgerView ?? 'pages');
      setDatabankSandboxBypass(Boolean(opts?.sandbox));
      setActiveBookModal(nextBook);
    },
    []
  );
  const [creatureLabOpen, setCreatureLabOpen] = useState(false);
  const [briefingOpen, setBriefingOpen] = useState(false);
  const [bioScanModalState, setBioScanModalState] = useState<{
    open: boolean;
    zoneTitle: string;
    biomeImageSrc?: string;
    primaryColor?: string;
    creature?: CreatureDossierDoc | null;
  }>({ open: false, zoneTitle: '', creature: null });
  const [hologramModal, setHologramModal] = useState<{
    open: boolean;
    transmissionId: TransmissionId;
    overrideUpgradeId?: string;
    overrideRelicId?: string;
    isPreview?: boolean;
  }>({ open: false, transmissionId: 't00' });
  const [relicRevealModal, setRelicRevealModal] = useState<{
    open: boolean;
    relic: SubterraneanRelicDef | null;
  }>({ open: false, relic: null });
  const [buoyancyModalState, setBuoyancyModalState] = useState<{
    open: boolean;
    drop: PendingOvernightDuckDrop | null;
    photoUrl: string | null;
    isPreview?: boolean;
  }>({ open: false, drop: null, photoUrl: null });
  const [selfAdvocacySnapshot, setSelfAdvocacySnapshot] = useState<SelfAdvocacySecretState>(() =>
    loadSelfAdvocacyState()
  );
  const [buoyancyArchive, setBuoyancyArchive] = useState<BuoyancyArchiveState>(
    EMPTY_BUOYANCY_ARCHIVE_STATE
  );
  const [buoyancyFlipbookModal, setBuoyancyFlipbookModal] = useState<{
    open: boolean;
    previewAll: boolean;
  }>({ open: false, previewAll: false });
  useEffect(() => {
    void loadBuoyancyArchiveState().then(setBuoyancyArchive);
    const onAdvocacySync = () => setSelfAdvocacySnapshot(loadSelfAdvocacyState());
    const onArchiveSync = () => {
      void loadBuoyancyArchiveState().then(setBuoyancyArchive);
    };
    window.addEventListener(SELF_ADVOCACY_UPDATED_EVENT, onAdvocacySync);
    window.addEventListener(BUOYANCY_ARCHIVE_UPDATED_EVENT, onArchiveSync);
    return () => {
      window.removeEventListener(SELF_ADVOCACY_UPDATED_EVENT, onAdvocacySync);
      window.removeEventListener(BUOYANCY_ARCHIVE_UPDATED_EVENT, onArchiveSync);
    };
  }, []);
  const realWorldAdvocacyCheckInKeyRef = useRef<string>('');
  const realWorldAdvocacyCreditedThisCheckInRef = useRef<boolean>(false);

  // Local IndexedDB Video Blobs + Onboarding & Cinematic Video Sequence
  const storedVideos = useStoredVideos();
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [activeVideoModal, setActiveVideoModal] = useState<{
    slot: VideoSlot | 'opening_replay';
    src: string;
    title: string;
    subtitle?: string;
  } | null>(null);
  const [capsuleAnimState, setCapsuleAnimState] = useState<{
    podUrl?: string;
    unlockedRewards?: RewardCardDoc[];
    sourceLabel: string;
    capsulesCount: number;
    onCompleteAction: () => void;
  } | null>(null);

  const vZeroFixCheckedRef = useRef(false);
  const vSpeed10CheckedRef = useRef(false);
  const blue1DefaultCheckedRef = useRef(false);
  const cltDay1FixCheckedRef = useRef(false);
  const act17Day1FixCheckedRef = useRef(false);
  const act19BootCheckedRef = useRef(false);
  const box1LegacyMigratedRef = useRef(false);
  const cloudMapRepairCheckedRef = useRef(false);
  const cloudMirrorRef = useRef<Record<string, string>>({});
  const cloudFileNameMirrorRef = useRef<Record<string, string>>({});
  const lastUpgradeEvalRef = useRef<string>('');
  const pendingRelicHologramIdRef = useRef<string | null>(null);
  const prevMilestonesRef = useRef<{
    suitIds: string[];
    shipIds: string[];
    abyssal: boolean;
    act24: boolean;
    nova: boolean;
    geode: boolean;
    vault: boolean;
    finale: boolean;
  } | null>(null);

  // Voice Intercom coordination states
  const [missionCtx, setMissionCtx] = useState<MissionBridgeContext>({
    activeProtocol: null,
    activePhase: 'select',
    currentStepInstruction: null,
    pendingSyncItems: [],
  });
  const [voiceSyncPulse, setVoiceSyncPulse] = useState<{
    id: number;
    flags: Partial<SyncFlags>;
  } | null>(null);
  const [voiceAdvanceStepPulse, setVoiceAdvanceStepPulse] = useState(0);
  const [rawLocalAssets, setRawLocalAssets] = useState<Record<string, string>>({});
  const [morningSyncDateKey, setMorningSyncDateKey] = useState<string>(() => {
    try {
      return localStorage.getItem('ss_horizon_morning_sync_date_v1') || '';
    } catch {
      return '';
    }
  });
  const [recentCheckInSynced, setRecentCheckInSynced] = useState(false);
  const [dailySyncCtx, setDailySyncCtx] = useState<DailySyncContext | null>(() =>
    loadDailySyncContext()
  );
  const [sundayBriefingDue, setSundayBriefingDue] = useState<boolean>(() =>
    isSundayTacticalBriefingDue()
  );

  // Register global Active Blue Voice cloud persistence so any Blue 1-12 change updates state, cache, and Firestore together
  useEffect(() => {
    registerCloudPersist(async (voice) => {
      void clearMismatchedVoiceCaches(voice);
      setShipState((prev) => ({ ...prev, selectedVoice: voice, selectedVoiceSpeed: 1 }));
      await updateHorizonState({ selectedVoice: voice, selectedVoiceSpeed: 1 });
    });
    return () => registerCloudPersist(null);
  }, [registerCloudPersist]);

  // Guarantee vertical scrolling stays unlocked, purge legacy mixed TTS caches on load, and preserve any chosen Active Blue Voice
  useEffect(() => {
    document.documentElement.style.overflowY = 'auto';
    document.body.style.overflowY = 'auto';
    document.body.style.position = 'static';
    void purgeLegacyTtsCaches();
    if (!isBlue1DefaultV1Done()) {
      const hasExplicitStoredVoice = Boolean(localStorage.getItem(ACTIVE_BLUE_VOICE_STORAGE_KEY));
      migrateLocalStorageToBlue1Default();
      soundEngine.setVoiceSpeed(1);
      if (!hasExplicitStoredVoice) {
        void clearMismatchedVoiceCaches('Orus');
      }
    }
  }, []);

  // Lock TTS playback rate strictly at 1.0x
  useEffect(() => {
    soundEngine.setVoiceSpeed(1);
  }, [shipState.selectedVoiceSpeed]);

  // Load offline Box 2 IndexedDB vault + run one-time lossless Box 1 local migration on mount
  useEffect(() => {
    void loadAllLocalBox2().then((cached) => {
      setBox2((prev) => ({
        rewards: { ...cached.rewards, ...prev.rewards },
        collectionPages: { ...cached.collectionPages, ...prev.collectionPages },
        creatures: { ...cached.creatures, ...prev.creatures },
        bookPages: { ...cached.bookPages, ...prev.bookPages },
      }));
    });

    if (!box1LegacyMigratedRef.current) {
      box1LegacyMigratedRef.current = true;
      void (async () => {
        try {
          const [allRaw, box1Stored] = await Promise.all([
            getAllRawAssets(),
            getAllBox1StoredAssets(),
          ]);
          setRawLocalAssets(allRaw);
          for (const [rawKey, dataUrl] of Object.entries(allRaw)) {
            if (!dataUrl || rawKey.startsWith('backup:') || rawKey.startsWith('meta:')) continue;
            const canonical = resolveCanonicalBox1SlotKey(rawKey);
            if (!box1Stored[canonical]) {
              await saveVisualAsset(canonical, dataUrl, { silent: true });
            }
          }
          await repairStoredMapSlotsInIndexedDb();
        } catch {
          // Non-fatal offline migration fallback
        }
      })();
    }

    const handleAssetUpdate = () => {
      void getAllRawAssets().then(setRawLocalAssets);
    };
    window.addEventListener('ss-horizon-assets-updated', handleAssetUpdate);
    return () => window.removeEventListener('ss-horizon-assets-updated', handleAssetUpdate);
  }, []);

  // Silent background direct Firestore live sync
  useEffect(() => {
    let unsubShip: (() => void) | null = null;
    let unsubLogs: (() => void) | null = null;
    let unsubVault: (() => void) | null = null;
    let unsubCloudAssets: (() => void) | null = null;
    let unsubBox2Rewards: (() => void) | null = null;
    let unsubBox2Pages: (() => void) | null = null;
    let unsubBox2Creatures: (() => void) | null = null;
    let unsubBox2Books: (() => void) | null = null;

    const insigniaBootTimer = window.setTimeout(() => {
      setCloudInsigniasReady(true);
    }, 4500);

    const bootstrap = async () => {
      // 1. Hydrate Map Day One, S.S. Horizon scene 1, and 12 Insignias directly from Firestore BEFORE showing fallback emblems
      await hydrateCriticalCloudAssetsOnBoot();
      window.clearTimeout(insigniaBootTimer);
      setCloudInsigniasReady(true);

      // 2. Silently hydrate remaining Box 1, Box 2, Buoyancy Archive, Comedy .mp3s & .mp4 videos in background
      void hydrateRemainingCloudVaultAssets(() => {
        void loadAllLocalBox2().then((cached) => {
          setBox2((prev) => ({
            rewards: { ...cached.rewards, ...prev.rewards },
            collectionPages: { ...cached.collectionPages, ...prev.collectionPages },
            creatures: { ...cached.creatures, ...prev.creatures },
            bookPages: { ...cached.bookPages, ...prev.bookPages },
          }));
        });
      });

      const conn = await testAndEnsureShipDocument();
      if (!conn.connected && conn.error) {
        setSyncDiagnostic(conn.error);
      } else {
        setSyncDiagnostic(null);
      }

      // Auto-purge any misplaced local Box 2 creature entries & page_0/page_000 docs on startup without triggering Firestore writes
      void cleanupMisplacedBox2Vault(undefined, { localOnly: true }).then(({ removedCreatureSlugs }) => {
        if (removedCreatureSlugs.length > 0) {
          setBox2((prev) => {
            const nextCreatures = { ...prev.creatures };
            removedCreatureSlugs.forEach((slug) => {
              delete nextCreatures[slug];
            });
            const nextPages = { ...prev.collectionPages };
            delete nextPages[0];
            return {
              ...prev,
              creatures: nextCreatures,
              collectionPages: nextPages,
            };
          });
        }
      });

      unsubShip = subscribeHorizonState(
        (liveState) => {
          let nextState = liveState;
          let needsLocalCacheUpdate = false;

          // One-time clean migration (v_zero_fix_1): clear stuck 10% zone telemetry locally without boot-time Firestore write
          if (!vZeroFixCheckedRef.current) {
            vZeroFixCheckedRef.current = true;
            if (!nextState.vZeroFix1Applied) {
              const zeroedZones = { ...DEFAULT_HORIZON_STATE.zones };
              markVZeroFix1LocalDone();
              nextState = {
                ...nextState,
                zones: zeroedZones,
                vZeroFix1Applied: true,
              };
              needsLocalCacheUpdate = true;
            } else if (!isVZeroFix1LocalDone()) {
              markVZeroFix1LocalDone();
            }
          }

          // One-time clean migration (v_voice_speed_10): restore natural 1.0x voice speed locally
          if (!vSpeed10CheckedRef.current) {
            vSpeed10CheckedRef.current = true;
            if (!nextState.vVoiceSpeed10Applied) {
              soundEngine.setVoiceSpeed(1);
              nextState = {
                ...nextState,
                selectedVoiceSpeed: 1,
                vVoiceSpeed10Applied: true,
              };
              needsLocalCacheUpdate = true;
            }
          }

          // One-time clean restore to Blue 1 ('Orus') default voice locally if no explicit Active Blue Voice exists
          if (!blue1DefaultCheckedRef.current) {
            blue1DefaultCheckedRef.current = true;
            if (!isBlue1DefaultV1Done()) {
              const hasExplicitStoredVoice = Boolean(
                localStorage.getItem(ACTIVE_BLUE_VOICE_STORAGE_KEY)
              );
              markBlue1DefaultV1Done();
              migrateLocalStorageToBlue1Default();
              soundEngine.setVoiceSpeed(1);
              if (!hasExplicitStoredVoice) {
                void clearMismatchedVoiceCaches('Orus');
                if (!nextState.selectedVoice) {
                  nextState = {
                    ...nextState,
                    selectedVoice: 'Orus',
                    selectedVoiceSpeed: 1,
                  };
                  needsLocalCacheUpdate = true;
                }
              }
            }
          }

          // One-time clean Day-1 CLT 57/82 baseline check locally
          if (!cltDay1FixCheckedRef.current) {
            cltDay1FixCheckedRef.current = true;
            if (!isCltDay1FixV1Done()) {
              markCltDay1FixV1Done();
              const resolvedCltScore =
                !nextState.cltScore || nextState.cltScore === 0 ? 57 : nextState.cltScore;
              const resolvedCltTarget = 82;
              if (nextState.cltScore !== resolvedCltScore || nextState.cltTarget !== resolvedCltTarget) {
                nextState = {
                  ...nextState,
                  cltScore: resolvedCltScore,
                  cltTarget: resolvedCltTarget,
                };
                needsLocalCacheUpdate = true;
              }
            }
          }

          // One-time Day-1 ACT 19 baseline upgrade + Firestore migration guard
          if (!act17Day1FixCheckedRef.current) {
            act17Day1FixCheckedRef.current = true;
            if (!isAct17Day1FixV1Done()) {
              markAct17Day1FixV1Done();
              if (nextState.actScore === 0 && !hasReachedAcademicTarget(nextState)) {
                nextState = {
                  ...nextState,
                  actScore: 19,
                };
                needsLocalCacheUpdate = true;
              }
            }
          }

          try {
            if (!act19BootCheckedRef.current) {
              act19BootCheckedRef.current = true;
              if (nextState.actScore === 17) {
                localStorage.setItem('ab_act19_migrated_v1', '1');
                nextState = {
                  ...nextState,
                  actScore: 19,
                };
                needsLocalCacheUpdate = true;
                void updateHorizonState({ actScore: 19 });
              }
            }
          } catch {
            // Ignore storage issues
          }

          if (needsLocalCacheUpdate) {
            saveCachedHorizonState(nextState);
          }

          setGlobalActiveBlueVoice(nextState.selectedVoice, { persistStorage: true });
          setShipState(nextState);
          setSanctumMode(nextState.sanctumResonanceMode);
        },
        (err) => {
          setSyncDiagnostic(err.message);
        }
      );

      unsubLogs = subscribeRecentLogs(
        (items) => setLogs(items),
        () => {
          // Optional offline
        }
      );

      unsubVault = subscribeVaultEntries(
        (items) => setVaultEntries(items),
        () => {
          // Optional offline
        }
      );

      unsubCloudAssets = subscribeCloudVaultAssets(
        (incomingAssets, cleanedMap, incomingFileNames) => {
          setCloudAssets(incomingAssets);
          if (cleanedMap) {
            setCloudCleanedDividers(cleanedMap);
          }
          if (incomingFileNames) {
            setCloudAssetFileNames(incomingFileNames);
          }
          // Mirror compressed cloud images & filenames to local IndexedDB box1_assets only when changed (prevents render loops)
          (Object.entries(incomingAssets) as Array<[AssetVaultSlotKey, string]>).forEach(
            ([slotKey, dataUrl]) => {
              if (!dataUrl) return;
              const canonical = resolveCanonicalBox1SlotKey(slotKey);
              const fn = incomingFileNames?.[canonical] || incomingFileNames?.[slotKey];
              if (cloudMirrorRef.current[canonical] !== dataUrl) {
                cloudMirrorRef.current[canonical] = dataUrl;
                void saveVisualAsset(canonical, dataUrl, {
                  silent: true,
                  ...(fn ? { fileName: fn } : {}),
                });
              } else if (fn && cloudFileNameMirrorRef.current[canonical] !== fn) {
                cloudFileNameMirrorRef.current[canonical] = fn;
                void saveVaultAssetFilename(canonical, fn, { silent: true });
              }
            }
          );
          if (!cloudMapRepairCheckedRef.current && incomingFileNames && Object.keys(incomingFileNames).length > 0) {
            cloudMapRepairCheckedRef.current = true;
            void repairStoredMapSlotsInIndexedDb(incomingFileNames);
          }
        },
        () => {
          // Optional offline
        }
      );

      unsubBox2Rewards = subscribeCloudRewards(
        (incomingRewards) => {
          setBox2((prev) => ({
            ...prev,
            rewards: incomingRewards,
          }));
          Object.values(incomingRewards).forEach((card) => {
            void saveLocalBox2Reward(card);
          });
        },
        () => {
          // Optional offline
        }
      );

      unsubBox2Pages = subscribeCloudCollectionPages(
        (incomingPages) => {
          setBox2((prev) => ({
            ...prev,
            collectionPages: incomingPages,
          }));
          Object.values(incomingPages).forEach((pg) => {
            void saveLocalBox2CollectionPage(pg);
          });
        },
        () => {
          // Optional offline
        }
      );

      unsubBox2Creatures = subscribeCloudCreatures(
        (incomingCreatures) => {
          const validCreatures: typeof incomingCreatures = {};
          Object.entries(incomingCreatures).forEach(([slug, c]) => {
            if (isValidCreatureEntry(c)) {
              validCreatures[slug] = c;
              void saveLocalBox2Creature(c);
            }
          });
          setBox2((prev) => ({
            ...prev,
            creatures: validCreatures,
          }));
        },
        () => {
          // Optional offline
        }
      );

      unsubBox2Books = subscribeCloudBookPages(
        (incomingBooks) => {
          setBox2((prev) => {
            const nextBookPages = { ...incomingBooks };
            // Oversized >900KB checklist PDFs live only in IndexedDB, preserve local entry if present
            if (
              !nextBookPages.checklist_pdf &&
              prev.bookPages.checklist_pdf &&
              prev.bookPages.checklist_pdf.dataUrl.length > 900_000
            ) {
              nextBookPages.checklist_pdf = prev.bookPages.checklist_pdf;
            }
            return {
              ...prev,
              bookPages: nextBookPages,
            };
          });
          Object.values(incomingBooks).forEach((bp) => {
            if (bp) void saveLocalBox2BookPage(bp);
          });
        },
        () => {
          // Optional offline
        }
      );
    };

    void bootstrap();

    return () => {
      window.clearTimeout(insigniaBootTimer);
      unsubShip?.();
      unsubLogs?.();
      unsubVault?.();
      unsubCloudAssets?.();
      unsubBox2Rewards?.();
      unsubBox2Pages?.();
      unsubBox2Creatures?.();
      unsubBox2Books?.();
    };
  }, [cloudSyncNonce]);

  // Automatically lock/leave Ship Transmissions tab when Zero-Media Distraction Shield activates
  useEffect(() => {
    if (distractionShieldActive && activeTab === 'transmissions') {
      setActiveTab('missions');
    }
  }, [distractionShieldActive, activeTab]);

  const openingVideoSrc = storedVideos.urls.opening || shipState.openingVideoUrl.trim();
  const bioScanVideoSrc = storedVideos.urls.bioscan || shipState.bioScanVideoUrl.trim();
  const capsuleVideoSrc = storedVideos.urls.capsule_opening_video_clip || storedVideos.urls.capsule || shipState.capsuleVideoUrl.trim();

  const handleCommsInitialized = (opts?: { openChiefEngineer?: boolean }) => {
    const ctx = unlockBlueAudioContextSync();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume();
    }
    bootGreetingTapMsRef.current = performance.now();

    const openingDraw = drawVaultScriptWithMeta(getTimeOfDayVaultCategory());
    const openingGreeting =
      openingDraw.text?.trim() ||
      'Bridge telemetry online, Explorer Scott. All S.S. Horizon sonar systems are ready for check-in!';
    setBridgeOpeningText(openingGreeting);

    if (shipState.onboardingCompleted) {
      publishTtsStatus({
        ok: true,
        label: 'Stabilizing bridge systems (5s)...',
        updatedAt: new Date().toLocaleTimeString(),
      });
    }

    setPreviewUnlockLedger(false);
    setChiefEngineerPreviewCompendium(false);
    setPreviewUnlockRelicBook(false);

    if (opts?.openChiefEngineer) {
      hasSpokenBootGreetingRef.current = true;
      setChiefBayPreverified(true);
      setChiefBayOpen(true);
      setCommsInitialized(true);
      return;
    }

    setChiefBayPreverified(false);
    setCommsInitialized(true);
    if (!shipState.onboardingCompleted) {
      setShowOnboarding(true);
    } else if (
      shipState.overnightContainmentPod === 0 &&
      new Date().getHours() >= 6 &&
      new Date().getHours() < 12
    ) {
      const pendingDuck = popPendingOvernightDuckDrop();
      if (pendingDuck) {
        void triggerBuoyancyBeaconReveal(pendingDuck);
      }
    }
  };

  // Trigger opening Bridge greeting only AFTER BlueIntercomOrb mounts and onboarding/Transmission 00 are both closed
  useEffect(() => {
    if (!commsInitialized || showOnboarding || activeVideoModal || hasSpokenBootGreetingRef.current) {
      return;
    }
    hasSpokenBootGreetingRef.current = true;
    const greeting =
      bridgeOpeningText.trim() ||
      'Bridge telemetry online, Explorer Scott. All S.S. Horizon sonar systems are ready for check-in!';
    const elapsedSec =
      bootGreetingTapMsRef.current > 0
        ? (performance.now() - bootGreetingTapMsRef.current) / 1000
        : 5;
    const delaySec = Math.max(0, 5 - elapsedSec);

    void speakAsBlue(greeting, delaySec, {
      duckTransmissionSfx: false,
      onLoaded: (info) => {
        setTtsDiagnostic({
          ok: true,
          label: `✓ Speaking via ${info.modelUsed} (${info.voiceUsed})`,
          updatedAt: new Date().toLocaleTimeString(),
        });
      },
      onError: (errMsg) => {
        setTtsDiagnostic({
          ok: false,
          label: errMsg,
          updatedAt: new Date().toLocaleTimeString(),
        });
      },
    });
  }, [commsInitialized, showOnboarding, activeVideoModal, bridgeOpeningText]);

  const handleOnboardingComplete = async (profile: OnboardingProfile) => {
    unlockBlueAudioContextSync();
    setShowOnboarding(false);
    setShipState((prev) => ({ ...prev, onboardingProfile: profile }));
    await updateHorizonState({ onboardingProfile: profile });

    let resolvedOpeningSrc = openingVideoSrc;
    if (!resolvedOpeningSrc) {
      const rec = await getLocalVideoRecordWithCloudFallback('opening');
      if (rec) {
        await storedVideos.refresh();
        resolvedOpeningSrc = URL.createObjectURL(rec.blob);
      }
    }

    if (resolvedOpeningSrc) {
      setActiveVideoModal({
        slot: 'opening',
        src: resolvedOpeningSrc,
        title: 'S.S. HORIZON · OPENING SEQUENCE',
        subtitle: `Expedition Briefing for ${profile.explorerName} · Target: ${profile.primaryGoal}`,
      });
    } else {
      setShipState((prev) => ({
        ...prev,
        onboardingCompleted: true,
        dayOneOpeningWatched: true,
      }));
      await updateHorizonState({
        onboardingCompleted: true,
        dayOneOpeningWatched: true,
      });
    }
  };

  const handleVideoEnded = useCallback(async () => {
    unlockBlueAudioContextSync();
    const finished = activeVideoModal;
    setActiveVideoModal(null);
    if (!finished) return;

    if (finished.slot === 'opening') {
      setShipState((prev) => ({
        ...prev,
        onboardingCompleted: true,
        dayOneOpeningWatched: true,
      }));
      await updateHorizonState({
        onboardingCompleted: true,
        dayOneOpeningWatched: true,
      });
    }
  }, [activeVideoModal]);

  const handleReplayOpeningOnboarding = useCallback(() => {
    setChiefBayOpen(false);
    setShipState((prev) => ({
      ...prev,
      onboardingCompleted: false,
      dayOneOpeningWatched: false,
    }));
    void updateHorizonState({
      onboardingCompleted: false,
      dayOneOpeningWatched: false,
    });
    setShowOnboarding(true);
  }, []);

  const handlePlayOpeningTransmissionReplay = useCallback(() => {
    if (!openingVideoSrc) {
      void getLocalVideoRecordWithCloudFallback('opening').then((rec) => {
        if (!rec) return;
        void storedVideos.refresh();
        void soundEngine.resumeAudioContext();
        setActiveVideoModal({
          slot: 'opening_replay',
          src: URL.createObjectURL(rec.blob),
          title: 'Transmission 00: S.S. Horizon Crash & Awakening',
          subtitle: 'Opening Cinematic Sequence',
        });
      });
      return;
    }
    void soundEngine.resumeAudioContext();
    setActiveVideoModal({
      slot: 'opening_replay',
      src: openingVideoSrc,
      title: 'Transmission 00: S.S. Horizon Crash & Awakening',
      subtitle: 'Opening Cinematic Sequence',
    });
  }, [openingVideoSrc, storedVideos]);

  const handleToggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    soundEngine.setMuted(nextMuted);
    if (!nextMuted) {
      soundEngine.playUiClick();
    }
  };

  const handleChangeVolume = (nextVol: number) => {
    const clamped = Math.max(0, Math.min(1, nextVol));
    setMasterVolume(clamped);
    soundEngine.setVolume(clamped);
    if (clamped > 0 && muted) {
      setMuted(false);
      soundEngine.setMuted(false);
    } else if (clamped === 0 && !muted) {
      setMuted(true);
      soundEngine.setMuted(true);
    }
  };

  const triggerBuoyancyBeaconReveal = useCallback(
    async (
      drop: PendingOvernightDuckDrop,
      opts?: { isPreview?: boolean; overridePhotoUrl?: string | null; quietSanctum?: boolean }
    ) => {
      const beaconCard =
        opts?.overridePhotoUrl !== undefined
          ? null
          : await getBuoyancyBeaconCardForDrop(drop.unlockedNumber);
      const resolvedDrop: PendingOvernightDuckDrop = beaconCard
        ? {
            ...drop,
            duckName: beaconCard.title || drop.duckName,
            fileName: beaconCard.fileName || drop.fileName,
            beaconNumber: beaconCard.beaconNumber ?? drop.unlockedNumber,
            hasPhoto: true,
          }
        : drop;
      const resolvedPhoto =
        opts?.overridePhotoUrl !== undefined
          ? opts.overridePhotoUrl
          : (beaconCard?.dataUrl ?? (await getRubberDuckPhoto(drop.duckId)));
      setBuoyancyModalState({
        open: true,
        drop: resolvedDrop,
        photoUrl: resolvedPhoto,
        isPreview: opts?.isPreview,
      });
      const isQuiet = Boolean(opts?.quietSanctum || sanctumMode);
      if (!muted && !isQuiet) {
        void soundEngine.resumeAudioContext();
        playShipSonarPing();
        window.setTimeout(() => {
          playStepScanComplete();
          soundEngine.playCapsuleChime();
        }, 260);
      }
      if (!isQuiet) {
        blueOrbRef.current?.speakVault({
          category: 'buoyancy_beacon_unlock',
          playComedyCategories: ['Celebrations', 'Surprise'],
        });
      }
    },
    [muted, sanctumMode]
  );

  const handleRecordAdvocacyEvent = useCallback(
    (opts: {
      source: AdvocacySourceType;
      detail: string;
      reasonSnippet?: string;
      bypassCooldown?: boolean;
      quietSanctum?: boolean;
    }) => {
      const todayKey = getLocalDateKey();
      if (realWorldAdvocacyCheckInKeyRef.current !== todayKey) {
        realWorldAdvocacyCheckInKeyRef.current = todayKey;
        realWorldAdvocacyCreditedThisCheckInRef.current = false;
      }
      if (opts.source === 'real_world') {
        if (realWorldAdvocacyCreditedThisCheckInRef.current) {
          return;
        }
        realWorldAdvocacyCreditedThisCheckInRef.current = true;
      }

      const hour = new Date().getHours();
      const isBedtimeWindow = missionCtx.activeProtocol === 'E' || hour >= 21 || hour < 6;
      const result = recordSecretAdvocacyCredit({
        source: opts.source,
        detail: opts.detail,
        reasonSnippet: opts.reasonSnippet,
        isBedtimeWindow,
        bypassCooldown: opts.bypassCooldown,
      });

      if (result.triggeredDrop) {
        void triggerBuoyancyBeaconReveal(result.triggeredDrop, {
          quietSanctum: opts.quietSanctum,
        });
      }
    },
    [missionCtx.activeProtocol, triggerBuoyancyBeaconReveal]
  );

  const setSanctumState = useCallback(
    (nextSanctum: boolean, completedCycle = false, opts?: { fromVoiceCommand?: boolean }) => {
      if (nextSanctum === sanctumMode) return;
      setSanctumMode(nextSanctum);

      if (nextSanctum) {
        soundEngine.playSonarPing();
        setShipState((prev) => ({ ...prev, sanctumResonanceMode: true }));
        void updateHorizonState({ sanctumResonanceMode: true });
        if (!opts?.fromVoiceCommand) {
          handleRecordAdvocacyEvent({
            source: 'in_app_sanctum',
            detail: 'Activated Sanctum Resonance Mode for emotional regulation',
            reasonSnippet: 'Engaging Sanctum Resonance Mode when things felt overwhelming',
            quietSanctum: true,
          });
        }
        if (!opts?.fromVoiceCommand && getQuotaSaverVaultMode()) {
          blueOrbRef.current?.speakVault({
            category: 'system_and_modes',
            stepKey: 'sanctum_enter',
          });
        }
      } else if (completedCycle) {
        soundEngine.playCapsuleChime();
        const nextCount = shipState.legendaryUpgradeCount + 1;
        const delta = scaleZoneDelta(
          ZONE_TELEMETRY_WEIGHTS.tidecallersSanctum.sanctumResonanceCycle,
          shipState.zonePacingMultiplier
        );
        const nextSanctumZone = roundZonePct(shipState.zones.tidecallersSanctum + delta);
        const nextGoalProgress = incrementGoalProgressMap(
          shipState.goalProgress,
          mapActivityToGoalIds({ protocolId: 'SANCTUM' })
        );
        const patch: Partial<HorizonShipState> = {
          sanctumResonanceMode: false,
          legendaryUpgradeUnlocked: true,
          legendaryUpgradeCount: nextCount,
          zones: {
            ...shipState.zones,
            tidecallersSanctum: nextSanctumZone,
          },
          goalProgress: nextGoalProgress,
        };
        setShipState((prev) => ({ ...prev, ...patch }));
        void updateHorizonState(patch);
        void addVaultEntry({
          kind: 'upgrade',
          label: `Legendary Ship / Suit Upgrade #${nextCount}`,
          zone: "TIDECALLER'S SANCTUM",
          status: 'active',
          detail: `Awarded for completing Sanctum Resonance regulation cycle #${nextCount}.`,
        });
        void addMissionLog({
          protocolId: 'SANCTUM',
          title: 'Sanctum Resonance Regulation Completed',
          authorizedTitle: shipState.selectedTitle,
          summary: `Stabilized via 4-4-6 breathing cadence. Legendary Ship / Suit Upgrade awarded (#${nextCount}).`,
          capsulesAwarded: 0,
          durationSeconds: 0,
        });
        if (!opts?.fromVoiceCommand && getQuotaSaverVaultMode()) {
          blueOrbRef.current?.speakVault({
            category: 'system_and_modes',
            stepKey: 'sanctum_exit',
          });
        }
      } else {
        soundEngine.playUiClick();
        setShipState((prev) => ({ ...prev, sanctumResonanceMode: false }));
        void updateHorizonState({ sanctumResonanceMode: false });
        if (!opts?.fromVoiceCommand && getQuotaSaverVaultMode()) {
          blueOrbRef.current?.speakVault({
            category: 'system_and_modes',
            stepKey: 'sanctum_exit',
          });
        }
      }
    },
    [sanctumMode, shipState, handleRecordAdvocacyEvent]
  );

  const handleToggleSanctum = useCallback(() => {
    setSanctumState(!sanctumMode, false);
  }, [sanctumMode, setSanctumState]);

  const handleLaunchProtocol = useCallback((pid: ProtocolId) => {
    realWorldAdvocacyCreditedThisCheckInRef.current = false;
    setRequestedProtocol(pid);
    setActiveTab('missions');
    if (getQuotaSaverVaultMode()) {
      const proto = PROTOCOLS[pid];
      if (proto.gateType === 'none') {
        blueOrbRef.current?.speakVault(
          pid === 'C'
            ? {
                category: 'routine_openers',
                stepKey: pid,
                playComedyCategories: ['Shower', 'Hygiene'],
              }
            : {
                category: 'routine_openers',
                stepKey: pid,
                playComedyCategories: ['Hygiene', 'Bathroom'],
                followUpVault: {
                  category: 'routine_steps',
                  stepKey: `${pid}1` as RoutineStepKey,
                },
              }
        );
      } else {
        blueOrbRef.current?.speakVault({
          category:
            pid === 'A'
              ? 'morning_greetings'
              : pid === 'B'
                ? 'afternoon_greetings'
                : 'evening_greetings',
        });
      }
    }
  }, []);

  const showListToast = useCallback((msg: string) => {
    setListToast(msg);
    if (listToastTimerRef.current) {
      window.clearTimeout(listToastTimerRef.current);
    }
    listToastTimerRef.current = window.setTimeout(() => {
      setListToast(null);
      listToastTimerRef.current = null;
    }, 4500);
  }, []);

  useEffect(() => {
    return () => {
      if (listToastTimerRef.current) {
        window.clearTimeout(listToastTimerRef.current);
      }
    };
  }, []);

  // Automated Box 2 Reward & Completed Collection Page Decryption Engine
  const decryptResonanceCapsules = useCallback(
    async (
      count: number,
      sourceLabel: string,
      opts?: { isFirstLedgerUnlock?: boolean; compendiumJustUnlocked?: boolean }
    ) => {
      const currentBox2 = box2Ref.current;
      const nowMs = Date.now();
      const picked =
        count > 0
          ? pickNextRewardsForCapsules(
              currentBox2.rewards,
              count,
              shipState.prioritizeUnownedToys,
              shipState.unlockedRewardIds
            )
          : [];

      const unlockedRewards: RewardCardDoc[] = picked.map((card) => ({
        ...card,
        unlocked: true,
        unlockedAt: nowMs,
        queuedNextDrop: false,
      }));

      const revealPayload: CapsuleRevealPayload = {
        id: nowMs,
        capsulesDecrypted: count,
        isFirstLedgerUnlock: Boolean(opts?.isFirstLedgerUnlock),
        compendiumJustUnlocked: Boolean(opts?.compendiumJustUnlocked),
        unlockedRewards,
        completedCollectionPages: [],
        sourceLabel,
      };

      const rewardSummaryText =
        unlockedRewards.length > 0
          ? `Announce with warm submarine intercom excitement that Explorer Scott just decrypted ${unlockedRewards.length} Resonance Capsule reward card${unlockedRewards.length > 1 ? 's' : ''}: ${unlockedRewards
              .map((r) => `${r.title} (${r.rarity})`)
              .join(', ')}.`
          : opts?.compendiumJustUnlocked
            ? 'Celebrate Explorer Scott reaching the 7-day consistency streak and unlocking the Aurelia Blue Field Compendium!'
            : '';

      if (count > 0) {
        const resolvedPod = findCapsulePodAsset(
          currentBox2,
          vaultAssets,
          rawLocalAssets
        )?.dataUrl;
        setCapsuleAnimState({
          podUrl: resolvedPod,
          unlockedRewards,
          sourceLabel,
          capsulesCount: count,
          onCompleteAction: () => {
            if (unlockedRewards.length === 0) {
              setCapsuleReveal(revealPayload);
            } else {
              void (async () => {
                const liveBox2 = box2Ref.current;
                const nextRewards: Record<string, RewardCardDoc> = { ...liveBox2.rewards };
                for (const updatedCard of unlockedRewards) {
                  nextRewards[updatedCard.itemId] = updatedCard;
                  await saveLocalBox2Reward(updatedCard);
                  await updateCloudRewardFlags(updatedCard.itemId, {
                    unlocked: true,
                    unlockedAt: nowMs,
                    queuedNextDrop: false,
                  });
                }

                const touchedPages = Array.from(
                  new Set(unlockedRewards.map((c) => c.pageNumber))
                );
                const nextCollectionPages: Record<number, CollectionPageDoc> = {
                  ...liveBox2.collectionPages,
                };
                for (const pgNum of touchedPages) {
                  const cardsOnPage = Object.values(nextRewards).filter(
                    (r) => r.pageNumber === pgNum
                  );
                  const existingCollectionPage = nextCollectionPages[pgNum];
                  if (
                    cardsOnPage.length > 0 &&
                    cardsOnPage.every((r) => r.unlocked) &&
                    existingCollectionPage &&
                    !existingCollectionPage.unlocked
                  ) {
                    const unlockedPage: CollectionPageDoc = {
                      ...existingCollectionPage,
                      unlocked: true,
                      unlockedAt: nowMs,
                    };
                    nextCollectionPages[pgNum] = unlockedPage;
                    await saveLocalBox2CollectionPage(unlockedPage);
                    await unlockCloudCollectionPage(pgNum);
                    await addVaultEntry({
                      kind: 'note',
                      label: `Page ${pgNum} Collection Card Unlocked`,
                      zone: 'RESONANCE LEDGER',
                      status: 'decrypted',
                      detail: `Completed all reward cards on Page ${pgNum}.`,
                    });
                  }
                }

                setBox2((prev) => ({
                  ...prev,
                  rewards: { ...prev.rewards, ...nextRewards },
                  collectionPages: { ...prev.collectionPages, ...nextCollectionPages },
                }));

                const nextRewardIds = Array.from(
                  new Set([
                    ...(shipState.unlockedRewardIds ?? []),
                    ...unlockedRewards.map((r) => r.itemId),
                  ])
                );
                const ledgerPatch: Partial<HorizonShipState> = {
                  unlockedRewardIds: nextRewardIds,
                  ledgerUnlocked: true,
                  ledgerCount: nextRewardIds.length,
                };
                setShipState((prev) => ({ ...prev, ...ledgerPatch }));
                await updateHorizonState(ledgerPatch);

                showListToast(
                  unlockedRewards.length === 1
                    ? `Added #${unlockedRewards[0].itemId} ${unlockedRewards[0].title} to Resonance Ledger!`
                    : `Added ${unlockedRewards.length} rewards to Resonance Ledger!`
                );
              })();
            }
            if (rewardSummaryText) {
              blueOrbRef.current?.askPrompt(rewardSummaryText);
            }
          },
        });
      } else {
        setCapsuleReveal(revealPayload);
        if (rewardSummaryText) {
          blueOrbRef.current?.askPrompt(rewardSummaryText);
        }
      }
    },
    [
      shipState.prioritizeUnownedToys,
      shipState.unlockedRewardIds,
      vaultAssets,
      rawLocalAssets,
      showListToast,
    ]
  );

  const handleReleaseContainment = useCallback(async (): Promise<number> => {
    const held = shipState.overnightContainmentPod;
    if (held <= 0) return 0;

    const wasLedgerLocked = !shipState.ledgerUnlocked;
    const patch: Partial<HorizonShipState> = {
      overnightContainmentPod: 0,
      earnedCapsules: shipState.earnedCapsules + held,
      ledgerUnlocked: true,
      ledgerCount: shipState.ledgerCount + held,
    };
    setShipState((prev) => ({ ...prev, ...patch }));
    await updateHorizonState(patch);

    await addVaultEntry({
      kind: 'capsule',
      label: `Morning Release (${held} Capsule${held > 1 ? 's' : ''})`,
      zone: 'GLOWFIN LAGOON',
      status: 'decrypted',
      detail: 'Released from Overnight Containment during Morning Terminal Synchronization.',
    });

    await decryptResonanceCapsules(held, 'Morning Containment Release', {
      isFirstLedgerUnlock: wasLedgerLocked,
    });

    const pendingDuck = popPendingOvernightDuckDrop();
    if (pendingDuck) {
      void triggerBuoyancyBeaconReveal(pendingDuck);
    }

    return held;
  }, [shipState, decryptResonanceCapsules, triggerBuoyancyBeaconReveal]);

  const handleLogGateSync = useCallback(
    async (protocolId: ProtocolId, summary: string) => {
      const syncDelta = scaleZoneDelta(
        ZONE_TELEMETRY_WEIGHTS.liminalLabyrinth.terminalSync,
        shipState.zonePacingMultiplier
      );
      const nextZones = {
        ...shipState.zones,
        liminalLabyrinth: roundZonePct(shipState.zones.liminalLabyrinth + syncDelta),
      };
      const nextGoalProgress = incrementGoalProgressMap(shipState.goalProgress, [
        'goal_35_terminal_sync',
      ]);
      setRecentCheckInSynced(true);
      if (protocolId === 'A') {
        const todayKey = getLocalDateKey();
        setMorningSyncDateKey(todayKey);
        try {
          localStorage.setItem('ss_horizon_morning_sync_date_v1', todayKey);
        } catch {
          // Ignore storage errors
        }
        const pendingDuck = popPendingOvernightDuckDrop();
        if (pendingDuck) {
          void triggerBuoyancyBeaconReveal(pendingDuck);
        }
      }
      setShipState((prev) => ({ ...prev, zones: nextZones, goalProgress: nextGoalProgress }));
      await updateHorizonState({ zones: nextZones, goalProgress: nextGoalProgress });
      await addMissionLog({
        protocolId: 'SYNC',
        title: `Protocol ${protocolId} Synchronization Gate`,
        authorizedTitle: shipState.selectedTitle,
        summary,
        capsulesAwarded: 0,
        durationSeconds: 0,
      });
    },
    [
      shipState.selectedTitle,
      shipState.zones,
      shipState.zonePacingMultiplier,
      shipState.goalProgress,
      triggerBuoyancyBeaconReveal,
    ]
  );

  const handleCompleteProtocol = useCallback(
    async (payload: {
      protocolId: ProtocolId;
      summary: string;
      capsulesEarned: number;
      toOvernightContainment: boolean;
      durationSeconds: number;
      zoneDeltas: Partial<Record<ZoneKey, number>>;
    }) => {
      const proto = PROTOCOLS[payload.protocolId];
      const nextZones = { ...shipState.zones };
      (Object.entries(payload.zoneDeltas) as Array<[ZoneKey, number | undefined]>).forEach(
        ([k, baseVal]) => {
          if (typeof baseVal === 'number' && baseVal > 0) {
            const delta = scaleZoneDelta(baseVal, shipState.zonePacingMultiplier);
            nextZones[k] = roundZonePct(nextZones[k] + delta);
          }
        }
      );

      const { nextGoalProgress } = evaluateStageAutoAdvancement(
        shipState,
        mapActivityToGoalIds({
          protocolId: payload.protocolId,
          title: proto.shortName,
          detail: payload.summary,
        })
      );
      const patch: Partial<HorizonShipState> = {
        zones: nextZones,
        goalProgress: nextGoalProgress,
      };

      let compendiumJustUnlocked = false;
      const wasLedgerLocked = !shipState.ledgerUnlocked;

      // Daily Shower Streak auto-increment + 7-Day Field Compendium Ceremonial Unlock
      if (payload.protocolId === 'C' && payload.capsulesEarned > 0) {
        const todayKey = getLocalDateKey();
        if (shipState.lastShowerDateKey !== todayKey) {
          const nextStreak = shipState.streakDays + 1;
          patch.streakDays = nextStreak;
          patch.lastShowerDateKey = todayKey;
          if (nextStreak >= 7 && !shipState.compendiumUnlocked) {
            patch.compendiumUnlocked = true;
            compendiumJustUnlocked = true;
            await addVaultEntry({
              kind: 'transmission',
              label: 'Field Compendium Online (7-Day Streak)',
              zone: 'S.S. HORIZON',
              status: 'active',
              detail:
                '7-day consistency milestone reached! Unlocked Aurelia Blue Field Compendium & Surface Zone Dividers 1-6.',
            });
          }
        }
      }

      if (payload.capsulesEarned > 0) {
        if (payload.toOvernightContainment) {
          patch.overnightContainmentPod =
            shipState.overnightContainmentPod + payload.capsulesEarned;
          await addVaultEntry({
            kind: 'capsule',
            label: `${proto.codeName} Resonance Capsule`,
            zone: 'GLOWFIN LAGOON',
            status: 'contained',
            detail: 'Secured in Overnight Containment Pod until 07:30 AM Morning Check-In.',
          });
        } else {
          patch.earnedCapsules = shipState.earnedCapsules + payload.capsulesEarned;
          patch.ledgerUnlocked = true;
          patch.ledgerCount = shipState.ledgerCount + payload.capsulesEarned;
          await addVaultEntry({
            kind: 'capsule',
            label: `${proto.codeName} Resonance Capsule`,
            zone: 'GLOWFIN LAGOON',
            status: 'decrypted',
            detail: 'Decrypted immediately upon protocol completion.',
          });
        }
      }

      setShipState((prev) => ({ ...prev, ...patch }));
      await updateHorizonState(patch);
      await addMissionLog({
        protocolId: payload.protocolId,
        title: `${proto.codeName}: ${proto.shortName}`,
        authorizedTitle: shipState.selectedTitle,
        summary: payload.summary,
        capsulesAwarded: payload.capsulesEarned,
        durationSeconds: payload.durationSeconds,
      });

      if (payload.capsulesEarned > 0 && !payload.toOvernightContainment) {
        await decryptResonanceCapsules(
          payload.capsulesEarned,
          `${proto.codeName}: ${proto.shortName}`,
          {
            isFirstLedgerUnlock: wasLedgerLocked,
            compendiumJustUnlocked,
          }
        );
      } else if (compendiumJustUnlocked) {
        await decryptResonanceCapsules(0, '7-Day Shower Streak Milestone', {
          compendiumJustUnlocked: true,
        });
      }
    },
    [shipState, decryptResonanceCapsules]
  );

  const handleGrantTestCapsule = useCallback(async () => {
    const wasLedgerLocked = !shipState.ledgerUnlocked;
    const patch: Partial<HorizonShipState> = {
      earnedCapsules: shipState.earnedCapsules + 1,
      ledgerUnlocked: true,
      ledgerCount: shipState.ledgerCount + 1,
    };
    setShipState((prev) => ({ ...prev, ...patch }));
    await updateHorizonState(patch);
    await addVaultEntry({
      kind: 'capsule',
      label: 'Chief Engineer Test Resonance Capsule',
      zone: 'S.S. HORIZON',
      status: 'decrypted',
      detail: 'Manually granted from Chief Engineer Bay for verification.',
    });
    await decryptResonanceCapsules(1, 'Chief Engineer Test Capsule', {
      isFirstLedgerUnlock: wasLedgerLocked,
    });
  }, [shipState, decryptResonanceCapsules]);

  const handleLogQuickEva = useCallback(
    async (payload: { zoneKey: ZoneKey; title: string; detail: string; boost: number }) => {
      const delta = scaleZoneDelta(payload.boost, shipState.zonePacingMultiplier);
      const nextZones = {
        ...shipState.zones,
        [payload.zoneKey]: roundZonePct(shipState.zones[payload.zoneKey] + delta),
      };
      const { nextGoalProgress } = evaluateStageAutoAdvancement(
        shipState,
        mapActivityToGoalIds({
          protocolId: 'EVA',
          zoneKey: payload.zoneKey,
          title: payload.title,
          detail: payload.detail,
        })
      );
      setShipState((prev) => ({ ...prev, zones: nextZones, goalProgress: nextGoalProgress }));
      await updateHorizonState({ zones: nextZones, goalProgress: nextGoalProgress });
      await addMissionLog({
        protocolId: 'EVA',
        title: payload.title,
        authorizedTitle: shipState.selectedTitle,
        summary: `${payload.detail} (+${delta}%)`,
        capsulesAwarded: 0,
        durationSeconds: 0,
      });
    },
    [shipState, showListToast]
  );

  const upgradesBayUnlocked = Boolean(
    shipState.upgradesBayUnlocked ||
      (shipState.earnedSuitUpgrades ?? []).length >= 1 ||
      (shipState.earnedShipUpgrades ?? []).length >= 1 ||
      (shipState.unlockedUpgradeIds ?? shipState.unlockedUpgrades ?? []).length >= 1
  );

  useEffect(() => {
    if (commsInitialized && !upgradesBayUnlocked && activeTab === 'upgrades') {
      setActiveTab('telemetry');
    }
  }, [commsInitialized, upgradesBayUnlocked, activeTab]);

  // Automatically unlock 12 Suit & Ship Blueprints 1-at-a-time whenever a Surface Zone crosses 50% or 100% Stability
  useEffect(() => {
    if (!commsInitialized) return;
    const suitCodes = shipState.earnedSuitUpgrades ?? [];
    const shipCodes = shipState.earnedShipUpgrades ?? [];
    const sig = `${shipState.zones.glowfinLagoon},${shipState.zones.verdantShoals},${shipState.zones.crystalReef},${shipState.zones.tidecallersSanctum},${shipState.zones.shipyardSector},${shipState.zones.liminalLabyrinth}|${shipState.unlockedUpgrades.join(',')}|${suitCodes.join(',')}|${shipCodes.join(',')}`;
    if (lastUpgradeEvalRef.current === sig) return;
    lastUpgradeEvalRef.current = sig;

    const { nextSuitCodes, nextShipCodes, nextUnlockedIds, newlyUnlocked } =
      evaluateZoneMilestoneUpgrades(
        shipState.zones,
        shipState.unlockedUpgrades,
        shipState.earnedSuitUpgrades,
        shipState.earnedShipUpgrades
      );
    if (newlyUnlocked.length === 0) return;

    const minTxForUpgrades = nextShipCodes.length > 0 ? 3 : nextSuitCodes.length > 0 ? 2 : 1;
    const nextUnlockedTx = Math.max(shipState.unlockedTransmissions, minTxForUpgrades);

    setShipState((prev) => ({
      ...prev,
      upgradesBayUnlocked: true,
      earnedSuitUpgrades: nextSuitCodes,
      earnedShipUpgrades: nextShipCodes,
      unlockedUpgrades: nextUnlockedIds,
      unlockedUpgradeIds: nextUnlockedIds,
      unlockedTransmissions: Math.max(prev.unlockedTransmissions, minTxForUpgrades),
    }));
    void updateHorizonState({
      upgradesBayUnlocked: true,
      earnedSuitUpgrades: nextSuitCodes,
      earnedShipUpgrades: nextShipCodes,
      unlockedUpgrades: nextUnlockedIds,
      unlockedUpgradeIds: nextUnlockedIds,
      unlockedTransmissions: nextUnlockedTx,
    });
    soundEngine.playCapsuleChime();

    const latest = newlyUnlocked[newlyUnlocked.length - 1];
    showListToast(
      `Blueprint Unlocked: ${latest.code} · ${latest.name} (${latest.zoneLabel} ${latest.thresholdPct}%)`
    );
    newlyUnlocked.forEach((bp) => {
      void addVaultEntry({
        kind: 'upgrade',
        label: `Blueprint Unlocked: ${bp.code} ${bp.name}`,
        zone: bp.zoneLabel.toUpperCase(),
        status: 'active',
        detail: `Awarded sequentially at ${bp.thresholdPct}% stability in ${bp.zoneLabel}.`,
      });
    });
  }, [
    commsInitialized,
    shipState.zones,
    shipState.unlockedUpgrades,
    shipState.earnedSuitUpgrades,
    shipState.earnedShipUpgrades,
    shipState.unlockedTransmissions,
    showListToast,
  ]);

  // Automatically unlock Zone 7 (Abyssal Frontier) & Surface Map 2 once all 6 starter zones reach 100% mastery
  useEffect(() => {
    if (!commsInitialized || shipState.abyssalVisible) return;
    const z = shipState.zones;
    if (
      z.glowfinLagoon >= 100 &&
      z.verdantShoals >= 100 &&
      z.crystalReef >= 100 &&
      z.tidecallersSanctum >= 100 &&
      z.shipyardSector >= 100 &&
      z.liminalLabyrinth >= 100
    ) {
      setShipState((prev) => ({ ...prev, abyssalVisible: true }));
      void updateHorizonState({ abyssalVisible: true });
      showListToast('All 6 Surface Sectors Mastered — Abyssal Frontier Illuminated!');
    }
  }, [commsInitialized, shipState.abyssalVisible, shipState.zones, showListToast]);

  // Automatically unlock End-of-Program Mastery Finale (Zypurium Final, S.S. Horizon Divider & Closing Transmission 09)
  // ONLY when all 6 Surface Sectors, Abyssal Frontier, Nova Gloom, Lucent Geode Cavern, and The Luminous Vault reach 100% mastery (decoupled from ACT/CLT).
  useEffect(() => {
    if (!commsInitialized || shipState.programMasteryComplete || shipState.finaleUnlocked) return;
    if (hasProgramMasteryComplete(shipState)) {
      setShipState((prev) => ({
        ...prev,
        programMasteryComplete: true,
        finaleUnlocked: true,
        act24GrandFinaleUnlocked: true,
      }));
      void updateHorizonState({
        programMasteryComplete: true,
        finaleUnlocked: true,
        act24GrandFinaleUnlocked: true,
      });
      void addVaultEntry({
        kind: 'transmission',
        label: '100% Program Mastery Achieved — Luminous Vault Grand Finale',
        zone: 'LUMINOUS VAULT',
        status: 'active',
        detail:
          'All Surface Sectors, Abyssal Frontier, and Subterranean Chambers reached 100% mastery. Final Zypurium dossier & Closing Ceremony Transmission 09 unlocked!',
      });
      showListToast('100% Program Mastery Achieved — Grand Finale & Final Zypurium Unlocked!');
    }
  }, [commsInitialized, shipState, showListToast]);

  // Ref-guarded milestone transition watcher for live Holographic Ship Transmissions (t01, t02, t04-t09)
  useEffect(() => {
    if (!commsInitialized) {
      prevMilestonesRef.current = null;
      return;
    }

    const suitIds = Array.from(
      new Set([
        ...(shipState.unlockedUpgrades ?? []).filter((u) => u.startsWith('exo_')),
        ...codesToUpgradeIds(shipState.earnedSuitUpgrades ?? []),
      ])
    );
    const shipIds = Array.from(
      new Set([
        ...(shipState.unlockedUpgrades ?? []).filter((u) => u.startsWith('ship_')),
        ...codesToUpgradeIds(shipState.earnedShipUpgrades ?? []),
      ])
    );
    const curr = {
      suitIds,
      shipIds,
      abyssal: Boolean(
        shipState.abyssalVisible || (shipState as { abyssalUnlocked?: boolean }).abyssalUnlocked
      ),
      act24: hasReachedAcademicTarget(shipState),
      nova: Boolean(shipState.novaGloomUnlocked),
      geode: Boolean(shipState.lucentGeodeUnlocked),
      vault: Boolean(shipState.luminousVaultUnlocked),
      finale: shipState.programMasteryComplete === true,
    };

    const prev = prevMilestonesRef.current;
    if (!prev) {
      prevMilestonesRef.current = curr;
      return;
    }

    prevMilestonesRef.current = curr;

    if (showOnboarding || activeVideoModal || capsuleAnimState || relicRevealModal.open) {
      return;
    }

    if (!prev.finale && curr.finale) {
      setHologramModal({ open: true, transmissionId: 't09' });
    } else if (!prev.vault && curr.vault) {
      setHologramModal({ open: true, transmissionId: 't08' });
    } else if (!prev.geode && curr.geode) {
      setHologramModal({ open: true, transmissionId: 't07' });
    } else if (!prev.nova && curr.nova) {
      setHologramModal({ open: true, transmissionId: 't05' });
    } else if (!prev.act24 && curr.act24) {
      setHologramModal({ open: true, transmissionId: 't04' });
    } else if (!prev.abyssal && curr.abyssal) {
      setHologramModal({ open: true, transmissionId: 't03' });
    } else if (curr.shipIds.length > prev.shipIds.length) {
      const newShipId = curr.shipIds.find((id) => !prev.shipIds.includes(id));
      setHologramModal({
        open: true,
        transmissionId: 't02',
        overrideUpgradeId: newShipId,
      });
    } else if (curr.suitIds.length > prev.suitIds.length) {
      const newSuitId = curr.suitIds.find((id) => !prev.suitIds.includes(id));
      setHologramModal({
        open: true,
        transmissionId: 't01',
        overrideUpgradeId: newSuitId,
      });
    }
  }, [
    commsInitialized,
    shipState.unlockedUpgrades,
    shipState.earnedSuitUpgrades,
    shipState.earnedShipUpgrades,
    shipState.abyssalVisible,
    shipState.act24Unlocked,
    shipState.actScore,
    shipState.cltScore,
    shipState.novaGloomUnlocked,
    shipState.lucentGeodeUnlocked,
    shipState.luminousVaultUnlocked,
    shipState.programMasteryComplete,
    shipState.finaleUnlocked,
    shipState.act24GrandFinaleUnlocked,
    showOnboarding,
    activeVideoModal,
    capsuleAnimState,
    relicRevealModal.open,
  ]);

  const handleReplaceAllLists = useCallback((nextLists: HorizonUserList[]) => {
    const normalized = ensureBuiltInLists(nextLists);
    saveUserListsLocal(normalized);
    setShipState((prev) => ({ ...prev, userLists: normalized }));
    void updateHorizonState({ userLists: normalized });
  }, []);

  const handleUpdateSingleList = useCallback(
    (
      updatedList: HorizonUserList,
      telemetryCheckInfo?: { completedItem: HorizonListItem }
    ) => {
      const baseLists = ensureBuiltInLists(shipState.userLists);
      const exists = baseLists.some((l) => l.id === updatedList.id);
      const nextLists = ensureBuiltInLists(
        exists
          ? baseLists.map((l) => (l.id === updatedList.id ? updatedList : l))
          : [...baseLists, updatedList]
      );
      saveUserListsLocal(nextLists);

      if (telemetryCheckInfo?.completedItem) {
        const zoneKey = getTelemetryZoneForList(updatedList.sectorId);
        const delta = scaleZoneDelta(0.3, shipState.zonePacingMultiplier);
        const nextZones = {
          ...shipState.zones,
          [zoneKey]: roundZonePct(shipState.zones[zoneKey] + delta),
        };
        const patch: Partial<HorizonShipState> = {
          userLists: nextLists,
          zones: nextZones,
        };
        setShipState((prev) => ({ ...prev, ...patch }));
        void updateHorizonState(patch);
        showListToast(
          `✓ Checked off "${telemetryCheckInfo.completedItem.text}" (+${delta}% telemetry)`
        );
      } else {
        setShipState((prev) => ({ ...prev, userLists: nextLists }));
        void updateHorizonState({ userLists: nextLists });
      }
    },
    [shipState.userLists, shipState.zones, shipState.zonePacingMultiplier, showListToast]
  );

  const handleBlueActions = useCallback(
    (result: BlueTurnResult) => {
      // 1. Update Designation hands-free if Scott verbally stated an authorized designation
      if (
        result.detectedDesignation &&
        AUTHORIZED_TITLES.includes(result.detectedDesignation as AuthorizedTitle)
      ) {
        const nextTitle = result.detectedDesignation as AuthorizedTitle;
        setShipState((prev) => ({ ...prev, selectedTitle: nextTitle }));
        void updateHorizonState({ selectedTitle: nextTitle });
      }

      // 2. Light up voice-first synchronization status indicators
      if (result.syncDetected) {
        setVoiceSyncPulse({
          id: Date.now(),
          flags: result.syncDetected,
        });
        setDailySyncCtx(loadDailySyncContext());
        if (
          result.syncDetected.designation &&
          result.syncDetected.date &&
          result.syncDetected.time
        ) {
          setRecentCheckInSynced(true);
          if (result.syncDetected.weather && result.syncDetected.schedule) {
            const todayKey = getLocalDateKey();
            setMorningSyncDateKey(todayKey);
            try {
              localStorage.setItem('ss_horizon_morning_sync_date_v1', todayKey);
            } catch {
              // Ignore storage errors
            }
            const pendingDuck = popPendingOvernightDuckDrop();
            if (pendingDuck) {
              void triggerBuoyancyBeaconReveal(pendingDuck);
            }
          }
        }
      }

      // 3. Advance active step ONLY if Scott confirmed on-goal completion (zero holdStep)
      if (result.advanceCurrentStep && !result.holdStep) {
        setVoiceAdvanceStepPulse((c) => c + 1);
      }

      // 3a. Differential Reinforcement Gate: track routine quality miss on off-goal/rush without harming System Honesty Streak
      if (
        (result.goalAligned === false || result.isRushed) &&
        ((missionCtx.activeProtocol && missionCtx.activePhase === 'steps') ||
          activeSector === 'crystalReef' ||
          activeSector === 'shipyardSector')
      ) {
        const missRoutine: TargetRoutineId = missionCtx.activeProtocol
          ? resolveTargetRoutineForProtocol(missionCtx.activeProtocol) ?? 'amHygiene'
          : activeSector === 'crystalReef'
            ? 'studying'
            : 'bedroom';
        const {
          nextTargetStages,
          nextProtocolStages,
          nextMastery,
          nextMiss,
          didResetCounter,
          didDownshift,
          newStage,
          missCount,
        } = recordRoutineQualityMiss(shipState, missRoutine);
        const missPatch: Partial<HorizonShipState> = {
          targetRoutineStages: nextTargetStages,
          protocolStages: nextProtocolStages,
          routineMasteryStreaks: nextMastery,
          routineMissCounters: nextMiss,
        };
        setShipState((prev) => ({ ...prev, ...missPatch }));
        void updateHorizonState(missPatch);
        showListToast(
          didResetCounter
            ? `Quality Calibration Reset (${TARGET_ROUTINE_LABELS[missRoutine].label}): 0/14${didDownshift ? ` · Stage ${newStage}` : ''} · Honesty Streak (${shipState.streakDays}d) Safe!`
            : `Differential Gate (${TARGET_ROUTINE_LABELS[missRoutine].label}): Miss ${missCount}/3 · Honesty Streak (${shipState.streakDays}d) Safe!`
        );
      }

      // 3b. Bidirectional Re-Scaffolding: Instant Stage 0 Co-Pilot when help requested, or Stage 1 downshift
      if (result.helpRequested) {
        const helpRoutine: TargetRoutineId = missionCtx.activeProtocol
          ? resolveTargetRoutineForProtocol(missionCtx.activeProtocol) ?? 'amHygiene'
          : activeSector === 'crystalReef'
            ? 'studying'
            : activeSector === 'shipyardSector'
              ? 'bedroom'
              : 'amHygiene';
        const { nextTargetStages, nextProtocolStages } = shiftRoutineToStage0Patch(
          shipState,
          helpRoutine
        );
        const helpPatch: Partial<HorizonShipState> = {
          targetRoutineStages: nextTargetStages,
          protocolStages: nextProtocolStages,
        };
        setShipState((prev) => ({ ...prev, ...helpPatch }));
        void updateHorizonState(helpPatch);
        showListToast(
          `Stage 0 Co-Pilot Engaged: ${TARGET_ROUTINE_LABELS[helpRoutine].label} · Honesty Streak (${shipState.streakDays}d) Safe!`
        );
      } else if (result.downshiftToStage1 && missionCtx.activeProtocol) {
        const pid = missionCtx.activeProtocol;
        if ((shipState.protocolStages[pid] ?? 1) !== 1) {
          const nextStages = { ...shipState.protocolStages, [pid]: 1 as const };
          setShipState((prev) => ({ ...prev, protocolStages: nextStages }));
          void updateHorizonState({ protocolStages: nextStages });
          showListToast(`Recalibrated ${pid} to Stage 1 step-by-step guidance.`);
        }
      }

      // 4. Toggle map zone view if Scott asked to inspect a sector
      if (result.navigateToZone) {
        const validZones: SectorId[] = [
          'horizon',
          'glowfinLagoon',
          'verdantShoals',
          'crystalReef',
          'tidecallersSanctum',
          'shipyardSector',
          'liminalLabyrinth',
        ];
        if (
          validZones.includes(result.navigateToZone) ||
          (result.navigateToZone === 'abyssalFrontier' && shipState.abyssalVisible)
        ) {
          soundEngine.playMapBlip();
          setActiveTab('telemetry');
          setActiveSector(result.navigateToZone);
        }
      }

      // 5. Enter / Exit Sanctum Resonance Mode
      if (result.enterSanctumMode && !sanctumMode) {
        setSanctumState(true, false, { fromVoiceCommand: true });
      } else if (result.exitSanctumMode && sanctumMode) {
        setSanctumState(false, false, { fromVoiceCommand: true });
      }

      // 6. Hands-free Scott's Personal & Sector Lists Operations
      if (result.listOperations && result.listOperations.length > 0) {
        const applied = applyBlueListOperations(shipState.userLists, result.listOperations);
        if (applied.didChange) {
          saveUserListsLocal(applied.nextLists);
          const patch: Partial<HorizonShipState> = { userLists: applied.nextLists };
          if (applied.boostedZones.length > 0) {
            const nextZones = { ...shipState.zones };
            const delta = scaleZoneDelta(0.3, shipState.zonePacingMultiplier);
            for (const z of applied.boostedZones) {
              nextZones[z] = roundZonePct(nextZones[z] + delta);
            }
            patch.zones = nextZones;
          }
          setShipState((prev) => ({ ...prev, ...patch }));
          void updateHorizonState(patch);
          soundEngine.playUiClick();
          if (applied.toasts.length > 0) {
            showListToast(applied.toasts.join(' · '));
          }
        }
      }

      // 7. Secret Self-Advocacy Credit Detection (100% invisible on Scott's UI until surprise duck unlock)
      if (result.helpRequested) {
        handleRecordAdvocacyEvent({
          source: 'in_app_help',
          detail: 'Asked Blue Intercom for step-by-step scaffolding help',
          reasonSnippet: 'Asking Blue for step-by-step scaffolding instead of guessing',
        });
      }
      if (result.vocabClarificationRequested) {
        handleRecordAdvocacyEvent({
          source: 'in_app_vocab',
          detail: 'Asked Blue what an unfamiliar word or prompt meant',
          reasonSnippet: 'Asking what an unfamiliar word meant instead of guessing',
        });
      }
      if (result.enterSanctumMode && !sanctumMode) {
        handleRecordAdvocacyEvent({
          source: 'in_app_sanctum',
          detail: 'Requested Sanctum Resonance Mode via Blue Intercom',
          reasonSnippet: 'Activating Sanctum Resonance Mode when feeling overwhelmed',
          quietSanctum: true,
        });
      }
      if (result.realWorldSelfAdvocacyDetected) {
        const winSummary =
          result.realWorldSelfAdvocacySummary?.trim() ||
          'Reported real-world self-advocacy win to Blue during check-in';
        handleRecordAdvocacyEvent({
          source: 'real_world',
          detail: winSummary,
          reasonSnippet: winSummary,
        });
      }
    },
    [
      shipState,
      activeSector,
      missionCtx.activeProtocol,
      missionCtx.activePhase,
      sanctumMode,
      setSanctumState,
      showListToast,
      handleRecordAdvocacyEvent,
      triggerBuoyancyBeaconReveal,
    ]
  );

  const handleDownshiftToStage1 = useCallback(
    (pid: ProtocolId) => {
      if ((shipState.protocolStages[pid] ?? 1) === 1) return;
      const nextStages = { ...shipState.protocolStages, [pid]: 1 as const };
      setShipState((prev) => ({ ...prev, protocolStages: nextStages }));
      void updateHorizonState({ protocolStages: nextStages });
      showListToast(`Recalibrated ${pid} to Stage 1 step-by-step guidance.`);
    },
    [shipState.protocolStages, showListToast]
  );

  const handleHonestMissReport = useCallback(
    (pid: ProtocolId) => {
      const { nextStages, didDownshift } = buildHonestMissDownshiftPatch(
        shipState.protocolStages,
        pid
      );
      if (didDownshift) {
        setShipState((prev) => ({ ...prev, protocolStages: nextStages }));
        void updateHorizonState({ protocolStages: nextStages });
      }
      void addMissionLog({
        protocolId: pid,
        title: `Zero-Shame Honest Check (${PROTOCOLS[pid].codeName})`,
        authorizedTitle: shipState.selectedTitle,
        summary: `Switched ${PROTOCOLS[pid].codeName} to Stage 1 step-by-step guidance. Consistency streak (${shipState.streakDays}d) preserved.`,
        capsulesAwarded: 0,
        durationSeconds: 0,
      });
      showListToast(
        `Zero-Shame Switch: ${PROTOCOLS[pid].codeName} set to Stage 1 Step-by-Step · Streak (${shipState.streakDays}d) Safe!`
      );
    },
    [shipState.protocolStages, shipState.selectedTitle, shipState.streakDays, showListToast]
  );

  const handleHelpShiftToStage0 = useCallback(
    (routineId: TargetRoutineId) => {
      const { nextTargetStages, nextProtocolStages } = shiftRoutineToStage0Patch(
        shipState,
        routineId
      );
      const patch: Partial<HorizonShipState> = {
        targetRoutineStages: nextTargetStages,
        protocolStages: nextProtocolStages,
      };
      setShipState((prev) => ({ ...prev, ...patch }));
      void updateHorizonState(patch);
      void addMissionLog({
        protocolId: 'EVA',
        title: `Stage 0 Co-Pilot Engaged (${TARGET_ROUTINE_LABELS[routineId].label})`,
        authorizedTitle: shipState.selectedTitle,
        summary: `Explorer Scott requested Co-Pilot support on ${TARGET_ROUTINE_LABELS[routineId].label}. System Honesty Streak (${shipState.streakDays}d) preserved with zero penalty.`,
        capsulesAwarded: 0,
        durationSeconds: 0,
      });
      showListToast(
        `Stage 0 Co-Pilot Engaged: ${TARGET_ROUTINE_LABELS[routineId].label} · Streak (${shipState.streakDays}d) Safe!`
      );
      handleRecordAdvocacyEvent({
        source: 'in_app_help',
        detail: `Asked Blue to walk through ${TARGET_ROUTINE_LABELS[routineId].label}`,
        reasonSnippet: `Asking Blue to walk through ${TARGET_ROUTINE_LABELS[routineId].label} step-by-step`,
      });
    },
    [shipState, showListToast, handleRecordAdvocacyEvent]
  );

  const handleRecordRoutinePass = useCallback(
    (routineId: TargetRoutineId) => {
      const {
        nextTargetStages,
        nextProtocolStages,
        nextMastery,
        nextMiss,
        didPromote,
        newStage,
      } = recordRoutineQualityPass(shipState, routineId);
      const patch: Partial<HorizonShipState> = {
        targetRoutineStages: nextTargetStages,
        protocolStages: nextProtocolStages,
        routineMasteryStreaks: nextMastery,
        routineMissCounters: nextMiss,
      };
      setShipState((prev) => ({ ...prev, ...patch }));
      void updateHorizonState(patch);
      if (didPromote) {
        showListToast(
          `14-Day Routine Mastery! ${TARGET_ROUTINE_LABELS[routineId].label} promoted to Stage ${newStage}!`
        );
      }
    },
    [shipState, showListToast]
  );

  const handleRecordRoutineMiss = useCallback(
    (routineId: TargetRoutineId) => {
      const {
        nextTargetStages,
        nextProtocolStages,
        nextMastery,
        nextMiss,
        didResetCounter,
        didDownshift,
        newStage,
        missCount,
      } = recordRoutineQualityMiss(shipState, routineId);
      const patch: Partial<HorizonShipState> = {
        targetRoutineStages: nextTargetStages,
        protocolStages: nextProtocolStages,
        routineMasteryStreaks: nextMastery,
        routineMissCounters: nextMiss,
      };
      setShipState((prev) => ({ ...prev, ...patch }));
      void updateHorizonState(patch);
      showListToast(
        didResetCounter
          ? `Quality Calibration Reset (${TARGET_ROUTINE_LABELS[routineId].label}): Counter 0/14${didDownshift ? ` · Stage ${newStage}` : ''} · System Honesty Streak (${shipState.streakDays}d) Safe!`
          : `Differential Gate (${TARGET_ROUTINE_LABELS[routineId].label}): Miss ${missCount}/3 · System Honesty Streak (${shipState.streakDays}d) Safe!`
      );
    },
    [shipState, showListToast]
  );

  const handleSaveChiefConfig = async (patch: Partial<HorizonShipState>) => {
    const nextAct = patch.actScore ?? shipState.actScore;
    const nextClt = patch.cltScore ?? shipState.cltScore;
    const nextStreak = patch.streakDays ?? shipState.streakDays;
    let normalizedPatch: Partial<HorizonShipState> =
      nextAct >= 24 || nextClt >= 82 ? { ...patch, act24Unlocked: true } : { ...patch };

    if (nextStreak < 7) {
      normalizedPatch.compendiumUnlocked = false;
    }

    if (normalizedPatch.selectedVoice) {
      setGlobalActiveBlueVoice(normalizedPatch.selectedVoice, { persistStorage: true });
      void clearMismatchedVoiceCaches(normalizedPatch.selectedVoice);
    }

    setShipState((prev) => ({ ...prev, ...normalizedPatch }));
    await updateHorizonState(normalizedPatch);
  };

  const handleResetDayOne = async () => {
    await resetHorizonForDayOne(shipState);
    clearDailySyncContextForDayOne();
    clearLiveBanlist();
    resetSelfAdvocacyForDayOne();
    realWorldAdvocacyCreditedThisCheckInRef.current = false;
    const fresh = loadCachedHorizonState();
    const freshBox2 = await loadAllLocalBox2();
    lastUpgradeEvalRef.current = '';
    prevMilestonesRef.current = null;
    setEngineerMasterView(false);
    setPreviewUnlockLedger(false);
    setChiefEngineerPreviewCompendium(false);
    setPreviewUnlockRelicBook(false);
    setActiveTab('telemetry');
    setShipState(fresh);
    setBox2(freshBox2);
    setSanctumMode(false);
    setActiveSector(null);
    setLogs([]);
    setVaultEntries([]);
    setMorningSyncDateKey('');
    setRecentCheckInSynced(false);
    setDailySyncCtx(null);
    setSundayBriefingDue(isSundayTacticalBriefingDue());
    try {
      localStorage.removeItem('ss_horizon_morning_sync_date_v1');
    } catch {
      // Ignore storage errors
    }
  };

  const handleLockVoice = async (voice: GeminiVoiceName) => {
    await setSelectedBlueVoice(voice);
  };

  const handleChangeVoiceSpeed = async (speed: VoiceSpeedPreset) => {
    soundEngine.setVoiceSpeed(speed);
    setShipState((prev) => ({ ...prev, selectedVoiceSpeed: speed }));
    await updateHorizonState({ selectedVoiceSpeed: speed });
  };

  const handleMarkOpeningWatched = () => {
    setShipState((prev) => ({ ...prev, dayOneOpeningWatched: true }));
    void updateHorizonState({ dayOneOpeningWatched: true });
  };

  const handleTogglePhysicalCollected = useCallback(async (card: RewardCardDoc) => {
    const nextVal = !card.physicalCollected;
    const updatedCard: RewardCardDoc = { ...card, physicalCollected: nextVal };
    setBox2((prev) => ({
      ...prev,
      rewards: {
        ...prev.rewards,
        [card.itemId]: updatedCard,
      },
    }));
    await saveLocalBox2Reward(updatedCard);
    await saveCloudRewardCard(updatedCard);
  }, []);

  const handleToggleRewardUnlocked = useCallback(
    async (card: RewardCardDoc) => {
      const currentlyUnlocked =
        (shipState.unlockedRewardIds ?? []).includes(card.itemId) || card.unlocked;
      const nextVal = !currentlyUnlocked;
      const updatedCard: RewardCardDoc = {
        ...card,
        unlocked: nextVal,
        unlockedAt: nextVal ? card.unlockedAt || Date.now() : 0,
      };
      setBox2((prev) => ({
        ...prev,
        rewards: {
          ...prev.rewards,
          [card.itemId]: updatedCard,
        },
      }));
      await saveLocalBox2Reward(updatedCard);
      await saveCloudRewardCard(updatedCard);

      const currentIds = shipState.unlockedRewardIds ?? [];
      const nextIds = nextVal
        ? Array.from(new Set([...currentIds, card.itemId]))
        : currentIds.filter((id) => id !== card.itemId);
      setShipState((prev) => ({
        ...prev,
        unlockedRewardIds: nextIds,
        ledgerCount: nextIds.length,
      }));
      await updateHorizonState({
        unlockedRewardIds: nextIds,
        ledgerCount: nextIds.length,
      });
    },
    [shipState.unlockedRewardIds]
  );

  const handleTogglePrioritizeUnownedToys = useCallback(async (next: boolean) => {
    setShipState((prev) => ({ ...prev, prioritizeUnownedToys: next }));
    await updateHorizonState({ prioritizeUnownedToys: next });
  }, []);

  const handleUsedGreetingIdsChange = useCallback((nextIds: string[]) => {
    setShipState((prev) => ({ ...prev, usedGreetingIds: nextIds }));
    void updateHorizonState({ usedGreetingIds: nextIds });
  }, []);

  const handleCompleteBriefing = useCallback(() => {
    setBriefingOpen(false);
    setMyListsOpen(false);
    setActiveSector(null);
    setActiveTab('telemetry');
    setShipState((prev) => (prev.briefingSeen ? prev : { ...prev, briefingSeen: true }));
    if (!shipState.briefingSeen) {
      void updateHorizonState({ briefingSeen: true });
    }
  }, [shipState.briefingSeen]);

  const handleTourNavigate = useCallback(
    (nav: {
      tab?: 'telemetry' | 'missions' | 'transmissions';
      sector?: ActiveSectorSelection | null;
      openLists?: boolean;
    }) => {
      if (nav.tab !== undefined) {
        setActiveTab(nav.tab);
      }
      if (nav.sector !== undefined) {
        setActiveSector(nav.sector);
      }
      if (nav.openLists !== undefined) {
        setMyListsOpen(nav.openLists);
      }
    },
    []
  );

  const handleUpdatePillRefill = useCallback(
    async (nextProgress: PillRefillProgress, verifiedWeekLabel?: string) => {
      const nextZones = { ...shipState.zones };
      const patch: Partial<HorizonShipState> = {
        pillRefillProgress: nextProgress,
      };

      if (verifiedWeekLabel) {
        const delta = scaleZoneDelta(3, shipState.zonePacingMultiplier);
        nextZones.verdantShoals = roundZonePct(nextZones.verdantShoals + delta);
        patch.zones = nextZones;
        patch.goalProgress = incrementGoalProgressMap(
          shipState.goalProgress,
          mapActivityToGoalIds({ protocolId: 'NUTRIENT' })
        );
      }

      setShipState((prev) => ({ ...prev, ...patch }));
      await updateHorizonState(patch);

      if (verifiedWeekLabel) {
        // Keep medication names completely out of voice/log spoilers — log safe nutrient tray confirmation only
        await addMissionLog({
          protocolId: 'NUTRIENT',
          title: `Nutrient Tray Refill Verified (${verifiedWeekLabel})`,
          authorizedTitle: shipState.selectedTitle,
          summary: 'Weekly Nutrient Capsule Tray verified and logged.',
          capsulesAwarded: 0,
          durationSeconds: 0,
        });
      }
    },
    [shipState.zones, shipState.zonePacingMultiplier, shipState.selectedTitle, shipState.goalProgress]
  );

  const handleMintCreature = useCallback(
    async (creature: CreatureDossierDoc) => {
      setBox2((prev) => ({
        ...prev,
        creatures: {
          ...prev.creatures,
          [creature.slug]: creature,
        },
      }));
      await saveLocalBox2Creature(creature);
      await saveCloudCreatureDossier(creature);
      const nextIds = Array.from(new Set([...(shipState.unlockedCreatureIds ?? []), creature.slug]));
      const patch: Partial<HorizonShipState> = {
        unlockedCreatureIds: nextIds,
        compendiumCount: nextIds.length,
      };
      setShipState((prev) => ({ ...prev, ...patch }));
      await updateHorizonState(patch);
      await addVaultEntry({
        kind: 'note',
        label: `ACT 24/CLT 82 Specimen Synthesized: ${creature.creatureName}`,
        zone: 'ARCHIVE VAULT',
        status: 'decrypted',
        detail: 'Permanently archived into Aurelia Blue Bio-Scanner (No-Revision Lock).',
      });
    },
    [shipState.unlockedCreatureIds]
  );

  const handleOpenBioScanVideo = useCallback(() => {
    if (!bioScanVideoSrc) return;
    setActiveVideoModal({
      slot: 'bioscan',
      src: bioScanVideoSrc,
      title: 'AURELIA BLUE · BIO-SCAN REVEAL',
      subtitle: 'Deep-Sea Creature Discovery Sequence',
    });
  }, [bioScanVideoSrc]);

  const handleAddCreatureFromBioScan = useCallback(
    async (creature: CreatureDossierDoc) => {
      const unlockedDoc: CreatureDossierDoc = {
        ...creature,
        unlocked: true,
      };
      setBox2((prev) => ({
        ...prev,
        creatures: { ...prev.creatures, [unlockedDoc.slug]: unlockedDoc },
      }));
      await saveLocalBox2Creature(unlockedDoc);
      await saveCloudCreatureDossier(unlockedDoc);
      const nextIds = Array.from(
        new Set([...(shipState.unlockedCreatureIds ?? []), unlockedDoc.slug])
      );
      const patch: Partial<HorizonShipState> = {
        unlockedCreatureIds: nextIds,
        compendiumCount: nextIds.length,
      };
      setShipState((prev) => ({ ...prev, ...patch }));
      await updateHorizonState(patch);
      const canShowCompendium = Boolean(shipState.compendiumUnlocked && shipState.streakDays >= 7);
      await addVaultEntry({
        kind: 'note',
        label: `Bio-Scan Specimen Logged: ${unlockedDoc.creatureName}`,
        zone: canShowCompendium ? 'FIELD COMPENDIUM' : 'SPECIMEN SCANNER',
        status: 'decrypted',
        detail: 'Discovered via Visor Bio-Scan and encrypted into ship storage.',
      });
      showListToast(
        canShowCompendium
          ? `Added ${unlockedDoc.creatureName} to Field Compendium!`
          : `Archived specimen dossier: ${unlockedDoc.creatureName}`
      );
    },
    [shipState.unlockedCreatureIds, shipState.compendiumUnlocked, shipState.streakDays, showListToast]
  );

  const handleRecheckCloudSync = useCallback(async () => {
    const res = await recheckCloudSyncSession();
    if (res.ok) {
      setSyncDiagnostic(null);
      void syncCloudStorageMediaUrls();
      if (res.newlyAuthenticated) {
        setCloudSyncNonce((n) => n + 1);
      }
    } else if (res.error) {
      setSyncDiagnostic(res.error);
    }
    return { ok: res.ok, error: res.error };
  }, []);

  const handleTestBlueComedyCheckIn = useCallback(() => {
    void soundEngine.resumeAudioContext();
    const picked = pickNextComedyStep1TestLine(
      shipState.usedGreetingIds,
      shipState.selectedTitle,
      missionCtx.currentStepInstruction
    );
    setShipState((prev) => ({ ...prev, usedGreetingIds: picked.nextUsedIds }));
    void updateHorizonState({ usedGreetingIds: picked.nextUsedIds });
    setChiefBayOpen(false);
    setActiveTab('missions');
    blueOrbRef.current?.speakText(picked.text);
  }, [
    shipState.usedGreetingIds,
    shipState.selectedTitle,
    missionCtx.currentStepInstruction,
  ]);

  const handleToggleRelicUnlocked = useCallback(
    async (relicId: string) => {
      const current = shipState.unlockedRelicIds ?? shipState.unlockedRelics ?? [];
      const exists = current.includes(relicId);
      const nextRelics = exists
        ? current.filter((id) => id !== relicId)
        : [...current, relicId];
      setShipState((prev) => ({
        ...prev,
        unlockedRelics: nextRelics,
        unlockedRelicIds: nextRelics,
      }));
      await updateHorizonState({
        unlockedRelics: nextRelics,
        unlockedRelicIds: nextRelics,
      });
    },
    [shipState.unlockedRelicIds, shipState.unlockedRelics]
  );

  const handleDiscoverZoneRelic = useCallback(
    async (zoneId: SubterraneanZoneId) => {
      const current = shipState.unlockedRelicIds ?? shipState.unlockedRelics ?? [];
      const nextRelic = pickNextLockedRelic(current, zoneId);
      if (!nextRelic) {
        showListToast('All 18 Subterranean Relics have already been recovered!');
        return;
      }
      const nextRelics = Array.from(new Set([...current, nextRelic.id]));
      const subGoalId =
        zoneId === 'novaGloom'
          ? 'goal_44_beacon_ai_ms'
          : zoneId === 'lucentGeode'
            ? 'goal_47_journaling_purpose'
            : 'goal_48_memory_reason';
      const patch: Partial<HorizonShipState> = {
        unlockedRelics: nextRelics,
        unlockedRelicIds: nextRelics,
        goalProgress: incrementGoalProgressMap(shipState.goalProgress, [subGoalId]),
      };
      setShipState((prev) => ({ ...prev, ...patch }));
      await updateHorizonState(patch);
      await addVaultEntry({
        kind: 'note',
        label: `Relic Recovered: ${nextRelic.code} ${nextRelic.name}`,
        zone: nextRelic.zoneTitle.toUpperCase(),
        status: 'decrypted',
        detail: `${nextRelic.category} excavated at ${nextRelic.depthLabel}.`,
      });
      pendingRelicHologramIdRef.current = nextRelic.id;
      setRelicRevealModal({ open: true, relic: nextRelic });
      showListToast(
        `Relic Recovered: ${nextRelic.code} ${nextRelic.name} (${nextRelics.length}/18)`
      );
    },
    [
      shipState.unlockedRelicIds,
      shipState.unlockedRelics,
      shipState.goalProgress,
      showListToast,
    ]
  );

  const scottEarnedRewards = shipState.unlockedRewardIds ?? [];
  const scottEarnedRelics = shipState.unlockedRelicIds ?? shipState.unlockedRelics ?? [];
  const scottEarnedCompendiumMilestone = Boolean(
    shipState.compendiumUnlocked && shipState.streakDays >= 7
  );

  const isLedgerUnlocked = Boolean(
    shipState.ledgerUnlocked || scottEarnedRewards.length >= 1 || previewUnlockLedger
  );
  const isCompendiumUnlocked = Boolean(
    (scottEarnedCompendiumMilestone === true && shipState.streakDays >= 7) ||
      chiefEngineerPreviewCompendium === true
  );
  const isRelicBookUnlocked = Boolean(
    shipState.relicBookUnlocked ||
      (shipState.novaGloomUnlocked && scottEarnedRelics.length >= 1) ||
      previewUnlockRelicBook
  );
  const showCompendiumToScott = isCompendiumUnlocked;

  const dividerBackups = useMemo(() => {
    const backups: Record<string, string> = {};
    Object.entries(rawLocalAssets).forEach(([k, v]) => {
      if (k.startsWith('backup:') && v) {
        backups[k.slice('backup:'.length)] = v;
      }
    });
    return backups;
  }, [rawLocalAssets]);

  const hasHorizonDivider = Boolean(vaultAssets.ss_horizon_divider);
  const headerInsigniaSrc = hasHorizonDivider ? undefined : assets.horizonInsignia;
  const headerDriveInsigniaId = hasHorizonDivider
    ? undefined
    : shipState.driveImageIds?.horizonInsignia;

  const normalizedUserLists = ensureBuiltInLists(shipState.userLists);
  const activeListCount = normalizedUserLists.reduce(
    (sum, list) => sum + list.items.filter((i) => !i.completed).length,
    0
  );
  const userListTitles = normalizedUserLists.map((l) => l.title);
  const userListsSummary = normalizedUserLists.map((l) => ({
    title: l.title,
    activeItems: l.items
      .filter((i) => !i.completed)
      .slice(0, 15)
      .map((i) =>
        i.subjectTag || i.dueDate
          ? `${i.text}${i.subjectTag ? ` [${i.subjectTag}]` : ''}${i.dueDate ? ` (Due ${i.dueDate})` : ''}`
          : i.text
      ),
  }));

  const pinnedWeeklyGoals = useMemo(
    () =>
      (shipState.pinnedWeeklyGoalIds ?? [])
        .map((id) => CANONICAL_GOAL_BY_ID[id])
        .filter((g): g is NonNullable<typeof g> => Boolean(g))
        .map((g) => ({ id: g.id, zoneTitle: g.zoneTitle, label: g.label })),
    [shipState.pinnedWeeklyGoalIds]
  );
  const morningSyncDoneToday = morningSyncDateKey === getLocalDateKey();

  return (
    <div
      className={`relative min-h-screen overflow-x-hidden overflow-y-auto transition-colors duration-500 ${
        sanctumMode ? 'bg-[#081519] sanctum-grid-bg' : 'bg-[#090f1d] horizon-grid-bg'
      }`}
    >
      <DeepSeaParticles sanctumMode={sanctumMode} />

      {!commsInitialized ? (
        <FrontDoorLock
          expectedCode={shipState.explorerAccessCode}
          croppedInsigniaSrc={extractedInsignias.horizon}
          customInsigniaSrc={headerInsigniaSrc}
          driveInsigniaId={headerDriveInsigniaId}
          onInitialized={handleCommsInitialized}
        />
      ) : (
        <div className="relative z-10 flex min-h-screen flex-col overflow-y-auto">
          <TopTelemetryBar
            selectedTitle={shipState.selectedTitle}
            croppedInsigniaSrc={extractedInsignias.horizon}
            customInsigniaSrc={headerInsigniaSrc}
            driveInsigniaId={headerDriveInsigniaId}
            streakDays={shipState.streakDays}
            actScore={shipState.actScore}
            cltScore={shipState.cltScore}
            cltTarget={shipState.cltTarget ?? 82}
            academicTargetReached={hasReachedAcademicTarget(shipState)}
            unlockedUpgradesCount={
              Array.from(
                new Set([
                  ...(shipState.unlockedUpgrades ?? []),
                  ...codesToUpgradeIds([
                    ...(shipState.earnedSuitUpgrades ?? []),
                    ...(shipState.earnedShipUpgrades ?? []),
                  ]),
                ])
              ).length
            }
            sanctumMode={sanctumMode}
            onToggleSanctum={handleToggleSanctum}
            muted={muted}
            onToggleMute={handleToggleMute}
            masterVolume={masterVolume}
            onChangeVolume={handleChangeVolume}
            onOpenMyLists={() => setMyListsOpen(true)}
            onOpenBriefing={() => {
              unlockBlueAudioContextSync();
              setBriefingOpen(true);
            }}
            activeListCount={activeListCount}
            onOpenChiefEngineer={() => {
              setChiefBayPreverified(false);
              setChiefBayOpen(true);
            }}
            activeTab={activeTab}
            onSelectTab={(tab) => {
              setActiveTab(tab);
              if (tab !== 'telemetry') setActiveSector(null);
            }}
            distractionShieldActive={distractionShieldActive}
            ledgerUnlocked={isLedgerUnlocked}
            compendiumUnlocked={isCompendiumUnlocked}
            relicBookUnlocked={isRelicBookUnlocked}
            buoyancyArchiveUnlocked={selfAdvocacySnapshot.totalDucksEarned >= 1}
            upgradesBayUnlocked={upgradesBayUnlocked}
            onOpenDatabank={(tab) => openBookModal(tab)}
            onOpenBuoyancyArchive={() => setBuoyancyFlipbookModal({ open: true, previewAll: false })}
          />

          <main
            className={`mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8 ${
              briefingOpen ? 'pb-44' : ''
            }`}
          >
            <SanctumResonanceOverlay
              visible={sanctumMode}
              onReturnToStandard={(completedCycle) => setSanctumState(false, completedCycle)}
              legendaryCount={shipState.legendaryUpgradeCount}
            />

            {/* Voice-First Blue Ship Intercom Orb */}
            <BlueIntercomOrb
              ref={blueOrbRef}
              sanctumMode={sanctumMode}
              distractionShieldActive={distractionShieldActive}
              muted={muted}
              selectedTitle={shipState.selectedTitle}
              selectedVoice={shipState.selectedVoice}
              selectedVoiceSpeed={shipState.selectedVoiceSpeed}
              activeTab={activeTab}
              activeProtocol={missionCtx.activeProtocol}
              protocolStages={shipState.protocolStages}
              targetRoutineId={
                missionCtx.activeProtocol
                  ? resolveTargetRoutineForProtocol(missionCtx.activeProtocol)
                  : activeSector === 'crystalReef'
                    ? 'studying'
                    : activeSector === 'shipyardSector'
                      ? 'bedroom'
                      : null
              }
              targetRoutineStages={shipState.targetRoutineStages}
              activePhase={missionCtx.activePhase}
              currentStepInstruction={missionCtx.currentStepInstruction}
              pendingSyncItems={missionCtx.pendingSyncItems}
              userListTitles={userListTitles}
              userListsSummary={userListsSummary}
              streakDays={shipState.streakDays}
              abyssalVisible={shipState.abyssalVisible}
              actScore={shipState.actScore}
              cltScore={shipState.cltScore}
              cltTarget={shipState.cltTarget ?? 82}
              act24Unlocked={hasReachedAcademicTarget(shipState)}
              finaleUnlocked={Boolean(
                shipState.programMasteryComplete ||
                  shipState.finaleUnlocked ||
                  shipState.act24GrandFinaleUnlocked
              )}
              usedGreetingIds={shipState.usedGreetingIds}
              pinnedWeeklyGoals={pinnedWeeklyGoals}
              parentCalibrationNote={shipState.parentCalibrationNote}
              activeEvaPassage={shipState.activeEvaPassage}
              morningSyncDoneToday={morningSyncDoneToday}
              recentCheckInSynced={recentCheckInSynced}
              reportedWeather={dailySyncCtx?.weather}
              reportedSchedule={dailySyncCtx?.schedule}
              onUsedGreetingIdsChange={handleUsedGreetingIdsChange}
              onBlueActions={handleBlueActions}
              onCheckInTriggered={() => {
                realWorldAdvocacyCreditedThisCheckInRef.current = false;
              }}
              initialCaption={bridgeOpeningText}
              onOpenVocalSynth={() => setVocalSynthOpen(true)}
              onTtsDiagnostic={setTtsDiagnostic}
            />

            {/* $0 Today's Synced Weather / Schedule Telemetry Strip */}
            {(dailySyncCtx?.weather || dailySyncCtx?.schedule) && !distractionShieldActive && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/25 bg-slate-900/65 px-4 py-2 font-mono text-[11px] text-slate-300">
                <span className="font-bold uppercase tracking-wider text-cyan-300">
                  Today&apos;s Bridge Sync
                </span>
                <div className="flex flex-wrap items-center gap-4">
                  {dailySyncCtx.weather && (
                    <span>
                      Weather: <strong className="text-slate-100">{dailySyncCtx.weather}</strong>
                    </span>
                  )}
                  {dailySyncCtx.schedule && (
                    <span>
                      Schedule: <strong className="text-slate-100">{dailySyncCtx.schedule}</strong>
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Sunday Evening 3-Step Tactical Briefing Banner */}
            {sundayBriefingDue && !distractionShieldActive && (
              <section className="rounded-2xl border border-amber-400/50 bg-gradient-to-r from-amber-950/35 via-slate-900/90 to-cyan-950/30 p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-amber-300">
                      Sunday Evening Tactical Briefing · Weekly Parent + Explorer Alignment
                    </p>
                    <h3 className="mt-0.5 font-display text-sm sm:text-base font-bold uppercase tracking-wide text-slate-100">
                      3-Step Weekly Ship Calibration
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        setChiefBayOpen(true);
                      }}
                      className="min-h-[34px] rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-3 font-mono text-[11px] font-bold text-cyan-100 hover:bg-cyan-500/30"
                    >
                      Open 2027 Calibration Deck
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playScannerSweep();
                        markSundayTacticalBriefingDoneToday();
                        setSundayBriefingDue(false);
                        showListToast('Sunday Tactical Briefing locked in for the week!');
                      }}
                      className="min-h-[34px] rounded-lg border border-emerald-400/60 bg-emerald-500/20 px-3 font-mono text-[11px] font-bold text-emerald-100 hover:bg-emerald-500/30"
                    >
                      Complete Briefing
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        dismissSundayTacticalBriefingToday();
                        setSundayBriefingDue(false);
                      }}
                      className="min-h-[34px] rounded-lg border border-slate-700 bg-slate-900 px-2.5 font-mono text-[11px] text-slate-400 hover:text-slate-200"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3 text-xs">
                  <div className="rounded-lg border border-slate-800 bg-slate-950/75 px-3 py-2 text-slate-300">
                    <span className="font-mono text-[10px] font-bold text-cyan-300">1. REVIEW</span>
                    <p className="mt-0.5">Scan 51-Goal progress &amp; Call Your Shot calibration trends.</p>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-950/75 px-3 py-2 text-slate-300">
                    <span className="font-mono text-[10px] font-bold text-amber-300">2. PIN TARGETS</span>
                    <p className="mt-0.5">Pin 2–3 Weekly Focus goals &amp; add Parent Calibration Note in 2027.</p>
                  </div>
                  <div className="rounded-lg border border-slate-800 bg-slate-950/75 px-3 py-2 text-slate-300">
                    <span className="font-mono text-[10px] font-bold text-emerald-300">3. LOCK WEEK</span>
                    <p className="mt-0.5">Confirm weekly scaffolding stages (1–5) &amp; click Complete Briefing.</p>
                  </div>
                </div>
              </section>
            )}

            {activeTab === 'telemetry' && (
              <TelemetryConsole
                shipState={shipState}
                assets={assets}
                vaultAssets={vaultAssets}
                extractedInsignias={extractedInsignias}
                archipelagoInsigniaSrc={archipelagoInsignia}
                box2={box2}
                activeSector={activeSector}
                onSelectSector={setActiveSector}
                sanctumMode={sanctumMode}
                engineerPreview={engineerMasterView}
                isLedgerUnlocked={isLedgerUnlocked}
                isCompendiumUnlocked={isCompendiumUnlocked}
                isRelicBookUnlocked={isRelicBookUnlocked}
                buoyancyArchiveUnlocked={selfAdvocacySnapshot.totalDucksEarned >= 1}
                buoyancyDucksEarnedCount={selfAdvocacySnapshot.totalDucksEarned}
                showCompendiumToScott={showCompendiumToScott}
                onLaunchProtocol={handleLaunchProtocol}
                onEnterSanctum={() => setSanctumState(true)}
                onLogQuickEva={handleLogQuickEva}
                onAskBluePrompt={(text) => blueOrbRef.current?.askPrompt(text)}
                onSpeakVault={(req) => blueOrbRef.current?.speakVault(req)}
                onOpenDatabank={(tab) => {
                  openBookModal(tab);
                }}
                onOpenBuoyancyArchive={() =>
                  setBuoyancyFlipbookModal({ open: true, previewAll: false })
                }
                onOpenCreatureLab={() => setCreatureLabOpen(true)}
                onOpenTransmissions={() => setActiveTab('transmissions')}
                onUpdatePillRefill={handleUpdatePillRefill}
                onUpdateList={handleUpdateSingleList}
                hasBioScanVideo={Boolean(bioScanVideoSrc)}
                onPlayBioScanVideo={handleOpenBioScanVideo}
                hasOpeningVideo={Boolean(openingVideoSrc)}
                onPlayOpeningVideo={handlePlayOpeningTransmissionReplay}
                onOpenBioScanReveal={(payload) =>
                  setBioScanModalState({
                    open: true,
                    zoneTitle: payload.zoneTitle,
                    biomeImageSrc: payload.biomeImageSrc,
                    primaryColor: payload.primaryColor,
                    creature: payload.creature ?? null,
                  })
                }
                onDiscoverZoneRelic={(zoneId) => {
                  void handleDiscoverZoneRelic(zoneId);
                }}
                onHelpShiftToStage0={handleHelpShiftToStage0}
                onRecordRoutinePass={handleRecordRoutinePass}
                onRecordRoutineMiss={handleRecordRoutineMiss}
              />
            )}

            {activeTab === 'missions' && (
              <GuidedMissions
                shipState={shipState}
                sanctumMode={sanctumMode}
                requestedProtocol={requestedProtocol}
                onClearRequestedProtocol={() => setRequestedProtocol(null)}
                onActiveRoutineChange={setDistractionShieldActive}
                onMissionContextChange={setMissionCtx}
                voiceSyncPulse={voiceSyncPulse}
                voiceAdvanceStepPulse={voiceAdvanceStepPulse}
                onCompleteProtocol={handleCompleteProtocol}
                onReleaseContainment={handleReleaseContainment}
                onLogGateSync={handleLogGateSync}
                onSyncContextReported={() => setDailySyncCtx(loadDailySyncContext())}
                onOpenPillRefill={() => {
                  soundEngine.playMapBlip();
                  setActiveTab('telemetry');
                  setActiveSector('horizon');
                }}
                onDownshiftToStage1={handleDownshiftToStage1}
                onHonestMissReport={handleHonestMissReport}
                onHelpShiftToStage0={handleHelpShiftToStage0}
                onRecordRoutinePass={handleRecordRoutinePass}
                onRecordRoutineMiss={handleRecordRoutineMiss}
                onSpeakVault={(req) => blueOrbRef.current?.speakVault(req)}
                onSpeakText={(t) => blueOrbRef.current?.speakText(t)}
                onReplyLiveToBlue={(replyText) => blueOrbRef.current?.askPrompt(replyText)}
              />
            )}

            {activeTab === 'transmissions' && !distractionShieldActive && (
              <ShipTransmissions
                shipState={shipState}
                vaultAssets={vaultAssets}
                dividerBackups={dividerBackups}
                box2={box2}
                localOpeningVideoUrl={openingVideoSrc}
                localVideos={storedVideos.urls}
                sanctumMode={sanctumMode}
                onMarkOpeningWatched={handleMarkOpeningWatched}
                onLaunchHologram={(id) => {
                  soundEngine.unlockAudioSync();
                  void soundEngine.resumeAudioContext();
                  setHologramModal({ open: true, transmissionId: id });
                }}
              />
            )}

            {activeTab === 'upgrades' && (
              <SuitShipUpgradesBay
                shipState={shipState}
                box2={box2}
                sanctumMode={sanctumMode}
                forceVisualPreview={engineerMasterView}
              />
            )}
          </main>

          <VocalSynthModal
            open={vocalSynthOpen}
            sanctumMode={sanctumMode}
            selectedVoice={shipState.selectedVoice}
            selectedVoiceSpeed={shipState.selectedVoiceSpeed}
            onClose={() => setVocalSynthOpen(false)}
            onLockVoice={handleLockVoice}
            onChangeVoiceSpeed={handleChangeVoiceSpeed}
            onTtsDiagnostic={setTtsDiagnostic}
          />

          <ChiefEngineerBay
            open={chiefBayOpen}
            initialPinVerified={chiefBayPreverified}
            onClose={() => {
              setChiefBayOpen(false);
              setChiefBayPreverified(false);
              setEngineerMasterView(false);
            }}
            shipState={shipState}
            assets={assets}
            vaultAssets={vaultAssets}
            vaultFileNames={mergedVaultFileNames}
            cloudCleanedDividers={cloudCleanedDividers}
            box2={box2}
            onBox2LocalUpdate={(updater) => setBox2((prev) => updater(prev))}
            onGrantTestCapsule={handleGrantTestCapsule}
            logs={logs}
            vaultEntries={vaultEntries}
            syncDiagnostic={syncDiagnostic}
            ttsDiagnostic={ttsDiagnostic}
            masterVolume={masterVolume}
            onChangeVolume={handleChangeVolume}
            onSaveConfig={handleSaveChiefConfig}
            onResetDayOne={handleResetDayOne}
            videoMeta={storedVideos.meta}
            onRefreshVideos={storedVideos.refresh}
            openingSourceVideoUrl={openingVideoSrc || undefined}
            clippedOpeningVideoUrl={capsuleVideoSrc || undefined}
            customDreamChimeAudioUrl={storedVideos.urls.capsule_dream_chime_audio ?? undefined}
            onOpenLiveMapOnBridge={() => {
              setChiefBayOpen(false);
              setEngineerMasterView(true);
              setActiveTab('telemetry');
              setActiveSector(null);
            }}
            onInspectZoneFromMap={(sectorId) => {
              setChiefBayOpen(false);
              setEngineerMasterView(true);
              setActiveTab('telemetry');
              setActiveSector(sectorId);
            }}
            onReplayOpeningOnboarding={handleReplayOpeningOnboarding}
            onTestOpeningVideo={openingVideoSrc ? handlePlayOpeningTransmissionReplay : undefined}
            onPreviewCapsuleAnim={() => {
              const availableRewards = Object.values(box2.rewards).filter((r) => Boolean(r.dataUrl));
              const sampleReward: RewardCardDoc =
                availableRewards.find((r) => !r.unlocked) ??
                availableRewards[0] ?? {
                  shipId: 'explorer_scott',
                  itemId: 'sample_foodie_card',
                  pageNumber: 1,
                  title: 'Sample Foodie Mini Brands Card #001',
                  rarity: 'Ultra Rare',
                  fileName: 'sample_foodie_card.svg',
                  dataUrl: `data:image/svg+xml;utf8,${encodeURIComponent(
                    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#041926"/><stop offset="50%" stop-color="#09293f"/><stop offset="100%" stop-color="#03121e"/></linearGradient></defs><rect width="1280" height="720" rx="28" fill="url(#bg)" stroke="#38bdf8" stroke-width="6"/><text x="640" y="210" text-anchor="middle" fill="#67e8f9" font-family="system-ui,sans-serif" font-size="34" font-weight="700" letter-spacing="4">RESONANCE LEDGER · SAMPLE FOODIE CARD</text><text x="640" y="370" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-size="68" font-weight="800">Foodie Mini Brands #001</text><text x="640" y="455" text-anchor="middle" fill="#fde68a" font-family="system-ui,sans-serif" font-size="30" font-weight="700">ULTRA RARE DISCOVERY PREVIEW</text><text x="640" y="545" text-anchor="middle" fill="#94a3b8" font-family="system-ui,sans-serif" font-size="24">Upload Box 2 Reward Cards in 2027 to preview your own scanned cards here.</text></svg>`
                  )}`,
                  inPhysicalStash: false,
                  queuedNextDrop: false,
                  unlocked: false,
                  unlockedAt: 0,
                };
              const resolvedPod = findCapsulePodAsset(box2, vaultAssets, rawLocalAssets)?.dataUrl;
              setCapsuleAnimState({
                podUrl: resolvedPod,
                unlockedRewards: [sampleReward],
                sourceLabel: 'Chief Engineer Bay Sandbox',
                capsulesCount: 1,
                onCompleteAction: () => {
                  /* preview only */
                },
              });
            }}
            onOpenCreatureLab={() => {
              setChiefBayOpen(false);
              setCreatureLabOpen(true);
            }}
            onOpenDatabankSandbox={(tab, ledgerView = 'pages') => {
              setChiefBayOpen(false);
              openBookModal(tab, { ledgerView, sandbox: true });
            }}
            onTriggerBioScanPreview={(payload) => {
              setChiefBayOpen(false);
              const firstToken = payload.zoneTitle
                .toLowerCase()
                .replace(/[^a-z\s]/g, ' ')
                .trim()
                .split(/\s+/)[0];
              const unlockedSet = new Set(shipState.unlockedCreatureIds ?? []);
              const validCreatures = Object.values(box2.creatures).filter(
                (c) =>
                  !c.isSpoilerZypurium ||
                  Boolean(shipState.programMasteryComplete || shipState.finaleUnlocked)
              );
              const matched = firstToken
                ? validCreatures.filter(
                    (c) =>
                      String(c.zoneKey).toLowerCase().includes(firstToken) ||
                      c.slug.toLowerCase().includes(firstToken)
                  )
                : [];
              const previewCreature =
                matched.find((c) => !unlockedSet.has(c.slug)) ??
                matched[0] ??
                validCreatures.find((c) => !unlockedSet.has(c.slug)) ??
                validCreatures[0] ??
                null;
              setBioScanModalState({
                open: true,
                zoneTitle: payload.zoneTitle,
                biomeImageSrc: payload.biomeImageSrc,
                primaryColor: payload.primaryColor,
                creature: previewCreature,
              });
            }}
            onPreviewHolographicTransmission={(id) => {
              soundEngine.unlockAudioSync();
              void soundEngine.resumeAudioContext();
              setHologramModal({ open: true, transmissionId: id, isPreview: true });
            }}
            onPreviewRelicReveal={(relicId) => {
              const found = getRelicById(relicId);
              if (found) {
                pendingRelicHologramIdRef.current = null;
                setRelicRevealModal({ open: true, relic: found });
              }
            }}
            onToggleRelicUnlocked={handleToggleRelicUnlocked}
            onRecheckCloudSync={handleRecheckCloudSync}
            onTestBlueComedyCheckIn={handleTestBlueComedyCheckIn}
            engineerMasterView={engineerMasterView}
            onToggleEngineerMasterView={setEngineerMasterView}
            previewUnlockLedger={previewUnlockLedger}
            onTogglePreviewUnlockLedger={setPreviewUnlockLedger}
            chiefEngineerPreviewCompendium={chiefEngineerPreviewCompendium}
            onToggleChiefEngineerPreviewCompendium={setChiefEngineerPreviewCompendium}
            previewUnlockRelicBook={previewUnlockRelicBook}
            onTogglePreviewUnlockRelicBook={setPreviewUnlockRelicBook}
            onPreviewBuoyancyBeacon={(drop, photoUrl) => {
              void triggerBuoyancyBeaconReveal(drop, { isPreview: true, overridePhotoUrl: photoUrl });
            }}
            onTriggerDuckDrop={(drop) => {
              void triggerBuoyancyBeaconReveal(drop);
            }}
            onPreviewFullBuoyancyFlipbook={() => {
              setBuoyancyFlipbookModal({ open: true, previewAll: true });
            }}
            onLockTestBootScreen={() => {
              stopBlueVoice();
              hasSpokenBootGreetingRef.current = false;
              bootGreetingTapMsRef.current = 0;
              setChiefBayOpen(false);
              setEngineerMasterView(false);
              setCommsInitialized(false);
            }}
          />

          <DatabankViewerModal
            open={activeBookModal !== 'none'}
            activeBookModal={activeBookModal}
            initialTab={
              activeBookModal === 'relic_vault'
                ? 'relics'
                : activeBookModal === 'compendium'
                  ? 'compendium'
                  : 'ledger'
            }
            initialLedgerView={databankLedgerView}
            sandboxBypassLock={databankSandboxBypass}
            showLedgerToScott={isLedgerUnlocked}
            showCompendiumToScott={showCompendiumToScott}
            showRelicBookToScott={isRelicBookUnlocked}
            shipState={shipState}
            vaultAssets={vaultAssets}
            box2={box2}
            onClose={() => {
              setActiveBookModal('none');
              setDatabankSandboxBypass(false);
            }}
            onTogglePhysicalCollected={handleTogglePhysicalCollected}
            onToggleRewardUnlocked={handleToggleRewardUnlocked}
            onToggleRelicUnlocked={handleToggleRelicUnlocked}
            onTogglePrioritizeUnownedToys={handleTogglePrioritizeUnownedToys}
            onOpenCreatureLab={() => {
              setActiveBookModal('none');
              setCreatureLabOpen(true);
            }}
            hasBioScanVideo={Boolean(bioScanVideoSrc)}
            onPlayBioScanVideo={handleOpenBioScanVideo}
          />

          <BioScanRevealModal
            open={bioScanModalState.open}
            zoneTitle={bioScanModalState.zoneTitle}
            biomeImageSrc={bioScanModalState.biomeImageSrc}
            primaryColor={bioScanModalState.primaryColor}
            creature={bioScanModalState.creature}
            compendiumUnlocked={showCompendiumToScott}
            onAddToCompendium={handleAddCreatureFromBioScan}
            onClose={() =>
              setBioScanModalState((prev) => ({ ...prev, open: false, creature: null }))
            }
          />

          <SubterraneanRelicRevealModal
            open={relicRevealModal.open}
            relic={relicRevealModal.relic}
            bookPages={box2.bookPages}
            onClose={() => {
              setRelicRevealModal({ open: false, relic: null });
              const pendingId = pendingRelicHologramIdRef.current;
              pendingRelicHologramIdRef.current = null;
              if (pendingId) {
                setHologramModal({
                  open: true,
                  transmissionId: 't06',
                  overrideRelicId: pendingId,
                });
              }
            }}
            onOpenRelicVault={() => {
              pendingRelicHologramIdRef.current = null;
              setRelicRevealModal({ open: false, relic: null });
              openBookModal('relics');
            }}
          />

          <HolographicTransmissionModal
            open={hologramModal.open}
            transmissionId={hologramModal.transmissionId}
            shipState={shipState}
            vaultAssets={vaultAssets}
            dividerBackups={dividerBackups}
            box2={box2}
            localOpeningVideoUrl={openingVideoSrc}
            localTransmissionVideoUrl={
              hologramModal.transmissionId === 't00'
                ? openingVideoSrc
                : storedVideos.urls[hologramModal.transmissionId as VideoSlot] ||
                  storedVideos.urls[`tx_video_${hologramModal.transmissionId.slice(1)}` as VideoSlot] ||
                  undefined
            }
            overrideUpgradeId={hologramModal.overrideUpgradeId}
            overrideRelicId={hologramModal.overrideRelicId}
            isPreview={hologramModal.isPreview}
            muted={muted}
            onClose={() =>
              setHologramModal((prev) => ({
                ...prev,
                open: false,
                overrideUpgradeId: undefined,
                overrideRelicId: undefined,
                isPreview: undefined,
              }))
            }
            onMarkOpeningWatched={handleMarkOpeningWatched}
            onOpenRelicVault={() => {
              setHologramModal((prev) => ({ ...prev, open: false }));
              openBookModal('relics');
            }}
            onTtsDiagnostic={setTtsDiagnostic}
          />

          <CreatureCreationLabModal
            open={creatureLabOpen}
            onClose={() => setCreatureLabOpen(false)}
            vaultAssets={vaultAssets}
            abyssalVisible={shipState.abyssalVisible}
            novaGloomUnlocked={shipState.novaGloomUnlocked}
            lucentGeodeUnlocked={shipState.lucentGeodeUnlocked}
            luminousVaultUnlocked={shipState.luminousVaultUnlocked}
            allowAiImageGeneration={shipState.allowAiImageGeneration}
            compendiumUrl={shipState.compendiumUrl}
            onMintCreature={handleMintCreature}
          />

          <BridgeBriefingModal
            open={briefingOpen}
            shipState={shipState}
            isLedgerUnlocked={isLedgerUnlocked}
            isCompendiumUnlocked={isCompendiumUnlocked}
            isRelicBookUnlocked={isRelicBookUnlocked}
            upgradesBayUnlocked={upgradesBayUnlocked}
            onTourNavigate={handleTourNavigate}
            onClose={handleCompleteBriefing}
          />

          <ResonanceCapsuleRevealModal
            open={Boolean(capsuleAnimState)}
            capsulePodDataUrl={
              capsuleAnimState?.podUrl ||
              findCapsulePodAsset(box2, vaultAssets, rawLocalAssets)?.dataUrl
            }
            clippedOpeningVideoUrl={capsuleVideoSrc || undefined}
            openingSourceVideoUrl={openingVideoSrc || undefined}
            customDreamChimeAudioUrl={storedVideos.urls.capsule_dream_chime_audio ?? undefined}
            playOriginalVideoAudio={shipState.playOriginalVideoAudio ?? true}
            topMaskHeightPct={shipState.topMaskHeightPct ?? 34}
            capsuleHeaderText={
              shipState.capsuleHeaderText ?? 'You Earned a Resonance Capsule Reward!'
            }
            explosionTriggerFromEnd={shipState.explosionTriggerFromEnd ?? 0.45}
            clipStartSec={shipState.capsuleClipStartSec}
            clipEndSec={shipState.capsuleClipEndSec}
            unlockedRewards={capsuleAnimState?.unlockedRewards}
            sourceLabel={capsuleAnimState?.sourceLabel ?? ''}
            capsulesCount={capsuleAnimState?.capsulesCount ?? 1}
            onComplete={() => {
              const done = capsuleAnimState?.onCompleteAction;
              setCapsuleAnimState(null);
              done?.();
            }}
            onSkip={() => {
              const done = capsuleAnimState?.onCompleteAction;
              setCapsuleAnimState(null);
              done?.();
            }}
          />

          <CapsuleRevealModal
            reveal={capsuleReveal}
            shipState={shipState}
            bookPages={box2.bookPages}
            onClose={() => setCapsuleReveal(null)}
            onOpenDatabank={(tab) => {
              openBookModal(tab);
            }}
          />

          <BuoyancyBeaconModal
            open={buoyancyModalState.open}
            drop={buoyancyModalState.drop}
            photoUrl={buoyancyModalState.photoUrl}
            isPreview={buoyancyModalState.isPreview}
            sanctumMode={sanctumMode}
            onClose={() => setBuoyancyModalState({ open: false, drop: null, photoUrl: null })}
            onOpenArchive={() =>
              setBuoyancyFlipbookModal({
                open: true,
                previewAll: Boolean(buoyancyModalState.isPreview),
              })
            }
          />

          <BuoyancyBeaconFlipbookModal
            open={buoyancyFlipbookModal.open}
            previewAll={buoyancyFlipbookModal.previewAll}
            totalDucksEarned={selfAdvocacySnapshot.totalDucksEarned}
            ducks={selfAdvocacySnapshot.ducks}
            archive={buoyancyArchive}
            canvaUrl={selfAdvocacySnapshot.canvaBuoyancyArchiveUrl}
            distractionShieldActive={distractionShieldActive}
            sanctumMode={sanctumMode}
            onClose={() => setBuoyancyFlipbookModal({ open: false, previewAll: false })}
          />

          <OnboardingOverlay
            open={showOnboarding}
            initialProfile={shipState.onboardingProfile}
            hasOpeningVideo={Boolean(openingVideoSrc)}
            horizonInsigniaUrl={extractedInsignias.horizon}
            onComplete={(profile) => {
              void handleOnboardingComplete(profile);
            }}
          />

          <FullScreenVideoPlayer
            open={Boolean(activeVideoModal)}
            src={activeVideoModal?.src}
            title={activeVideoModal?.title}
            subtitle={activeVideoModal?.subtitle}
            onEnded={() => {
              void handleVideoEnded();
            }}
          />

          <MyListsModal
            open={myListsOpen}
            lists={normalizedUserLists}
            sanctumMode={sanctumMode}
            onClose={() => setMyListsOpen(false)}
            onUpdateList={handleUpdateSingleList}
            onReplaceAllLists={handleReplaceAllLists}
          />
        </div>
      )}

      {listToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-[80] flex max-w-md items-center gap-2.5 rounded-xl border border-emerald-400/65 bg-[#041b24]/95 px-4 py-3 font-mono text-xs font-semibold text-emerald-100 shadow-[0_0_24px_rgba(16,185,129,0.3)] backdrop-blur-md"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{listToast}</span>
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}
