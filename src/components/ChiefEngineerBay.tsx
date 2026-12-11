import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Cloud,
  Compass,
  Cpu,
  Crosshair,
  Delete,
  Dna,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Film,
  FolderUp,
  Image as ImageIcon,
  Layers,
  Link2,
  ListChecks,
  Loader2,
  Lock,
  Package,
  Pause,
  Pill,
  Play,
  Radar,
  Radio,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Shield,
  Sliders,
  Sparkles,
  Star,
  Trash2,
  Undo2,
  Upload,
  Volume2,
  Wand2,
  Wrench,
  X,
} from 'lucide-react';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  LEGACY_TO_VAULT_KEY,
  deleteDividerBackup,
  deleteVisualAsset,
  getAllDividerBackups,
  getAllDividerCleanedFlags,
  saveDividerBackup,
  saveDividerCleanedFlag,
  saveVisualAsset,
  type VisualAssetKey,
  type VisualAssetsMap,
} from '../lib/assetStore';
import {
  ASSET_VAULT_SLOTS,
  BOX1_COMMAND_SLOTS,
  BOX1_LOCATION_GROUPS,
  BOX1_MAP_SLOTS,
  EXTRA_SECTOR_BIOME_PREFIXES,
  compressDataUrlTo16x9,
  compressImageToDataUrl,
  compressSquareInsigniaFile,
  findNextAvailableBiomeSlot,
  getBiomeGalleryKeysByBaseKey,
  getDirectInsigniaSlotKey,
  getInsigniaOverrideSlotKey,
  matchFilenameToVaultSlot,
  type AssetVaultSlotKey,
  type CloudAssetsMap,
} from '../lib/assetVaultSlots';
import {
  BOOK_8_CARDS,
  CREATURE_ZONES_10,
  RELIC_BOOK_COVER_SLOTS,
  UPGRADE_VISUAL_SLOTS,
  ZYPURIUM_SLOTS,
  assignBox2BCollectionFiles,
  compressBox2Image,
  deleteLocalBox2BookPage,
  deleteLocalBox2CollectionPage,
  deleteLocalBox2Creature,
  deleteLocalBox2Reward,
  extractExplicitCollectionPage,
  fileToRawDataUrl,
  findCapsulePodAsset,
  getChecklistAsset,
  isHiddenUnfilledSlot,
  normalizeBox2BaseName,
  parseBox2ARewardFilename,
  parseBox2CBookFilename,
  parseBox2DCreatureFilename,
  parseBox2RelicFilename,
  parseBox2UpgradeFilename,
  resolveVaultBookPage,
  saveLocalBox2BookPage,
  saveLocalBox2CollectionPage,
  saveLocalBox2Creature,
  saveLocalBox2Reward,
  sortRewardsNaturally,
} from '../lib/box2Vault';
import { parseAureliaLinksText } from '../lib/driveAssets';
import {
  cleanupMisplacedBox2Vault,
  deleteCloudBookPage,
  deleteCloudCollectionPage,
  deleteCloudCreatureDossier,
  deleteCloudRewardCard,
  deleteCloudVaultAsset,
  markChiefZoneCalibrated,
  saveCloudBookPage,
  saveCloudCollectionPage,
  saveCloudCreatureDossier,
  saveCloudRewardCard,
  saveCloudVaultAsset,
  updateCloudRewardFlags,
} from '../lib/firebase';
import { ABYSSAL_ZONE, PROTOCOLS, SURFACE_ZONES } from '../lib/protocols';
import {
  CANONICAL_51_GOALS,
  CANONICAL_GOAL_BY_ID,
  CANONICAL_ZONE_GROUPS,
  SCAFFOLDING_STAGE_META,
  buildDefaultGoalProgress,
  incrementGoalProgressMap,
  type CanonicalZoneKey,
} from '../lib/curriculumGoals';
import { SECTOR_DOSSIERS } from '../lib/sectorData';
import {
  INSIGNIA_BADGE_SPECS,
  getDefaultCropForBadge,
  useExtractedInsignias,
} from '../lib/insigniaExtractor';
import { useBlueVoice } from '../context/BlueVoiceContext';
import {
  getLatestTtsStatus,
  subscribeLatestTtsStatus,
  type LiveTtsStatusInfo,
} from '../lib/activeBlueVoiceStore';
import {
  CANONICAL_COMEDY_CATEGORIES,
  clearAllComedyClips,
  deleteComedyClip,
  getComedyCategoryLabel,
  getComedyClipVolume,
  getRecentComedyClipIds,
  listComedyClipMeta,
  normalizeCategoriesList,
  playComedyClipById,
  recordPlayedComedyClip,
  runDashRescanV4Migration,
  saveComedyClipsBatch,
  setComedyClipVolume,
  stopComedyClipAudio,
  updateComedyClipMeta,
  type CanonicalComedyCategoryId,
  type ComedyClipCategory,
  type ComedyClipMeta,
} from '../lib/comedyClipsStore';
import {
  QUOTA_SAVER_VAULT_EVENT,
  VAULT_SCRIPT_COUNT,
  drawVaultScriptWithMeta,
  getQuotaSaverVaultMode,
  setQuotaSaverVaultMode,
  type BlueVoiceVaultCategory,
  type RoutineStepKey,
} from '../data/blueVoiceVault';
import {
  EXEC_TELEMETRY_UPDATED_EVENT,
  clearExecTelemetry,
  loadExecTelemetry,
  type ExecTelemetryLog,
} from '../lib/execTelemetryStore';
import { STAGE0_COPILOT_SCRIPTS, TARGET_ROUTINE_LABELS } from '../data/routineCommsBeats';
import { soundEngine } from '../lib/soundEngine';
import {
  BUOYANCY_ARCHIVE_UPDATED_EVENT,
  EMPTY_BUOYANCY_ARCHIVE_STATE,
  IN_APP_ADVOCACY_COOLDOWN_MS,
  SELF_ADVOCACY_UPDATED_EVENT,
  compressBuoyancyArchivePageImage,
  deleteBuoyancyArchivePage,
  loadBuoyancyArchiveState,
  loadDailySyncContext,
  loadLiveBanlist,
  loadSelfAdvocacyState,
  matchBuoyancyArchiveFilename,
  normalizeRoutineMasteryStreaks,
  normalizeRoutineMissCounters,
  normalizeTargetRoutineStages,
  recordLiveBanlistItems,
  recordRoutineQualityMiss,
  recordSecretAdvocacyCredit,
  saveBuoyancyArchivePage,
  setCanvaBuoyancyArchiveUrl,
  setSelfAdvocacyThreshold,
  type AdvocacySourceType,
  type BuoyancyArchivePageDoc,
  type BuoyancyArchiveSlotKind,
  type BuoyancyArchiveState,
  type PendingOvernightDuckDrop,
  type SelfAdvocacySecretState,
} from '../services/aureliaCanonEngine';
import {
  publishAllLoadedMediaToCloud,
  type CloudPublishProgress,
  type CloudVaultCategory,
} from '../services/cloudAssetVault';
import { converseWithBlue } from '../services/blueChat';
import {
  previewBlueVoiceOption,
  speakAsBlue,
  stopBlueVoice,
  unlockBlueAudioContextSync,
} from '../services/blueVoice';
import {
  playAirlockLaunch,
  playBioScannerAlarm,
  playNightlyPowerDown,
  playSonarPing as playCanonSonarPing,
  playStepScanComplete,
} from '../services/shipSfx';
import {
  deleteLocalVideoBlob,
  formatVideoSize,
  saveLocalVideoBlob,
  type VideoMeta,
  type VideoSlot,
} from '../lib/videoStore';
import {
  DEFAULT_ARCHIPELAGO_PIN_POS,
  DEFAULT_DRIVE_IMAGE_IDS,
  DEFAULT_HOTSPOT_OFFSETS,
  DEFAULT_INSIGNIA_CROPS,
  DEFAULT_PILL_LOADOUT,
  DEFAULT_SUB_MAP_COORDS,
  GEMINI_MALE_VOICES,
  REWARD_RARITIES,
  type ActiveSectorSelection,
  type BookPageDoc,
  type BookPageSlotKey,
  type Box2VaultState,
  type CollectionPageDoc,
  type CreatureDossierDoc,
  type GeminiVoiceName,
  hasReachedAcademicTarget,
  type HorizonShipState,
  type InsigniaBadgeId,
  type InsigniaCropSource,
  type MissionLogEntry,
  type ProtocolId,
  type RewardCardDoc,
  type RewardRarity,
  type ScaffoldingStage,
  type SectorId,
  type SubterraneanZoneId,
  TARGET_ROUTINE_IDS,
  type TargetRoutineId,
  type VaultEntry,
  type ZonePacingMultiplier,
} from '../types/horizon';
import {
  ensureSubTextLinksV7Migration,
  loadSubMapCoords,
  loadSubterraneanHitboxes,
  loadSurfaceHitboxes,
  loadSurfaceMapCoords,
  resetSubMapCoords,
  resetSubterraneanHitboxes,
  resetSurfaceHitboxes,
  resetSurfaceMapCoords,
  saveSubMapCoords,
  saveSubterraneanHitboxes,
  saveSurfaceHitboxes,
  saveSurfaceMapCoords,
  type MapHitboxRect,
} from '../lib/mapCoordsStorage';
import { AureliaBlueMap, type MapDepthLayer } from './AureliaBlueMap';
import { CanonImage } from './CanonImage';
import { DividerQuickPatchModal } from './DividerQuickPatchModal';
import { SECTOR_META } from './HorizonEmblems';
import { SUBTERRANEAN_RELICS, SubterraneanRelicSvg } from '../lib/subterraneanRelics';
import {
  CANONICAL_TRANSMISSIONS,
  type TransmissionId,
} from '../lib/transmissionsCatalog';
import { SUBTERRANEAN_ZONE_PROFILES } from './SubterraneanZoneView';
import { HologramSchematicSvg } from './SuitShipUpgradesBay';
import {
  EXO_SUIT_BLUEPRINTS,
  SHIP_BLUEPRINTS,
  SUIT_AND_SHIP_BLUEPRINTS,
  codesToUpgradeIds,
  upgradeIdsToCodes,
} from '../lib/upgradesCatalog';
import type { TtsDiagnosticInfo } from './VocalSynthModal';

const CHIEF_ENGINEER_PIN = '2027';

const VISUAL_ASSET_SLOTS: Array<{ key: VisualAssetKey; label: string }> = [
  { key: 'aureliaMap', label: 'Aurelia Blue Map' },
  { key: 'horizonInterior', label: 'S.S. Horizon Interior' },
  { key: 'glowfinLagoon', label: 'Glowfin Lagoon' },
  { key: 'verdantShoals', label: 'Verdant Shoals' },
  { key: 'crystalReef', label: 'Crystal Reef' },
  { key: 'tidecallersSanctum', label: "Tidecaller's Sanctum" },
  { key: 'shipyardSector', label: 'Shipyard Sector' },
  { key: 'liminalLabyrinth', label: 'Liminal Labyrinth' },
];

interface UnmatchedPendingFile {
  id: string;
  fileName: string;
  dataUrl: string;
  file?: File;
  selectedSlot: AssetVaultSlotKey | '';
}

interface ChiefEngineerBayProps {
  open: boolean;
  initialPinVerified?: boolean;
  onClose: () => void;
  shipState: HorizonShipState;
  assets: VisualAssetsMap;
  vaultAssets: CloudAssetsMap;
  vaultFileNames?: Record<string, string>;
  cloudCleanedDividers?: Record<string, boolean>;
  box2: Box2VaultState;
  onBox2LocalUpdate: (updater: (prev: Box2VaultState) => Box2VaultState) => void;
  onGrantTestCapsule: () => Promise<void>;
  logs: MissionLogEntry[];
  vaultEntries: VaultEntry[];
  syncDiagnostic: string | null;
  ttsDiagnostic: TtsDiagnosticInfo | null;
  masterVolume: number;
  onChangeVolume: (next: number) => void;
  onSaveConfig: (patch: Partial<HorizonShipState>) => Promise<void>;
  onResetDayOne: () => Promise<void>;
  videoMeta: Record<VideoSlot, VideoMeta | null>;
  onRefreshVideos: () => Promise<void> | void;
  onReplayOpeningOnboarding: () => void;
  onTestOpeningVideo?: () => void;
  onPreviewCapsuleAnim?: () => void;
  onOpenCreatureLab: () => void;
  onOpenDatabankSandbox?: (
    tab: 'ledger' | 'compendium' | 'relics',
    ledgerView?: 'pages' | 'checklist' | 'checklist_pdf'
  ) => void;
  onTriggerBioScanPreview?: (payload: {
    zoneTitle: string;
    biomeImageSrc?: string;
    primaryColor?: string;
  }) => void;
  onPreviewHolographicTransmission?: (id: TransmissionId) => void;
  onPreviewRelicReveal?: (relicId: string) => void;
  onToggleRelicUnlocked?: (relicId: string) => Promise<void> | void;
  onRecheckCloudSync?: () => Promise<{ ok: boolean; error: string | null }>;
  onTestBlueComedyCheckIn?: () => void;
  openingSourceVideoUrl?: string;
  clippedOpeningVideoUrl?: string;
  customDreamChimeAudioUrl?: string;
  onOpenLiveMapOnBridge?: () => void;
  onInspectZoneFromMap?: (sectorId: ActiveSectorSelection) => void;
  engineerMasterView: boolean;
  onToggleEngineerMasterView: (next: boolean) => void;
  previewUnlockLedger?: boolean;
  onTogglePreviewUnlockLedger?: (next: boolean) => void;
  chiefEngineerPreviewCompendium?: boolean;
  onToggleChiefEngineerPreviewCompendium?: (next: boolean) => void;
  previewUnlockRelicBook?: boolean;
  onTogglePreviewUnlockRelicBook?: (next: boolean) => void;
  onPreviewBuoyancyBeacon?: (drop: PendingOvernightDuckDrop, photoUrl: string | null) => void;
  onTriggerDuckDrop?: (drop: PendingOvernightDuckDrop) => void;
  onPreviewFullBuoyancyFlipbook?: () => void;
  onLockTestBootScreen?: () => void;
}

function buildDefaultAiPromptForZone(zoneId: ActiveSectorSelection): string {
  if (zoneId === 'archipelago') {
    return 'Subnautica-inspired Aurelia Blue sunlit tropical oceanic archipelago above an endless alien sea, volcanic mist cliffs, bioluminescent coral shallows, atmospheric cinematic wide shot, crisp sci-fi marine exploration aesthetic, no text or HUD labels.';
  }
  if (zoneId === 'novaGloom' || zoneId === 'lucentGeode' || zoneId === 'luminousVault') {
    const sub = SUBTERRANEAN_ZONE_PROFILES[zoneId];
    return `Subnautica-inspired Aurelia Blue subterranean chamber concept art for ${sub.title}: ${sub.atmosphere}. Luminous deep-ocean cavern, atmospheric lighting, no text or HUD labels.`;
  }
  const d = SECTOR_DOSSIERS[zoneId];
  return `Subnautica-inspired Aurelia Blue deep-sea environment wide concept art for ${d.title}: ${d.visualsAndAtmosphere}. Palette: ${d.paletteLabel}. Atmospheric volumetric underwater lighting, crisp sci-fi marine biology aesthetic, no text or HUD labels.`;
}

export const ChiefEngineerBay: React.FC<ChiefEngineerBayProps> = ({
  open,
  initialPinVerified = false,
  onClose,
  shipState,
  assets,
  vaultAssets,
  vaultFileNames,
  cloudCleanedDividers,
  box2,
  onBox2LocalUpdate,
  onGrantTestCapsule,
  logs,
  vaultEntries,
  syncDiagnostic,
  ttsDiagnostic,
  masterVolume,
  onChangeVolume,
  onSaveConfig,
  onResetDayOne,
  videoMeta,
  onRefreshVideos,
  onReplayOpeningOnboarding,
  onTestOpeningVideo,
  onPreviewCapsuleAnim,
  onOpenCreatureLab,
  onOpenDatabankSandbox,
  onTriggerBioScanPreview,
  onPreviewHolographicTransmission,
  onPreviewRelicReveal,
  onToggleRelicUnlocked,
  onRecheckCloudSync,
  onTestBlueComedyCheckIn,
  openingSourceVideoUrl,
  clippedOpeningVideoUrl,
  customDreamChimeAudioUrl,
  onOpenLiveMapOnBridge,
  onInspectZoneFromMap,
  engineerMasterView,
  onToggleEngineerMasterView,
  previewUnlockLedger = false,
  onTogglePreviewUnlockLedger,
  chiefEngineerPreviewCompendium = false,
  onToggleChiefEngineerPreviewCompendium,
  previewUnlockRelicBook = false,
  onTogglePreviewUnlockRelicBook,
  onPreviewBuoyancyBeacon,
  onTriggerDuckDrop,
  onPreviewFullBuoyancyFlipbook,
  onLockTestBootScreen,
}) => {
  const { selectedBlueVoice, activeGeminiVoice, setSelectedBlueVoice } = useBlueVoice();
  const [liveTtsStatus, setLiveTtsStatus] = useState<LiveTtsStatusInfo | null>(() =>
    getLatestTtsStatus()
  );
  useEffect(() => {
    const unsubStatus = subscribeLatestTtsStatus(setLiveTtsStatus);
    return () => {
      unsubStatus();
    };
  }, []);
  const [quotaSaverVaultMode, setQuotaSaverVaultModeState] = useState<boolean>(() =>
    getQuotaSaverVaultMode()
  );
  useEffect(() => {
    const syncQuotaSaver = () => {
      setQuotaSaverVaultModeState(getQuotaSaverVaultMode());
    };
    window.addEventListener(QUOTA_SAVER_VAULT_EVENT, syncQuotaSaver);
    return () => {
      window.removeEventListener(QUOTA_SAVER_VAULT_EVENT, syncQuotaSaver);
    };
  }, []);
  const [pinVerified, setPinVerified] = useState(Boolean(initialPinVerified));
  const [pinDigits, setPinDigits] = useState('');
  const [pinError, setPinError] = useState('');

  const [draft, setDraft] = useState<HorizonShipState>(shipState);
  const [saving, setSaving] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [confirmDayOneReset, setConfirmDayOneReset] = useState(false);
  const [assetStatusMsg, setAssetStatusMsg] = useState<string | null>(null);
  const [bulkLinksText, setBulkLinksText] = useState('');
  const [bulkImportMsg, setBulkImportMsg] = useState<string | null>(null);
  const [selectedHotspot, setSelectedHotspot] = useState<SectorId>('horizon');
  const [selectedBadgeId, setSelectedBadgeId] = useState<InsigniaBadgeId>('horizon');
  const [batchProcessing, setBatchProcessing] = useState(false);
  const [batchDragOver, setBatchDragOver] = useState(false);
  const [batchSummary, setBatchSummary] = useState<string | null>(null);
  const [box1ErrorToast, setBox1ErrorToast] = useState<string | null>(null);
  const [slotSaveStatus, setSlotSaveStatus] = useState<
    Record<string, { state: 'saving' | 'saved' | 'error'; detail?: string }>
  >({});
  const [unmatchedFiles, setUnmatchedFiles] = useState<UnmatchedPendingFile[]>([]);
  const [expandedCurriculumZones, setExpandedCurriculumZones] = useState<
    Partial<Record<CanonicalZoneKey, boolean>>
  >({ horizon: true, glowfinLagoon: true });
  const [curriculumSearch, setCurriculumSearch] = useState('');

  // Box 2 batch uploader & Physical Toy Stash state (all hooks strictly above early return)
  const [box2Progress, setBox2Progress] = useState<{
    zone: '2A' | '2B' | '2C' | '2D' | '2E' | '2F';
    done: number;
    total: number;
    currentFile: string;
  } | null>(null);
  const [box2DragOverZone, setBox2DragOverZone] = useState<
    '2A' | '2B' | '2C' | '2D' | '2E' | '2F' | null
  >(null);
  const [box2Summary, setBox2Summary] = useState<string | null>(null);
  const [box2UploadReport, setBox2UploadReport] = useState<{
    zone: '2A' | '2B' | '2C' | '2D' | '2E' | '2F';
    uploadedCount: number;
    skippedDuplicates: string[];
    note?: string;
  } | null>(null);
  const [box2Unmatched, setBox2Unmatched] = useState<string[]>([]);
  const [fastFillMissingOnly, setFastFillMissingOnly] = useState(true);
  const [hideUnfilledSlots, setHideUnfilledSlots] = useState(true);
  const [rewardSlotFilter, setRewardSlotFilter] = useState<
    'all' | 'missing' | 'slides_120' | 'inspect_78_83'
  >('all');
  const [cleaningMisplaced, setCleaningMisplaced] = useState(false);
  const [stashSearch, setStashSearch] = useState('');
  const [stashFilter, setStashFilter] = useState<'all' | 'stash' | 'unearned' | 'unlocked'>('all');
  const [box2ActiveTab, setBox2ActiveTab] = useState<
    'all' | 'rewards' | 'collection_covers' | 'creatures' | 'relics' | 'upgrades'
  >('all');
  const [grantingTestCapsule, setGrantingTestCapsule] = useState(false);

  // Multi-image galleries, 1:1 insignia overrides, videos, and AI image generator hooks (all above early return!)
  const [insigniaUploading, setInsigniaUploading] = useState(false);
  const [galleryZoneId, setGalleryZoneId] = useState<ActiveSectorSelection>('glowfinLagoon');
  const [galleryUploading, setGalleryUploading] = useState(false);
  const [videoBusySlot, setVideoBusySlot] = useState<VideoSlot | null>(null);
  const [aiZoneId, setAiZoneId] = useState<ActiveSectorSelection>('glowfinLagoon');
  const [aiPrompt, setAiPrompt] = useState<string>(() =>
    buildDefaultAiPromptForZone('glowfinLagoon')
  );
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiSaving, setAiSaving] = useState(false);
  const [aiPreviewUrl, setAiPreviewUrl] = useState<string | null>(null);
  const [aiStatusMsg, setAiStatusMsg] = useState<string | null>(null);

  // Engineer Testing & Demo Sandbox controls (strictly above early return)
  const [sandboxMapStage, setSandboxMapStage] = useState<number>(0);
  const [sandboxUpgradeIdx, setSandboxUpgradeIdx] = useState<number>(0);
  const [sandboxUpgradeEarnedPreview, setSandboxUpgradeEarnedPreview] = useState<boolean>(true);
  const [sandboxBioZonePrefix, setSandboxBioZonePrefix] = useState<string>('verdant');
  const [sandboxTransmissionId, setSandboxTransmissionId] = useState<TransmissionId>('t00');
  const [tx09UrlOverride, setTx09UrlOverride] = useState<string>(() =>
    typeof window !== 'undefined' ? window.localStorage.getItem('ss_horizon_tx09_url') || '' : ''
  );
  const [sandboxRelicId, setSandboxRelicId] = useState<string>('S01');
  const [complianceInspectorOpen, setComplianceInspectorOpen] = useState<boolean>(false);
  const [recheckingSync, setRecheckingSync] = useState<boolean>(false);
  const [previewingBlueVoice, setPreviewingBlueVoice] = useState<GeminiVoiceName | null>(null);
  const [recheckSyncMsg, setRecheckSyncMsg] = useState<string | null>(null);

  // Comedy, Show, Movie & Meme Soundboard state (strictly above early return)
  const [comedyClips, setComedyClips] = useState<ComedyClipMeta[]>([]);
  const [comedyCategoryFilter, setComedyCategoryFilter] = useState<'all' | ComedyClipCategory>('all');
  const [comedyViewMode, setComedyViewMode] = useState<'grouped' | 'flat'>('grouped');
  const [comedyTestTarget, setComedyTestTarget] = useState<string>('random_eligible');
  const [comedyClipVolume, setComedyClipVolumeState] = useState<number>(() => getComedyClipVolume());
  const [comedyDragOver, setComedyDragOver] = useState<boolean>(false);
  const [comedyUploading, setComedyUploading] = useState<boolean>(false);
  const [playingComedyClipId, setPlayingComedyClipId] = useState<string | null>(null);
  const [testingRandomComedyClip, setTestingRandomComedyClip] = useState<boolean>(false);
  const [comedyBoardStatus, setComedyBoardStatus] = useState<string | null>(null);
  const [confirmWipeAllClips, setConfirmWipeAllClips] = useState<boolean>(false);
  const [openCategoryPickerKey, setOpenCategoryPickerKey] = useState<string | null>(null);
  const comedyFileInputRef = useRef<HTMLInputElement | null>(null);
  const [execTelemetry, setExecTelemetry] = useState<ExecTelemetryLog>(() => loadExecTelemetry());

  // Routine Theater Simulator (Audition Scott's Live Experience — 100% isolated local state)
  const [auditionRoutine, setAuditionRoutine] = useState<ProtocolId>('A');
  const [auditionTargetRoutine, setAuditionTargetRoutine] = useState<TargetRoutineId | null>(null);
  const [auditionStage, setAuditionStage] = useState<ScaffoldingStage>(1);
  const [auditionActive, setAuditionActive] = useState<boolean>(false);
  const [auditionStepIdx, setAuditionStepIdx] = useState<number>(0);
  const [auditionQualityGate, setAuditionQualityGate] = useState<boolean>(false);
  const [auditionAudioBadge, setAuditionAudioBadge] = useState<{
    source: 'saved_vault' | 'live_fallback';
    variantIndex?: number;
    totalVariants?: number;
    clipLabel?: string;
  } | null>(null);
  const [auditionGateBadges, setAuditionGateBadges] = useState<{
    goalAligned?: boolean;
    isRushed?: boolean;
    holdStep?: boolean;
    helpRequested?: boolean;
    abChoicePrompt?: string | null;
    soundClipId?: string | null;
    sfxMuted?: boolean;
  } | null>(null);
  const [auditionMissSimResult, setAuditionMissSimResult] = useState<string | null>(null);
  const [auditionReplyText, setAuditionReplyText] = useState<string>('');
  const [auditionChatInput, setAuditionChatInput] = useState<string>('');
  const [auditionChatBusy, setAuditionChatBusy] = useState<boolean>(false);
  const [auditionMuteAudio, setAuditionMuteAudio] = useState<boolean>(false);
  const auditionRunIdRef = useRef<number>(0);

  // Blue Voice Diagnostic card state (strictly above early return)
  const [voiceTestBusy, setVoiceTestBusy] = useState<boolean>(false);
  const [voiceTestStatus, setVoiceTestStatus] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const [iconPixelDims, setIconPixelDims] = useState<{ width: number; height: number } | null>(null);

  // Auto-rescan any existing IndexedDB clips on mount (horizon_dash_rescan_v4)
  useEffect(() => {
    void runDashRescanV4Migration().then(() => listComedyClipMeta().then(setComedyClips));
  }, []);

  useEffect(() => {
    const refreshTelemetry = () => setExecTelemetry(loadExecTelemetry());
    window.addEventListener(EXEC_TELEMETRY_UPDATED_EVENT, refreshTelemetry);
    return () => window.removeEventListener(EXEC_TELEMETRY_UPDATED_EVENT, refreshTelemetry);
  }, []);

  useEffect(() => {
    setPinCalibrateMode(false);
    if (!open) {
      auditionRunIdRef.current += 1;
      stopBlueVoice();
      stopComedyClipAudio();
      setAuditionActive(false);
      setPlayingComedyClipId(null);
      setTestingRandomComedyClip(false);
      setConfirmWipeAllClips(false);
      setOpenCategoryPickerKey(null);
      return;
    }
    setExecTelemetry(loadExecTelemetry());
    if (ensureSubTextLinksV7Migration()) {
      setDraft((d) => ({ ...d, subMapCoords: { ...DEFAULT_SUB_MAP_COORDS } }));
      setHitboxRevision((n) => n + 1);
    }
    setComedyClipVolumeState(getComedyClipVolume());
    void runDashRescanV4Migration().then(() => listComedyClipMeta().then(setComedyClips));
    const currentAdv = loadSelfAdvocacyState();
    setSelfAdvocacy(currentAdv);
    setCanvaArchiveDraft(currentAdv.canvaBuoyancyArchiveUrl ?? '');
    void loadBuoyancyArchiveState().then(setBuoyancyArchive);
  }, [open]);

  // Secret Self-Advocacy & Digital Buoyancy Beacon Archive Vault state (strictly above early return)
  const [selfAdvocacy, setSelfAdvocacy] = useState<SelfAdvocacySecretState>(() =>
    loadSelfAdvocacyState()
  );
  const [realWorldWinNote, setRealWorldWinNote] = useState<string>('');
  const [duckVaultStatus, setDuckVaultStatus] = useState<string | null>(null);

  // 16:9 Widescreen Buoyancy Beacon Archive Flipbook state (strictly above early return)
  const [buoyancyArchive, setBuoyancyArchive] = useState<BuoyancyArchiveState>(
    EMPTY_BUOYANCY_ARCHIVE_STATE
  );
  const [archiveDragOver, setArchiveDragOver] = useState<boolean>(false);
  const [archiveUploading, setArchiveUploading] = useState<boolean>(false);
  const [archiveStatusMsg, setArchiveStatusMsg] = useState<string | null>(null);
  const [canvaArchiveDraft, setCanvaArchiveDraft] = useState<string>(
    () => loadSelfAdvocacyState().canvaBuoyancyArchiveUrl ?? ''
  );
  const archiveBatchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const syncAdvocacy = () => {
      const next = loadSelfAdvocacyState();
      setSelfAdvocacy(next);
    };
    const syncArchive = () => {
      void loadBuoyancyArchiveState().then(setBuoyancyArchive);
    };
    window.addEventListener(SELF_ADVOCACY_UPDATED_EVENT, syncAdvocacy);
    window.addEventListener(BUOYANCY_ARCHIVE_UPDATED_EVENT, syncArchive);
    return () => {
      window.removeEventListener(SELF_ADVOCACY_UPDATED_EVENT, syncAdvocacy);
      window.removeEventListener(BUOYANCY_ARCHIVE_UPDATED_EVENT, syncArchive);
    };
  }, []);

  const [cloudPublishProgress, setCloudPublishProgress] = useState<CloudPublishProgress | null>(
    null
  );
  const [forceReuploadCloud, setForceReuploadCloud] = useState(false);

  const handlePublishAllToCloud = async () => {
    if (cloudPublishProgress?.running) return;
    soundEngine.playUiClick();
    await publishAllLoadedMediaToCloud(
      (snapshot) => {
        setCloudPublishProgress(snapshot);
      },
      { forceReupload: forceReuploadCloud }
    );
  };

  const flashArchiveStatus = (msg: string) => {
    setArchiveStatusMsg(msg);
    window.setTimeout(() => setArchiveStatusMsg(null), 4500);
  };

  const handleBatchUploadArchiveFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setArchiveUploading(true);
    try {
      const list = Array.from(files);
      let routed = 0;
      const unmatched: string[] = [];
      let latestState = buoyancyArchive;

      for (const file of list) {
        const matched = matchBuoyancyArchiveFilename(file.name);
        if (!matched) {
          unmatched.push(file.name);
          continue;
        }
        const dataUrl = await compressBuoyancyArchivePageImage(file);
        const doc: BuoyancyArchivePageDoc = {
          id: matched.id,
          kind: matched.kind,
          beaconNumber: matched.kind === 'duck_beacon' ? matched.beaconNumber : undefined,
          title: matched.title,
          fileName: file.name,
          dataUrl,
          updatedAt: Date.now(),
        };
        latestState = await saveBuoyancyArchivePage(doc);
        routed += 1;
      }

      setBuoyancyArchive(latestState);
      if (routed > 0) soundEngine.playScannerSweep();
      if (unmatched.length > 0) {
        flashArchiveStatus(
          `Routed ${routed} page(s). Unmatched filename(s): ${unmatched.join(', ')} — use Front/Intro/Back or "Beacon 001" naming, or upload to a specific slot below.`
        );
      } else {
        flashArchiveStatus(
          `Routed ${routed} 16:9 Buoyancy Beacon Archive page${routed === 1 ? '' : 's'} into IndexedDB.`
        );
      }
    } catch {
      flashArchiveStatus('Could not save one or more Archive images. Please try again.');
    } finally {
      setArchiveUploading(false);
    }
  };

  const handleSingleSlotArchiveUpload = async (
    slotKind: BuoyancyArchiveSlotKind,
    files: FileList | null
  ) => {
    if (!files || files.length === 0) return;
    setArchiveUploading(true);
    try {
      const list = Array.from(files);
      let latestState = buoyancyArchive;
      let nextBeaconNum =
        latestState.duck_beacons.reduce((max, b) => Math.max(max, b.beaconNumber ?? 0), 0) + 1;

      for (const file of list) {
        const dataUrl = await compressBuoyancyArchivePageImage(file);
        if (slotKind === 'duck_beacon') {
          const matched = matchBuoyancyArchiveFilename(file.name);
          const num =
            matched && matched.kind === 'duck_beacon' ? matched.beaconNumber : nextBeaconNum++;
          const padded = String(num).padStart(3, '0');
          const cleanedTitle = file.name
            .replace(/\.[^.]+$/, '')
            .replace(/[_-]+/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
          latestState = await saveBuoyancyArchivePage({
            id: `beacon_${padded}`,
            kind: 'duck_beacon',
            beaconNumber: num,
            title: cleanedTitle || `Buoyancy Beacon ${padded}`,
            fileName: file.name,
            dataUrl,
            updatedAt: Date.now(),
          });
        } else {
          const titleMap = {
            duck_book_front: 'Buoyancy Beacon Archive — Front Cover',
            duck_book_intro: 'Buoyancy Beacon Archive — Introductory Lore',
            duck_book_back: 'Buoyancy Beacon Archive — Back Cover',
          } as const;
          latestState = await saveBuoyancyArchivePage({
            id: slotKind,
            kind: slotKind,
            title: titleMap[slotKind],
            fileName: file.name,
            dataUrl,
            updatedAt: Date.now(),
          });
        }
      }

      setBuoyancyArchive(latestState);
      soundEngine.playScannerSweep();
      flashArchiveStatus(
        `Saved ${list.length} page${list.length === 1 ? '' : 's'} to Buoyancy Beacon Archive.`
      );
    } catch {
      flashArchiveStatus('Could not save page image. Please try another image file.');
    } finally {
      setArchiveUploading(false);
    }
  };

  const flashDuckStatus = (msg: string) => {
    setDuckVaultStatus(msg);
    window.setTimeout(() => setDuckVaultStatus(null), 3500);
  };

  const handleLogParentRealWorldWin = () => {
    const note =
      realWorldWinNote.trim() || 'Parent-logged real-world self-advocacy win (+2 secret points)';
    const hour = new Date().getHours();
    const isBedtimeWindow = hour >= 21 || hour < 6;
    const res = recordSecretAdvocacyCredit({
      source: 'parent_manual',
      detail: note,
      reasonSnippet: note,
      isBedtimeWindow,
      bypassCooldown: true,
    });
    setSelfAdvocacy(res.state);
    setRealWorldWinNote('');
    soundEngine.playCapsuleChime();
    if (res.triggeredDrop) {
      flashDuckStatus(
        `Target reached! Decrypting surprise Digital Buoyancy Beacon: ${res.triggeredDrop.duckName}!`
      );
      onTriggerDuckDrop?.(res.triggeredDrop);
    } else if (res.heldOvernight) {
      flashDuckStatus(
        `Threshold reached during night window — "${res.state.pendingOvernightDuckDrop?.duckName ?? 'Buoyancy Beacon'}" held for 7:30 AM Morning Check-In!`
      );
    } else {
      flashDuckStatus(
        `Logged +2 Secret Points (${res.state.secretPoints}/${res.state.targetThreshold} toward next Digital Buoyancy Beacon).`
      );
    }
  };

  const handlePreviewSurpriseDuck = () => {
    const nextBeaconNum = selfAdvocacy.totalDucksEarned + 1;
    const targetBeacon =
      buoyancyArchive.duck_beacons.find((b) => b.beaconNumber === nextBeaconNum) ??
      buoyancyArchive.duck_beacons[0] ??
      null;
    const padded = String(targetBeacon?.beaconNumber ?? nextBeaconNum).padStart(3, '0');
    const previewDrop: PendingOvernightDuckDrop = {
      duckId: targetBeacon?.id ?? `beacon_${padded}`,
      duckName: targetBeacon?.title ?? `Buoyancy Beacon #${padded} (Golden Prototype)`,
      hasPhoto: Boolean(targetBeacon?.dataUrl),
      reason: 'Asking for clear help instead of guessing on an unfamiliar prompt',
      source: 'parent_manual',
      triggeredAt: Date.now(),
      unlockedNumber: targetBeacon?.beaconNumber ?? nextBeaconNum,
      beaconNumber: targetBeacon?.beaconNumber ?? nextBeaconNum,
      fileName: targetBeacon?.fileName ?? `Beacon_${padded}.jpg`,
    };
    onPreviewBuoyancyBeacon?.(previewDrop, targetBeacon?.dataUrl ?? null);
  };
  const splicerVideoRef = useRef<HTMLVideoElement | null>(null);
  const wasOpenRef = useRef<boolean>(false);
  const [clipStartSec, setClipStartSec] = useState<number>(shipState.capsuleClipStartSec ?? 0);
  const [clipEndSec, setClipEndSec] = useState<number>(shipState.capsuleClipEndSec ?? 5);
  const [splicerDuration, setSplicerDuration] = useState<number>(30);
  const [splicerCurrentTime, setSplicerCurrentTime] = useState<number>(0);
  const [splicerPreviewing, setSplicerPreviewing] = useState<boolean>(false);
  const [savingSplicer, setSavingSplicer] = useState<boolean>(false);
  const [uploadingTrimmedClip, setUploadingTrimmedClip] = useState<boolean>(false);
  const [uploadingDreamChimeAudio, setUploadingDreamChimeAudio] = useState<boolean>(false);
  const [clippedVideoDuration, setClippedVideoDuration] = useState<number>(8);
  const [playOriginalVideoAudio, setPlayOriginalVideoAudio] = useState<boolean>(
    shipState.playOriginalVideoAudio ?? true
  );
  const [topMaskHeightPct, setTopMaskHeightPct] = useState<number>(
    shipState.topMaskHeightPct ?? 34
  );
  const [capsuleHeaderText, setCapsuleHeaderText] = useState<string>(
    shipState.capsuleHeaderText ?? 'You Earned a Resonance Capsule Reward!'
  );
  const [explosionTriggerFromEnd, setExplosionTriggerFromEnd] = useState<number>(
    shipState.explosionTriggerFromEnd ?? 0.45
  );
  const [showSplicerFallbackDrawer, setShowSplicerFallbackDrawer] = useState<boolean>(false);
  const [splicerMsg, setSplicerMsg] = useState<string | null>(null);
  const [simAbyssal, setSimAbyssal] = useState<boolean>(shipState.abyssalVisible);
  const [simArchipelago, setSimArchipelago] = useState<boolean>(
    hasReachedAcademicTarget(shipState)
  );
  const [simNova, setSimNova] = useState<boolean>(shipState.novaGloomUnlocked);
  const [simGeode, setSimGeode] = useState<boolean>(shipState.lucentGeodeUnlocked);
  const [simVault, setSimVault] = useState<boolean>(shipState.luminousVaultUnlocked);
  const [simMapLayer, setSimMapLayer] = useState<MapDepthLayer>('surface');
  const [simSubStageOverride, setSimSubStageOverride] = useState<1 | 2 | 3 | undefined>(undefined);
  const [simSelectedZone, setSimSelectedZone] = useState<string | null>(null);
  const [pinCalibrateMode, setPinCalibrateMode] = useState<boolean>(false);
  const [pinCalibrationTarget, setPinCalibrationTarget] =
    useState<ActiveSectorSelection>('horizon');
  const [savingPinCoords, setSavingPinCoords] = useState<boolean>(false);
  const [hitboxRevision, setHitboxRevision] = useState<number>(0);

  // Zone Divider quick-patch & safety backups (all hooks strictly above early return)
  const [dividerBackups, setDividerBackups] = useState<Record<string, string>>({});
  const [localCleanedDividers, setLocalCleanedDividers] = useState<Record<string, boolean>>({});
  const [quickPatchSlot, setQuickPatchSlot] = useState<{
    slotKey: AssetVaultSlotKey;
    label: string;
  } | null>(null);

  const cleanedDividersMap = useMemo(
    () => ({ ...localCleanedDividers, ...(cloudCleanedDividers ?? {}) }),
    [localCleanedDividers, cloudCleanedDividers]
  );

  const previewCroppedInsignias = useExtractedInsignias(vaultAssets, draft.insigniaCrops);

  const filteredStashRewards = useMemo(() => {
    const q = stashSearch.trim().toLowerCase();
    return Object.values(box2.rewards)
      .filter((r) => {
        if (stashFilter === 'stash' && !r.inPhysicalStash) return false;
        if (stashFilter === 'unearned' && r.unlocked) return false;
        if (stashFilter === 'unlocked' && !r.unlocked) return false;
        if (!q) return true;
        return (
          r.itemId.toLowerCase().includes(q) ||
          r.title.toLowerCase().includes(q) ||
          (r.originalFileName || r.fileName).toLowerCase().includes(q) ||
          r.rarity.toLowerCase().includes(q) ||
          `page ${r.pageNumber}`.includes(q) ||
          `p.${r.pageNumber}`.includes(q)
        );
      })
      .sort(sortRewardsNaturally);
  }, [box2.rewards, stashSearch, stashFilter]);

  const box2RewardCount = Object.keys(box2.rewards).length;
  const box2CollectionCount = Object.keys(box2.collectionPages).length;
  const box2ChecklistDoc = getChecklistAsset(box2.bookPages);
  const box2Book8Count = BOOK_8_CARDS.filter((card) =>
    card.key === 'checklist_pdf'
      ? Boolean(box2ChecklistDoc)
      : Boolean(box2.bookPages[card.key])
  ).length;
  const box2CreatureCount = Object.keys(box2.creatures).length;
  const box2RelicUploadCount =
    RELIC_BOOK_COVER_SLOTS.filter((c) => Boolean(resolveVaultBookPage(box2.bookPages, c.key))).length +
    SUBTERRANEAN_RELICS.filter((r) => Boolean(box2.bookPages[r.bookSlotKey])).length;
  const box2UpgradeUploadCount = UPGRADE_VISUAL_SLOTS.filter((u) =>
    Boolean(box2.bookPages[u.slotKey])
  ).length;
  const resolvedCapsulePod = useMemo(
    () => findCapsulePodAsset(box2, vaultAssets),
    [box2, vaultAssets]
  );

  const all119RewardIds = useMemo(() => {
    const ids: string[] = [];
    for (let i = 1; i <= 119; i++) {
      ids.push(String(i).padStart(3, '0'));
    }
    return ids;
  }, []);

  const missing119Count = useMemo(
    () =>
      all119RewardIds.filter(
        (id) => !box2.rewards[id] && !isHiddenUnfilledSlot(id, box2.rewards, hideUnfilledSlots)
      ).length,
    [all119RewardIds, box2.rewards, hideUnfilledSlots]
  );

  const extraRewardIds = useMemo(() => {
    return Object.values(box2.rewards)
      .filter((r) => {
        if (!/^\d{3}$/.test(r.itemId)) return true;
        return Number(r.itemId) >= 120;
      })
      .sort(sortRewardsNaturally)
      .map((r) => r.itemId);
  }, [box2.rewards]);

  const displayedRewardIds = useMemo(() => {
    if (rewardSlotFilter === 'missing') {
      return all119RewardIds.filter(
        (id) => !box2.rewards[id] && !isHiddenUnfilledSlot(id, box2.rewards, hideUnfilledSlots)
      );
    }
    if (rewardSlotFilter === 'slides_120') {
      return extraRewardIds;
    }
    if (rewardSlotFilter === 'inspect_78_83') {
      return ['078', '083'];
    }
    // 'all': show every loaded reward (sorted naturally including #120+ & unnumbered slugs) plus any missing #001-#119 slots
    const loadedSorted = Object.values(box2.rewards)
      .sort(sortRewardsNaturally)
      .map((r) => r.itemId);
    const loadedSet = new Set(loadedSorted);
    const missingIds = all119RewardIds.filter(
      (id) => !loadedSet.has(id) && !isHiddenUnfilledSlot(id, box2.rewards, hideUnfilledSlots)
    );
    return [...loadedSorted, ...missingIds];
  }, [all119RewardIds, extraRewardIds, rewardSlotFilter, box2.rewards, hideUnfilledSlots]);

  const all23PageNumbers = useMemo(
    () => Array.from({ length: 23 }, (_, idx) => idx + 1),
    []
  );

  useEffect(() => {
    if (open) {
      if (initialPinVerified) {
        setPinVerified(true);
        setPinDigits('');
        setPinError('');
      }
      setDraft(shipState);
      setSavedFeedback(false);
      setConfirmDayOneReset(false);
      setAssetStatusMsg(null);
      setBulkImportMsg(null);
      if (!wasOpenRef.current) {
        wasOpenRef.current = true;
        setClipStartSec(shipState.capsuleClipStartSec ?? 0);
        setClipEndSec(shipState.capsuleClipEndSec ?? 5);
        setPlayOriginalVideoAudio(shipState.playOriginalVideoAudio ?? true);
        setTopMaskHeightPct(shipState.topMaskHeightPct ?? 34);
        setCapsuleHeaderText(
          shipState.capsuleHeaderText ?? 'You Earned a Resonance Capsule Reward!'
        );
        setExplosionTriggerFromEnd(shipState.explosionTriggerFromEnd ?? 0.45);
        setSplicerMsg(null);
        setSplicerPreviewing(false);
        setSimAbyssal(shipState.abyssalVisible);
        setSimArchipelago(hasReachedAcademicTarget(shipState));
        setSimNova(shipState.novaGloomUnlocked);
        setSimGeode(shipState.lucentGeodeUnlocked);
        setSimVault(shipState.luminousVaultUnlocked);
        setSimMapLayer('surface');
        setSimSubStageOverride(undefined);
        setSimSelectedZone(null);
      }
    } else {
      wasOpenRef.current = false;
      setQuickPatchSlot(null);
      setPinVerified(false);
      setPinDigits('');
      setPinError('');
      setSplicerPreviewing(false);
      setPinCalibrateMode(false);
      setSimAbyssal(shipState.abyssalVisible);
      setSimArchipelago(hasReachedAcademicTarget(shipState));
      setSimNova(shipState.novaGloomUnlocked);
      setSimGeode(shipState.lucentGeodeUnlocked);
      setSimVault(shipState.luminousVaultUnlocked);
      setSimMapLayer('surface');
      setSimSubStageOverride(undefined);
    }
  }, [open, initialPinVerified, shipState]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void (async () => {
      try {
        const [backups, flags] = await Promise.all([
          getAllDividerBackups(),
          getAllDividerCleanedFlags(),
        ]);
        if (!cancelled) {
          setDividerBackups(backups);
          setLocalCleanedDividers(flags);
        }
      } catch {
        // Ignore IndexedDB transient read errors
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open]);

  useEffect(() => {
    if (!open || pinVerified) return;
    const onKey = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) {
        setPinError('');
        setPinDigits((prev) => (prev.length < 4 ? prev + e.key : prev));
      } else if (e.key === 'Backspace') {
        setPinError('');
        setPinDigits((prev) => prev.slice(0, -1));
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, pinVerified, onClose]);

  useEffect(() => {
    if (pinDigits.length === 4) {
      if (pinDigits === CHIEF_ENGINEER_PIN) {
        soundEngine.playScannerSweep();
        setPinVerified(true);
        setPinDigits('');
        setPinError('');
      } else {
        setPinError('Invalid Chief Engineer PIN.');
        const t = window.setTimeout(() => setPinDigits(''), 400);
        return () => window.clearTimeout(t);
      }
    }
  }, [pinDigits]);

  if (!open) return null;

  const handleClearSquareInsigniaOverride = async (badgeId: InsigniaBadgeId) => {
    const slotKey = getInsigniaOverrideSlotKey(badgeId);
    await deleteVisualAsset(slotKey);
    await deleteCloudVaultAsset(slotKey);
    setAssetStatusMsg(`Cleared 1:1 insignia override for ${badgeId} (reverted to auto-crop).`);
  };

  const handleUploadDirectSquareInsignia = async (
    slotKey: AssetVaultSlotKey,
    label: string,
    file: File | null
  ) => {
    if (!file) return;
    setInsigniaUploading(true);
    try {
      const png = await compressSquareInsigniaFile(file);
      await saveVisualAsset(slotKey, png);
      await saveCloudVaultAsset(slotKey, png, file.name);
      setAssetStatusMsg(`Saved 1:1 circular insignia for ${label} (crop sliders bypassed).`);
    } catch (err) {
      setAssetStatusMsg(err instanceof Error ? err.message : 'Unable to process insignia image.');
    } finally {
      setInsigniaUploading(false);
    }
  };

  const handleClearDirectSquareInsignia = async (
    slotKey: AssetVaultSlotKey,
    label: string
  ) => {
    await deleteVisualAsset(slotKey);
    await deleteCloudVaultAsset(slotKey);
    setAssetStatusMsg(`Cleared direct 1:1 insignia for ${label}.`);
  };

  const handleAppendZoneGalleryFiles = async (
    sectorId: ActiveSectorSelection,
    files: FileList | null
  ) => {
    if (!files || files.length === 0) return;
    setGalleryUploading(true);
    const meta = EXTRA_SECTOR_BIOME_PREFIXES.find((z) => z.id === sectorId);
    const baseKey = meta?.baseKey ?? 'glowfin_biome';
    const label = meta?.label ?? String(sectorId);
    const runningMap: CloudAssetsMap = { ...vaultAssets };
    let added = 0;
    try {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue;
        const targetSlot = findNextAvailableBiomeSlot(baseKey, runningMap);
        const compressed = await compressImageToDataUrl(file);
        runningMap[targetSlot] = compressed;
        await saveVisualAsset(targetSlot, compressed);
        await saveCloudVaultAsset(targetSlot, compressed, file.name);
        added += 1;
      }
      setAssetStatusMsg(`Appended ${added} image(s) to ${label} gallery.`);
    } catch (err) {
      setAssetStatusMsg(err instanceof Error ? err.message : 'Gallery upload failed.');
    } finally {
      setGalleryUploading(false);
    }
  };

  const handleRemoveGallerySlide = async (slotKey: string) => {
    soundEngine.playUiClick();
    await deleteVisualAsset(slotKey);
    await deleteCloudVaultAsset(slotKey);
    setAssetStatusMsg(`Removed gallery image ${slotKey}.`);
  };

  const handleUploadLocalVideo = async (slot: VideoSlot, file: File | null) => {
    if (!file) return;
    setVideoBusySlot(slot);
    try {
      await saveLocalVideoBlob(slot, file);
      await onRefreshVideos();
      setAssetStatusMsg(`Saved ${file.name} locally to device video vault.`);
    } catch (err) {
      setAssetStatusMsg(err instanceof Error ? err.message : 'Failed to save video locally.');
    } finally {
      setVideoBusySlot(null);
    }
  };

  const handleDeleteLocalVideo = async (slot: VideoSlot) => {
    soundEngine.playUiClick();
    setVideoBusySlot(slot);
    try {
      await deleteLocalVideoBlob(slot);
      await onRefreshVideos();
    } finally {
      setVideoBusySlot(null);
    }
  };

  const handleAiGenerateZoneArt = async () => {
    if (!draft.allowAiImageGeneration) {
      setAiStatusMsg(
        'AI Image Generation is switched OFF ($0 Sketch/File Upload mode). Enable the toggle above to generate.'
      );
      return;
    }
    if (!aiPrompt.trim() || aiGenerating) return;
    soundEngine.playUiClick();
    setAiGenerating(true);
    setAiStatusMsg(null);
    try {
      const res = await fetch('/api/ai/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: aiPrompt.trim(),
          aspectRatio: '16:9',
          allowAiImageGeneration: draft.allowAiImageGeneration,
        }),
      });
      const json = (await res.json()) as { dataUrl?: string; error?: string };
      if (!res.ok || !json.dataUrl) {
        throw new Error(json.error || 'Image generation failed');
      }
      setAiPreviewUrl(json.dataUrl);
      setAiStatusMsg('Generated 16:9 artwork ready for inspection & saving.');
    } catch (err) {
      setAiStatusMsg(err instanceof Error ? err.message : 'Generation error.');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleAiSaveToZoneGallery = async () => {
    if (!aiPreviewUrl || aiSaving) return;
    soundEngine.playUiClick();
    setAiSaving(true);
    try {
      const compressed = await compressDataUrlTo16x9(aiPreviewUrl);
      const meta = EXTRA_SECTOR_BIOME_PREFIXES.find((z) => z.id === aiZoneId);
      const baseKey = meta?.baseKey ?? 'glowfin_scene_1';
      const label = meta?.label ?? String(aiZoneId);
      const nextSlot = findNextAvailableBiomeSlot(baseKey, vaultAssets);
      await saveVisualAsset(nextSlot, compressed);
      await saveCloudVaultAsset(nextSlot, compressed, `${nextSlot}_ai.jpg`);
      setAiStatusMsg(`Saved to ${label} gallery (${nextSlot})!`);
    } catch (err) {
      setAiStatusMsg(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setAiSaving(false);
    }
  };

  const handleSave = async () => {
    soundEngine.playUiClick();
    setSaving(true);
    try {
      const anyZonePositive = Object.values(draft.zones).some((val) => val > 0);
      markChiefZoneCalibrated(anyZonePositive);
      const nextDraft: HorizonShipState = {
        ...draft,
        selectedVoice: activeGeminiVoice,
        selectedVoiceSpeed: 1,
        compendiumUnlocked: draft.streakDays >= 7 ? draft.compendiumUnlocked : false,
      };
      setDraft(nextDraft);
      await onSaveConfig(nextDraft);
      setSavedFeedback(true);
      window.setTimeout(() => setSavedFeedback(false), 2200);
    } finally {
      setSaving(false);
    }
  };

  const handleBulkDriveImport = async () => {
    soundEngine.playScannerSweep();
    const res = parseAureliaLinksText(bulkLinksText, draft.abyssalVisible);
    if (res.matchedCount === 0) {
      setBulkImportMsg(
        res.skippedSpoilers > 0
          ? `0 active assets synced (${res.skippedSpoilers} endgame spoiler link${res.skippedSpoilers === 1 ? '' : 's'} filtered).`
          : 'No recognized Aurelia Blue Drive links found. Include asset labels like "Aurelia Blue Map.png - https://drive.google.com/file/d/..."'
      );
      return;
    }

    const mergedDriveIds = {
      ...draft.driveImageIds,
      ...res.parsedIds,
    };
    setDraft((d) => ({ ...d, driveImageIds: mergedDriveIds }));
    setSaving(true);
    try {
      await onSaveConfig({ driveImageIds: mergedDriveIds });
      const parts = [
        `Cloud-synced ${res.matchedCount} Drive artwork asset${res.matchedCount === 1 ? '' : 's'} to Firestore`,
      ];
      if (res.skippedSpoilers > 0) {
        parts.push(
          `ignored ${res.skippedSpoilers} locked spoiler link${res.skippedSpoilers === 1 ? '' : 's'}`
        );
      }
      if (res.unmatchedLines.length > 0) {
        parts.push(`${res.unmatchedLines.length} unrecognized line(s)`);
      }
      setBulkImportMsg(`${parts.join(' · ')}.`);
    } finally {
      setSaving(false);
    }
  };

  const handleClearDriveLinks = async () => {
    soundEngine.playUiClick();
    setDraft((d) => ({ ...d, driveImageIds: DEFAULT_DRIVE_IMAGE_IDS }));
    await onSaveConfig({ driveImageIds: DEFAULT_DRIVE_IMAGE_IDS });
    setBulkImportMsg('Cleared all cloud-synced Drive image IDs.');
  };

  const handleNudgeHotspot = (axis: 'dx' | 'dy', delta: number) => {
    soundEngine.playUiClick();
    setDraft((d) => {
      const cur = d.mapHotspotOffsets[selectedHotspot] ?? { dx: 0, dy: 0 };
      const nextVal = Math.max(-25, Math.min(25, Math.round((cur[axis] + delta) * 10) / 10));
      return {
        ...d,
        mapHotspotOffsets: {
          ...d.mapHotspotOffsets,
          [selectedHotspot]: { ...cur, [axis]: nextVal },
        },
      };
    });
  };

  const handleSensorDesync = async () => {
    soundEngine.playUiClick();
    const next = { ...draft, streakDays: 0 };
    setDraft(next);
    await onSaveConfig({ streakDays: 0 });
  };

  const playAuditionVault = async (
    category: BlueVoiceVaultCategory,
    stepKey?: string,
    comedyCategories?: ComedyClipCategory[]
  ) => {
    const runId = ++auditionRunIdRef.current;
    stopBlueVoice();
    stopComedyClipAudio();

    const draw = drawVaultScriptWithMeta(category, stepKey);
    let pairedClipLabel: string | undefined;
    if (comedyCategories && comedyCategories.length > 0 && !auditionMuteAudio) {
      try {
        const uploaded = await listComedyClipMeta();
        const recent = new Set(getRecentComedyClipIds());
        const allowed = new Set(comedyCategories);
        const candidates = uploaded.filter(
          (c) =>
            !recent.has(c.id) &&
            Array.isArray(c.categories) &&
            c.categories.some((cat) => cat !== 'Unsorted' && allowed.has(cat))
        );
        if (candidates.length > 0) {
          const picked = candidates[Math.floor(Math.random() * candidates.length)];
          if (picked) {
            pairedClipLabel = picked.title;
          }
        }
      } catch {
        // Ignore clip metadata lookup error in preview
      }
    }

    if (auditionRunIdRef.current !== runId) return;
    setAuditionGateBadges(null);
    setAuditionAudioBadge({
      source: 'saved_vault',
      variantIndex: draw.variantIndex,
      totalVariants: draw.totalVariants,
      clipLabel: pairedClipLabel,
    });
    setAuditionReplyText(draw.text);

    if (!auditionMuteAudio && draw.text) {
      await soundEngine.resumeAudioContext();
      await speakAsBlue(draw.text, {
        splitLongText: true,
        duckTransmissionSfx: false,
        isCancelled: () => auditionRunIdRef.current !== runId || auditionMuteAudio,
      });
    }
  };

  const handleLaunchLiveAudition = () => {
    soundEngine.playUiClick();
    setAuditionActive(true);
    setAuditionStepIdx(0);
    setAuditionQualityGate(false);
    setAuditionMissSimResult(null);

    if (auditionTargetRoutine) {
      playCanonSonarPing({ sanctumMode: false });
      const cats: ComedyClipCategory[] =
        auditionTargetRoutine === 'studying'
          ? ['Focus', 'Task Start']
          : auditionTargetRoutine === 'bedroom' || auditionTargetRoutine === 'laundry'
            ? ['Chores', 'Task Start']
            : ['Hygiene', 'Task Start'];
      void playAuditionVault('stage0_copilot_openers', auditionTargetRoutine, cats);
      return;
    }

    if (auditionRoutine === 'C' || auditionRoutine === 'D') {
      playBioScannerAlarm({ sanctumMode: false });
    } else if (auditionRoutine === 'A' || auditionRoutine === 'B') {
      playAirlockLaunch({ sanctumMode: false });
    } else {
      playNightlyPowerDown({ sanctumMode: false });
    }

    const cats: ComedyClipCategory[] =
      auditionRoutine === 'C'
        ? ['Shower', 'Hygiene']
        : auditionRoutine === 'D'
          ? ['Hygiene', 'Bathroom']
          : auditionRoutine === 'E'
            ? ['Sleep']
            : auditionRoutine === 'A'
              ? ['Food', 'Task Start']
              : ['Task Start', 'Keep Going'];

    if (auditionStage === 0) {
      const targetKey: TargetRoutineId =
        auditionRoutine === 'C' ? 'shower' : auditionRoutine === 'D' ? 'pmHygiene' : 'amHygiene';
      void playAuditionVault('stage0_copilot_openers', targetKey, cats);
    } else if (auditionStage >= 3) {
      void playAuditionVault('stage3_single_cue', undefined, cats);
    } else if (auditionStage === 2) {
      void playAuditionVault('stage2_cluster', undefined, cats);
    } else {
      void playAuditionVault('routine_openers', auditionRoutine, cats);
    }
  };

  const handleAuditionNextStep = () => {
    if (auditionTargetRoutine) {
      const bp = STAGE0_COPILOT_SCRIPTS[auditionTargetRoutine];
      playStepScanComplete({ sanctumMode: false });
      if (auditionStepIdx + 1 < bp.steps.length) {
        const nextIdx = auditionStepIdx + 1;
        setAuditionStepIdx(nextIdx);
        const nextStep = bp.steps[nextIdx];
        if (nextStep?.abChoice) {
          void playAuditionVault('stage0_ab_choices', undefined, ['Keep Going', 'Complements']);
        } else {
          void playAuditionVault('step_confirmations', undefined, ['Completion', 'Keep Going']);
        }
      } else {
        void playAuditionVault('call_your_shot_complete', undefined, ['Completion', 'Celebrations']);
      }
      return;
    }

    const proto = PROTOCOLS[auditionRoutine];
    playStepScanComplete({ sanctumMode: false });
    if (auditionStepIdx + 1 < proto.steps.length) {
      const nextIdx = auditionStepIdx + 1;
      setAuditionStepIdx(nextIdx);
      const nextStep = proto.steps[nextIdx];
      void playAuditionVault(
        'routine_steps',
        nextStep.id as RoutineStepKey,
        nextIdx % 2 === 0 ? ['Completion', 'Celebrations', 'Complements', 'Keep Going'] : undefined
      );
    } else {
      void playAuditionVault('step_confirmations', undefined, ['Completion', 'Celebrations']);
    }
  };

  const handleAuditionLiveFallbackChat = async (
    overrideMsg?: string,
    overrideContext?: {
      routine?: ProtocolId;
      targetRoutine?: TargetRoutineId | null;
      stage?: ScaffoldingStage;
      stepInstruction?: string;
    }
  ) => {
    const msg = (overrideMsg ?? auditionChatInput).trim();
    if (!msg || auditionChatBusy) return;
    setAuditionChatBusy(true);
    const runId = ++auditionRunIdRef.current;
    stopBlueVoice();
    stopComedyClipAudio();

    try {
      const effRoutine = overrideContext?.routine ?? auditionRoutine;
      const effTarget =
        overrideContext?.targetRoutine !== undefined
          ? overrideContext.targetRoutine
          : auditionTargetRoutine;
      const effStage = overrideContext?.stage ?? auditionStage;
      const proto = PROTOCOLS[effRoutine];
      const stepObj = effTarget
        ? STAGE0_COPILOT_SCRIPTS[effTarget].steps[auditionStepIdx]
        : proto.steps[auditionStepIdx];
      const effStepInstruction =
        overrideContext?.stepInstruction ?? stepObj?.instruction ?? proto.steps[0]?.instruction ?? null;
      const syncCtx = loadDailySyncContext();
      const now = new Date();

      const json = await converseWithBlue({
        transcript: msg,
        history: [],
        context: {
          selectedTitle: draft.selectedTitle,
          activeTab:
            effTarget === 'bedroom' || effTarget === 'laundry' || effTarget === 'studying'
              ? 'telemetry'
              : 'missions',
          activeProtocol: effTarget ? null : effRoutine,
          targetRoutineId:
            effTarget ??
            (effRoutine === 'C'
              ? 'shower'
              : effRoutine === 'D'
                ? 'pmHygiene'
                : effRoutine === 'A'
                  ? 'amHygiene'
                  : null),
          protocolStage: effStage,
          activePhase: 'steps',
          currentStepInstruction: effStepInstruction,
          sanctumMode: false,
          streakDays: draft.streakDays,
          localTime: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          localDate: now.toLocaleDateString([], {
            weekday: 'long',
            month: 'short',
            day: 'numeric',
          }),
          pendingSyncItems: [],
          reportedWeather: syncCtx?.weather || '',
          reportedSchedule: syncCtx?.schedule || '',
          abyssalVisible: draft.abyssalVisible,
          actScore: draft.actScore,
          cltScore: draft.cltScore,
          cltTarget: draft.cltTarget ?? 82,
          act24Unlocked: hasReachedAcademicTarget(draft),
          finaleUnlocked: Boolean(draft.programMasteryComplete || draft.finaleUnlocked),
          recentJokes: [],
          liveBanlist: loadLiveBanlist(),
          isWelcome: false,
        },
      });
      const reply = (json.spokenReply || '').trim() || 'Copy that, Explorer Scott — standing by on the bridge.';
      recordLiveBanlistItems([reply, ...(json.usedJokeOrMetaphor ? [json.usedJokeOrMetaphor] : [])]);
      if (auditionRunIdRef.current !== runId) return;
      setAuditionAudioBadge({ source: 'live_fallback' });
      setAuditionGateBadges({
        goalAligned: json.goalAligned,
        isRushed: json.isRushed,
        holdStep: json.holdStep,
        helpRequested: json.helpRequested,
        abChoicePrompt: json.abChoicePrompt,
        soundClipId: json.soundClipId,
        sfxMuted: json.goalAligned === false || Boolean(json.isRushed) || Boolean(json.holdStep),
      });
      setAuditionReplyText(reply);
      if (!overrideMsg) setAuditionChatInput('');
      if (!auditionMuteAudio) {
        unlockBlueAudioContextSync();
        await soundEngine.resumeAudioContext();
        await speakAsBlue(reply, {
          splitLongText: true,
          duckTransmissionSfx: false,
          isCancelled: () => auditionRunIdRef.current !== runId || auditionMuteAudio,
        });
      }
    } catch (err) {
      setAuditionAudioBadge({ source: 'live_fallback' });
      setAuditionGateBadges(null);
      setAuditionReplyText(
        err instanceof Error ? `Preview request note: ${err.message}` : 'Unable to reach Gemini Blue intercom.'
      );
    } finally {
      setAuditionChatBusy(false);
    }
  };

  const handleFreshDayOneReset = async () => {
    soundEngine.playScannerSweep();
    setSaving(true);
    try {
      clearExecTelemetry();
      setExecTelemetry(loadExecTelemetry());
      await onResetDayOne();
      setSelfAdvocacy(loadSelfAdvocacyState());
      void loadBuoyancyArchiveState().then(setBuoyancyArchive);
      const resetGoals = buildDefaultGoalProgress();
      setDraft((d) => ({
        ...d,
        streakDays: 0,
        earnedCapsules: 0,
        overnightContainmentPod: 0,
        ledgerUnlocked: false,
        ledgerCount: 0,
        compendiumUnlocked: false,
        compendiumCount: 0,
        protocolStages: { A: 1, B: 1, C: 1, D: 1, E: 1 },
        targetRoutineStages: {
          shower: 1,
          amHygiene: 1,
          pmHygiene: 1,
          bedroom: 1,
          laundry: 1,
          studying: 1,
        },
        routineMasteryStreaks: {
          shower: 0,
          amHygiene: 0,
          pmHygiene: 0,
          bedroom: 0,
          laundry: 0,
          studying: 0,
        },
        routineMissCounters: {
          shower: 0,
          amHygiene: 0,
          pmHygiene: 0,
          bedroom: 0,
          laundry: 0,
          studying: 0,
        },
        goalProgress: resetGoals,
      }));
      setConfirmDayOneReset(false);
    } finally {
      setSaving(false);
    }
  };

  const handleAssetUpload = async (key: VisualAssetKey, label: string, file: File | null) => {
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file);
      const vaultSlot = LEGACY_TO_VAULT_KEY[key];
      await saveVisualAsset(vaultSlot, compressed, { fileName: file.name });
      await saveVisualAsset(key, compressed, { fileName: file.name });
      await saveCloudVaultAsset(vaultSlot, compressed, file.name);
      soundEngine.playScannerSweep();
      setAssetStatusMsg(`Synced ${label} to Cloud + IndexedDB.`);
      window.setTimeout(() => setAssetStatusMsg(null), 2800);
    } catch {
      setAssetStatusMsg(`Could not store ${label}.`);
    }
  };

  const handleAssetDelete = async (key: VisualAssetKey, label: string) => {
    soundEngine.playUiClick();
    const vaultSlot = LEGACY_TO_VAULT_KEY[key];
    await deleteVisualAsset(key);
    await deleteVisualAsset(vaultSlot);
    await deleteCloudVaultAsset(vaultSlot);
    setAssetStatusMsg(`Cleared ${label} from Cloud & IndexedDB.`);
    window.setTimeout(() => setAssetStatusMsg(null), 2500);
  };

  const handleSingleVaultSlotUpload = async (
    slotKey: AssetVaultSlotKey,
    label: string,
    file: File | null
  ) => {
    if (!file) return;
    setBox1ErrorToast(null);
    setSlotSaveStatus((prev) => ({ ...prev, [slotKey]: { state: 'saving' } }));
    try {
      const isInsigniaSlot = slotKey.endsWith('_insignia');
      const isDividerSlot = slotKey.endsWith('_divider');
      const compressed = isInsigniaSlot
        ? await compressSquareInsigniaFile(file)
        : await compressImageToDataUrl(file);
      if (isDividerSlot) {
        await saveDividerCleanedFlag(slotKey, false);
        await deleteDividerBackup(slotKey);
        setLocalCleanedDividers((prev) => {
          const next = { ...prev };
          delete next[slotKey];
          return next;
        });
        setDividerBackups((prev) => {
          const next = { ...prev };
          delete next[slotKey];
          return next;
        });
      }
      await saveVisualAsset(slotKey, compressed, { fileName: file.name });
      const cloudStatus = await saveCloudVaultAsset(
        slotKey,
        compressed,
        file.name,
        isDividerSlot ? { dividerCleaned: false } : undefined
      );
      soundEngine.playScannerSweep();
      setSlotSaveStatus((prev) => ({
        ...prev,
        [slotKey]: {
          state: 'saved',
          detail: cloudStatus === 'cloud' ? 'Cloud + Local' : 'Local Only',
        },
      }));
      setBatchSummary(
        `Saved ${label} ("${file.name}") to IndexedDB${cloudStatus === 'cloud' ? ' + Firestore' : ''}.`
      );
      window.setTimeout(() => {
        setSlotSaveStatus((prev) => {
          if (prev[slotKey]?.state !== 'saved') return prev;
          const next = { ...prev };
          delete next[slotKey];
          return next;
        });
      }, 4000);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Unable to save image.';
      setSlotSaveStatus((prev) => ({
        ...prev,
        [slotKey]: { state: 'error', detail: errMsg },
      }));
      setBox1ErrorToast(`Failed to save ${label} ("${file.name}"): ${errMsg}`);
    }
  };

  const handleBatchFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) return;

    setBatchProcessing(true);
    setBatchSummary(null);
    setBox1ErrorToast(null);
    let syncedCount = 0;
    const batchErrors: string[] = [];
    const newUnmatched: UnmatchedPendingFile[] = [];
    const runningAssets: CloudAssetsMap = { ...vaultAssets };

    try {
      for (const file of files) {
        try {
          const matchedSlot = matchFilenameToVaultSlot(file.name, runningAssets);
          if (matchedSlot) {
            setSlotSaveStatus((prev) => ({ ...prev, [matchedSlot]: { state: 'saving' } }));
            const isInsigniaSlot = matchedSlot.endsWith('_insignia');
            const isDividerSlot = matchedSlot.endsWith('_divider');
            const compressed = isInsigniaSlot
              ? await compressSquareInsigniaFile(file)
              : await compressImageToDataUrl(file);
            if (isDividerSlot) {
              await saveDividerCleanedFlag(matchedSlot, false);
              await deleteDividerBackup(matchedSlot);
              setLocalCleanedDividers((prev) => {
                const next = { ...prev };
                delete next[matchedSlot];
                return next;
              });
              setDividerBackups((prev) => {
                const next = { ...prev };
                delete next[matchedSlot];
                return next;
              });
            }
            runningAssets[matchedSlot] = compressed;
            await saveVisualAsset(matchedSlot, compressed, { fileName: file.name });
            const cloudStatus = await saveCloudVaultAsset(
              matchedSlot,
              compressed,
              file.name,
              isDividerSlot ? { dividerCleaned: false } : undefined
            );
            setSlotSaveStatus((prev) => ({
              ...prev,
              [matchedSlot]: {
                state: 'saved',
                detail: cloudStatus === 'cloud' ? 'Cloud + Local' : 'Local Only',
              },
            }));
            syncedCount++;
          } else {
            const compressed = await compressImageToDataUrl(file);
            newUnmatched.push({
              id: `${file.name}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              fileName: file.name,
              dataUrl: compressed,
              file,
              selectedSlot: '',
            });
          }
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Upload error';
          batchErrors.push(`${file.name}: ${msg}`);
        }
      }

      if (newUnmatched.length > 0) {
        setUnmatchedFiles((prev) => [...prev, ...newUnmatched]);
      }

      if (batchErrors.length > 0) {
        setBox1ErrorToast(
          `${batchErrors.length} image(s) failed to save — ${batchErrors[0]}`
        );
      }

      soundEngine.playScannerSweep();
      setBatchSummary(
        `Processed ${files.length} image(s): ${syncedCount} auto-matched & saved independently to IndexedDB + Firestore` +
          (newUnmatched.length > 0
            ? `, ${newUnmatched.length} awaiting manual slot assignment below.`
            : '.')
      );
    } finally {
      setBatchProcessing(false);
    }
  };

  const handleAssignUnmatched = async (itemId: string) => {
    const item = unmatchedFiles.find((u) => u.id === itemId);
    if (!item || !item.selectedSlot) return;
    soundEngine.playUiClick();
    const targetSlot = item.selectedSlot;
    setBox1ErrorToast(null);
    setSlotSaveStatus((prev) => ({ ...prev, [targetSlot]: { state: 'saving' } }));
    try {
      const isInsigniaSlot = targetSlot.endsWith('_insignia');
      const isDividerSlot = targetSlot.endsWith('_divider');
      const finalDataUrl =
        isInsigniaSlot && item.file
          ? await compressSquareInsigniaFile(item.file)
          : item.dataUrl;
      if (isDividerSlot) {
        await saveDividerCleanedFlag(targetSlot, false);
        await deleteDividerBackup(targetSlot);
        setLocalCleanedDividers((prev) => {
          const next = { ...prev };
          delete next[targetSlot];
          return next;
        });
        setDividerBackups((prev) => {
          const next = { ...prev };
          delete next[targetSlot];
          return next;
        });
      }
      await saveVisualAsset(targetSlot, finalDataUrl, { fileName: item.fileName });
      const cloudStatus = await saveCloudVaultAsset(
        targetSlot,
        finalDataUrl,
        item.fileName,
        isDividerSlot ? { dividerCleaned: false } : undefined
      );
      setSlotSaveStatus((prev) => ({
        ...prev,
        [targetSlot]: {
          state: 'saved',
          detail: cloudStatus === 'cloud' ? 'Cloud + Local' : 'Local Only',
        },
      }));
      setUnmatchedFiles((prev) => prev.filter((u) => u.id !== itemId));
      setBatchSummary(`Synced "${item.fileName}" -> ${targetSlot} across IndexedDB + Firestore.`);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Unable to sync slot.';
      setSlotSaveStatus((prev) => ({ ...prev, [targetSlot]: { state: 'error', detail: errMsg } }));
      setBox1ErrorToast(`Failed to assign "${item.fileName}" to ${targetSlot}: ${errMsg}`);
    }
  };

  const handleClearVaultSlot = async (slotKey: AssetVaultSlotKey, label: string) => {
    soundEngine.playUiClick();
    setBox1ErrorToast(null);
    try {
      if (slotKey.endsWith('_divider')) {
        await saveDividerCleanedFlag(slotKey, false);
        await deleteDividerBackup(slotKey);
        setLocalCleanedDividers((prev) => {
          const next = { ...prev };
          delete next[slotKey];
          return next;
        });
        setDividerBackups((prev) => {
          const next = { ...prev };
          delete next[slotKey];
          return next;
        });
      }
      await deleteVisualAsset(slotKey);
      await deleteCloudVaultAsset(slotKey);
      if (slotKey === 'map_day_one') {
        await deleteVisualAsset('aurelia_blue_map');
        await deleteCloudVaultAsset('aurelia_blue_map');
      }
      setSlotSaveStatus((prev) => {
        const next = { ...prev };
        delete next[slotKey];
        return next;
      });
      setBatchSummary(`Removed ${label} from Cloud & IndexedDB vault.`);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Failed to remove slot.';
      setBox1ErrorToast(`Could not remove ${label}: ${errMsg}`);
    }
  };

  const handleSaveQuickPatchDivider = async (
    slotKey: AssetVaultSlotKey,
    cleanedDataUrl: string
  ) => {
    setBox1ErrorToast(null);
    const sourceBeforeClean = vaultAssets[slotKey];
    if (sourceBeforeClean && !dividerBackups[slotKey]) {
      await saveDividerBackup(slotKey, sourceBeforeClean);
      setDividerBackups((prev) => ({ ...prev, [slotKey]: sourceBeforeClean }));
    }
    await saveVisualAsset(slotKey, cleanedDataUrl);
    await saveDividerCleanedFlag(slotKey, true);
    await saveCloudVaultAsset(slotKey, cleanedDataUrl, `${slotKey}_clean.jpg`, {
      dividerCleaned: true,
    });
    setLocalCleanedDividers((prev) => ({ ...prev, [slotKey]: true }));
    setSlotSaveStatus((prev) => ({ ...prev, [slotKey]: { state: 'saved', detail: 'Cleaned' } }));
    setBatchSummary(
      `Saved patched "${quickPatchSlot?.label ?? slotKey}" across Cloud Vault + IndexedDB (now Slide #1 of Environment Scan).`
    );
  };

  const handleRestoreDividerBackup = async (slotKey: AssetVaultSlotKey, label: string) => {
    const backupUrl = dividerBackups[slotKey];
    if (!backupUrl) return;
    soundEngine.playUiClick();
    await saveVisualAsset(slotKey, backupUrl);
    await saveCloudVaultAsset(slotKey, backupUrl, `${slotKey}_original.jpg`, {
      dividerCleaned: false,
    });
    await saveDividerCleanedFlag(slotKey, false);
    await deleteDividerBackup(slotKey);
    setLocalCleanedDividers((prev) => {
      const next = { ...prev };
      delete next[slotKey];
      return next;
    });
    setDividerBackups((prev) => {
      const next = { ...prev };
      delete next[slotKey];
      return next;
    });
    setBatchSummary(`Restored original "${label}" divider sheet across Cloud + IndexedDB.`);
  };

  const handleMoveSceneToTemplateSlot = async (
    locPrefix: string,
    sceneSlotKey: AssetVaultSlotKey,
    templateSlotKey: AssetVaultSlotKey,
    locTitle: string
  ) => {
    const src = vaultAssets[sceneSlotKey];
    if (!src) return;
    soundEngine.playUiClick();
    setBox1ErrorToast(null);
    setSlotSaveStatus((prev) => ({
      ...prev,
      [templateSlotKey]: { state: 'saving' },
    }));
    try {
      await saveVisualAsset(templateSlotKey, src);
      await saveCloudVaultAsset(templateSlotKey, src, `${locPrefix}_template.jpg`);
      await deleteVisualAsset(sceneSlotKey);
      await deleteCloudVaultAsset(sceneSlotKey);
      setSlotSaveStatus((prev) => {
        const next = { ...prev };
        delete next[sceneSlotKey];
        next[templateSlotKey] = { state: 'saved', detail: 'Moved to Template' };
        return next;
      });
      setBatchSummary(
        `Moved misplaced "${sceneSlotKey}" image into "${templateSlotKey}" (Blank Dossier Template) for ${locTitle}.`
      );
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Unable to move asset.';
      setSlotSaveStatus((prev) => ({
        ...prev,
        [templateSlotKey]: { state: 'error', detail: errMsg },
      }));
      setBox1ErrorToast(`Failed moving "${sceneSlotKey}" to "${templateSlotKey}": ${errMsg}`);
    }
  };

  // --- BOX 2A: Individual Reward Cards (#001 - #160+ & unnumbered — 0 files rejected!) ---
  const handleBox2ABatch = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) return;

    setBox2Summary(null);
    setBox2UploadReport(null);
    setBox2Unmatched([]);
    setBox2Progress({ zone: '2A', done: 0, total: files.length, currentFile: files[0].name });

    let uploadedCount = 0;
    const skippedDuplicates: string[] = [];
    const batchSeenIds = new Map<string, string>();
    const workingRewards: Record<string, RewardCardDoc> = { ...box2.rewards };
    const BATCH_SIZE = 5;
    let processed = 0;

    try {
      for (let i = 0; i < files.length; i += BATCH_SIZE) {
        const batch = files.slice(i, i + BATCH_SIZE);
        await Promise.all(
          batch.map(async (file) => {
            try {
              const parsed = parseBox2ARewardFilename(file.name);
              let targetItemId = parsed.itemId;

              const existing = workingRewards[targetItemId];
              const isBroken001 =
                targetItemId === '001' &&
                Boolean(existing) &&
                /ledger|inventory/i.test(`${existing.title} ${existing.fileName}`);

              // Skip already-loaded duplicates ONLY when fast-fill is enabled and card artwork actually exists (do not skip empty checklist stubs)
              if (fastFillMissingOnly && existing && Boolean(existing.dataUrl) && !isBroken001) {
                skippedDuplicates.push(file.name);
                return;
              }

              const seenFile = batchSeenIds.get(targetItemId);
              if (seenFile && seenFile !== file.name) {
                // Avoid silent collision between two distinct files in the same drop
                const cleanSuffix = normalizeBox2BaseName(file.name)
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, '_')
                  .replace(/^_+|_+$/g, '')
                  .slice(0, 32);
                targetItemId = `${targetItemId}_${cleanSuffix || Date.now()}`.slice(0, 120);
              } else if (seenFile === file.name) {
                skippedDuplicates.push(file.name);
                return;
              }
              batchSeenIds.set(targetItemId, file.name);

              const dataUrl = await compressBox2Image(file);
              const prevCard = workingRewards[targetItemId];
              const card: RewardCardDoc = {
                shipId: 'explorer_scott',
                itemId: targetItemId,
                pageNumber: parsed.pageNumber,
                title: parsed.title,
                rarity: parsed.rarity,
                fileName: file.name,
                originalFileName: file.name,
                dataUrl,
                inPhysicalStash: prevCard?.inPhysicalStash ?? false,
                physicalCollected: prevCard?.physicalCollected ?? false,
                queuedNextDrop: prevCard?.queuedNextDrop ?? false,
                unlocked: prevCard?.unlocked ?? false,
                unlockedAt: prevCard?.unlockedAt ?? 0,
              };
              workingRewards[targetItemId] = card;
              await saveLocalBox2Reward(card);
              onBox2LocalUpdate((prev) => ({
                ...prev,
                rewards: { ...prev.rewards, [card.itemId]: card },
              }));
              await saveCloudRewardCard(card);
              uploadedCount++;
            } catch (err) {
              console.warn(`Box 2A failed processing ${file.name}:`, err);
            }
          })
        );
        processed += batch.length;
        setBox2Progress({
          zone: '2A',
          done: Math.min(processed, files.length),
          total: files.length,
          currentFile: batch[batch.length - 1]?.name ?? '',
        });
      }

      soundEngine.playScannerSweep();
      setBox2UploadReport({
        zone: '2A',
        uploadedCount,
        skippedDuplicates,
      });
    } finally {
      setBox2Progress(null);
    }
  };

  const handleDirectUploadReward = async (itemId: string, file: File | null) => {
    if (!file) return;
    try {
      const dataUrl = await compressBox2Image(file);
      const parsed = parseBox2ARewardFilename(file.name);
      const itemNum = Number(itemId);
      const fallbackPage =
        Number.isFinite(itemNum) && itemNum > 0
          ? Math.min(23, Math.max(1, Math.ceil(itemNum / 6)))
          : 1;
      const fallbackTitle = normalizeBox2BaseName(file.name) || `Foodie Mini #${itemId}`;
      const existing = box2.rewards[itemId];
      const card: RewardCardDoc = {
        shipId: 'explorer_scott',
        itemId,
        pageNumber: parsed ? parsed.pageNumber : fallbackPage,
        title: parsed ? parsed.title : fallbackTitle.slice(0, 160),
        rarity: parsed ? parsed.rarity : 'Common',
        fileName: file.name,
        originalFileName: file.name,
        dataUrl,
        inPhysicalStash: existing?.inPhysicalStash ?? false,
        physicalCollected: existing?.physicalCollected ?? false,
        queuedNextDrop: existing?.queuedNextDrop ?? false,
        unlocked: existing?.unlocked ?? false,
        unlockedAt: existing?.unlockedAt ?? 0,
      };
      await saveLocalBox2Reward(card);
      onBox2LocalUpdate((prev) => ({
        ...prev,
        rewards: { ...prev.rewards, [itemId]: card },
      }));
      await saveCloudRewardCard(card);
      soundEngine.playScannerSweep();
      setBox2Summary(`Reward #${itemId} updated ("${file.name}").`);
    } catch {
      setBox2Summary(`Could not read ${file.name}.`);
    }
  };

  const handleChangeRewardRarity = async (card: RewardCardDoc, nextRarity: RewardRarity) => {
    soundEngine.playUiClick();
    const updated: RewardCardDoc = { ...card, rarity: nextRarity };
    await saveLocalBox2Reward(updated);
    onBox2LocalUpdate((prev) => ({
      ...prev,
      rewards: { ...prev.rewards, [card.itemId]: updated },
    }));
    await updateCloudRewardFlags(card.itemId, { rarity: nextRarity });
  };

  const handleMoveRewardToCollection = async (card: RewardCardDoc) => {
    soundEngine.playUiClick();
    const exactName = card.originalFileName || card.fileName;
    const explicitPg = extractExplicitCollectionPage(exactName);
    let targetPage = explicitPg && !box2.collectionPages[explicitPg] ? explicitPg : null;
    if (!targetPage) {
      for (let p = 1; p <= 23; p++) {
        if (!box2.collectionPages[p]) {
          targetPage = p;
          break;
        }
      }
    }
    if (!targetPage) {
      targetPage = Math.min(23, Math.max(1, explicitPg || card.pageNumber || 1));
    }

    const pageDoc: CollectionPageDoc = {
      shipId: 'explorer_scott',
      pageNumber: targetPage,
      fileName: exactName,
      dataUrl: card.dataUrl,
      unlocked: card.unlocked,
      unlockedAt: card.unlockedAt,
    };

    await saveLocalBox2CollectionPage(pageDoc);
    await saveCloudCollectionPage(pageDoc);
    await deleteLocalBox2Reward(card.itemId);
    await deleteCloudRewardCard(card.itemId);

    onBox2LocalUpdate((prev) => {
      const nextRewards = { ...prev.rewards };
      delete nextRewards[card.itemId];
      return {
        ...prev,
        rewards: nextRewards,
        collectionPages: { ...prev.collectionPages, [targetPage!]: pageDoc },
      };
    });
    soundEngine.playScannerSweep();
    setBox2Summary(
      `Moved "${exactName}" from Box 2A Rewards → Box 2B Collection Page ${targetPage}.`
    );
  };

  const handleClearRewardSlot = async (itemId: string) => {
    soundEngine.playUiClick();
    await deleteLocalBox2Reward(itemId);
    onBox2LocalUpdate((prev) => {
      const nextRewards = { ...prev.rewards };
      delete nextRewards[itemId];
      return { ...prev, rewards: nextRewards };
    });
    await deleteCloudRewardCard(itemId);
    setBox2Summary(`Removed Reward #${itemId} from IndexedDB & Firestore.`);
  };

  // --- BOX 2B: Collection Card Summary Pages (23 Slots: Pages 1 - 23) ---
  const handleBox2BBatch = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) return;

    setBox2Summary(null);
    setBox2UploadReport(null);
    setBox2Unmatched([]);
    const assignments = assignBox2BCollectionFiles(files);
    setBox2Progress({
      zone: '2B',
      done: 0,
      total: assignments.length,
      currentFile: assignments[0]?.file.name ?? '',
    });

    let uploadedCount = 0;
    const skippedDuplicates: string[] = [];
    const BATCH_SIZE = 5;
    let processed = 0;

    try {
      for (let i = 0; i < assignments.length; i += BATCH_SIZE) {
        const batch = assignments.slice(i, i + BATCH_SIZE);
        await Promise.all(
          batch.map(async ({ file, pageNumber }) => {
            try {
              const existing = box2.collectionPages[pageNumber];
              if (fastFillMissingOnly && existing && existing.fileName === file.name) {
                skippedDuplicates.push(file.name);
                return;
              }
              const dataUrl = await compressBox2Image(file);
              const pageDoc: CollectionPageDoc = {
                shipId: 'explorer_scott',
                pageNumber,
                fileName: file.name,
                dataUrl,
                unlocked: existing?.unlocked ?? false,
                unlockedAt: existing?.unlockedAt ?? 0,
              };
              await saveLocalBox2CollectionPage(pageDoc);
              onBox2LocalUpdate((prev) => ({
                ...prev,
                collectionPages: { ...prev.collectionPages, [pageNumber]: pageDoc },
              }));
              await saveCloudCollectionPage(pageDoc);
              uploadedCount++;
            } catch (err) {
              console.warn(`Box 2B failed processing ${file.name}:`, err);
            }
          })
        );
        processed += batch.length;
        setBox2Progress({
          zone: '2B',
          done: Math.min(processed, assignments.length),
          total: assignments.length,
          currentFile: batch[batch.length - 1]?.file.name ?? '',
        });
      }

      soundEngine.playScannerSweep();
      setBox2UploadReport({
        zone: '2B',
        uploadedCount,
        skippedDuplicates,
      });
    } finally {
      setBox2Progress(null);
    }
  };

  const handleMoveCollectionToReward = async (pageNum: number, pageDoc: CollectionPageDoc) => {
    soundEngine.playUiClick();
    const parsed = parseBox2ARewardFilename(pageDoc.fileName);
    let targetItemId = parsed.itemId;
    const existing = box2.rewards[targetItemId];
    if (existing && (existing.originalFileName || existing.fileName) !== pageDoc.fileName) {
      targetItemId = `${targetItemId}_from_pg${pageNum}`.slice(0, 120);
    }

    const rewardDoc: RewardCardDoc = {
      shipId: 'explorer_scott',
      itemId: targetItemId,
      pageNumber: parsed.pageNumber || pageNum,
      title: parsed.title,
      rarity: parsed.rarity,
      fileName: pageDoc.fileName,
      originalFileName: pageDoc.fileName,
      dataUrl: pageDoc.dataUrl,
      inPhysicalStash: existing?.inPhysicalStash ?? false,
      queuedNextDrop: existing?.queuedNextDrop ?? false,
      unlocked: pageDoc.unlocked,
      unlockedAt: pageDoc.unlockedAt,
    };

    await saveLocalBox2Reward(rewardDoc);
    await saveCloudRewardCard(rewardDoc);
    await deleteLocalBox2CollectionPage(`page_${pageNum}`);
    await deleteCloudCollectionPage(`page_${pageNum}`);

    onBox2LocalUpdate((prev) => {
      const nextPages = { ...prev.collectionPages };
      delete nextPages[pageNum];
      return {
        ...prev,
        collectionPages: nextPages,
        rewards: { ...prev.rewards, [rewardDoc.itemId]: rewardDoc },
      };
    });
    soundEngine.playScannerSweep();
    setBox2Summary(
      `Moved "${pageDoc.fileName}" from Box 2B Page ${pageNum} → Box 2A Rewards (#${rewardDoc.itemId}).`
    );
  };

  const handleMoveCollectionToBookCover = async (
    pageNum: number,
    pageDoc: CollectionPageDoc,
    targetSlot: 'ledger_front' | 'ledger_intro' | 'ledger_back',
    targetLabel: string
  ) => {
    soundEngine.playUiClick();
    const bookDoc: BookPageDoc = {
      shipId: 'explorer_scott',
      slotKey: targetSlot,
      fileName: pageDoc.fileName,
      mimeType: 'image/jpeg',
      dataUrl: pageDoc.dataUrl,
    };

    await saveLocalBox2BookPage(bookDoc);
    await saveCloudBookPage(bookDoc);
    await deleteLocalBox2CollectionPage(`page_${pageNum}`);
    await deleteCloudCollectionPage(`page_${pageNum}`);

    onBox2LocalUpdate((prev) => {
      const nextPages = { ...prev.collectionPages };
      delete nextPages[pageNum];
      return {
        ...prev,
        collectionPages: nextPages,
        bookPages: { ...prev.bookPages, [targetSlot]: bookDoc },
      };
    });
    soundEngine.playScannerSweep();
    setBox2Summary(
      `Moved "${pageDoc.fileName}" from Box 2B Page ${pageNum} → ${targetLabel}.`
    );
  };

  const handleDirectUploadCollectionPage = async (pageNum: number, file: File | null) => {
    if (!file) return;
    try {
      const dataUrl = await compressBox2Image(file);
      const existing = box2.collectionPages[pageNum];
      const pageDoc: CollectionPageDoc = {
        shipId: 'explorer_scott',
        pageNumber: pageNum,
        fileName: file.name,
        dataUrl,
        unlocked: existing?.unlocked ?? false,
        unlockedAt: existing?.unlockedAt ?? 0,
      };
      await saveLocalBox2CollectionPage(pageDoc);
      onBox2LocalUpdate((prev) => ({
        ...prev,
        collectionPages: { ...prev.collectionPages, [pageNum]: pageDoc },
      }));
      await saveCloudCollectionPage(pageDoc);
      soundEngine.playScannerSweep();
      setBox2Summary(`Uploaded Collection Page ${pageNum} ("${file.name}").`);
    } catch {
      setBox2Summary(`Could not read ${file.name}.`);
    }
  };

  const handleReassignCollectionPage = async (fromPage: number, toPage: number) => {
    if (fromPage === toPage) return;
    const sourceDoc = box2.collectionPages[fromPage];
    if (!sourceDoc) return;
    soundEngine.playUiClick();

    const targetExisting = box2.collectionPages[toPage];
    const movedDoc: CollectionPageDoc = {
      ...sourceDoc,
      pageNumber: toPage,
    };

    await saveLocalBox2CollectionPage(movedDoc);
    await saveCloudCollectionPage(movedDoc);

    if (targetExisting) {
      const swappedDoc: CollectionPageDoc = {
        ...targetExisting,
        pageNumber: fromPage,
      };
      await saveLocalBox2CollectionPage(swappedDoc);
      await saveCloudCollectionPage(swappedDoc);
      onBox2LocalUpdate((prev) => ({
        ...prev,
        collectionPages: {
          ...prev.collectionPages,
          [toPage]: movedDoc,
          [fromPage]: swappedDoc,
        },
      }));
      setBox2Summary(`Swapped Collection Page ${fromPage} ↔ Page ${toPage}.`);
    } else {
      await deleteLocalBox2CollectionPage(`page_${fromPage}`);
      await deleteCloudCollectionPage(`page_${fromPage}`);
      onBox2LocalUpdate((prev) => {
        const nextPages = { ...prev.collectionPages, [toPage]: movedDoc };
        delete nextPages[fromPage];
        return { ...prev, collectionPages: nextPages };
      });
      setBox2Summary(`Moved "${sourceDoc.fileName}" from Page ${fromPage} -> Page ${toPage}.`);
    }
  };

  const handleClearCollectionPage = async (pageNum: number) => {
    soundEngine.playUiClick();
    await deleteLocalBox2CollectionPage(`page_${pageNum}`);
    onBox2LocalUpdate((prev) => {
      const nextPages = { ...prev.collectionPages };
      delete nextPages[pageNum];
      return { ...prev, collectionPages: nextPages };
    });
    await deleteCloudCollectionPage(`page_${pageNum}`);
    setBox2Summary(`Removed Collection Page ${pageNum}.`);
  };

  // --- BOX 2C: Book Covers, Intro Pages & Capsule Pod (8 Explicit Cards) ---
  const handleBox2CBatch = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter(
      (f) => f.type.startsWith('image/') || f.type === 'application/pdf' || /\.pdf$/i.test(f.name)
    );
    if (files.length === 0) return;

    setBox2Summary(null);
    setBox2UploadReport(null);
    setBox2Unmatched([]);
    setBox2Progress({ zone: '2C', done: 0, total: files.length, currentFile: files[0].name });

    let uploadedCount = 0;
    const skippedDuplicates: string[] = [];
    let pdfOversized = false;
    const unassignedFallback: string[] = [];
    const BATCH_SIZE = 5;
    let processed = 0;

    try {
      for (let i = 0; i < files.length; i += BATCH_SIZE) {
        const batch = files.slice(i, i + BATCH_SIZE);
        await Promise.all(
          batch.map(async (file) => {
            try {
              const parsed = parseBox2CBookFilename(file.name, file.type);
              // If filename doesn't auto-match 1 of 8 slots, assign to next open slot instead of silently rejecting
              let resolvedSlot = parsed?.slotKey ?? null;
              if (!resolvedSlot) {
                const firstOpen = BOOK_8_CARDS.find((c) => !box2.bookPages[c.key]);
                resolvedSlot = firstOpen?.key ?? 'capsule_pod';
                unassignedFallback.push(`${file.name} → ${resolvedSlot}`);
              }

              const existing = box2.bookPages[resolvedSlot];
              if (fastFillMissingOnly && existing && existing.fileName === file.name) {
                skippedDuplicates.push(file.name);
                return;
              }

              const isPdf = resolvedSlot === 'checklist_pdf';
              const dataUrl = isPdf
                ? await fileToRawDataUrl(file)
                : await compressBox2Image(file);
              const bookDoc: BookPageDoc = {
                shipId: 'explorer_scott',
                slotKey: resolvedSlot,
                fileName: file.name,
                mimeType: isPdf ? 'application/pdf' : 'image/jpeg',
                dataUrl,
              };
              await saveLocalBox2BookPage(bookDoc);
              onBox2LocalUpdate((prev) => ({
                ...prev,
                bookPages: { ...prev.bookPages, [bookDoc.slotKey]: bookDoc },
              }));
              if (isPdf && dataUrl.length > 900_000) {
                pdfOversized = true;
              } else {
                await saveCloudBookPage(bookDoc);
              }
              uploadedCount++;
            } catch (err) {
              console.warn(`Box 2C failed processing ${file.name}:`, err);
            }
          })
        );
        processed += batch.length;
        setBox2Progress({
          zone: '2C',
          done: Math.min(processed, files.length),
          total: files.length,
          currentFile: batch[batch.length - 1]?.name ?? '',
        });
      }

      soundEngine.playScannerSweep();
      setBox2UploadReport({
        zone: '2C',
        uploadedCount,
        skippedDuplicates,
        note: pdfOversized
          ? 'Checklist PDF exceeded 900KB Firestore limit—stored locally in IndexedDB.'
          : undefined,
      });
      if (unassignedFallback.length > 0) {
        setBox2Summary(`Auto-placed ${unassignedFallback.length} book asset(s) into open slots.`);
      }
    } finally {
      setBox2Progress(null);
    }
  };

  const handleDirectUploadBookSlot = async (
    targetSlot: BookPageDoc['slotKey'],
    label: string,
    file: File | null
  ) => {
    if (!file) return;
    try {
      const isChecklistTarget = targetSlot === 'checklist_pdf' || targetSlot === 'ledger_checklist';
      const isPdfFile = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
      const resolvedSlot: BookPageDoc['slotKey'] = isChecklistTarget
        ? isPdfFile
          ? 'checklist_pdf'
          : 'ledger_checklist'
        : targetSlot;
      const dataUrl = isPdfFile ? await fileToRawDataUrl(file) : await compressBox2Image(file);
      const bookDoc: BookPageDoc = {
        shipId: 'explorer_scott',
        slotKey: resolvedSlot,
        fileName: file.name,
        mimeType: isPdfFile ? 'application/pdf' : 'image/jpeg',
        dataUrl,
      };
      await saveLocalBox2BookPage(bookDoc);
      onBox2LocalUpdate((prev) => ({
        ...prev,
        bookPages: { ...prev.bookPages, [resolvedSlot]: bookDoc },
      }));
      let note = '';
      if (isPdfFile && dataUrl.length > 900_000) {
        note = ' (Stored in IndexedDB; paste Drive PDF link below for cloud sync.)';
      } else {
        await saveCloudBookPage(bookDoc);
      }
      soundEngine.playScannerSweep();
      setBox2Summary(`Updated ${label} ("${file.name}").${note}`);
    } catch {
      setBox2Summary(`Could not read ${file.name}.`);
    }
  };

  const handleClearBookSlot = async (slotKey: BookPageDoc['slotKey'], label: string) => {
    soundEngine.playUiClick();
    if (slotKey === 'checklist_pdf' || slotKey === 'ledger_checklist') {
      await deleteLocalBox2BookPage('checklist_pdf');
      await deleteLocalBox2BookPage('ledger_checklist');
      onBox2LocalUpdate((prev) => {
        const nextBook = { ...prev.bookPages };
        delete nextBook.checklist_pdf;
        delete nextBook.ledger_checklist;
        return { ...prev, bookPages: nextBook };
      });
      await deleteCloudBookPage('checklist_pdf');
      await deleteCloudBookPage('ledger_checklist');
    } else {
      await deleteLocalBox2BookPage(slotKey);
      onBox2LocalUpdate((prev) => {
        const nextBook = { ...prev.bookPages };
        delete nextBook[slotKey];
        return { ...prev, bookPages: nextBook };
      });
      await deleteCloudBookPage(slotKey);
    }
    setBox2Summary(`Cleared ${label}.`);
  };

  // --- BOX 2D: Creature Dossiers (22 Slots: 20 Zone Fauna + 2 Endgame-Locked Zypurium) ---
  const handleBox2DBatch = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) return;

    setBox2Summary(null);
    setBox2UploadReport(null);
    setBox2Unmatched([]);
    setBox2Progress({ zone: '2D', done: 0, total: files.length, currentFile: files[0].name });

    let uploadedCount = 0;
    const skippedDuplicates: string[] = [];
    const BATCH_SIZE = 5;
    let processed = 0;

    try {
      for (let i = 0; i < files.length; i += BATCH_SIZE) {
        const batch = files.slice(i, i + BATCH_SIZE);
        await Promise.all(
          batch.map(async (file) => {
            try {
              const parsed = parseBox2DCreatureFilename(file.name);
              const fallbackBase = normalizeBox2BaseName(file.name) || `creature_${Date.now()}`;
              const fallbackSlug =
                fallbackBase
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, '_')
                  .replace(/^_+|_+$/g, '')
                  .slice(0, 96) || `creature_${Date.now()}`;

              const creatureTarget = parsed ?? {
                slug: `glowfinLagoon_${fallbackSlug}`.slice(0, 120),
                zoneKey: 'glowfinLagoon',
                zoneNumber: 1,
                creatureName: fallbackBase.slice(0, 120),
                isSpoilerZypurium: false,
              };

              const existing = box2.creatures[creatureTarget.slug];
              if (fastFillMissingOnly && existing && existing.fileName === file.name) {
                skippedDuplicates.push(file.name);
                return;
              }

              const dataUrl = await compressBox2Image(file);
              const creatureDoc: CreatureDossierDoc = {
                shipId: 'explorer_scott',
                slug: creatureTarget.slug,
                zoneKey: creatureTarget.zoneKey,
                zoneNumber: creatureTarget.zoneNumber,
                creatureName: creatureTarget.creatureName,
                fileName: file.name,
                dataUrl,
                isSpoilerZypurium: creatureTarget.isSpoilerZypurium,
                unlocked: existing?.unlocked ?? false,
              };
              await saveLocalBox2Creature(creatureDoc);
              onBox2LocalUpdate((prev) => ({
                ...prev,
                creatures: { ...prev.creatures, [creatureDoc.slug]: creatureDoc },
              }));
              await saveCloudCreatureDossier(creatureDoc);
              uploadedCount++;
            } catch (err) {
              console.warn(`Box 2D failed processing ${file.name}:`, err);
            }
          })
        );
        processed += batch.length;
        setBox2Progress({
          zone: '2D',
          done: Math.min(processed, files.length),
          total: files.length,
          currentFile: batch[batch.length - 1]?.name ?? '',
        });
      }

      soundEngine.playScannerSweep();
      setBox2UploadReport({
        zone: '2D',
        uploadedCount,
        skippedDuplicates,
      });
    } finally {
      setBox2Progress(null);
    }
  };

  const handleDirectUploadZoneCreature = async (
    zoneKey: string,
    zoneNumber: number,
    file: File | null
  ) => {
    if (!file) return;
    try {
      const dataUrl = await compressBox2Image(file);
      const parsed = parseBox2DCreatureFilename(file.name);
      const cleanBase = normalizeBox2BaseName(file.name) || `Zone ${zoneNumber} Creature`;
      const creatureName = parsed && !parsed.isSpoilerZypurium ? parsed.creatureName : cleanBase;
      const slugBase = `${zoneKey}_${creatureName}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 120);
      const slug = slugBase || `${zoneKey}_creature_${Date.now()}`;
      const existing = box2.creatures[slug];

      const creatureDoc: CreatureDossierDoc = {
        shipId: 'explorer_scott',
        slug,
        zoneKey,
        zoneNumber,
        creatureName: creatureName.slice(0, 120),
        fileName: file.name,
        dataUrl,
        isSpoilerZypurium: false,
        unlocked: existing?.unlocked ?? false,
      };
      await saveLocalBox2Creature(creatureDoc);
      onBox2LocalUpdate((prev) => ({
        ...prev,
        creatures: { ...prev.creatures, [creatureDoc.slug]: creatureDoc },
      }));
      await saveCloudCreatureDossier(creatureDoc);
      soundEngine.playScannerSweep();
      setBox2Summary(`Uploaded Zone ${zoneNumber} creature "${creatureDoc.creatureName}".`);
    } catch {
      setBox2Summary(`Could not read ${file.name}.`);
    }
  };

  const handleDirectUploadZypurium = async (
    slug: 'zypurium_initial' | 'zypurium_final',
    defaultName: string,
    file: File | null
  ) => {
    if (!file) return;
    try {
      const dataUrl = await compressBox2Image(file);
      const existing = box2.creatures[slug];
      const creatureDoc: CreatureDossierDoc = {
        shipId: 'explorer_scott',
        slug,
        zoneKey: 'grandFinale',
        zoneNumber: 11,
        creatureName: defaultName,
        fileName: file.name,
        dataUrl,
        isSpoilerZypurium: true,
        unlocked: existing?.unlocked ?? false,
      };
      await saveLocalBox2Creature(creatureDoc);
      onBox2LocalUpdate((prev) => ({
        ...prev,
        creatures: { ...prev.creatures, [slug]: creatureDoc },
      }));
      await saveCloudCreatureDossier(creatureDoc);
      soundEngine.playScannerSweep();
      setBox2Summary(`Uploaded Endgame Zypurium Dossier ("${file.name}").`);
    } catch {
      setBox2Summary(`Could not read ${file.name}.`);
    }
  };

  const handleClearCreatureSlot = async (slug: string, label: string) => {
    soundEngine.playUiClick();
    await deleteLocalBox2Creature(slug);
    onBox2LocalUpdate((prev) => {
      const nextCreatures = { ...prev.creatures };
      delete nextCreatures[slug];
      return { ...prev, creatures: nextCreatures };
    });
    await deleteCloudCreatureDossier(slug);
    setBox2Summary(`Cleared Creature Dossier (${label}).`);
  };

  // --- BOX 2E: Subterranean Relic & Artifact Vault (2 Covers + 18 Relics #S01-#S18) ---
  const handleBox2EBatch = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) return;

    setBox2Summary(null);
    setBox2UploadReport(null);
    setBox2Unmatched([]);
    setBox2Progress({ zone: '2E', done: 0, total: files.length, currentFile: files[0].name });

    let uploadedCount = 0;
    const skippedDuplicates: string[] = [];
    const unmatchedNames: string[] = [];
    const openRelicSlots: Array<{ slotKey: BookPageSlotKey; label: string }> = [
      ...RELIC_BOOK_COVER_SLOTS.map((c) => ({ slotKey: c.key, label: c.label })),
      ...SUBTERRANEAN_RELICS.map((r) => ({ slotKey: r.bookSlotKey, label: `${r.code} ${r.name}` })),
    ].filter((entry) => !box2.bookPages[entry.slotKey]);

    const BATCH_SIZE = 4;
    let processed = 0;

    try {
      for (let i = 0; i < files.length; i += BATCH_SIZE) {
        const batch = files.slice(i, i + BATCH_SIZE);
        await Promise.all(
          batch.map(async (file) => {
            try {
              const directMatch = parseBox2RelicFilename(file.name);
              const assigned = directMatch ?? openRelicSlots.shift() ?? null;
              if (!assigned) {
                unmatchedNames.push(file.name);
                return;
              }
              const existing = box2.bookPages[assigned.slotKey];
              if (fastFillMissingOnly && existing && existing.fileName === file.name) {
                skippedDuplicates.push(file.name);
                return;
              }
              const dataUrl = await compressBox2Image(file);
              const bookDoc: BookPageDoc = {
                shipId: 'explorer_scott',
                slotKey: assigned.slotKey,
                fileName: file.name,
                mimeType: 'image/jpeg',
                dataUrl,
              };
              await saveLocalBox2BookPage(bookDoc);
              onBox2LocalUpdate((prev) => ({
                ...prev,
                bookPages: { ...prev.bookPages, [assigned.slotKey]: bookDoc },
              }));
              await saveCloudBookPage(bookDoc);
              uploadedCount++;
            } catch (err) {
              console.warn(`Box 2E failed processing ${file.name}:`, err);
            }
          })
        );
        processed += batch.length;
        setBox2Progress({
          zone: '2E',
          done: Math.min(processed, files.length),
          total: files.length,
          currentFile: batch[batch.length - 1]?.name ?? '',
        });
      }

      soundEngine.playScannerSweep();
      if (unmatchedNames.length > 0) setBox2Unmatched(unmatchedNames);
      setBox2UploadReport({
        zone: '2E',
        uploadedCount,
        skippedDuplicates,
      });
    } finally {
      setBox2Progress(null);
    }
  };

  const handleDirectUploadRelicSlot = async (
    targetSlot: BookPageSlotKey,
    label: string,
    file: File | null
  ) => {
    if (!file) return;
    try {
      const dataUrl = await compressBox2Image(file);
      const bookDoc: BookPageDoc = {
        shipId: 'explorer_scott',
        slotKey: targetSlot,
        fileName: file.name,
        mimeType: 'image/jpeg',
        dataUrl,
      };
      await saveLocalBox2BookPage(bookDoc);
      onBox2LocalUpdate((prev) => ({
        ...prev,
        bookPages: { ...prev.bookPages, [targetSlot]: bookDoc },
      }));
      await saveCloudBookPage(bookDoc);
      soundEngine.playScannerSweep();
      setBox2Summary(`Updated ${label} ("${file.name}").`);
    } catch {
      setBox2Summary(`Could not read ${file.name}.`);
    }
  };

  // --- BOX 2F: Custom Suit & Ship Upgrades Artwork (12 Slots: suit_1..6, ship_1..6) ---
  const handleBox2FBatch = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) return;

    setBox2Summary(null);
    setBox2UploadReport(null);
    setBox2Unmatched([]);
    setBox2Progress({ zone: '2F', done: 0, total: files.length, currentFile: files[0].name });

    let uploadedCount = 0;
    const skippedDuplicates: string[] = [];
    const unmatchedNames: string[] = [];

    // Pass 1: Resolve all explicit filename matches first (EXO-01..06, EX0-01..06, Suit 1..6, Ship-01..06)
    const directMatchedSlots = new Set<BookPageSlotKey>();
    const parsedPairs: Array<{ file: File; direct: { slotKey: BookPageSlotKey; label: string } | null }> =
      files.map((file) => {
        const direct = parseBox2UpgradeFilename(file.name);
        if (direct) directMatchedSlots.add(direct.slotKey);
        return { file, direct };
      });

    // Pass 2: Reserve unclaimed open slots only for remaining unmatched files
    const openUpgradeSlots = UPGRADE_VISUAL_SLOTS.filter(
      (u) => !box2.bookPages[u.slotKey] && !directMatchedSlots.has(u.slotKey)
    ).map((u) => ({ slotKey: u.slotKey, label: `${u.code} · ${u.name}` }));

    const resolvedItems = parsedPairs.map(({ file, direct }) => ({
      file,
      assigned: direct ?? openUpgradeSlots.shift() ?? null,
    }));

    const BATCH_SIZE = 4;
    let processed = 0;

    try {
      for (let i = 0; i < resolvedItems.length; i += BATCH_SIZE) {
        const batch = resolvedItems.slice(i, i + BATCH_SIZE);
        await Promise.all(
          batch.map(async ({ file, assigned }) => {
            try {
              if (!assigned) {
                unmatchedNames.push(file.name);
                return;
              }
              const existing = box2.bookPages[assigned.slotKey];
              if (fastFillMissingOnly && existing && existing.fileName === file.name) {
                skippedDuplicates.push(file.name);
                return;
              }
              const dataUrl = await compressBox2Image(file);
              const bookDoc: BookPageDoc = {
                shipId: 'explorer_scott',
                slotKey: assigned.slotKey,
                fileName: file.name,
                mimeType: 'image/jpeg',
                dataUrl,
              };
              await saveLocalBox2BookPage(bookDoc);
              onBox2LocalUpdate((prev) => ({
                ...prev,
                bookPages: { ...prev.bookPages, [assigned.slotKey]: bookDoc },
              }));
              await saveCloudBookPage(bookDoc);
              uploadedCount++;
            } catch (err) {
              console.warn(`Box 2F failed processing ${file.name}:`, err);
            }
          })
        );
        processed += batch.length;
        setBox2Progress({
          zone: '2F',
          done: Math.min(processed, files.length),
          total: files.length,
          currentFile: batch[batch.length - 1]?.file.name ?? '',
        });
      }

      soundEngine.playScannerSweep();
      if (unmatchedNames.length > 0) setBox2Unmatched(unmatchedNames);
      setBox2UploadReport({
        zone: '2F',
        uploadedCount,
        skippedDuplicates,
      });
    } finally {
      setBox2Progress(null);
    }
  };

  const handleDirectUploadUpgradeSlot = async (
    targetSlot: BookPageSlotKey,
    label: string,
    file: File | null
  ) => {
    if (!file) return;
    try {
      const dataUrl = await compressBox2Image(file);
      const bookDoc: BookPageDoc = {
        shipId: 'explorer_scott',
        slotKey: targetSlot,
        fileName: file.name,
        mimeType: 'image/jpeg',
        dataUrl,
      };
      await saveLocalBox2BookPage(bookDoc);
      onBox2LocalUpdate((prev) => ({
        ...prev,
        bookPages: { ...prev.bookPages, [targetSlot]: bookDoc },
      }));
      await saveCloudBookPage(bookDoc);
      soundEngine.playScannerSweep();
      setBox2Summary(`Updated ${label} ("${file.name}").`);
    } catch {
      setBox2Summary(`Could not read ${file.name}.`);
    }
  };

  const handleCleanMisplacedFiles = async () => {
    soundEngine.playUiClick();
    setCleaningMisplaced(true);
    try {
      const { removedCreatureSlugs, removedPageDocIds } = await cleanupMisplacedBox2Vault(
        box2.creatures
      );
      onBox2LocalUpdate((prev) => {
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
      soundEngine.playScannerSweep();
      const totalCleaned = removedCreatureSlugs.length + removedPageDocIds.length;
      setBox2Summary(
        totalCleaned > 0
          ? `Cleaned ${removedCreatureSlugs.length} misplaced creature entry(s) and ${removedPageDocIds.length} invalid page entry(s).`
          : 'Vault scan complete: 0 misplaced creatures or page_0 entries found.'
      );
    } finally {
      setCleaningMisplaced(false);
    }
  };

  const handleTogglePhysicalStash = async (card: RewardCardDoc) => {
    soundEngine.playUiClick();
    const nextVal = !card.inPhysicalStash;
    const updated: RewardCardDoc = { ...card, inPhysicalStash: nextVal };
    await saveLocalBox2Reward(updated);
    onBox2LocalUpdate((prev) => ({
      ...prev,
      rewards: { ...prev.rewards, [card.itemId]: updated },
    }));
    await updateCloudRewardFlags(card.itemId, { inPhysicalStash: nextVal });
  };

  const handleToggleQueueNextDrop = async (card: RewardCardDoc) => {
    soundEngine.playUiClick();
    const nextVal = !card.queuedNextDrop;
    const updated: RewardCardDoc = { ...card, queuedNextDrop: nextVal };
    await saveLocalBox2Reward(updated);
    onBox2LocalUpdate((prev) => ({
      ...prev,
      rewards: { ...prev.rewards, [card.itemId]: updated },
    }));
    await updateCloudRewardFlags(card.itemId, { queuedNextDrop: nextVal });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/80 backdrop-blur-sm">
      <div className="h-full w-full max-w-2xl overflow-y-auto border-l border-cyan-400/25 bg-[#0b1325] px-6 pb-8 shadow-2xl sm:px-8">
        <div className="sticky top-0 z-20 -mx-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#0b1325]/95 px-6 py-4 backdrop-blur-md sm:-mx-8 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/15 text-amber-300">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-amber-300">
                Parent Admin Console
              </p>
              <h2 className="font-display text-xl font-bold text-slate-50">Chief Engineer Bay</h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onLockTestBootScreen && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onLockTestBootScreen();
                }}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-amber-400/60 bg-amber-500/15 px-3.5 py-2 font-display text-xs font-bold uppercase tracking-wider text-amber-100 hover:bg-amber-500/25"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Lock / Test Boot Screen</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onClose();
              }}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-cyan-400/75 bg-cyan-500/20 px-4 py-2 font-display text-xs font-bold uppercase tracking-wider text-cyan-100 shadow-[0_0_16px_rgba(0,240,255,0.2)] hover:bg-cyan-500/30"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>LOCK &amp; RETURN TO BRIDGE</span>
            </button>
          </div>
        </div>

        {!pinVerified ? (
          <div className="mx-auto mt-10 max-w-sm text-center">
            <Lock className="mx-auto h-9 w-9 text-amber-300" />
            <h3 className="mt-3 font-display text-lg font-semibold text-slate-100">
              Enter 4-Digit Chief Engineer PIN
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Protected administrative deck for configuration & Day One resets
            </p>

            <div className="mt-5 flex justify-center gap-3">
              {[0, 1, 2, 3].map((slot) => (
                <div
                  key={slot}
                  className={`flex h-12 w-12 items-center justify-center rounded-lg border font-mono text-xl font-bold ${
                    slot < pinDigits.length
                      ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                      : 'border-slate-700 bg-slate-900 text-slate-600'
                  }`}
                >
                  {slot < pinDigits.length ? '•' : '—'}
                </div>
              ))}
            </div>

            {pinError && (
              <p className="mt-3 text-xs font-medium text-rose-400" role="alert">
                {pinError}
              </p>
            )}

            <div className="mt-5 grid grid-cols-3 gap-2.5">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    setPinError('');
                    setPinDigits((p) => (p.length < 4 ? p + n : p));
                  }}
                  className="min-h-[50px] rounded-xl border border-slate-700 bg-slate-800/80 font-mono text-lg font-semibold text-slate-100 hover:border-amber-400/60"
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setPinDigits('');
                  setPinError('');
                }}
                className="min-h-[50px] rounded-xl border border-slate-700 bg-slate-900 text-xs font-semibold uppercase text-slate-400"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => {
                  setPinError('');
                  setPinDigits((p) => (p.length < 4 ? p + '0' : p));
                }}
                className="min-h-[50px] rounded-xl border border-slate-700 bg-slate-800/80 font-mono text-lg font-semibold text-slate-100 hover:border-amber-400/60"
              >
                0
              </button>
              <button
                type="button"
                aria-label="Backspace PIN"
                onClick={() => setPinDigits((p) => p.slice(0, -1))}
                className="flex min-h-[50px] items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-300"
              >
                <Delete className="h-5 w-5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-8">
            {/* MASTER CLOUD SERVER SYNC (ZERO DEVICE FILES REQUIRED ON PUBLISHED IPAD / DESKTOP URL) */}
            <div className="rounded-xl border-2 border-emerald-400/75 bg-emerald-950/25 p-4 shadow-[0_0_24px_rgba(16,185,129,0.16)] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-xs font-extrabold uppercase tracking-[0.18em] text-emerald-200 flex items-center gap-2">
                    <Cloud className="h-4 w-4 text-emerald-300" />
                    <span>SELF-CONTAINED CLOUD MEDIA VAULT</span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-300">
                    Publishes every local map, insignia, reward card, PDF, Buoyancy Archive page, Comedy .mp3, and .mp4 video directly to Firestore chunks so fresh iPads hydrate automatically with zero local files.
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-emerald-300/90">
                    Firebase Project: <span className="font-bold text-white">{firebaseConfig.projectId}</span> · Database: <span className="font-bold text-white">{firebaseConfig.firestoreDatabaseId}</span>
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <button
                    type="button"
                    disabled={Boolean(cloudPublishProgress?.running)}
                    onClick={() => void handlePublishAllToCloud()}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-emerald-400/80 bg-emerald-500/20 px-4 py-2 font-mono text-xs font-extrabold text-emerald-100 shadow-[0_0_18px_rgba(16,185,129,0.25)] transition-all hover:bg-emerald-500/30 disabled:cursor-wait disabled:opacity-70"
                  >
                    {cloudPublishProgress?.running ? (
                      <Loader2 className="h-4 w-4 animate-spin text-emerald-300" />
                    ) : (
                      <Cloud className="h-4 w-4 text-emerald-300" />
                    )}
                    <span>
                      {cloudPublishProgress?.running
                        ? `PUBLISHING (${cloudPublishProgress.completedItems}/${cloudPublishProgress.totalItems})...`
                        : 'PUBLISH ALL LOADED MEDIA TO CLOUD SERVER'}
                    </span>
                  </button>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[10px] text-slate-300 select-none">
                    <input
                      type="checkbox"
                      checked={forceReuploadCloud}
                      disabled={Boolean(cloudPublishProgress?.running)}
                      onChange={(e) => setForceReuploadCloud(e.target.checked)}
                      className="h-3.5 w-3.5 rounded border-slate-600 bg-slate-900 accent-emerald-400"
                    />
                    <span>Force Re-Upload All</span>
                  </label>
                </div>
              </div>

              {cloudPublishProgress && (
                <div className="space-y-2.5 rounded-lg border border-emerald-400/30 bg-slate-950/75 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="text-emerald-200 break-words">
                      {cloudPublishProgress.currentLabel}
                    </span>
                    <div className="flex items-center gap-3 tabular-nums">
                      {cloudPublishProgress.skippedItems > 0 && (
                        <span className="text-[10px] font-semibold text-emerald-300/90">
                          ✓ Already in Cloud: {cloudPublishProgress.skippedItems}
                        </span>
                      )}
                      <span className="font-bold text-cyan-200">
                        {cloudPublishProgress.completedItems}/{cloudPublishProgress.totalItems}
                      </span>
                    </div>
                  </div>

                  <div className="h-2.5 w-full overflow-hidden rounded-full border border-slate-700 bg-slate-900">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-300"
                      style={{
                        width: `${
                          cloudPublishProgress.totalItems > 0
                            ? Math.round(
                                ((cloudPublishProgress.completedItems +
                                  cloudPublishProgress.failedItems) /
                                  cloudPublishProgress.totalItems) *
                                  100
                              )
                            : 100
                        }%`,
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                    {(
                      [
                        'mapsAndZones',
                        'insignias',
                        'rewardsAndBooks',
                        'comedyMp3s',
                        'videosMp4',
                      ] as CloudVaultCategory[]
                    ).map((catKey) => {
                      const cat = cloudPublishProgress.categories[catKey];
                      return (
                        <div
                          key={catKey}
                          className={`rounded-lg border px-2.5 py-1.5 font-mono text-[10px] ${
                            cat.done && cat.failed === 0
                              ? 'border-emerald-400/50 bg-emerald-500/10 text-emerald-200'
                              : cat.failed > 0
                                ? 'border-rose-400/50 bg-rose-500/10 text-rose-200'
                                : 'border-slate-700 bg-slate-900/70 text-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 font-bold">
                            <span className="truncate">{cat.label}</span>
                            {cat.done && cat.failed === 0 && (
                              <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-300" />
                            )}
                          </div>
                          <div className="mt-0.5 tabular-nums text-[10px] opacity-85">
                            {cat.completed}/{cat.total}
                            {cat.skipped > 0 ? ` (${cat.skipped} ✓)` : ''}
                            {cat.failed > 0 ? ` (${cat.failed} err)` : ''}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {cloudPublishProgress.errors.length > 0 && (
                    <div className="rounded border border-amber-500/50 bg-amber-950/35 p-2.5 font-mono text-[10px] text-amber-200 space-y-1">
                      <div className="font-bold text-amber-100">
                        Item Warnings ({cloudPublishProgress.failedItems} failed — remaining items continued):
                      </div>
                      {cloudPublishProgress.errors.map((e, idx) => (
                        <div key={idx} className="break-words text-rose-200">
                          • {e}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* BLUE VOICE DIAGNOSTIC & IPAD HOME SCREEN ICON CHECK */}
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
              <div className="lg:col-span-8 rounded-xl border border-cyan-400/55 bg-slate-900/80 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs font-extrabold uppercase tracking-[0.16em] text-cyan-200 flex items-center gap-2">
                      <Volume2 className="h-4 w-4 text-cyan-300" />
                      <span>Blue Voice Diagnostic</span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Test server-backed Gemini TTS playback on this device.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={voiceTestBusy}
                      onClick={async () => {
                        unlockBlueAudioContextSync();
                        soundEngine.unlockAudioSync();
                        soundEngine.playUiClick();
                        setVoiceTestBusy(true);
                        setVoiceTestStatus({ ok: true, text: 'Synthesizing Gemini TTS...' });
                        try {
                          const res = await speakAsBlue(
                            'Bridge intercom online, Commander Scott.',
                            {
                              duckTransmissionSfx: false,
                              onLoaded: (info) => {
                                setVoiceTestStatus({
                                  ok: true,
                                  text: `✓ Speaking via ${info.modelUsed} (${info.voiceUsed})`,
                                });
                              },
                              onError: (errMsg) => {
                                setVoiceTestStatus({ ok: false, text: errMsg });
                              },
                            }
                          );
                          if (res.ok) {
                            setVoiceTestStatus({
                              ok: true,
                              text: `✓ Speaking via ${res.modelUsed || 'gemini-3.8-flash-tts'} (${res.voiceUsed})`,
                            });
                          } else if (res.error && res.error !== 'Cancelled') {
                            setVoiceTestStatus({ ok: false, text: res.error });
                          }
                        } catch (err) {
                          setVoiceTestStatus({
                            ok: false,
                            text: err instanceof Error ? err.message : String(err),
                          });
                        } finally {
                          setVoiceTestBusy(false);
                        }
                      }}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-cyan-400/70 bg-cyan-500/20 px-3.5 py-2 font-mono text-xs font-bold text-cyan-100 hover:bg-cyan-500/30 disabled:opacity-60"
                    >
                      {voiceTestBusy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-300" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5 text-cyan-300" />
                      )}
                      <span>🔊 Test Blue&apos;s Voice Now</span>
                    </button>
                    {voiceTestStatus && (
                      <span
                        className={`font-mono text-[11px] font-semibold ${
                          voiceTestStatus.ok ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        {voiceTestStatus.text}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 rounded-xl border border-cyan-400/55 bg-slate-900/80 p-3.5 flex items-center gap-3">
                <img
                  src="/apple-touch-icon.png?v=4"
                  alt="iPad Home Screen Icon"
                  onLoad={(e) => {
                    setIconPixelDims({
                      width: e.currentTarget.naturalWidth,
                      height: e.currentTarget.naturalHeight,
                    });
                  }}
                  className="h-16 w-16 shrink-0 rounded-2xl border border-cyan-400/40 object-contain"
                />
                <div className="min-w-0 space-y-0.5">
                  <p className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-cyan-200">
                    iPad Home Screen Icon Check
                  </p>
                  <p className="font-mono text-[11px] text-slate-300 tabular-nums">
                    {iconPixelDims
                      ? `${iconPixelDims.width} × ${iconPixelDims.height} px`
                      : 'Loading px...'}
                  </p>
                  <p className="text-[10px] font-mono text-emerald-300">
                    {iconPixelDims && iconPixelDims.width === iconPixelDims.height
                      ? '✓ True 1:1 round planet'
                      : 'Natural 1:1 preview'}
                  </p>
                </div>
              </div>
            </div>

            {/* TOP-OF-PANEL: RESONANCE CAPSULE VIDEO (Canva .mp4 + Original Audio + Top Mask + Shockwave) */}
            <div className="space-y-4">
              <div className="rounded-xl border-2 border-cyan-400/75 bg-cyan-950/30 p-4 shadow-[0_0_24px_rgba(34,211,238,0.16)] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyan-400/25 pb-3">
                  <div>
                    <p className="font-mono text-xs font-extrabold uppercase tracking-[0.18em] text-cyan-200 flex items-center gap-2">
                      <Film className="h-4 w-4 text-cyan-300" />
                      <span>RESONANCE CAPSULE VIDEO</span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-300">
                      Upload your Canva `.mp4` — original Dream Chime audio stays ON (`1.0`), seamless top mask hides old header text, and Cyan Resonance Explosion swaps cleanly into the Foodie Reward Card.
                    </p>
                  </div>
                  {onPreviewCapsuleAnim && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.getUnlockedContext();
                        soundEngine.playUiClick();
                        void onSaveConfig({
                          playOriginalVideoAudio,
                          capsuleMuteOriginalAudio: !playOriginalVideoAudio,
                          topMaskHeightPct,
                          capsuleHeaderText,
                          explosionTriggerFromEnd,
                        });
                        onPreviewCapsuleAnim();
                      }}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-amber-400/80 bg-amber-500/20 px-3.5 font-mono text-[11px] font-bold text-amber-100 shadow-[0_0_16px_rgba(251,191,36,0.2)] hover:bg-amber-500/30"
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>[ ▶ Test Canva Video -&gt; Mask -&gt; Explosion -&gt; Sample Foodie Card ]</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                  {/* Left: Primary Canva Capsule Opening Video (.mp4) + Live Mask Preview */}
                  <div className="lg:col-span-6 rounded-xl border border-cyan-400/40 bg-slate-950/80 p-3.5 flex flex-col justify-between gap-3">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-200">
                          Canva Capsule Video (.mp4)
                        </p>
                        <code className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300">
                          capsule_opening_video_clip
                        </code>
                      </div>

                      {clippedOpeningVideoUrl ? (
                        <div className="relative overflow-hidden rounded-lg border border-emerald-400/50 bg-[#020b12] aspect-video">
                          <video
                            src={clippedOpeningVideoUrl}
                            controls
                            muted={!playOriginalVideoAudio}
                            playsInline
                            preload="metadata"
                            onLoadedMetadata={(e) => {
                              e.currentTarget.volume = playOriginalVideoAudio ? 1.0 : 0;
                              const dur = e.currentTarget.duration;
                              if (dur && Number.isFinite(dur)) {
                                setClippedVideoDuration(Math.max(1, Math.round(dur * 10) / 10));
                              }
                            }}
                            className="h-full w-full bg-[#020b12] object-contain"
                          />
                          {/* Live Top-Text Seamless Gradient Mask Preview */}
                          <div
                            className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-center px-3 pb-2 text-center"
                            style={{
                              height: `${topMaskHeightPct}%`,
                              background:
                                'linear-gradient(to bottom, #020b12 0%, #020b12 82%, rgba(2,11,18,0) 100%)',
                            }}
                          >
                            <p
                              className="font-display text-xs font-extrabold tracking-[0.05em] text-cyan-200 sm:text-sm"
                              style={{
                                textShadow:
                                  '0 0 16px rgba(56, 189, 248, 0.9), 0 0 6px rgba(255, 255, 255, 0.45)',
                              }}
                            >
                              {capsuleHeaderText.trim() || 'You Earned a Resonance Capsule Reward!'}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="flex aspect-video w-full flex-col items-center justify-center rounded-lg border border-dashed border-slate-700 bg-slate-900/60 px-4 text-center">
                          <Film className="h-7 w-7 text-cyan-400/60" />
                          <p className="mt-1.5 font-mono text-[11px] font-semibold text-slate-300">
                            No capsule `.mp4` uploaded yet
                          </p>
                          <p className="mt-0.5 text-[10px] text-slate-400">
                            Upload your exported Canva `.mp4` below to save offline in IndexedDB.
                          </p>
                        </div>
                      )}

                      {videoMeta.capsule_opening_video_clip && (
                        <p className="truncate font-mono text-[10px] text-emerald-300">
                          Loaded: {videoMeta.capsule_opening_video_clip.name} (
                          {formatVideoSize(videoMeta.capsule_opening_video_clip.size)} ·{' '}
                          {clippedVideoDuration.toFixed(1)}s)
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="inline-flex min-h-[40px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-cyan-400/75 bg-cyan-500/20 px-3 py-1.5 font-mono text-[11px] font-bold text-cyan-50 hover:bg-cyan-500/30">
                        {uploadingTrimmedClip ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Upload className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {uploadingTrimmedClip
                            ? 'Saving Video...'
                            : '[ Upload Canva Capsule Video (.mp4) ]'}
                        </span>
                        <input
                          type="file"
                          accept="video/*"
                          className="sr-only"
                          disabled={uploadingTrimmedClip}
                          onChange={(e) => {
                            const f = e.target.files?.[0] ?? null;
                            e.target.value = '';
                            if (!f) return;
                            setUploadingTrimmedClip(true);
                            setSplicerMsg(null);
                            void saveLocalVideoBlob('capsule_opening_video_clip', f)
                              .then(async () => {
                                await onRefreshVideos();
                                soundEngine.playScannerSweep();
                                setSplicerMsg(
                                  `Saved "${f.name}" to IndexedDB key capsule_opening_video_clip with original Dream Chime audio ON.`
                                );
                              })
                              .catch(() => {
                                setSplicerMsg(`Could not save "${f.name}".`);
                              })
                              .finally(() => setUploadingTrimmedClip(false));
                          }}
                        />
                      </label>
                      {clippedOpeningVideoUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playUiClick();
                            void deleteLocalVideoBlob('capsule_opening_video_clip').then(async () => {
                              await onRefreshVideos();
                              setSplicerMsg('Cleared capsule_opening_video_clip.');
                            });
                          }}
                          aria-label="Clear Capsule Opening Video"
                          className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-slate-700 bg-slate-900/90 px-2.5 text-slate-300 hover:border-rose-400 hover:text-rose-200"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Right: Seamless Top Mask, Header Text, Explosion Timing & Audio Settings */}
                  <div className="lg:col-span-6 rounded-xl border border-emerald-400/35 bg-slate-950/80 p-3.5 flex flex-col justify-between gap-3">
                    {/* Replacement Header Text Input */}
                    <div className="rounded-lg border border-cyan-400/35 bg-slate-900/85 p-2.5 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="capsule-header-text-input"
                          className="font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-200"
                        >
                          Replacement Cyan Header Text
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            const defText = 'You Earned a Resonance Capsule Reward!';
                            soundEngine.playUiClick();
                            setCapsuleHeaderText(defText);
                            setDraft((d) => ({ ...d, capsuleHeaderText: defText }));
                            void onSaveConfig({ capsuleHeaderText: defText });
                          }}
                          className="font-mono text-[10px] text-cyan-300 hover:text-cyan-100 underline"
                        >
                          Reset Default
                        </button>
                      </div>
                      <input
                        id="capsule-header-text-input"
                        type="text"
                        maxLength={140}
                        value={capsuleHeaderText}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCapsuleHeaderText(val);
                          setDraft((d) => ({ ...d, capsuleHeaderText: val }));
                        }}
                        onBlur={() => {
                          void onSaveConfig({ capsuleHeaderText });
                        }}
                        placeholder="You Earned a Resonance Capsule Reward!"
                        className="w-full rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-display text-xs text-cyan-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                      />
                    </div>

                    {/* Top Mask Height % Slider (20% - 45%) */}
                    <div className="rounded-lg border border-cyan-400/35 bg-slate-900/85 p-2.5 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="top-mask-height-slider"
                          className="font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-200"
                        >
                          Top Mask Height % (20%–45%)
                        </label>
                        <span className="rounded border border-cyan-400/40 bg-slate-950 px-2 py-0.5 font-mono text-xs font-bold text-cyan-100 tabular-nums">
                          {topMaskHeightPct}%
                        </span>
                      </div>
                      <input
                        id="top-mask-height-slider"
                        type="range"
                        min={20}
                        max={45}
                        step={1}
                        value={topMaskHeightPct}
                        onChange={(e) => {
                          const next = Math.max(20, Math.min(45, Math.round(Number(e.target.value))));
                          setTopMaskHeightPct(next);
                          setDraft((d) => ({ ...d, topMaskHeightPct: next }));
                        }}
                        onMouseUp={() => {
                          void onSaveConfig({ topMaskHeightPct });
                        }}
                        onTouchEnd={() => {
                          void onSaveConfig({ topMaskHeightPct });
                        }}
                        className="w-full accent-cyan-400"
                      />
                      <p className="font-mono text-[10px] text-slate-400">
                        Soft `#020b12` gradient fade hides any baked-in Canva top title cleanly.
                      </p>
                    </div>

                    {/* Explosion Trigger (seconds before video end: 0.0s - 2.0s, default 0.45s) */}
                    <div className="rounded-lg border border-cyan-400/35 bg-slate-900/85 p-2.5 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="capsule-explosion-from-end"
                          className="font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-100"
                        >
                          Explosion Before End (0.0s–2.0s)
                        </label>
                        <input
                          id="capsule-explosion-from-end"
                          type="number"
                          step={0.05}
                          min={0}
                          max={2}
                          value={explosionTriggerFromEnd}
                          onChange={(e) => {
                            const raw = Math.max(0, Math.min(2, Number(e.target.value) || 0));
                            const clean = Math.round(raw * 100) / 100;
                            setExplosionTriggerFromEnd(clean);
                            setDraft((d) => ({ ...d, explosionTriggerFromEnd: clean }));
                            void onSaveConfig({ explosionTriggerFromEnd: clean });
                          }}
                          className="w-20 shrink-0 rounded border border-slate-700 bg-slate-950 px-2 py-1 font-mono text-xs text-cyan-100 tabular-nums"
                        />
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={2}
                        step={0.05}
                        value={explosionTriggerFromEnd}
                        onChange={(e) => {
                          const clean = Math.round(Number(e.target.value) * 100) / 100;
                          setExplosionTriggerFromEnd(clean);
                          setDraft((d) => ({ ...d, explosionTriggerFromEnd: clean }));
                        }}
                        onMouseUp={() => {
                          void onSaveConfig({ explosionTriggerFromEnd });
                        }}
                        onTouchEnd={() => {
                          void onSaveConfig({ explosionTriggerFromEnd });
                        }}
                        aria-label="Explosion Trigger Seconds Before End Slider"
                        className="w-full accent-cyan-400"
                      />
                      <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
                        <span>
                          Shockwave at `duration - {explosionTriggerFromEnd.toFixed(2)}s` (+ onEnded fallback)
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playUiClick();
                            setExplosionTriggerFromEnd(0.45);
                            setDraft((d) => ({ ...d, explosionTriggerFromEnd: 0.45 }));
                            void onSaveConfig({ explosionTriggerFromEnd: 0.45 });
                          }}
                          className="text-cyan-300 hover:text-cyan-100 underline"
                        >
                          Default (0.45s)
                        </button>
                      </div>
                    </div>

                    {/* Optional Mute & Synth Chime Override (UNCHECKED by default so baked-in Canva Dream Chime plays) */}
                    <div className="space-y-2">
                      <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-700/80 bg-slate-900/75 p-2.5 hover:border-emerald-400/50">
                        <input
                          type="checkbox"
                          checked={!playOriginalVideoAudio}
                          onChange={(e) => {
                            const muteAndSynth = e.target.checked;
                            const nextPlayOriginal = !muteAndSynth;
                            soundEngine.playUiClick();
                            setPlayOriginalVideoAudio(nextPlayOriginal);
                            setDraft((d) => ({
                              ...d,
                              playOriginalVideoAudio: nextPlayOriginal,
                              capsuleMuteOriginalAudio: muteAndSynth,
                            }));
                            void onSaveConfig({
                              playOriginalVideoAudio: nextPlayOriginal,
                              capsuleMuteOriginalAudio: muteAndSynth,
                            });
                            setSplicerMsg(
                              nextPlayOriginal
                                ? 'Original Canva .mp4 Dream Chime audio ON (volume 1.0).'
                                : 'Video audio muted — using Synth / Custom Dream Chime instead.'
                            );
                          }}
                          className="mt-0.5 h-4 w-4 rounded border-cyan-400 accent-cyan-400"
                        />
                        <div className="space-y-0.5">
                          <p className="font-mono text-[11px] font-bold text-slate-100">
                            Mute video audio &amp; use synth chime instead
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {playOriginalVideoAudio
                              ? 'Unchecked (Default): baked-in Canva Dream Chime audio plays at 100% volume.'
                              : 'Checked: .mp4 audio is muted and replaced by synth or custom chime below.'}
                          </p>
                        </div>
                      </label>

                      {!playOriginalVideoAudio && (
                        <div className="rounded-lg border border-slate-800 bg-slate-900/75 p-2.5 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-200 flex items-center gap-1.5">
                              <Volume2 className="h-3.5 w-3.5 text-amber-300" />
                              <span>Synth / Custom Dream Chime</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                soundEngine.getUnlockedContext();
                                soundEngine.playLongDreamChime({
                                  durationSec: Math.max(3.5, Math.min(12, clippedVideoDuration)),
                                  explosionAtSec: Math.max(
                                    1.2,
                                    Math.min(12, clippedVideoDuration) - explosionTriggerFromEnd
                                  ),
                                });
                              }}
                              className="rounded border border-cyan-400/50 bg-cyan-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-100 hover:bg-cyan-500/25"
                            >
                              [ ♪ Audition Synth Chime ]
                            </button>
                          </div>

                          {customDreamChimeAudioUrl && (
                            <div className="flex items-center gap-2">
                              <audio
                                src={customDreamChimeAudioUrl}
                                controls
                                className="h-8 flex-1"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  soundEngine.playUiClick();
                                  void deleteLocalVideoBlob('capsule_dream_chime_audio').then(
                                    async () => {
                                      await onRefreshVideos();
                                      setSplicerMsg('Cleared custom dream chime audio.');
                                    }
                                  );
                                }}
                                aria-label="Clear Custom Dream Chime Audio"
                                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border border-slate-700 bg-slate-950 text-slate-300 hover:border-rose-400 hover:text-rose-200"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}

                          <label className="inline-flex min-h-[32px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-amber-400/60 bg-amber-500/15 px-3 py-1 font-mono text-[10px] font-bold text-amber-100 hover:bg-amber-500/25">
                            {uploadingDreamChimeAudio ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Upload className="h-3.5 w-3.5" />
                            )}
                            <span>
                              {uploadingDreamChimeAudio
                                ? 'Saving Audio...'
                                : '[ Upload Custom Chime (.mp3 / .wav) ]'}
                            </span>
                            <input
                              type="file"
                              accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg"
                              className="sr-only"
                              disabled={uploadingDreamChimeAudio}
                              onChange={(e) => {
                                const f = e.target.files?.[0] ?? null;
                                e.target.value = '';
                                if (!f) return;
                                setUploadingDreamChimeAudio(true);
                                setSplicerMsg(null);
                                void saveLocalVideoBlob('capsule_dream_chime_audio', f)
                                  .then(async () => {
                                    await onRefreshVideos();
                                    soundEngine.playScannerSweep();
                                    setSplicerMsg(
                                      `Saved "${f.name}" to IndexedDB key capsule_dream_chime_audio.`
                                    );
                                  })
                                  .catch(() => {
                                    setSplicerMsg(`Could not save "${f.name}".`);
                                  })
                                  .finally(() => setUploadingDreamChimeAudio(false));
                              }}
                            />
                          </label>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Optional Collapsible In-App Transmission 00 Splicer (preserved if no standalone .mp4 is uploaded) */}
                <div className="rounded-lg border border-slate-800 bg-slate-950/60">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setShowSplicerFallbackDrawer((v) => !v);
                    }}
                    className="flex w-full items-center justify-between px-3 py-2 text-left font-mono text-[11px] font-semibold text-slate-300 hover:text-white"
                  >
                    <span>
                      Optional Fallback: Splice Window from Transmission 00 (.mp4) [{clipStartSec.toFixed(1)}s → {clipEndSec.toFixed(1)}s]
                    </span>
                    {showSplicerFallbackDrawer ? (
                      <ChevronUp className="h-4 w-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-slate-400" />
                    )}
                  </button>

                  {showSplicerFallbackDrawer && (
                    <div className="border-t border-slate-800 p-3.5 space-y-3">
                      {openingSourceVideoUrl ? (
                        <>
                          <div className="overflow-hidden rounded-lg border border-slate-800 bg-black">
                            <video
                              ref={splicerVideoRef}
                              src={openingSourceVideoUrl}
                              controls
                              playsInline
                              preload="metadata"
                              onLoadedMetadata={(e) => {
                                const dur = e.currentTarget.duration;
                                if (dur && Number.isFinite(dur)) {
                                  setSplicerDuration(Math.max(1, Math.round(dur * 10) / 10));
                                }
                              }}
                              onTimeUpdate={(e) => {
                                const cur = e.currentTarget.currentTime;
                                setSplicerCurrentTime(cur);
                                if (splicerPreviewing && cur >= clipEndSec) {
                                  e.currentTarget.pause();
                                  setSplicerPreviewing(false);
                                }
                              }}
                              onPause={() => setSplicerPreviewing(false)}
                              className="w-full aspect-video object-contain bg-black"
                            />
                          </div>

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-2.5 space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <label
                                  htmlFor="capsule-clip-start"
                                  className="font-mono text-[10px] font-bold uppercase text-cyan-200"
                                >
                                  Clip Start Time (sec)
                                </label>
                                <input
                                  id="capsule-clip-start"
                                  type="number"
                                  step={0.1}
                                  min={0}
                                  max={Math.max(0, splicerDuration)}
                                  value={clipStartSec}
                                  onChange={(e) => {
                                    const next = Math.max(0, Number(e.target.value) || 0);
                                    const rounded = Math.round(next * 10) / 10;
                                    setClipStartSec(rounded);
                                    if (rounded >= clipEndSec) {
                                      setClipEndSec(Math.round((rounded + 1) * 10) / 10);
                                    }
                                  }}
                                  className="w-20 rounded border border-slate-700 bg-slate-950 px-2 py-1 font-mono text-xs text-cyan-100 tabular-nums"
                                />
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  soundEngine.playUiClick();
                                  const cur = splicerVideoRef.current?.currentTime ?? splicerCurrentTime;
                                  const rounded = Math.round(cur * 10) / 10;
                                  setClipStartSec(rounded);
                                  if (rounded >= clipEndSec) {
                                    setClipEndSec(Math.round((rounded + 1) * 10) / 10);
                                  }
                                }}
                                className="w-full min-h-[30px] rounded border border-cyan-400/50 bg-cyan-500/15 px-2 font-mono text-[10px] font-bold text-cyan-100 hover:bg-cyan-500/25"
                              >
                                [ Set Start = Current Video Time ]
                              </button>
                            </div>

                            <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-2.5 space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <label
                                  htmlFor="capsule-clip-end"
                                  className="font-mono text-[10px] font-bold uppercase text-emerald-200"
                                >
                                  Clip End Time (sec)
                                </label>
                                <input
                                  id="capsule-clip-end"
                                  type="number"
                                  step={0.1}
                                  min={0.3}
                                  max={Math.max(1, splicerDuration)}
                                  value={clipEndSec}
                                  onChange={(e) => {
                                    const next = Math.max(0.3, Number(e.target.value) || 0.3);
                                    setClipEndSec(Math.round(next * 10) / 10);
                                  }}
                                  className="w-20 rounded border border-slate-700 bg-slate-950 px-2 py-1 font-mono text-xs text-emerald-100 tabular-nums"
                                />
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  soundEngine.playUiClick();
                                  const cur = splicerVideoRef.current?.currentTime ?? splicerCurrentTime;
                                  const rounded = Math.round(cur * 10) / 10;
                                  setClipEndSec(Math.max(clipStartSec + 0.3, rounded));
                                }}
                                className="w-full min-h-[30px] rounded border border-emerald-400/50 bg-emerald-500/15 px-2 font-mono text-[10px] font-bold text-emerald-100 hover:bg-emerald-500/25"
                              >
                                [ Set End = Current Video Time ]
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                const vid = splicerVideoRef.current;
                                if (!vid) return;
                                soundEngine.playUiClick();
                                if (splicerPreviewing) {
                                  vid.pause();
                                  setSplicerPreviewing(false);
                                  return;
                                }
                                vid.muted = !playOriginalVideoAudio;
                                vid.volume = playOriginalVideoAudio ? 1.0 : 0;
                                vid.currentTime = Math.max(0, clipStartSec);
                                setSplicerPreviewing(true);
                                void vid.play().catch(() => setSplicerPreviewing(false));
                              }}
                              className="inline-flex min-h-[34px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-cyan-400/70 bg-cyan-500/20 px-3 font-mono text-[10px] font-bold text-cyan-100 hover:bg-cyan-500/30"
                            >
                              {splicerPreviewing ? (
                                <Pause className="h-3.5 w-3.5" />
                              ) : (
                                <Play className="h-3.5 w-3.5" />
                              )}
                              <span>
                                {splicerPreviewing ? '[ Pause Preview ]' : '[ ▶ Preview Spliced Clip ]'}
                              </span>
                            </button>

                            <button
                              type="button"
                              disabled={savingSplicer}
                              onClick={() => {
                                soundEngine.playScannerSweep();
                                const cleanStart = Math.max(0, Math.round(clipStartSec * 10) / 10);
                                const cleanEnd = Math.max(
                                  cleanStart + 0.3,
                                  Math.round(clipEndSec * 10) / 10
                                );
                                setClipStartSec(cleanStart);
                                setClipEndSec(cleanEnd);
                                setSavingSplicer(true);
                                setSplicerMsg(null);
                                setDraft((d) => ({
                                  ...d,
                                  capsuleClipStartSec: cleanStart,
                                  capsuleClipEndSec: cleanEnd,
                                }));
                                void onSaveConfig({
                                  capsuleClipStartSec: cleanStart,
                                  capsuleClipEndSec: cleanEnd,
                                })
                                  .then(() => {
                                    setSplicerMsg(
                                      `Saved spliced window ${cleanStart.toFixed(1)}s → ${cleanEnd.toFixed(1)}s.`
                                    );
                                  })
                                  .finally(() => setSavingSplicer(false));
                              }}
                              className="inline-flex min-h-[34px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-emerald-400/75 bg-emerald-500/25 px-3 font-mono text-[10px] font-bold text-emerald-50 hover:bg-emerald-500/35 disabled:opacity-60"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>
                                {savingSplicer ? 'Saving...' : '[ ✓ Save Spliced Timestamps ]'}
                              </span>
                            </button>
                          </div>
                        </>
                      ) : (
                        <p className="text-[11px] text-slate-400">
                          Transmission 00 (.mp4) is not uploaded yet. Upload your Capsule Opening Video above instead.
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {splicerMsg && (
                  <p className="rounded-lg border border-emerald-400/40 bg-emerald-950/30 px-3 py-2 font-mono text-[11px] text-emerald-200">
                    {splicerMsg}
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-slate-700/80 bg-slate-900/85 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-amber-200">
                    Databank Sandbox Preview Mode
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Choose whether 2027 databank previews display Scott&apos;s strict 0-card view
                    or your full uploaded Box 1 &amp; Box 2 library.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      onToggleEngineerMasterView(false);
                    }}
                    className={`min-h-[40px] rounded-lg border px-3 py-1.5 font-mono text-[11px] font-bold transition-colors ${
                      !engineerMasterView
                        ? 'border-emerald-400/85 bg-emerald-500/20 text-emerald-100 shadow-[0_0_16px_rgba(16,185,129,0.2)]'
                        : 'border-slate-700 bg-slate-950/75 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Scott&apos;s Zero-Spoiler View (0 Cards)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      onToggleEngineerMasterView(true);
                    }}
                    className={`min-h-[40px] rounded-lg border px-3 py-1.5 font-mono text-[11px] font-bold transition-colors ${
                      engineerMasterView
                        ? 'border-amber-400/85 bg-amber-500/20 text-amber-100 shadow-[0_0_16px_rgba(245,158,11,0.2)]'
                        : 'border-slate-700 bg-slate-950/75 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Engineer Master View (All Uploaded Cards)
                  </button>
                </div>
              </div>
            </div>

            {(syncDiagnostic || recheckSyncMsg) && (
              <div
                className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 text-xs ${
                  syncDiagnostic
                    ? 'border-amber-400/40 bg-amber-950/30 text-amber-200'
                    : 'border-emerald-400/40 bg-emerald-950/25 text-emerald-200'
                }`}
              >
                <div className="min-w-0 flex-1">
                  {syncDiagnostic ? (
                    <>
                      <strong>Cloud Sync Note:</strong> {syncDiagnostic}
                    </>
                  ) : (
                    <span>{recheckSyncMsg}</span>
                  )}
                </div>
                {onRecheckCloudSync && (
                  <button
                    type="button"
                    disabled={recheckingSync}
                    onClick={() => {
                      soundEngine.playUiClick();
                      setRecheckingSync(true);
                      setRecheckSyncMsg(null);
                      void onRecheckCloudSync()
                        .then((res) => {
                          if (res.ok) {
                            setRecheckSyncMsg(
                              'Cloud Sync verified — Direct Firestore connection active.'
                            );
                          } else {
                            setRecheckSyncMsg(res.error ?? 'Cloud sync still unavailable.');
                          }
                        })
                        .finally(() => setRecheckingSync(false));
                    }}
                    className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border border-amber-300/60 bg-amber-500/20 px-3 font-mono text-[11px] font-bold text-amber-100 hover:bg-amber-500/30 disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${recheckingSync ? 'animate-spin' : ''}`} />
                    <span>{recheckingSync ? 'Rechecking...' : '[ ↻ Recheck Cloud Sync ]'}</span>
                  </button>
                )}
              </div>
            )}

            {/* Collapsible Module 1–12 AI Compliance & Comedy Inspector */}
            <div className="rounded-xl border border-cyan-400/35 bg-slate-900/75 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setComplianceInspectorOpen((o) => !o);
                  }}
                  className="flex flex-1 items-center gap-2 text-left font-mono text-xs font-bold uppercase tracking-wider text-cyan-200 hover:text-white"
                >
                  <Shield className="h-4 w-4 text-cyan-400 shrink-0" />
                  <span>Module 1–12 AI Compliance &amp; Comedy Inspector</span>
                  {complianceInspectorOpen ? (
                    <ChevronUp className="h-4 w-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-400" />
                  )}
                </button>
                {onTestBlueComedyCheckIn && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playSonarPing();
                      onTestBlueComedyCheckIn();
                    }}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-emerald-400/65 bg-emerald-500/20 px-3 font-mono text-[11px] font-bold text-emerald-100 hover:bg-emerald-500/30"
                  >
                    <Radio className="h-3.5 w-3.5" />
                    <span>[ Test Blue&apos;s Comedy &amp; Step-1 Check-In ]</span>
                  </button>
                )}
              </div>

              {complianceInspectorOpen && (
                <div className="border-t border-slate-800 px-4 py-3 space-y-2 text-[11px] text-slate-300">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div className="flex items-start gap-2 rounded-lg border border-slate-800 bg-slate-950/75 p-2.5">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                      <div>
                        <p className="font-mono font-bold text-emerald-200">
                          Clean Comedy Styles Active (90 Non-Repeating Jokes)
                        </p>
                        <p className="text-slate-400">
                          John Pinette dramatic buffet energy, Nate Bargatze deadpan understatement,
                          Louie Anderson warm observations, Three Stooges submarine wrench slapstick
                          &amp; clean classic movie nods.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 rounded-lg border border-slate-800 bg-slate-950/75 p-2.5">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                      <div>
                        <p className="font-mono font-bold text-emerald-200">
                          Module 9 Micro-Scaffolding Lockdown
                        </p>
                        <p className="text-slate-400">
                          Strictly one bite-sized physical step per message. Zero multi-step
                          checklists or cognitive overload.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 rounded-lg border border-slate-800 bg-slate-950/75 p-2.5">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                      <div>
                        <p className="font-mono font-bold text-emerald-200">
                          Terminal Sync 5-Gate vs. 3-Gate Protocol
                        </p>
                        <p className="text-slate-400">
                          Morning (5 gates: Food, Water, Toileting, Brushing Teeth, Clean Glasses)
                          vs. Later Check-In (3 gates: Food, Water, Toileting) + A1–A15 / E1–E12
                          order.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 rounded-lg border border-slate-800 bg-slate-950/75 p-2.5">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                      <div>
                        <p className="font-mono font-bold text-emerald-200">
                          Medication Privacy &amp; Zero-Spoiler Seal
                        </p>
                        <p className="text-slate-400">
                          Speaks only &ldquo;AM / PM Nutrient Capsules&rdquo;; never reveals
                          Abyssal Frontier, Subterranean chambers, or Zypurium prematurely.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Behind-the-Scenes TTS Voice Engine Diagnostic Badge */}
            {(() => {
              const activeDiag = liveTtsStatus ?? ttsDiagnostic;
              return (
                <div
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3.5 text-xs ${
                    activeDiag === null
                      ? 'border-slate-700 bg-slate-900/70 text-slate-300'
                      : activeDiag.ok
                      ? 'border-emerald-400/40 bg-emerald-950/25 text-emerald-200'
                      : 'border-rose-400/50 bg-rose-950/30 text-rose-200'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Radio className="h-4 w-4 shrink-0" />
                    <span className="font-mono break-words">
                      <strong>Last TTS Status:</strong>{' '}
                      {activeDiag
                        ? activeDiag.label
                        : `Ready · gemini-3.8-flash-tts — ${selectedBlueVoice} (${activeGeminiVoice})`}
                    </span>
                  </div>
                  {activeDiag && (
                    <span className="font-mono text-[10px] opacity-80">{activeDiag.updatedAt}</span>
                  )}
                </div>
              );
            })()}

            {/* MASTER CHIEF ENGINEER PREVIEW SANDBOX */}
            {(() => {
              const mapStages = [
                {
                  id: 'surface_1',
                  label: 'Surface Map 1 · Day One (Abyssal & Archipelago Locked)',
                  slotKey: 'map_day_one' as AssetVaultSlotKey,
                  fallbackKey: 'aurelia_blue_map' as AssetVaultSlotKey,
                  patch: {
                    abyssalVisible: false,
                    act24Unlocked: false,
                    actScore: 19,
                    cltScore: 57,
                    novaGloomUnlocked: false,
                    lucentGeodeUnlocked: false,
                    luminousVaultUnlocked: false,
                  },
                },
                {
                  id: 'surface_2',
                  label: 'Surface Map 2 · Abyssal Frontier Only',
                  slotKey: 'map_stage_2_abyssal' as AssetVaultSlotKey,
                  fallbackKey: undefined,
                  patch: {
                    abyssalVisible: true,
                    act24Unlocked: false,
                    actScore: 19,
                    cltScore: 57,
                    novaGloomUnlocked: false,
                    lucentGeodeUnlocked: false,
                    luminousVaultUnlocked: false,
                  },
                },
                {
                  id: 'surface_3',
                  label: 'Surface Map 3 · Aurelian Archipelago Only (ACT 24/CLT 82)',
                  slotKey: 'map_surface_archipelago' as AssetVaultSlotKey,
                  fallbackKey: 'aurelia_map_act24' as AssetVaultSlotKey,
                  patch: {
                    abyssalVisible: false,
                    act24Unlocked: true,
                    novaGloomUnlocked: false,
                    lucentGeodeUnlocked: false,
                    luminousVaultUnlocked: false,
                  },
                },
                {
                  id: 'surface_both',
                  label: 'Surface Map 4 · Archipelago + Abyssal',
                  slotKey: 'map_surface_both' as AssetVaultSlotKey,
                  fallbackKey: undefined,
                  patch: {
                    abyssalVisible: true,
                    act24Unlocked: true,
                    novaGloomUnlocked: false,
                    lucentGeodeUnlocked: false,
                    luminousVaultUnlocked: false,
                  },
                },
                {
                  id: 'sub_1',
                  label: 'Subterranean Map 1 · Nova Gloom Unlocked',
                  slotKey: 'map_sub_1_nova' as AssetVaultSlotKey,
                  fallbackKey: 'map_subterranean_locked' as AssetVaultSlotKey,
                  patch: {
                    abyssalVisible: true,
                    novaGloomUnlocked: true,
                    lucentGeodeUnlocked: false,
                    luminousVaultUnlocked: false,
                  },
                },
                {
                  id: 'sub_2',
                  label: 'Subterranean Map 2 · Nova Gloom + Geode Cavern',
                  slotKey: 'map_sub_2_geode' as AssetVaultSlotKey,
                  fallbackKey: undefined,
                  patch: {
                    abyssalVisible: true,
                    novaGloomUnlocked: true,
                    lucentGeodeUnlocked: true,
                    luminousVaultUnlocked: false,
                  },
                },
                {
                  id: 'sub_3',
                  label: 'Subterranean Map 3 · All Zones Unlocked (Luminous Vault)',
                  slotKey: 'map_sub_3_vault' as AssetVaultSlotKey,
                  fallbackKey: 'map_subterranean_lit' as AssetVaultSlotKey,
                  patch: {
                    abyssalVisible: true,
                    novaGloomUnlocked: true,
                    lucentGeodeUnlocked: true,
                    luminousVaultUnlocked: true,
                  },
                },
              ];
              const currentMapStage = mapStages[sandboxMapStage % mapStages.length];
              const stageMapImg =
                vaultAssets[currentMapStage.slotKey] ||
                (currentMapStage.fallbackKey ? vaultAssets[currentMapStage.fallbackKey] : undefined) ||
                (currentMapStage.id === 'surface_1' ? assets.aureliaMap : undefined);

              const activeBlueprint =
                SUIT_AND_SHIP_BLUEPRINTS[sandboxUpgradeIdx % SUIT_AND_SHIP_BLUEPRINTS.length];
              const selectedBioGroup =
                BOX1_LOCATION_GROUPS.find((g) => g.prefix === sandboxBioZonePrefix) ??
                BOX1_LOCATION_GROUPS[2];
              const bioPreviewSrc =
                vaultAssets[`${selectedBioGroup.prefix}_scene_1`] ||
                vaultAssets[`${selectedBioGroup.prefix}_divider`] ||
                vaultAssets[`${selectedBioGroup.prefix}_biome`];

              return (
                <section className="rounded-2xl border-2 border-amber-400/50 bg-[radial-gradient(circle_at_top_right,rgba(245,158,11,0.12),rgba(11,19,37,0.96)_60%)] p-5 space-y-5 shadow-[0_0_28px_rgba(245,158,11,0.12)]">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-400/25 pb-3">
                    <div>
                      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-amber-300">
                        Master Parent Controls · Live Interactive Demo Suite
                      </p>
                      <h3 className="mt-0.5 font-display text-base font-extrabold uppercase tracking-wider text-slate-50">
                        ENGINEER TESTING &amp; DEMO SANDBOX
                      </h3>
                    </div>
                    <span className="rounded-md border border-emerald-400/45 bg-emerald-500/15 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-200">
                      ZERO ASSETS OVERWRITTEN
                    </span>
                  </div>

                  {/* 1. Map Unlock Cycler */}
                  <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-cyan-300">
                        <Layers className="h-4 w-4" />
                        <span>1. Map Unlock Cycler (All 7 Surface &amp; Subterranean Maps)</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playUiClick();
                            setSandboxMapStage(
                              (i) => (i - 1 + mapStages.length) % mapStages.length
                            );
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400/60"
                          aria-label="Previous Map Stage"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playMapBlip();
                            setSandboxMapStage((i) => (i + 1) % mapStages.length);
                          }}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-3 font-mono text-[11px] font-bold text-cyan-100 hover:bg-cyan-500/30"
                        >
                          <span>Cycle Stage</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {mapStages.map((stg, idx) => {
                        const shortTabLabels = [
                          '[ Map 1: Day One ]',
                          '[ Map 2: + Abyssal ]',
                          '[ Map 3: + Archipelago ]',
                          '[ Map 4: Both Unlocked ]',
                          '[ Sub 1: Nova ]',
                          '[ Sub 2: Geode ]',
                          '[ Sub 3: Vault ]',
                        ];
                        return (
                          <button
                            key={stg.id}
                            type="button"
                            onClick={() => {
                              soundEngine.playUiClick();
                              setSandboxMapStage(idx);
                            }}
                            className={`rounded-md border px-2.5 py-1.5 font-mono text-[10px] font-bold transition-colors ${
                              idx === sandboxMapStage
                                ? 'border-cyan-400 bg-cyan-500/25 text-cyan-100 shadow-[0_0_12px_rgba(34,211,238,0.28)]'
                                : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            {shortTabLabels[idx] ?? `Map ${idx + 1}`}
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                      <div className="sm:col-span-5 relative w-full aspect-video overflow-hidden rounded-lg border border-cyan-400/35 bg-slate-950">
                        {stageMapImg ? (
                          <img
                            src={stageMapImg}
                            alt={currentMapStage.label}
                            className="w-full h-full object-fill block"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center font-mono text-[10px] text-slate-500 px-3 text-center">
                            Slot &ldquo;{currentMapStage.slotKey}&rdquo; not uploaded in Box 1 yet
                          </div>
                        )}
                      </div>
                      <div className="sm:col-span-7 space-y-2">
                        <p className="font-mono text-xs font-bold text-cyan-200">
                          {currentMapStage.label}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Preview progressive Bridge map unlocks right here, or click below to
                          synchronize this map unlock stage directly to the active Ship state.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playScannerSweep();
                            setDraft((d) => ({ ...d, ...currentMapStage.patch }));
                            void onSaveConfig(currentMapStage.patch);
                            setAssetStatusMsg(
                              `Synced Map Unlock Stage: ${currentMapStage.label}`
                            );
                          }}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-amber-400/60 bg-amber-500/20 px-3 font-mono text-[10px] font-bold uppercase tracking-wider text-amber-100 hover:bg-amber-500/30"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Apply Stage to Live Bridge Map</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* LIVE MAP TOGGLE PREVIEW (SURFACE <-> SUBTERRANEAN) */}
                  <div className="rounded-xl border-2 border-emerald-400/45 bg-slate-950/90 p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                          <Compass className="h-4 w-4" />
                          <span>LIVE MAP TOGGLE PREVIEW (SURFACE &lt;-&gt; SUBTERRANEAN)</span>
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          Simulate unlock milestones below to test 4-State Surface (Day One → +Abyssal → +Archipelago → Archipelago + Abyssal) and Subterranean (Nova → Geode → Luminous Vault) transitions live.
                        </p>
                      </div>
                      {onOpenLiveMapOnBridge && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playMapBlip();
                            onToggleEngineerMasterView(true);
                            onOpenLiveMapOnBridge();
                          }}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-cyan-400/75 bg-cyan-500/20 px-3.5 font-mono text-[11px] font-bold text-cyan-100 hover:bg-cyan-500/30"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>[ ↗ Open Live Map Toggle on Bridge ]</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                      <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-2 text-[11px] font-mono text-slate-200 hover:border-cyan-400/50">
                        <input
                          type="checkbox"
                          checked={simAbyssal}
                          onChange={(e) => setSimAbyssal(e.target.checked)}
                          className="h-4 w-4 accent-cyan-400"
                        />
                        <span>Abyssal Frontier</span>
                      </label>
                      <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-2 text-[11px] font-mono text-amber-200 hover:border-amber-400/50">
                        <input
                          type="checkbox"
                          checked={simArchipelago}
                          onChange={(e) => setSimArchipelago(e.target.checked)}
                          className="h-4 w-4 accent-amber-400"
                        />
                        <span>4% Landmass</span>
                      </label>
                      <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-2 text-[11px] font-mono text-emerald-200 hover:border-emerald-400/50">
                        <input
                          type="checkbox"
                          checked={simNova}
                          onChange={(e) => {
                            setSimSubStageOverride(undefined);
                            setSimNova(e.target.checked);
                          }}
                          className="h-4 w-4 accent-emerald-400"
                        />
                        <span>Nova Gloom</span>
                      </label>
                      <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-2 text-[11px] font-mono text-purple-200 hover:border-purple-400/50">
                        <input
                          type="checkbox"
                          checked={simGeode}
                          onChange={(e) => {
                            setSimSubStageOverride(undefined);
                            setSimGeode(e.target.checked);
                          }}
                          className="h-4 w-4 accent-purple-400"
                        />
                        <span>Lucent Geode</span>
                      </label>
                      <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-2 text-[11px] font-mono text-amber-200 hover:border-amber-400/50">
                        <input
                          type="checkbox"
                          checked={simVault}
                          onChange={(e) => {
                            setSimSubStageOverride(undefined);
                            setSimVault(e.target.checked);
                          }}
                          className="h-4 w-4 accent-amber-400"
                        />
                        <span>Luminous Vault</span>
                      </label>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-emerald-500/35 bg-emerald-950/20 px-3 py-2">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-300 mr-1">
                        Map Rendition Preview:
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playMapBlip();
                          setPinCalibrateMode(false);
                          setSimAbyssal(false);
                          setSimArchipelago(false);
                          setSimMapLayer('surface');
                          setPinCalibrationTarget('horizon');
                        }}
                        className={`rounded-md border px-2.5 py-1 font-mono text-[10px] font-bold transition-colors ${
                          simMapLayer === 'surface' && !simAbyssal && !simArchipelago
                            ? 'border-cyan-400 bg-cyan-500/30 text-cyan-100'
                            : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-400/60'
                        }`}
                      >
                        [ Surface 1: Day One ]
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playMapBlip();
                          setPinCalibrateMode(false);
                          setSimAbyssal(true);
                          setSimArchipelago(false);
                          setSimMapLayer('surface');
                          setPinCalibrationTarget('abyssalFrontier');
                        }}
                        className={`rounded-md border px-2.5 py-1 font-mono text-[10px] font-bold transition-colors ${
                          simMapLayer === 'surface' && simAbyssal && !simArchipelago
                            ? 'border-red-400 bg-red-500/30 text-red-100'
                            : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-red-400/60'
                        }`}
                      >
                        [ Surface 2: + Abyssal ]
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playMapBlip();
                          setPinCalibrateMode(false);
                          setSimAbyssal(false);
                          setSimArchipelago(true);
                          setSimMapLayer('surface');
                          setPinCalibrationTarget('archipelago');
                        }}
                        className={`rounded-md border px-2.5 py-1 font-mono text-[10px] font-bold transition-colors ${
                          simMapLayer === 'surface' && !simAbyssal && simArchipelago
                            ? 'border-amber-400 bg-amber-500/30 text-amber-100'
                            : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-400/60'
                        }`}
                      >
                        [ Surface 3: + Archipelago ]
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playMapBlip();
                          setPinCalibrateMode(false);
                          setSimAbyssal(true);
                          setSimArchipelago(true);
                          setSimMapLayer('surface');
                          setPinCalibrationTarget('abyssalFrontier');
                        }}
                        className={`rounded-md border px-2.5 py-1 font-mono text-[10px] font-bold transition-colors ${
                          simMapLayer === 'surface' && simAbyssal && simArchipelago
                            ? 'border-emerald-400 bg-emerald-500/30 text-emerald-100'
                            : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-emerald-400/60'
                        }`}
                      >
                        [ Surface 4: Archipelago + Abyssal ]
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playMapBlip();
                          setPinCalibrateMode(false);
                          setSimAbyssal(true);
                          setSimNova(true);
                          setSimGeode(false);
                          setSimVault(false);
                          setSimSubStageOverride(1);
                          setSimMapLayer('subterranean');
                          setPinCalibrationTarget('novaGloom');
                        }}
                        className={`rounded-md border px-2.5 py-1 font-mono text-[10px] font-bold transition-colors ${
                          simMapLayer === 'subterranean' && simNova && !simGeode && !simVault
                            ? 'border-emerald-400 bg-emerald-500/30 text-emerald-100'
                            : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-emerald-400/60'
                        }`}
                      >
                        [ Sub Stage 1 (Nova Gloom) ]
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playMapBlip();
                          setPinCalibrateMode(false);
                          setSimAbyssal(true);
                          setSimNova(true);
                          setSimGeode(true);
                          setSimVault(false);
                          setSimSubStageOverride(2);
                          setSimMapLayer('subterranean');
                          setPinCalibrationTarget('lucentGeode');
                        }}
                        className={`rounded-md border px-2.5 py-1 font-mono text-[10px] font-bold transition-colors ${
                          simMapLayer === 'subterranean' && simGeode && !simVault
                            ? 'border-purple-400 bg-purple-500/30 text-purple-100'
                            : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-purple-400/60'
                        }`}
                      >
                        [ Sub Stage 2 (+ Geode) ]
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playMapBlip();
                          setPinCalibrateMode(false);
                          setSimAbyssal(true);
                          setSimNova(true);
                          setSimGeode(true);
                          setSimVault(true);
                          setSimSubStageOverride(3);
                          setSimMapLayer('subterranean');
                          setPinCalibrationTarget('luminousVault');
                        }}
                        className={`rounded-md border px-2.5 py-1 font-mono text-[10px] font-bold transition-colors ${
                          simMapLayer === 'subterranean' && simVault
                            ? 'border-amber-400 bg-amber-500/30 text-amber-100'
                            : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-400/60'
                        }`}
                      >
                        [ Sub Stage 3 (+ Vault) ]
                      </button>
                    </div>

                    <div className="flex flex-wrap items-stretch justify-between gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playMapBlip();
                          setPinCalibrateMode(false);
                          setSimMapLayer((l) => {
                            const next = l === 'surface' ? 'subterranean' : 'surface';
                            setPinCalibrationTarget(next === 'subterranean' ? 'novaGloom' : 'horizon');
                            return next;
                          });
                        }}
                        className={`flex-1 inline-flex items-center justify-center text-center min-h-[54px] px-4 py-2 leading-[1.25] box-border gap-2 rounded-xl border-2 font-mono text-xs font-bold tracking-wider transition-all ${
                          simMapLayer === 'surface'
                            ? 'border-emerald-400/80 bg-emerald-500/20 text-emerald-100 hover:bg-emerald-500/30'
                            : 'border-cyan-400/80 bg-cyan-500/20 text-cyan-100 hover:bg-cyan-500/30'
                        }`}
                      >
                        {simMapLayer === 'surface' ? (
                          <>
                            <ChevronDown className="h-4 w-4 shrink-0" />
                            <span>[ ▼ DIVE DEEPER: OPEN SUBTERRANEAN MAP ]</span>
                          </>
                        ) : (
                          <>
                            <ChevronUp className="h-4 w-4 shrink-0" />
                            <span>[ ▲ ASCEND: RETURN TO SURFACE OCEAN MAP ]</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playUiClick();
                          setPinCalibrateMode((prev) => {
                            const next = !prev;
                            if (next) {
                              setPinCalibrationTarget(
                                simMapLayer === 'subterranean' ? 'novaGloom' : 'horizon'
                              );
                            }
                            return next;
                          });
                        }}
                        className={`inline-flex items-center justify-center gap-1.5 min-h-[54px] rounded-xl border-2 px-4 py-2 font-mono text-xs font-bold tracking-wider transition-all ${
                          pinCalibrateMode
                            ? 'border-amber-400 bg-amber-500/25 text-amber-100 shadow-[0_0_16px_rgba(251,191,36,0.35)]'
                            : 'border-slate-700 bg-slate-900/90 text-slate-200 hover:border-amber-400/60 hover:text-amber-100'
                        }`}
                      >
                        <Crosshair className="h-4 w-4 shrink-0" />
                        <span>
                          {pinCalibrateMode
                            ? 'Done Adjusting Hitbox Positions'
                            : 'Adjust Hitbox Positions'}
                        </span>
                      </button>

                      {simSelectedZone && !pinCalibrateMode && (
                        <span className="inline-flex items-center rounded-lg border border-cyan-400/40 bg-cyan-950/40 px-3 py-2 font-mono text-[10px] text-cyan-200">
                          Zone clicked: {simSelectedZone}
                        </span>
                      )}
                    </div>

                    {pinCalibrateMode && (() => {
                      const activeSurfaceBoxes = loadSurfaceHitboxes(
                        draft.mapHotspotOffsets,
                        draft.archipelagoPinPos
                      );
                      const activeSubBoxes = loadSubterraneanHitboxes(draft.subMapCoords);
                      const isSubTarget =
                        pinCalibrationTarget === 'novaGloom' ||
                        pinCalibrationTarget === 'lucentGeode' ||
                        pinCalibrationTarget === 'luminousVault';
                      const subKey =
                        pinCalibrationTarget === 'novaGloom'
                          ? 'nova_gloom'
                          : pinCalibrationTarget === 'lucentGeode'
                          ? 'lucent_geode'
                          : 'luminous_vault';
                      const activeRect: MapHitboxRect = isSubTarget
                        ? activeSubBoxes[subKey]
                        : activeSurfaceBoxes[
                            pinCalibrationTarget as SectorId | 'archipelago'
                          ];

                      const applyActiveSize = (nextW: number, nextH: number) => {
                        const updated: MapHitboxRect = {
                          ...activeRect,
                          w: nextW,
                          h: nextH,
                        };
                        if (isSubTarget) {
                          saveSubterraneanHitboxes({
                            ...activeSubBoxes,
                            [subKey]: updated,
                          });
                        } else {
                          saveSurfaceHitboxes({
                            ...activeSurfaceBoxes,
                            [pinCalibrationTarget as SectorId | 'archipelago']: updated,
                          });
                        }
                        setHitboxRevision((n) => n + 1);
                      };

                      return (
                        <div className="rounded-xl border border-amber-400/50 bg-amber-950/20 p-3 space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-mono text-[11px] font-bold text-amber-200">
                              Shared Hitbox Calibration ({simMapLayer === 'surface' ? 'Applies to Surface Stages 1 & 2' : 'Applies to Subterranean Stages 1, 2 & 3'}): Drag any dashed hitbox, drag its bottom-right corner to resize, or adjust W/H sliders below.
                            </p>
                            <div className="flex flex-wrap items-center gap-2">
                              {simMapLayer === 'surface' ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    soundEngine.playUiClick();
                                    resetSurfaceHitboxes();
                                    resetSurfaceMapCoords();
                                    setDraft((d) => ({
                                      ...d,
                                      mapHotspotOffsets: { ...DEFAULT_HOTSPOT_OFFSETS },
                                      archipelagoPinPos: { ...DEFAULT_ARCHIPELAGO_PIN_POS },
                                    }));
                                    void onSaveConfig({
                                      mapHotspotOffsets: { ...DEFAULT_HOTSPOT_OFFSETS },
                                      archipelagoPinPos: { ...DEFAULT_ARCHIPELAGO_PIN_POS },
                                    });
                                    setHitboxRevision((n) => n + 1);
                                    setAssetStatusMsg(
                                      'Reset Surface Map hitboxes to calibrated defaults (Subterranean hitboxes untouched).'
                                    );
                                  }}
                                  className="rounded-lg border border-cyan-400/50 bg-slate-900 px-2.5 py-1 font-mono text-[10px] text-cyan-200 hover:border-amber-400/60 hover:text-amber-200"
                                >
                                  Reset Surface Hitboxes
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    soundEngine.playUiClick();
                                    resetSubterraneanHitboxes();
                                    resetSubMapCoords();
                                    setDraft((d) => ({
                                      ...d,
                                      subMapCoords: { ...DEFAULT_SUB_MAP_COORDS },
                                    }));
                                    void onSaveConfig({
                                      subMapCoords: { ...DEFAULT_SUB_MAP_COORDS },
                                    });
                                    setHitboxRevision((n) => n + 1);
                                    setAssetStatusMsg(
                                      'Reset Subterranean Map hitboxes to calibrated defaults (Surface hitboxes untouched).'
                                    );
                                  }}
                                  className="rounded-lg border border-emerald-400/50 bg-slate-900 px-2.5 py-1 font-mono text-[10px] text-emerald-200 hover:border-amber-400/60 hover:text-amber-200"
                                >
                                  Reset Subterranean Hitboxes
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={savingPinCoords}
                                onClick={async () => {
                                  soundEngine.playScannerSweep();
                                  setSavingPinCoords(true);
                                  try {
                                    saveSurfaceHitboxes(
                                      loadSurfaceHitboxes(
                                        draft.mapHotspotOffsets,
                                        draft.archipelagoPinPos
                                      )
                                    );
                                    saveSubterraneanHitboxes(
                                      loadSubterraneanHitboxes(draft.subMapCoords)
                                    );
                                    saveSurfaceMapCoords(
                                      loadSurfaceMapCoords(
                                        draft.mapHotspotOffsets,
                                        draft.archipelagoPinPos
                                      )
                                    );
                                    saveSubMapCoords(loadSubMapCoords(draft.subMapCoords));
                                    await onSaveConfig({
                                      mapHotspotOffsets: draft.mapHotspotOffsets,
                                      archipelagoPinPos: draft.archipelagoPinPos,
                                      subMapCoords: draft.subMapCoords,
                                    });
                                    setAssetStatusMsg(
                                      'Saved calibrated Map Hitbox Coordinates across all stages to Cloud & Device.'
                                    );
                                  } finally {
                                    setSavingPinCoords(false);
                                  }
                                }}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/75 bg-emerald-500/25 px-3 py-1 font-mono text-[10px] font-bold text-emerald-100 hover:bg-emerald-500/35 disabled:opacity-50"
                              >
                                <Save className="h-3 w-3" />
                                <span>
                                  {savingPinCoords ? 'Saving...' : 'Save Hitbox Coordinates'}
                                </span>
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {(simMapLayer === 'subterranean'
                              ? ([
                                  { id: 'novaGloom', label: '8. Nova Gloom' },
                                  { id: 'lucentGeode', label: '9. Lucent Geode' },
                                  { id: 'luminousVault', label: '10. Luminous Vault' },
                                ] as Array<{ id: ActiveSectorSelection; label: string }>)
                              : ([
                                  { id: 'horizon', label: 'S.S. Horizon' },
                                  { id: 'glowfinLagoon', label: '1. Glowfin' },
                                  { id: 'verdantShoals', label: '2. Verdant' },
                                  { id: 'crystalReef', label: '3. Crystal' },
                                  { id: 'tidecallersSanctum', label: '4. Sanctum' },
                                  { id: 'shipyardSector', label: '5. Shipyard' },
                                  { id: 'liminalLabyrinth', label: '6. Labyrinth' },
                                  { id: 'abyssalFrontier', label: '7. Abyssal' },
                                  { id: 'archipelago', label: '4% Landmass' },
                                ] as Array<{ id: ActiveSectorSelection; label: string }>)
                            ).map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                  soundEngine.playUiClick();
                                  setPinCalibrationTarget(item.id);
                                }}
                                className={`rounded-md border px-2 py-1 font-mono text-[10px] font-bold transition-colors ${
                                  pinCalibrationTarget === item.id
                                    ? 'border-amber-400 bg-amber-500/25 text-amber-100'
                                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-400/50'
                                }`}
                              >
                                {item.label}
                              </button>
                            ))}
                          </div>

                          {/* Width / Height Hitbox Size Sliders */}
                          <div
                            data-hitbox-rev={hitboxRevision}
                            className="grid grid-cols-1 gap-3 sm:grid-cols-3 items-center rounded-lg border border-amber-400/25 bg-slate-950/75 px-3 py-2 font-mono text-[10px] text-slate-200"
                          >
                            <div>
                              <span className="text-amber-300 font-bold">Pos:</span>{' '}
                              X {activeRect.x.toFixed(1)}% · Y {activeRect.y.toFixed(1)}%
                            </div>
                            <label className="flex items-center gap-2">
                              <span className="shrink-0 text-cyan-200">
                                Width ({activeRect.w.toFixed(1)}%)
                              </span>
                              <input
                                type="range"
                                min={4}
                                max={32}
                                step={0.5}
                                value={activeRect.w}
                                onChange={(e) =>
                                  applyActiveSize(Number(e.target.value), activeRect.h)
                                }
                                className="w-full accent-cyan-400"
                              />
                            </label>
                            <label className="flex items-center gap-2">
                              <span className="shrink-0 text-cyan-200">
                                Height ({activeRect.h.toFixed(1)}%)
                              </span>
                              <input
                                type="range"
                                min={3}
                                max={24}
                                step={0.5}
                                value={activeRect.h}
                                onChange={(e) =>
                                  applyActiveSize(activeRect.w, Number(e.target.value))
                                }
                                className="w-full accent-cyan-400"
                              />
                            </label>
                          </div>
                        </div>
                      );
                    })()}

                    <AureliaBlueMap
                      shipState={{
                        ...draft,
                        abyssalVisible: simAbyssal,
                        act24Unlocked: simArchipelago,
                        actScore: simArchipelago ? Math.max(24, draft.actScore) : Math.min(23, draft.actScore),
                        cltScore: simArchipelago ? Math.max(82, draft.cltScore) : Math.min(81, draft.cltScore),
                        novaGloomUnlocked: simNova,
                        lucentGeodeUnlocked: simGeode,
                        luminousVaultUnlocked: simVault,
                      }}
                      vaultAssets={vaultAssets}
                      extractedInsignias={previewCroppedInsignias}
                      sanctumMode={draft.sanctumResonanceMode}
                      allowLayerToggle
                      activeLayer={simMapLayer}
                      subPreviewStage={simSubStageOverride}
                      onChangeLayer={(nextLayer) => {
                        setPinCalibrateMode(false);
                        setSimMapLayer(nextLayer);
                        setPinCalibrationTarget(
                          nextLayer === 'subterranean' ? 'novaGloom' : 'horizon'
                        );
                      }}
                      onSelectSector={(sectorId) => {
                        setSimSelectedZone(sectorId);
                        if (!pinCalibrateMode) {
                          onInspectZoneFromMap?.(sectorId);
                        }
                      }}
                      calibrateMode={pinCalibrateMode}
                      calibrationTarget={pinCalibrationTarget}
                      onSelectCalibrationTarget={setPinCalibrationTarget}
                      onUpdateSurfaceHitbox={(targetKey, rect) => {
                        const cur = loadSurfaceHitboxes(
                          draft.mapHotspotOffsets,
                          draft.archipelagoPinPos
                        );
                        saveSurfaceHitboxes({
                          ...cur,
                          [targetKey]: rect,
                        });
                        setHitboxRevision((n) => n + 1);
                        if (targetKey === 'archipelago') {
                          setDraft((d) => ({
                            ...d,
                            archipelagoPinPos: { xPct: rect.x, yPct: rect.y },
                          }));
                        } else {
                          const base = SECTOR_META[targetKey];
                          const dx = Math.max(
                            -25,
                            Math.min(25, Math.round((rect.x - base.xPct) * 10) / 10)
                          );
                          const dy = Math.max(
                            -25,
                            Math.min(25, Math.round((rect.y - base.yPct) * 10) / 10)
                          );
                          setDraft((d) => ({
                            ...d,
                            mapHotspotOffsets: {
                              ...d.mapHotspotOffsets,
                              [targetKey]: { dx, dy },
                            },
                          }));
                        }
                      }}
                      onUpdateSubHitbox={(zoneId: SubterraneanZoneId, rect) => {
                        const key =
                          zoneId === 'novaGloom'
                            ? 'nova_gloom'
                            : zoneId === 'lucentGeode'
                            ? 'lucent_geode'
                            : 'luminous_vault';
                        const cur = loadSubterraneanHitboxes(draft.subMapCoords);
                        saveSubterraneanHitboxes({
                          ...cur,
                          [key]: rect,
                        });
                        setHitboxRevision((n) => n + 1);
                        setDraft((d) => ({
                          ...d,
                          subMapCoords: {
                            ...(d.subMapCoords ?? DEFAULT_SUB_MAP_COORDS),
                            [key]: { x: rect.x, y: rect.y },
                          },
                        }));
                      }}
                    />
                  </div>

                  {/* 2, 3, 4 Action Buttons Grid: Trigger Reward Deco | Bio-Scan Reveal Tester | Visual Checklist Sandbox */}
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    {/* 2. Trigger Reward Deco */}
                    <div className="rounded-xl border border-emerald-400/35 bg-slate-950/80 p-3.5 flex flex-col justify-between space-y-3">
                      <div>
                        <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>2. Trigger Reward Deco</span>
                        </p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          Executes the full Twist-Open Capsule Pod split-rotate animation, particle
                          burst &amp; reward card rise.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playSonarPing();
                          onPreviewCapsuleAnim?.();
                        }}
                        className="w-full min-h-[38px] rounded-lg border border-emerald-400/70 bg-emerald-500/20 px-3 font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-100 hover:bg-emerald-500/30"
                      >
                        Run Twist-Open Reward
                      </button>
                    </div>

                    {/* 3. Bio-Scan Reveal Tester */}
                    <div className="rounded-xl border border-cyan-400/35 bg-slate-950/80 p-3.5 flex flex-col justify-between space-y-2.5">
                      <div>
                        <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                          <Radar className="h-3.5 w-3.5" />
                          <span>3. Bio-Scan Reveal Tester</span>
                        </p>
                        <select
                          value={sandboxBioZonePrefix}
                          onChange={(e) => setSandboxBioZonePrefix(e.target.value)}
                          aria-label="Select Zone for Bio-Scan Reveal Test"
                          className="mt-2 w-full min-h-[32px] rounded border border-slate-700 bg-slate-900 px-2 font-mono text-[11px] text-slate-100"
                        >
                          {BOX1_LOCATION_GROUPS.map((g) => (
                            <option key={g.prefix} value={g.prefix}>
                              {g.title}
                            </option>
                          ))}
                        </select>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playSonarPing();
                          onTriggerBioScanPreview?.({
                            zoneTitle: selectedBioGroup.title,
                            biomeImageSrc: bioPreviewSrc,
                            primaryColor: '#10B981',
                          });
                        }}
                        className="w-full min-h-[38px] rounded-lg border border-cyan-400/70 bg-cyan-500/20 px-3 font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/30"
                      >
                        Launch Visor Bio-Scan
                      </button>
                    </div>

                    {/* 4. Visual Checklist Sandbox */}
                    <div className="rounded-xl border border-amber-400/35 bg-slate-950/80 p-3.5 flex flex-col justify-between space-y-2.5">
                      <div>
                        <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                          <ListChecks className="h-3.5 w-3.5" />
                          <span>4. Visual Checklist Sandbox</span>
                        </p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          Opens the full-screen 119 Capsule Checklist &amp; Resonance Capsule
                          Ledger flipbook directly.
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playUiClick();
                            onOpenDatabankSandbox?.('ledger', 'checklist');
                          }}
                          className="min-h-[36px] rounded-lg border border-amber-400/70 bg-amber-500/20 px-2 font-mono text-[10px] font-bold text-amber-100 hover:bg-amber-500/30"
                        >
                          119 Checklist
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playUiClick();
                            onOpenDatabankSandbox?.('ledger', 'pages');
                          }}
                          className="min-h-[36px] rounded-lg border border-cyan-400/60 bg-cyan-500/15 px-2 font-mono text-[10px] font-bold text-cyan-100 hover:bg-cyan-500/25"
                        >
                          Open Ledger
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 5. Preview Upgrade Cards & Individual One-at-a-Time Award Toggles */}
                  <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-cyan-300">
                        <Cpu className="h-4 w-4" />
                        <span>
                          5. Preview Upgrade Cards ({sandboxUpgradeIdx + 1}/
                          {SUIT_AND_SHIP_BLUEPRINTS.length})
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playUiClick();
                            setSandboxUpgradeEarnedPreview((v) => !v);
                          }}
                          className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 font-mono text-[10px] font-bold transition-colors ${
                            sandboxUpgradeEarnedPreview
                              ? 'border-emerald-400/65 bg-emerald-500/20 text-emerald-100'
                              : 'border-slate-600 bg-slate-900 text-slate-300 hover:border-cyan-400/60'
                          }`}
                        >
                          {sandboxUpgradeEarnedPreview ? (
                            <Eye className="h-3.5 w-3.5" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5" />
                          )}
                          <span>
                            [ Toggle Locked Wireframe vs. Earned Visual ] ·{' '}
                            {sandboxUpgradeEarnedPreview ? 'EARNED' : 'LOCKED'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playUiClick();
                            setSandboxUpgradeIdx(
                              (i) =>
                                (i - 1 + SUIT_AND_SHIP_BLUEPRINTS.length) %
                                SUIT_AND_SHIP_BLUEPRINTS.length
                            );
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400/60"
                          aria-label="Previous Blueprint Card"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playUiClick();
                            setSandboxUpgradeIdx(
                              (i) => (i + 1) % SUIT_AND_SHIP_BLUEPRINTS.length
                            );
                          }}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-3 font-mono text-[11px] font-bold text-cyan-100 hover:bg-cyan-500/30"
                        >
                          <span>Next Blueprint</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {(() => {
                      const matchedUpgradeSlot = UPGRADE_VISUAL_SLOTS.find(
                        (u) => u.upgradeId === activeBlueprint.id
                      );
                      const customUpgradeArt = matchedUpgradeSlot
                        ? box2.bookPages[matchedUpgradeSlot.slotKey]?.dataUrl
                        : undefined;
                      return (
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center rounded-xl border border-cyan-400/30 bg-slate-900/70 p-3">
                          <div className="sm:col-span-5 aspect-video w-full overflow-hidden rounded-lg border border-cyan-400/30 bg-[#050c18]">
                            {sandboxUpgradeEarnedPreview && customUpgradeArt ? (
                              <img
                                src={customUpgradeArt}
                                alt={activeBlueprint.name}
                                className="w-full aspect-video object-cover opacity-100"
                              />
                            ) : (
                              <HologramSchematicSvg
                                kind={activeBlueprint.svgKind}
                                unlocked={sandboxUpgradeEarnedPreview}
                              />
                            )}
                          </div>
                          <div className="sm:col-span-7 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                              <span className="rounded border border-cyan-400/50 bg-cyan-500/15 px-2 py-0.5 font-bold text-cyan-200">
                                {activeBlueprint.code}
                              </span>
                              <span
                                className={`rounded border px-2 py-0.5 font-bold ${
                                  sandboxUpgradeEarnedPreview
                                    ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                                    : 'border-slate-700 bg-slate-950 text-slate-400'
                                }`}
                              >
                                {sandboxUpgradeEarnedPreview
                                  ? customUpgradeArt
                                    ? '16:9 Scene Active'
                                    : 'Online Wireframe (Awaiting 16:9 Scene)'
                                  : 'Locked Cyan Wireframe'}
                              </span>
                              <span className="text-amber-300 font-semibold">
                                {activeBlueprint.zoneLabel} · {activeBlueprint.thresholdPct}% Stability
                              </span>
                            </div>
                            <p className="font-display text-sm font-bold text-slate-50">
                              {activeBlueprint.name}
                            </p>
                            <p className="text-[11px] text-slate-300">{activeBlueprint.benefit}</p>
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {activeBlueprint.specs.map((spec) => (
                                <span
                                  key={spec}
                                  className="rounded border border-slate-700 bg-slate-950/90 px-2 py-0.5 font-mono text-[9px] text-cyan-200"
                                >
                                  {spec}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Live 1-at-a-Time Award Controls & Individual Upgrade Toggles on Scott's Console */}
                    {(() => {
                      const derived = upgradeIdsToCodes(
                        draft.unlockedUpgradeIds ?? draft.unlockedUpgrades ?? []
                      );
                      const suitSet = new Set([
                        ...(draft.earnedSuitUpgrades ?? []),
                        ...derived.suitCodes,
                      ]);
                      const shipSet = new Set([
                        ...(draft.earnedShipUpgrades ?? []),
                        ...derived.shipCodes,
                      ]);

                      const commitUpgrades = (
                        nextSuitCodes: string[],
                        nextShipCodes: string[],
                        label: string
                      ) => {
                        const nextIds = codesToUpgradeIds([...nextSuitCodes, ...nextShipCodes]);
                        const anyEarned = nextSuitCodes.length > 0 || nextShipCodes.length > 0;
                        const patch: Partial<HorizonShipState> = {
                          earnedSuitUpgrades: nextSuitCodes,
                          earnedShipUpgrades: nextShipCodes,
                          unlockedUpgrades: nextIds,
                          unlockedUpgradeIds: nextIds,
                          upgradesBayUnlocked: anyEarned,
                        };
                        setDraft((d) => ({ ...d, ...patch }));
                        void onSaveConfig(patch);
                        setAssetStatusMsg(label);
                      };

                      const toggleOneCode = (category: 'exo' | 'ship', code: string, name: string) => {
                        soundEngine.playUiClick();
                        if (category === 'exo') {
                          const nextSuit = suitSet.has(code)
                            ? EXO_SUIT_BLUEPRINTS.map((b) => b.code).filter(
                                (c) => suitSet.has(c) && c !== code
                              )
                            : EXO_SUIT_BLUEPRINTS.map((b) => b.code).filter(
                                (c) => suitSet.has(c) || c === code
                              );
                          const nextShip = SHIP_BLUEPRINTS.map((b) => b.code).filter((c) =>
                            shipSet.has(c)
                          );
                          commitUpgrades(
                            nextSuit,
                            nextShip,
                            `${suitSet.has(code) ? 'Revoked' : 'Awarded'} ${code} (${name}) on Scott's console.`
                          );
                        } else {
                          const nextSuit = EXO_SUIT_BLUEPRINTS.map((b) => b.code).filter((c) =>
                            suitSet.has(c)
                          );
                          const nextShip = SHIP_BLUEPRINTS.map((b) => b.code).filter(
                            (c) => shipSet.has(c) && c !== code
                          );
                          const toggledShip = shipSet.has(code)
                            ? nextShip
                            : SHIP_BLUEPRINTS.map((b) => b.code).filter(
                                (c) => shipSet.has(c) || c === code
                              );
                          commitUpgrades(
                            nextSuit,
                            toggledShip,
                            `${shipSet.has(code) ? 'Revoked' : 'Awarded'} ${code} (${name}) on Scott's console.`
                          );
                        }
                      };

                      const nextUnearnedSuit = EXO_SUIT_BLUEPRINTS.find((b) => !suitSet.has(b.code));
                      const nextUnearnedShip = SHIP_BLUEPRINTS.find((b) => !shipSet.has(b.code));

                      return (
                        <div className="rounded-xl border border-cyan-500/25 bg-slate-900/60 p-3 space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-200">
                              Live Earned Hardware on Scott&apos;s Console ({suitSet.size}/6 Suit · {shipSet.size}/6 Ship)
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                disabled={!nextUnearnedSuit}
                                onClick={() => {
                                  if (!nextUnearnedSuit) return;
                                  soundEngine.playCapsuleChime();
                                  const nextSuit = EXO_SUIT_BLUEPRINTS.map((b) => b.code).filter(
                                    (c) => suitSet.has(c) || c === nextUnearnedSuit.code
                                  );
                                  const nextShip = SHIP_BLUEPRINTS.map((b) => b.code).filter((c) =>
                                    shipSet.has(c)
                                  );
                                  commitUpgrades(
                                    nextSuit,
                                    nextShip,
                                    `Awarded ${nextUnearnedSuit.code} (${nextUnearnedSuit.name}) to Scott!`
                                  );
                                }}
                                className="rounded-lg border border-cyan-400/65 bg-cyan-500/20 px-2.5 py-1 font-mono text-[10px] font-bold text-cyan-100 hover:bg-cyan-500/30 disabled:opacity-40"
                              >
                                {nextUnearnedSuit
                                  ? `+ Award Next Suit (${nextUnearnedSuit.code})`
                                  : 'All 6 Suit Upgrades Earned'}
                              </button>
                              <button
                                type="button"
                                disabled={!nextUnearnedShip}
                                onClick={() => {
                                  if (!nextUnearnedShip) return;
                                  soundEngine.playCapsuleChime();
                                  const nextSuit = EXO_SUIT_BLUEPRINTS.map((b) => b.code).filter(
                                    (c) => suitSet.has(c)
                                  );
                                  const nextShip = SHIP_BLUEPRINTS.map((b) => b.code).filter(
                                    (c) => shipSet.has(c) || c === nextUnearnedShip.code
                                  );
                                  commitUpgrades(
                                    nextSuit,
                                    nextShip,
                                    `Awarded ${nextUnearnedShip.code} (${nextUnearnedShip.name}) to Scott!`
                                  );
                                }}
                                className="rounded-lg border border-amber-400/65 bg-amber-500/20 px-2.5 py-1 font-mono text-[10px] font-bold text-amber-100 hover:bg-amber-500/30 disabled:opacity-40"
                              >
                                {nextUnearnedShip
                                  ? `+ Award Next Ship (${nextUnearnedShip.code})`
                                  : 'All 6 Ship Upgrades Earned'}
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                            {SUIT_AND_SHIP_BLUEPRINTS.map((bp) => {
                              const earned =
                                bp.category === 'exo' ? suitSet.has(bp.code) : shipSet.has(bp.code);
                              return (
                                <button
                                  key={bp.code}
                                  type="button"
                                  title={`${bp.code}: ${bp.name}`}
                                  onClick={() => toggleOneCode(bp.category, bp.code, bp.name)}
                                  className={`rounded-lg border px-2 py-1.5 font-mono text-[10px] font-bold transition-colors ${
                                    earned
                                      ? bp.category === 'exo'
                                        ? 'border-cyan-400/75 bg-cyan-500/25 text-cyan-100'
                                        : 'border-amber-400/75 bg-amber-500/25 text-amber-100'
                                      : 'border-slate-700 bg-slate-950 text-slate-400 hover:border-slate-500'
                                  }`}
                                >
                                  {earned ? '✓ ' : ''}
                                  {bp.code}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* 6. Creature Creation Canvas & Compendium Preview */}
                  <div className="rounded-xl border border-purple-400/35 bg-slate-950/80 p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                        <Dna className="h-4 w-4" />
                        <span>6. Creature Creation Canvas &amp; Compendium Preview</span>
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        Open Scott&apos;s editable 16:9 Creature Creation Lab canvas or inspect the
                        complete Field Compendium flipbook directly.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playUiClick();
                          onOpenCreatureLab();
                        }}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-amber-400/65 bg-amber-500/20 px-3.5 font-mono text-[11px] font-bold text-amber-100 hover:bg-amber-500/30"
                      >
                        <Wand2 className="h-3.5 w-3.5" />
                        <span>Open Creature Canvas</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playUiClick();
                          onOpenDatabankSandbox?.('compendium', 'pages');
                        }}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-purple-400/65 bg-purple-500/20 px-3.5 font-mono text-[11px] font-bold text-purple-100 hover:bg-purple-500/30"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Preview Compendium</span>
                      </button>
                    </div>
                  </div>

                  {/* 7. Live Holographic Ship Transmissions (00-08) */}
                  <div className="rounded-xl border border-cyan-400/35 bg-slate-950/80 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono text-xs font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                        <Radio className="h-4 w-4" />
                        <span>7. Preview All 10 Canonical Ship Transmissions (00–09)</span>
                      </p>
                      <span className="font-mono text-[10px] text-cyan-200">
                        {selectedBlueVoice} (1.0x) + Holographic Overlay
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <select
                        value={sandboxTransmissionId}
                        onChange={(e) => setSandboxTransmissionId(e.target.value as TransmissionId)}
                        className="min-h-[38px] flex-1 min-w-[240px] rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-xs text-slate-100"
                      >
                        {CANONICAL_TRANSMISSIONS.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.title}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playUiClick();
                          void soundEngine.resumeAudioContext();
                          onPreviewHolographicTransmission?.(sandboxTransmissionId);
                        }}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-cyan-400/70 bg-cyan-500/20 px-4 font-mono text-xs font-bold text-cyan-100 hover:bg-cyan-500/30"
                      >
                        <Radio className="h-3.5 w-3.5" />
                        <span>Preview All 10 Ship Transmissions</span>
                      </button>
                    </div>
                  </div>

                  {/* 8. Book 3: Subterranean Relic & Artifact Vault + 5s Relic Reveal */}
                  <div className="rounded-xl border border-amber-400/35 bg-slate-950/80 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                        <Compass className="h-4 w-4" />
                        <span>8. Book 3 Relic Vault &amp; 5-Second Relic Discovery Reveal</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playUiClick();
                          onOpenDatabankSandbox?.('relics', 'pages');
                        }}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-amber-400/65 bg-amber-500/20 px-3 font-mono text-[11px] font-bold text-amber-100 hover:bg-amber-500/30"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Preview Book 3: Subterranean Relic &amp; Artifact Vault</span>
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <select
                        value={sandboxRelicId}
                        onChange={(e) => setSandboxRelicId(e.target.value)}
                        className="min-h-[38px] flex-1 min-w-[240px] rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-xs text-slate-100"
                      >
                        {SUBTERRANEAN_RELICS.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.code} · {r.name} ({r.zoneTitle} · {r.depthLabel})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playUiClick();
                          onPreviewRelicReveal?.(sandboxRelicId);
                        }}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-emerald-400/70 bg-emerald-500/20 px-4 font-mono text-xs font-bold text-emerald-100 hover:bg-emerald-500/30"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Test Subterranean Relic Discovery Reveal</span>
                      </button>
                    </div>
                  </div>
                </section>
              );
            })()}

            {/* One-Shot Batch Drag-and-Drop Image Vault with Firestore Cloud Sync */}
            <section className="rounded-xl border border-cyan-400/35 bg-slate-900/75 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-cyan-300">
                  <FolderUp className="h-4 w-4" />
                  <span>Batch Drop All World &amp; Sector Images At Once</span>
                </div>
                <span className="font-mono text-[10px] text-teal-300">
                  {ASSET_VAULT_SLOTS.filter((slot) => Boolean(vaultAssets[slot.key])).length}/
                  {ASSET_VAULT_SLOTS.length} VAULT SLOTS LOADED
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-300">
                Drag or select 10–30+ PNG/JPG images at once, or upload directly to any slot below.
                16:9 images compress cleanly to max 1600×900 full-RGB JPEG (0.85 quality) and save as
                standalone per-slot records in IndexedDB (<code className="text-cyan-200">box1_assets</code>)
                and Firestore (<code className="text-cyan-200">horizons/explorer_scott/box1_assets</code>).
              </p>

              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setBatchDragOver(true);
                }}
                onDragLeave={() => setBatchDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setBatchDragOver(false);
                  if (e.dataTransfer.files?.length) {
                    void handleBatchFiles(e.dataTransfer.files);
                  }
                }}
                className={`flex min-h-[120px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
                  batchDragOver
                    ? 'border-cyan-300 bg-cyan-500/15'
                    : 'border-slate-700 bg-slate-950/75 hover:border-cyan-400/60 hover:bg-slate-900'
                }`}
              >
                {batchProcessing ? (
                  <>
                    <Loader2 className="h-7 w-7 animate-spin text-cyan-300" />
                    <span className="mt-2 font-mono text-xs font-semibold text-cyan-200">
                      Compressing &amp; syncing standalone Box 1 slots...
                    </span>
                  </>
                ) : (
                  <>
                    <Upload className="h-7 w-7 text-cyan-300" />
                    <span className="mt-2 font-display text-xs font-bold uppercase tracking-wider text-slate-100">
                      Drop World &amp; Zone Images Here (Supports Divider, 2, 3, Insignia, Template)
                    </span>
                    <span className="mt-1 font-mono text-[11px] text-slate-400">
                      Auto-matches Surface Maps (Day One / Abyssal Map 2), Subterranean Maps (Locked / Lit), Dividers, Scenes 1–3, Insignia &amp; Templates
                    </span>
                  </>
                )}
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    if (e.target.files?.length) {
                      void handleBatchFiles(e.target.files);
                    }
                    e.target.value = '';
                  }}
                />
              </label>

              {box1ErrorToast && (
                <div className="flex items-start justify-between gap-2 rounded-lg border border-rose-500/60 bg-rose-950/40 px-3 py-2.5 font-mono text-[11px] text-rose-200">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-rose-300 mt-0.5" />
                    <span>{box1ErrorToast}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBox1ErrorToast(null)}
                    aria-label="Dismiss Box 1 error toast"
                    className="text-rose-300 hover:text-white shrink-0"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {batchSummary && (
                <p className="rounded-lg border border-teal-400/35 bg-teal-950/25 px-3 py-2 font-mono text-[11px] text-teal-200">
                  {batchSummary}
                </p>
              )}

              {/* Unmatched Filenames Manual Slot Override */}
              {unmatchedFiles.length > 0 && (
                <div className="space-y-2 rounded-lg border border-amber-400/40 bg-amber-950/20 p-3.5">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-200">
                    Unrecognized Filenames — Assign Slot Manually ({unmatchedFiles.length})
                  </p>
                  {unmatchedFiles.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center gap-2 rounded-md border border-slate-800 bg-slate-950/85 p-2"
                    >
                      <img
                        src={item.dataUrl}
                        alt={item.fileName}
                        className="h-9 w-14 rounded object-cover border border-slate-700 shrink-0"
                      />
                      <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-slate-200">
                        {item.fileName}
                      </span>
                      <select
                        value={item.selectedSlot}
                        onChange={(e) => {
                          const val = e.target.value as AssetVaultSlotKey | '';
                          setUnmatchedFiles((prev) =>
                            prev.map((u) => (u.id === item.id ? { ...u, selectedSlot: val } : u))
                          );
                        }}
                        className="min-h-[34px] rounded border border-slate-700 bg-slate-900 px-2 text-xs text-slate-100"
                      >
                        <option value="">Select target slot...</option>
                        {ASSET_VAULT_SLOTS.map((slot) => (
                          <option key={slot.key} value={slot.key}>
                            {slot.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={!item.selectedSlot}
                        onClick={() => void handleAssignUnmatched(item.id)}
                        className="min-h-[34px] rounded bg-cyan-500/25 border border-cyan-400/60 px-2.5 text-[11px] font-bold text-cyan-100 disabled:opacity-40"
                      >
                        Sync
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setUnmatchedFiles((prev) => prev.filter((u) => u.id !== item.id))
                        }
                        aria-label={`Dismiss ${item.fileName}`}
                        className="min-h-[34px] px-1.5 text-slate-400 hover:text-rose-300"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* 4 Individual Surface Map Upload Cards Side-by-Side + 3 Subterranean Map Cards */}
              <div className="space-y-3 pt-1">
                <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                  4 Surface Map Slots (Side-by-Side · Dedicated Upload / Replace Per Card)
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  {BOX1_MAP_SLOTS.filter((s) => !s.key.startsWith('map_sub_')).map((slot) => {
                    const src = vaultAssets[slot.key];
                    const status = slotSaveStatus[slot.key];
                    const storedFileName = vaultFileNames?.[slot.key];
                    return (
                      <div
                        key={slot.key}
                        className={`flex flex-col justify-between gap-2 rounded-lg border p-2.5 ${
                          status?.state === 'error'
                            ? 'border-rose-500/60 bg-rose-950/20'
                            : src
                            ? 'border-emerald-400/45 bg-emerald-950/20'
                            : 'border-slate-800 bg-slate-950/75'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="relative w-full aspect-video overflow-hidden rounded border border-slate-700 bg-slate-900 flex items-center justify-center">
                            {src ? (
                              <img
                                src={src}
                                alt={slot.label}
                                className="w-full h-full object-fill block opacity-100"
                              />
                            ) : (
                              <ImageIcon className="h-5 w-5 text-slate-600" />
                            )}
                          </div>
                          <div className="min-w-0 space-y-0.5">
                            <p className="text-[11px] font-bold leading-tight text-slate-100">
                              {slot.shortLabel || slot.label}
                            </p>
                            <p
                              className="truncate font-mono text-[10px] text-slate-400"
                              title={storedFileName || (src ? 'Stored in slot' : 'No file uploaded')}
                            >
                              {storedFileName || (src ? 'Stored in slot' : 'No file uploaded')}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                              {status?.state === 'saving' ? (
                                <span className="inline-flex items-center gap-1 text-cyan-300 font-semibold">
                                  <Loader2 className="h-2.5 w-2.5 animate-spin" />
                                  <span>Saving...</span>
                                </span>
                              ) : status?.state === 'saved' ? (
                                <span className="text-emerald-300 font-bold">
                                  &check; Saved ({status.detail || 'Synced'})
                                </span>
                              ) : status?.state === 'error' ? (
                                <span className="text-rose-300 font-semibold">Save Error</span>
                              ) : src ? (
                                <span className="text-emerald-300 font-semibold">&check; Loaded</span>
                              ) : (
                                <span className="text-slate-500">Empty</span>
                              )}
                              {slot.isLockedSpoiler && (
                                <span className="inline-flex items-center gap-0.5 text-amber-300/90">
                                  <Lock className="h-2.5 w-2.5" />
                                  <span>Sealed</span>
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 pt-1">
                          <label className="inline-flex h-7 flex-1 cursor-pointer items-center justify-center gap-1 rounded border border-cyan-400/55 bg-cyan-500/15 px-2 font-mono text-[10px] font-semibold text-cyan-100 hover:bg-cyan-500/25">
                            <Upload className="h-3 w-3 shrink-0" />
                            <span>Upload / Replace</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="sr-only"
                              onChange={(e) => {
                                const file = e.target.files?.[0] ?? null;
                                e.target.value = '';
                                void handleSingleVaultSlotUpload(slot.key, slot.label, file);
                              }}
                            />
                          </label>
                          {src && (
                            <button
                              type="button"
                              onClick={() => void handleClearVaultSlot(slot.key, slot.label)}
                              aria-label={`Remove ${slot.label}`}
                              className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-slate-700 text-slate-400 hover:border-rose-500/50 hover:text-rose-300"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-emerald-300 pt-1">
                  3 Subterranean Deep Descent Map Slots
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {BOX1_MAP_SLOTS.filter((s) => s.key.startsWith('map_sub_')).map((slot) => {
                    const src = vaultAssets[slot.key];
                    const status = slotSaveStatus[slot.key];
                    const storedFileName = vaultFileNames?.[slot.key];
                    return (
                      <div
                        key={slot.key}
                        className={`flex items-center justify-between gap-2 rounded-lg border p-2.5 ${
                          status?.state === 'error'
                            ? 'border-rose-500/60 bg-rose-950/20'
                            : src
                            ? 'border-emerald-400/45 bg-emerald-950/20'
                            : 'border-slate-800 bg-slate-950/75'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="h-10 w-16 shrink-0 overflow-hidden rounded border border-slate-700 bg-slate-900 flex items-center justify-center">
                            {src ? (
                              <img
                                src={src}
                                alt={slot.label}
                                className="h-full w-full object-fill block opacity-100"
                              />
                            ) : (
                              <ImageIcon className="h-4 w-4 text-slate-600" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-[11px] font-semibold text-slate-100">
                              {slot.shortLabel || slot.label}
                            </p>
                            {storedFileName && (
                              <p
                                className="truncate font-mono text-[9px] text-slate-400"
                                title={storedFileName}
                              >
                                {storedFileName}
                              </p>
                            )}
                            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                              {status?.state === 'saving' ? (
                                <span className="inline-flex items-center gap-1 text-cyan-300 font-semibold">
                                  <Loader2 className="h-2.5 w-2.5 animate-spin" />
                                  <span>Saving...</span>
                                </span>
                              ) : status?.state === 'saved' ? (
                                <span className="text-emerald-300 font-bold">
                                  &check; Saved ({status.detail || 'Synced'})
                                </span>
                              ) : status?.state === 'error' ? (
                                <span className="text-rose-300 font-semibold">Save Error</span>
                              ) : src ? (
                                <span className="text-emerald-300 font-semibold">&check; Loaded</span>
                              ) : (
                                <span className="text-slate-500">Empty</span>
                              )}
                              {slot.isLockedSpoiler && (
                                <span className="inline-flex items-center gap-0.5 text-amber-300/90">
                                  <Lock className="h-2.5 w-2.5" />
                                  <span>Sealed</span>
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <label className="inline-flex h-7 cursor-pointer items-center gap-1 rounded border border-cyan-400/55 bg-cyan-500/15 px-2 font-mono text-[10px] font-semibold text-cyan-100 hover:bg-cyan-500/25">
                            <Upload className="h-3 w-3" />
                            <span>{src ? 'Replace' : 'Upload'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="sr-only"
                              onChange={(e) => {
                                const file = e.target.files?.[0] ?? null;
                                e.target.value = '';
                                void handleSingleVaultSlotUpload(slot.key, slot.label, file);
                              }}
                            />
                          </label>
                          {src && (
                            <button
                              type="button"
                              onClick={() => void handleClearVaultSlot(slot.key, slot.label)}
                              aria-label={`Remove ${slot.label}`}
                              className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-slate-700 text-slate-400 hover:border-rose-500/50 hover:text-rose-300"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Command & Planetary Core Assets */}
              <div className="space-y-2 pt-2">
                <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                  Planetary &amp; Opening Command Assets
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {BOX1_COMMAND_SLOTS.map((slot) => {
                    const src = vaultAssets[slot.key];
                    const status = slotSaveStatus[slot.key];
                    return (
                      <div
                        key={slot.key}
                        className={`flex items-center justify-between gap-2 rounded-lg border p-2.5 ${
                          status?.state === 'error'
                            ? 'border-rose-500/60 bg-rose-950/20'
                            : src
                            ? 'border-emerald-400/40 bg-emerald-950/15'
                            : 'border-slate-800 bg-slate-950/70'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="h-10 w-16 shrink-0 overflow-hidden rounded border border-slate-700 bg-slate-900 flex items-center justify-center">
                            {src ? (
                              <img
                                src={src}
                                alt={slot.label}
                                className="h-full w-full object-cover object-center opacity-100"
                              />
                            ) : (
                              <ImageIcon className="h-4 w-4 text-slate-600" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-[11px] font-semibold text-slate-100">
                              {slot.label}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                              {status?.state === 'saving' ? (
                                <span className="inline-flex items-center gap-1 text-cyan-300 font-semibold">
                                  <Loader2 className="h-2.5 w-2.5 animate-spin" />
                                  <span>Saving...</span>
                                </span>
                              ) : status?.state === 'saved' ? (
                                <span className="text-emerald-300 font-bold">
                                  &check; Saved ({status.detail || 'Synced'})
                                </span>
                              ) : status?.state === 'error' ? (
                                <span className="text-rose-300 font-semibold">Save Error</span>
                              ) : src ? (
                                <span className="text-emerald-300 font-semibold">&check; Loaded</span>
                              ) : (
                                <span className="text-slate-500">Empty</span>
                              )}
                              {slot.isLockedSpoiler && (
                                <span className="inline-flex items-center gap-0.5 text-amber-300/90">
                                  <Lock className="h-2.5 w-2.5" />
                                  <span>Hidden</span>
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <label className="inline-flex h-7 cursor-pointer items-center gap-1 rounded border border-cyan-400/55 bg-cyan-500/15 px-2 font-mono text-[10px] font-semibold text-cyan-100 hover:bg-cyan-500/25">
                            <Upload className="h-3 w-3" />
                            <span>{src ? 'Replace' : 'Upload'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="sr-only"
                              onChange={(e) => {
                                const file = e.target.files?.[0] ?? null;
                                e.target.value = '';
                                void handleSingleVaultSlotUpload(slot.key, slot.label, file);
                              }}
                            />
                          </label>
                          {src && (
                            <button
                              type="button"
                              onClick={() => void handleClearVaultSlot(slot.key, slot.label)}
                              aria-label={`Remove ${slot.label}`}
                              className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-slate-700 text-slate-400 hover:border-rose-500/50 hover:text-rose-300"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* All 12 Locations × 4 Explicit 16:9 Gallery Slots (+ Insignia & Template) */}
              <div className="space-y-3 pt-2">
                <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                  All 12 Locations · 4 Explicit 16:9 Gallery Slides Each (+ Insignia &amp; Template)
                </p>
                {BOX1_LOCATION_GROUPS.map((loc) => {
                  const galleryCount = [
                    `${loc.prefix}_divider`,
                    `${loc.prefix}_scene_1`,
                    `${loc.prefix}_scene_2`,
                    `${loc.prefix}_scene_3`,
                  ].filter((k) => Boolean(vaultAssets[k])).length;

                  return (
                    <div
                      key={loc.prefix}
                      className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-display text-xs font-bold uppercase tracking-wider text-slate-100">
                            {loc.title}
                          </span>
                          <span
                            className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${
                              loc.isLockedSpoiler
                                ? 'border border-amber-400/40 bg-amber-500/15 text-amber-200'
                                : 'border border-cyan-400/35 bg-cyan-500/10 text-cyan-200'
                            }`}
                          >
                            {loc.badge}
                          </span>
                        </div>
                        <span className="font-mono text-[10px] text-emerald-300 tabular-nums">
                          {galleryCount}/4 16:9 Slides Loaded
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {loc.slots.map((slot) => {
                          const src = vaultAssets[slot.key];
                          const status = slotSaveStatus[slot.key];
                          const isDividerSlot = Boolean(slot.isDivider);
                          const isInsigniaSlot = Boolean(slot.isInsignia);
                          const isCleaned =
                            isDividerSlot && Boolean(cleanedDividersMap[slot.key]);
                          const hasBackup =
                            isDividerSlot && Boolean(dividerBackups[slot.key]);

                          return (
                            <div
                              key={slot.key}
                              className={`flex flex-col justify-between gap-2 rounded-lg border p-2.5 ${
                                status?.state === 'error'
                                  ? 'border-rose-500/60 bg-rose-950/20'
                                  : src
                                  ? 'border-emerald-400/40 bg-emerald-950/15'
                                  : 'border-slate-800 bg-slate-950/85'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div
                                  className={`shrink-0 overflow-hidden border border-slate-700 bg-slate-900 flex items-center justify-center ${
                                    isInsigniaSlot ? 'h-10 w-10 rounded-full' : 'h-10 w-[70px] rounded'
                                  }`}
                                >
                                  {src ? (
                                    <img
                                      src={src}
                                      alt={slot.label}
                                      className={`h-full w-full opacity-100 ${
                                        isInsigniaSlot
                                          ? 'rounded-full object-cover object-center'
                                          : 'object-contain bg-slate-950'
                                      }`}
                                    />
                                  ) : (
                                    <ImageIcon className="h-3.5 w-3.5 text-slate-600" />
                                  )}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-[11px] font-semibold text-slate-100">
                                    {slot.shortLabel}
                                  </p>
                                  <div className="flex flex-wrap items-center gap-1 font-mono text-[10px]">
                                    {status?.state === 'saving' ? (
                                      <span className="inline-flex items-center gap-1 text-cyan-300 font-semibold">
                                        <Loader2 className="h-2.5 w-2.5 animate-spin" />
                                        <span>Saving...</span>
                                      </span>
                                    ) : status?.state === 'saved' ? (
                                      <span className="text-emerald-300 font-bold">
                                        &check; Saved
                                      </span>
                                    ) : status?.state === 'error' ? (
                                      <span className="text-rose-300 font-semibold">Error</span>
                                    ) : src ? (
                                      <span className="text-emerald-300 font-semibold">
                                        &check; Loaded
                                      </span>
                                    ) : (
                                      <span className="text-slate-500">Empty</span>
                                    )}
                                    {src && isDividerSlot && (
                                      isCleaned ? (
                                        <span className="rounded bg-cyan-500/20 border border-cyan-400/50 px-1 py-0.5 text-[9px] font-bold text-cyan-200">
                                          &check; Cleaned
                                        </span>
                                      ) : (
                                        <span className="rounded bg-amber-500/15 border border-amber-400/40 px-1 py-0.5 text-[9px] font-semibold text-amber-200">
                                          Uncleaned
                                        </span>
                                      )
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-slate-800/80">
                                <label className="inline-flex h-7 flex-1 cursor-pointer items-center justify-center gap-1 rounded border border-cyan-400/55 bg-cyan-500/15 px-2 font-mono text-[10px] font-semibold text-cyan-100 hover:bg-cyan-500/25">
                                  <Upload className="h-3 w-3 shrink-0" />
                                  <span>{src ? 'Replace' : 'Upload'}</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="sr-only"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0] ?? null;
                                      e.target.value = '';
                                      void handleSingleVaultSlotUpload(slot.key, slot.label, file);
                                    }}
                                  />
                                </label>

                                {src && isDividerSlot && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      soundEngine.playUiClick();
                                      setQuickPatchSlot({ slotKey: slot.key, label: slot.label });
                                    }}
                                    title="Quick Patch Eraser (instant offline box heal — zero API)"
                                    className="inline-flex h-7 items-center gap-1 rounded border border-teal-400/55 bg-teal-500/15 px-2 font-mono text-[10px] font-semibold text-teal-100 hover:bg-teal-500/25"
                                  >
                                    <Wand2 className="h-3 w-3" />
                                    <span>Patch</span>
                                  </button>
                                )}

                                {src && hasBackup && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void handleRestoreDividerBackup(slot.key, slot.label)
                                    }
                                    title="Undo / Restore Original Divider"
                                    className="inline-flex h-7 items-center gap-1 rounded border border-amber-400/50 bg-amber-500/15 px-2 font-mono text-[10px] font-semibold text-amber-100 hover:bg-amber-500/25"
                                  >
                                    <Undo2 className="h-3 w-3" />
                                  </button>
                                )}

                                {src && loc.hasTemplate && /_scene_[123]$/.test(slot.key) && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void handleMoveSceneToTemplateSlot(
                                        loc.prefix,
                                        slot.key,
                                        `${loc.prefix}_template` as AssetVaultSlotKey,
                                        loc.title
                                      )
                                    }
                                    title="Move misplaced Dossier Sheet from this scene slot to this location's Blank Dossier Template slot"
                                    className="inline-flex h-7 items-center gap-1 rounded border border-amber-400/55 bg-amber-500/15 px-2 font-mono text-[9px] font-bold text-amber-100 hover:bg-amber-500/25"
                                  >
                                    <span>[ ⇄ Move to Blank Template Slot ]</span>
                                  </button>
                                )}

                                {src && (
                                  <button
                                    type="button"
                                    onClick={() => void handleClearVaultSlot(slot.key, slot.label)}
                                    aria-label={`Remove ${slot.label}`}
                                    title={`Remove ${slot.shortLabel}`}
                                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-slate-700 text-slate-400 hover:border-rose-500/50 hover:text-rose-300"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Multi-Image Zone Galleries Manager (Appends _2, _3... without overwriting) */}
              <div className="rounded-xl border border-cyan-500/30 bg-slate-950/70 p-4 space-y-3 mt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="font-display text-xs font-bold uppercase tracking-wider text-cyan-300">
                      Multi-Image Zone Galleries (8s Crossfade Slideshow)
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      Append additional biome photos to any sector without overwriting existing art.
                    </p>
                  </div>
                  <select
                    value={galleryZoneId}
                    onChange={(e) => setGalleryZoneId(e.target.value as ActiveSectorSelection)}
                    className="min-h-[36px] rounded-lg border border-slate-700 bg-slate-900 px-2.5 font-mono text-xs text-slate-100"
                  >
                    {EXTRA_SECTOR_BIOME_PREFIXES.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.label}
                      </option>
                    ))}
                  </select>
                </div>

                {(() => {
                  const galleryMeta =
                    EXTRA_SECTOR_BIOME_PREFIXES.find((z) => z.id === galleryZoneId) ??
                    EXTRA_SECTOR_BIOME_PREFIXES[1];
                  const galleryKeys = getBiomeGalleryKeysByBaseKey(
                    galleryMeta.baseKey,
                    vaultAssets
                  );
                  return (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[11px] text-cyan-200">
                          {galleryKeys.length} slide{galleryKeys.length === 1 ? '' : 's'} loaded for{' '}
                          {galleryMeta.label}
                        </span>
                        <label className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-3 font-mono text-[11px] font-bold text-cyan-100 hover:bg-cyan-500/30">
                          {galleryUploading ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Upload className="h-3.5 w-3.5" />
                          )}
                          <span>Append Gallery Image(s)</span>
                          <input
                            type="file"
                            multiple
                            accept="image/*"
                            disabled={galleryUploading}
                            className="sr-only"
                            onChange={(e) => {
                              void handleAppendZoneGalleryFiles(galleryZoneId, e.target.files);
                              e.target.value = '';
                            }}
                          />
                        </label>
                      </div>

                      {galleryKeys.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                          {galleryKeys.map((slotKey, idx) => (
                            <div
                              key={slotKey}
                              className="relative group rounded-lg overflow-hidden border border-slate-700 bg-black aspect-video"
                            >
                              <img
                                src={vaultAssets[slotKey]}
                                alt={slotKey}
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-slate-950/85 px-2 py-1">
                                <span className="font-mono text-[9px] text-cyan-200 truncate">
                                  #{idx + 1} · {slotKey}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => void handleRemoveGallerySlide(slotKey)}
                                  className="text-slate-400 hover:text-rose-300"
                                  aria-label={`Delete ${slotKey}`}
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            </section>

            {/* BOX 2 VAULT — 4 DEDICATED FOOLPROOF UPLOADERS (2A / 2B / 2C / 2D) */}
            <section className="rounded-xl border border-emerald-400/35 bg-slate-900/75 p-5 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-emerald-300">
                  <Package className="h-4 w-4" />
                  <span>Box 2 Vault: Dedicated 4-Zone Archive</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={cleaningMisplaced}
                    onClick={() => void handleCleanMisplacedFiles()}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-amber-400/60 bg-amber-500/15 px-3 py-1.5 font-mono text-[11px] font-bold text-amber-100 hover:bg-amber-500/25 disabled:opacity-50"
                  >
                    <Wrench className="h-3.5 w-3.5" />
                    <span>{cleaningMisplaced ? 'Cleaning...' : 'Clean Misplaced Files'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={grantingTestCapsule}
                    onClick={() => {
                      soundEngine.playUiClick();
                      setGrantingTestCapsule(true);
                      void onGrantTestCapsule().finally(() => setGrantingTestCapsule(false));
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-3 py-1.5 font-mono text-[11px] font-bold text-cyan-100 hover:bg-cyan-500/30 disabled:opacity-50"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{grantingTestCapsule ? 'Decrypting...' : 'Grant Test Capsule'}</span>
                  </button>
                </div>
              </div>

              {/* Live Box 2 Counters */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                <div className="rounded-lg border border-slate-800 bg-slate-950/85 p-2.5 text-center">
                  <p className="font-mono text-[10px] text-slate-400">2A · REWARDS</p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-cyan-300 tabular-nums">
                    {box2RewardCount} Loaded
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-950/85 p-2.5 text-center">
                  <p className="font-mono text-[10px] text-slate-400">2B · COLLECTION</p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-amber-300 tabular-nums">
                    {box2CollectionCount}/23
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-950/85 p-2.5 text-center">
                  <p className="font-mono text-[10px] text-slate-400">2C · COVERS &amp; CORE</p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-emerald-300 tabular-nums">
                    {box2Book8Count}/8
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-950/85 p-2.5 text-center">
                  <p className="font-mono text-[10px] text-slate-400">2D · CREATURES</p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-teal-300 tabular-nums">
                    {box2CreatureCount} Loaded
                  </p>
                </div>
                <div className="rounded-lg border border-amber-500/30 bg-slate-950/85 p-2.5 text-center">
                  <p className="font-mono text-[10px] text-amber-300">2E · RELIC VAULT</p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-amber-200 tabular-nums">
                    {box2RelicUploadCount}/21 Custom
                  </p>
                </div>
              </div>

              {/* Visible Box 2 Archive Sub-Tabs */}
              <div
                className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950/85 p-2"
                role="tablist"
                aria-label="Box 2 Archive Sections"
              >
                {(
                  [
                    { id: 'all', label: 'All Box 2 Sections' },
                    { id: 'rewards', label: `2A · Rewards (${box2RewardCount})` },
                    { id: 'collection_covers', label: `2B–2C · Ledger & Covers` },
                    { id: 'creatures', label: `2D · Creatures (${box2CreatureCount})` },
                    {
                      id: 'relics',
                      label: `Subterranean Relics & Vault Book (${box2RelicUploadCount}/21)`,
                    },
                    {
                      id: 'upgrades',
                      label: `Suit & Ship Upgrades (12 Scenes) (${box2UpgradeUploadCount}/12)`,
                    },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={box2ActiveTab === t.id}
                    onClick={() => {
                      soundEngine.playUiClick();
                      setBox2ActiveTab(t.id);
                    }}
                    className={`min-h-[34px] rounded-lg border px-3 py-1.5 font-mono text-[11px] font-bold transition-colors ${
                      box2ActiveTab === t.id
                        ? t.id === 'relics'
                          ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                          : 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                        : 'border-slate-800 bg-slate-900/90 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Prominent Resonance Capsule.jpg Verification & Direct Upload Slot */}
              <div
                className={`rounded-xl border p-3.5 flex flex-wrap items-center justify-between gap-3 ${
                  resolvedCapsulePod
                    ? 'border-cyan-400/50 bg-cyan-950/20'
                    : 'border-amber-400/55 bg-amber-950/20'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="h-14 w-24 shrink-0 overflow-hidden rounded-lg border border-cyan-400/40 bg-[#020b12] flex items-center justify-center">
                    {resolvedCapsulePod ? (
                      <img
                        src={resolvedCapsulePod.dataUrl}
                        alt="Resonance Capsule.jpg"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <Sparkles className="h-5 w-5 text-amber-300" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-xs font-bold uppercase tracking-wider text-cyan-200">
                        Resonance Capsule.jpg
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          resolvedCapsulePod
                            ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/45'
                            : 'bg-amber-500/20 text-amber-200 border border-amber-400/45'
                        }`}
                      >
                        {resolvedCapsulePod
                          ? `Verified · ${resolvedCapsulePod.sourceKey}`
                          : 'Missing · Upload Required'}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate font-mono text-[10px] text-slate-300">
                      {resolvedCapsulePod?.fileName
                        ? `${resolvedCapsulePod.fileName} — central egg auto-cropped onto #020b12 for twist-open celebration.`
                        : 'Auto-scans Box 1 & Box 2 keys (capsule_pod, capsule_pod_image, capsulePod, resonance_capsule).'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-cyan-400/70 bg-cyan-500/20 px-3.5 py-1.5 font-mono text-[11px] font-bold text-cyan-100 hover:bg-cyan-500/30">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload / Verify Resonance Capsule.jpg</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0] ?? null;
                        void handleDirectUploadBookSlot(
                          'capsule_pod',
                          'Resonance Capsule.jpg',
                          file
                        );
                        e.target.value = '';
                      }}
                    />
                  </label>
                  {onPreviewCapsuleAnim && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        onPreviewCapsuleAnim();
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-amber-400/60 bg-amber-500/15 px-3 py-1.5 font-mono text-[11px] font-bold text-amber-100 hover:bg-amber-500/25"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Test Twist-Open</span>
                    </button>
                  )}
                </div>
              </div>

              {box2Progress && (
                <div className="rounded-xl border border-emerald-400/50 bg-emerald-950/25 p-3.5 space-y-2">
                  <div className="flex items-center justify-between font-mono text-xs font-semibold text-emerald-200">
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>
                        Box {box2Progress.zone}: Uploading {box2Progress.done} of{' '}
                        {box2Progress.total}...
                      </span>
                    </span>
                    <span className="tabular-nums">
                      {Math.round(
                        (box2Progress.done / Math.max(1, box2Progress.total)) * 100
                      )}
                      %
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-200"
                      style={{
                        width: `${Math.round(
                          (box2Progress.done / Math.max(1, box2Progress.total)) * 100
                        )}%`,
                      }}
                    />
                  </div>
                  <p className="truncate font-mono text-[10px] text-slate-400">
                    {box2Progress.currentFile}
                  </p>
                </div>
              )}

              {box2UploadReport && (
                <div className="rounded-xl border border-cyan-400/45 bg-cyan-950/25 p-3.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-xs font-bold text-cyan-100">
                      Box {box2UploadReport.zone} Upload Report: Uploaded{' '}
                      {box2UploadReport.uploadedCount} file
                      {box2UploadReport.uploadedCount === 1 ? '' : 's'}, Skipped{' '}
                      {box2UploadReport.skippedDuplicates.length} already-loaded duplicate
                      {box2UploadReport.skippedDuplicates.length === 1 ? '' : 's'} — 0 files
                      rejected
                    </p>
                    <button
                      type="button"
                      onClick={() => setBox2UploadReport(null)}
                      aria-label="Dismiss upload report"
                      className="text-slate-400 hover:text-slate-100"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {box2UploadReport.note && (
                    <p className="font-mono text-[11px] text-amber-200">{box2UploadReport.note}</p>
                  )}
                  {box2UploadReport.skippedDuplicates.length > 0 && (
                    <div className="rounded-lg border border-slate-800 bg-slate-950/75 p-2.5">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-200">
                        Duplicate filenames skipped ({box2UploadReport.skippedDuplicates.length}):
                      </p>
                      <ul className="mt-1 max-h-24 space-y-0.5 overflow-y-auto font-mono text-[10px] text-slate-300">
                        {box2UploadReport.skippedDuplicates.map((name, idx) => (
                          <li key={`${name}_${idx}`} className="truncate">
                            · {name}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {box2Summary && (
                <p className="rounded-lg border border-emerald-400/35 bg-emerald-950/25 px-3 py-2 font-mono text-[11px] text-emerald-200">
                  {box2Summary}
                </p>
              )}

              {box2Unmatched.length > 0 && (
                <div className="rounded-lg border border-amber-400/40 bg-amber-950/20 p-3 text-xs text-amber-200">
                  <p className="font-mono text-[11px] font-bold">
                    Skipped {box2Unmatched.length} unrecognized file(s):
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-amber-200/80">
                    {box2Unmatched.slice(0, 8).join(', ')}
                    {box2Unmatched.length > 8 ? ` (+${box2Unmatched.length - 8} more)` : ''}
                  </p>
                </div>
              )}

              {/* BOX 2A: Individual Reward Cards (#001 to #160+ & Unnumbered) */}
              {(box2ActiveTab === 'all' || box2ActiveTab === 'rewards') && (
              <div className="rounded-xl border border-cyan-400/30 bg-slate-950/70 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="font-display text-xs font-bold uppercase tracking-wider text-cyan-300">
                      BOX 2A: Individual Reward Cards (#001 to #160+ &amp; Extras)
                    </h4>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Accepts 100% of dropped reward images (slide numbers #001–#999 and unnumbered
                      files — 0 silent skips). Preserves exact original filename &amp; rarity.
                    </p>
                  </div>
                  <span className="font-mono text-xs font-bold text-cyan-200 tabular-nums">
                    {box2RewardCount} Loaded
                  </span>
                </div>

                <label className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs text-slate-200 cursor-pointer">
                  <span>
                    <strong className="text-cyan-200">Only upload missing IDs (fast fill)</strong>{' '}
                    — skips already-loaded duplicates while auto-repairing broken #001
                  </span>
                  <input
                    type="checkbox"
                    checked={fastFillMissingOnly}
                    onChange={(e) => setFastFillMissingOnly(e.target.checked)}
                    className="h-4 w-4 shrink-0 accent-cyan-400"
                  />
                </label>

                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setBox2DragOverZone('2A');
                  }}
                  onDragLeave={() => setBox2DragOverZone(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setBox2DragOverZone(null);
                    if (e.dataTransfer.files?.length && !box2Progress) {
                      void handleBox2ABatch(e.dataTransfer.files);
                    }
                  }}
                  className={`flex min-h-[96px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 text-center transition-colors ${
                    box2DragOverZone === '2A'
                      ? 'border-cyan-300 bg-cyan-500/15'
                      : 'border-slate-700 bg-slate-900/50 hover:border-cyan-400/60'
                  }`}
                >
                  <Upload className="h-6 w-6 text-cyan-300" />
                  <span className="mt-1.5 font-display text-xs font-bold uppercase tracking-wider text-slate-100">
                    Drop Foodie Mini Brands Reward Cards Here (#001–#160+)
                  </span>
                  <span className="mt-0.5 font-mono text-[10px] text-slate-400">
                    Accepts ALL slide numbers and unnumbered image files — zero files rejected
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    className="sr-only"
                    disabled={Boolean(box2Progress)}
                    onChange={(e) => {
                      if (e.target.files?.length) void handleBox2ABatch(e.target.files);
                      e.target.value = '';
                    }}
                  />
                </label>

                {/* Filter Toggle: All Loaded | Slides #120+ | Missing #001-#119 | Inspect #078 & #083 */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'all', label: `All (${displayedRewardIds.length})` },
                        { id: 'slides_120', label: `Slides #120+ (${extraRewardIds.length})` },
                        { id: 'missing', label: `Missing (${missing119Count})` },
                        { id: 'inspect_78_83', label: 'Inspect #078 & #083' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playUiClick();
                          setRewardSlotFilter(tab.id);
                        }}
                        className={`min-h-[34px] rounded-lg border px-3 font-mono text-[11px] font-bold transition-colors ${
                          rewardSlotFilter === tab.id
                            ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                            : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setHideUnfilledSlots((v) => !v);
                    }}
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-3 font-mono text-[11px] font-bold transition-colors ${
                      hideUnfilledSlots
                        ? 'border-amber-400/60 bg-amber-500/20 text-amber-100'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-400/50'
                    }`}
                  >
                    {hideUnfilledSlots ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                    <span>[ Hide Unfilled Reward Slots (#078, #083) ]</span>
                  </button>
                </div>

                {rewardSlotFilter === 'inspect_78_83' && (
                  <div className="rounded-lg border border-amber-400/45 bg-amber-950/25 p-3 font-mono text-[11px] text-amber-100 space-y-1">
                    <p className="font-bold text-amber-300">
                      #078 &amp; #083 Filename Collision Diagnostics:
                    </p>
                    <p className="text-slate-300">
                      Filenames like <code className="text-cyan-200">pg.78</code> or{' '}
                      <code className="text-cyan-200">series 083</code> are stripped before
                      matching the 3-digit Foodie Mini Brands ID (#001–#119). Drop any missing #078
                      or #083 file below, or toggle &ldquo;Hide Unfilled Reward Slots (#078, #083)&rdquo;
                      to suppress unused placeholder slots.
                    </p>
                  </div>
                )}

                {/* Reward Slots Inspector Grid */}
                {displayedRewardIds.length === 0 ? (
                  <p className="rounded-lg border border-emerald-500/30 bg-emerald-950/20 p-3 text-center font-mono text-[11px] text-emerald-300">
                    {rewardSlotFilter === 'missing'
                      ? 'All visible Foodie Mini Brands reward slots are populated!'
                      : 'No cards match this filter yet.'}
                  </p>
                ) : (
                  <div className="grid max-h-96 grid-cols-1 gap-2 overflow-y-auto pr-1">
                    {displayedRewardIds.map((itemId) => {
                      const card = box2.rewards[itemId];
                      const exactName = card ? card.originalFileName || card.fileName : '';
                      return (
                        <div
                          key={itemId}
                          className={`flex flex-col gap-2 rounded-lg border p-2.5 sm:flex-row sm:items-center sm:justify-between ${
                            card
                              ? 'border-emerald-400/35 bg-slate-900/80'
                              : 'border-amber-400/35 bg-amber-950/15'
                          }`}
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-2.5">
                            <div className="flex h-10 w-16 shrink-0 items-center justify-center overflow-hidden rounded border border-slate-700 bg-black">
                              {card ? (
                                <img
                                  src={card.dataUrl}
                                  alt={card.title}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <span className="font-mono text-[10px] font-bold text-amber-300">
                                  #{itemId}
                                </span>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-semibold text-slate-100">
                                <span className="font-mono text-cyan-300">#{itemId}</span>{' '}
                                {card ? card.title : 'Empty Slot'}
                              </p>
                              <p
                                className="truncate font-mono text-[10px] text-slate-400"
                                title={exactName}
                              >
                                {card
                                  ? `${exactName} (Pg ${card.pageNumber})`
                                  : 'Awaiting image upload'}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap shrink-0 items-center gap-1.5">
                            {card && (
                              <>
                                <select
                                  aria-label={`Rarity for #${itemId}`}
                                  value={card.rarity}
                                  onChange={(e) =>
                                    void handleChangeRewardRarity(
                                      card,
                                      e.target.value as RewardRarity
                                    )
                                  }
                                  className="min-h-[30px] rounded border border-slate-700 bg-slate-950 px-1.5 font-mono text-[10px] text-cyan-200"
                                >
                                  {REWARD_RARITIES.map((r) => (
                                    <option key={r} value={r}>
                                      {r}
                                    </option>
                                  ))}
                                </select>
                                <button
                                  type="button"
                                  onClick={() => void handleMoveRewardToCollection(card)}
                                  title="Move this image to Box 2B Collection Pages"
                                  className="inline-flex min-h-[30px] items-center gap-1 rounded border border-amber-400/55 bg-amber-500/15 px-2 font-mono text-[10px] font-bold text-amber-100 hover:bg-amber-500/25"
                                >
                                  <span>Move to Collection Pages</span>
                                  <ArrowRight className="h-3 w-3" />
                                </button>
                              </>
                            )}
                            <label className="inline-flex min-h-[30px] cursor-pointer items-center gap-1 rounded border border-cyan-400/50 bg-cyan-500/15 px-2 font-mono text-[10px] font-bold text-cyan-100 hover:bg-cyan-500/25">
                              <Upload className="h-3 w-3" />
                              <span>{card ? 'Replace' : 'Upload'}</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="sr-only"
                                onChange={(e) => {
                                  const file = e.target.files?.[0] ?? null;
                                  void handleDirectUploadReward(itemId, file);
                                  e.target.value = '';
                                }}
                              />
                            </label>
                            {card && (
                              <button
                                type="button"
                                onClick={() => void handleClearRewardSlot(itemId)}
                                title={`Remove #${itemId}`}
                                className="inline-flex min-h-[30px] items-center gap-0.5 rounded border border-rose-500/45 bg-rose-500/10 px-2 font-mono text-[10px] font-bold text-rose-200 hover:bg-rose-500/25"
                              >
                                <X className="h-3 w-3" />
                                <span>Remove</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Searchable Physical Toy Stash Checklist */}
                <div className="border-t border-slate-800 pt-4 space-y-3">
                  <div>
                    <h5 className="font-display text-xs font-bold uppercase tracking-wider text-cyan-200">
                      Physical Toy Stash Checklist (
                      {Object.values(box2.rewards).filter((r) => r.inPhysicalStash).length} In Stash)
                    </h5>
                    <p className="text-[11px] text-slate-400">
                      Check physical toys owned in your drawer. Random rolls pick ONLY from checked
                      toys in active tiers.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative min-w-[180px] flex-1">
                      <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                      <input
                        type="text"
                        value={stashSearch}
                        onChange={(e) => setStashSearch(e.target.value)}
                        placeholder="Search #001, pizza, Rare, filename..."
                        className="min-h-[36px] w-full rounded-lg border border-slate-700 bg-slate-900 pr-3 pl-8 text-xs text-slate-100 placeholder:text-slate-600 outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {(
                        [
                          { id: 'all', label: 'All' },
                          { id: 'stash', label: 'In Stash' },
                          { id: 'unearned', label: 'Unearned' },
                          { id: 'unlocked', label: 'Decrypted' },
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playUiClick();
                            setStashFilter(f.id);
                          }}
                          className={`min-h-[34px] rounded-lg border px-2.5 font-mono text-[10px] font-semibold ${
                            stashFilter === f.id
                              ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                              : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {box2RewardCount > 0 && (
                    <div className="max-h-64 space-y-1.5 overflow-y-auto pr-1">
                      {filteredStashRewards.map((card) => (
                        <div
                          key={card.itemId}
                          className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border p-2 text-xs ${
                            card.unlocked
                              ? 'border-emerald-400/35 bg-emerald-950/15'
                              : card.queuedNextDrop
                              ? 'border-amber-400/50 bg-amber-950/20'
                              : 'border-slate-800 bg-slate-900/75'
                          }`}
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-2.5">
                            <img
                              src={card.dataUrl}
                              alt={card.title}
                              className="h-8 w-14 shrink-0 rounded border border-slate-700 object-cover"
                            />
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-slate-100">
                                <span className="font-mono text-cyan-300">#{card.itemId}</span>{' '}
                                {card.title}
                              </p>
                              <p className="truncate font-mono text-[10px] text-slate-400">
                                {card.originalFileName || card.fileName} · Pg {card.pageNumber} ·{' '}
                                {card.rarity}
                                {card.unlocked ? ' · DECRYPTED' : ''}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-slate-700 bg-slate-950 px-2 py-1 font-mono text-[10px] text-slate-200 hover:border-cyan-400/50">
                              <input
                                type="checkbox"
                                checked={card.inPhysicalStash}
                                onChange={() => void handleTogglePhysicalStash(card)}
                                className="h-3.5 w-3.5 accent-emerald-400"
                              />
                              <span>In Physical Stash</span>
                            </label>

                            {!card.unlocked && (
                              <button
                                type="button"
                                onClick={() => void handleToggleQueueNextDrop(card)}
                                className={`min-h-[28px] rounded border px-2 font-mono text-[10px] font-bold ${
                                  card.queuedNextDrop
                                    ? 'border-amber-400 bg-amber-500/25 text-amber-100'
                                    : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-amber-400/50'
                                }`}
                              >
                                {card.queuedNextDrop ? 'Queued Next' : 'Queue Next Drop'}
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              )}

              {/* BOX 2B: Collection Card Summary Pages (23 Slots: Pages 1 to 23) */}
              {(box2ActiveTab === 'all' || box2ActiveTab === 'collection_covers') && (
              <div className="rounded-xl border border-amber-400/30 bg-slate-950/70 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="font-display text-xs font-bold uppercase tracking-wider text-amber-300">
                      BOX 2B: Collection Card Summary Pages (23 Slots: Pages 1 to 23)
                    </h4>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Every file dropped here is ALWAYS stored as a Collection Page (never a Reward
                      Card!). Uses <code className="text-amber-200">pg. 1–6</code> /{' '}
                      <code className="text-amber-200">p.7–23</code> or natural filename order, with
                      1-tap Page # reassignment below.
                    </p>
                  </div>
                  <span className="font-mono text-xs font-bold text-amber-200 tabular-nums">
                    {box2CollectionCount}/23
                  </span>
                </div>

                {/* Dedicated 3-Card Row for Ledger Covers & Intro (Strictly OUTSIDE the 23 Collection Pages Grid) */}
                <div className="rounded-xl border border-cyan-500/35 bg-slate-900/75 p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                      Ledger Covers &amp; Intro Page (Separate from 23 Collection Pages)
                    </p>
                    <span className="font-mono text-[10px] text-slate-400">
                      {
                        (['ledger_front', 'ledger_intro', 'ledger_back'] as const).filter((k) =>
                          Boolean(box2.bookPages[k])
                        ).length
                      }
                      /3 Loaded
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {(
                      [
                        {
                          key: 'ledger_front' as const,
                          label: 'Ledger Front Cover',
                          hint: 'Matches "ledger" + "front"',
                        },
                        {
                          key: 'ledger_intro' as const,
                          label: 'Ledger Intro Page',
                          hint: 'Matches "ledger intro" / "inventory description"',
                        },
                        {
                          key: 'ledger_back' as const,
                          label: 'Ledger Back Cover',
                          hint: 'Matches "ledger" + "back"',
                        },
                      ] as const
                    ).map((coverSpec) => {
                      const coverDoc = box2.bookPages[coverSpec.key];
                      return (
                        <div
                          key={coverSpec.key}
                          className={`flex flex-col justify-between gap-2 rounded-lg border p-2.5 ${
                            coverDoc
                              ? 'border-emerald-400/45 bg-slate-950/85'
                              : 'border-slate-800 bg-slate-950/60'
                          }`}
                        >
                          <div className="space-y-1.5">
                            <div className="aspect-video w-full overflow-hidden rounded border border-slate-700 bg-slate-950 flex items-center justify-center">
                              {coverDoc ? (
                                <img
                                  src={coverDoc.dataUrl}
                                  alt={coverSpec.label}
                                  className="h-full w-full object-contain bg-slate-950"
                                />
                              ) : (
                                <BookOpen className="h-4 w-4 text-slate-600" />
                              )}
                            </div>
                            <p className="font-mono text-[11px] font-bold text-cyan-200 truncate">
                              {coverSpec.label}
                            </p>
                            <p
                              className="font-mono text-[9px] text-slate-400 truncate"
                              title={coverDoc?.fileName}
                            >
                              {coverDoc ? coverDoc.fileName : coverSpec.hint}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 pt-1 border-t border-slate-800/80">
                            <label className="inline-flex min-h-[28px] flex-1 cursor-pointer items-center justify-center gap-1 rounded border border-cyan-400/55 bg-cyan-500/15 px-2 font-mono text-[10px] font-bold text-cyan-100 hover:bg-cyan-500/25">
                              <Upload className="h-3 w-3" />
                              <span>{coverDoc ? 'Replace' : 'Upload'}</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="sr-only"
                                onChange={(e) => {
                                  const file = e.target.files?.[0] ?? null;
                                  void handleDirectUploadBookSlot(
                                    coverSpec.key,
                                    coverSpec.label,
                                    file
                                  );
                                  e.target.value = '';
                                }}
                              />
                            </label>
                            {coverDoc && (
                              <button
                                type="button"
                                onClick={() =>
                                  void handleClearBookSlot(coverSpec.key, coverSpec.label)
                                }
                                title={`Remove ${coverSpec.label}`}
                                className="inline-flex min-h-[28px] items-center justify-center rounded border border-rose-500/45 bg-rose-500/10 px-2 text-rose-200 hover:bg-rose-500/25"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setBox2DragOverZone('2B');
                  }}
                  onDragLeave={() => setBox2DragOverZone(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setBox2DragOverZone(null);
                    if (e.dataTransfer.files?.length && !box2Progress) {
                      void handleBox2BBatch(e.dataTransfer.files);
                    }
                  }}
                  className={`flex min-h-[92px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 text-center transition-colors ${
                    box2DragOverZone === '2B'
                      ? 'border-amber-300 bg-amber-500/15'
                      : 'border-slate-700 bg-slate-900/50 hover:border-amber-400/60'
                  }`}
                >
                  <Upload className="h-6 w-6 text-amber-300" />
                  <span className="mt-1.5 font-display text-xs font-bold uppercase tracking-wider text-slate-100">
                    Drop Your 23 Collection Card Overview Pages Here
                  </span>
                  <span className="mt-0.5 font-mono text-[10px] text-slate-400">
                    Matches prefixes like &ldquo;pg. 1...&rdquo; / &ldquo;p.7...&rdquo; or natural
                    alphanumeric order 1–23
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    className="sr-only"
                    disabled={Boolean(box2Progress)}
                    onChange={(e) => {
                      if (e.target.files?.length) void handleBox2BBatch(e.target.files);
                      e.target.value = '';
                    }}
                  />
                </label>

                <div className="grid max-h-[34rem] grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
                  {all23PageNumbers.map((pgNum) => {
                    const pageDoc = box2.collectionPages[pgNum];
                    return (
                      <div
                        key={pgNum}
                        className={`flex flex-col justify-between gap-2.5 rounded-xl border p-3 ${
                          pageDoc
                            ? 'border-emerald-400/35 bg-slate-900/80'
                            : 'border-slate-800 bg-slate-900/40'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="aspect-video w-full overflow-hidden rounded-lg border border-slate-700/80 bg-slate-950 flex items-center justify-center">
                            {pageDoc ? (
                              <img
                                src={pageDoc.dataUrl}
                                alt={`Collection Page ${pgNum}`}
                                className="h-full w-full object-contain bg-slate-950"
                              />
                            ) : (
                              <span className="font-mono text-xs font-bold text-slate-500">
                                PG {pgNum}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-mono text-xs font-bold text-amber-200">
                                Page {pgNum}
                              </p>
                              <span
                                className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold ${
                                  pageDoc
                                    ? 'bg-emerald-500/20 text-emerald-200'
                                    : 'bg-slate-800 text-slate-400'
                                }`}
                              >
                                {pageDoc ? 'LOADED' : 'EMPTY'}
                              </span>
                            </div>
                            <p
                              className="mt-0.5 truncate font-mono text-[10px] text-slate-400"
                              title={pageDoc?.fileName}
                            >
                              {pageDoc ? pageDoc.fileName : 'Awaiting page upload'}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-1.5 border-t border-slate-800/80 pt-2">
                          {pageDoc && (
                            <div className="flex flex-wrap gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  void handleMoveCollectionToBookCover(
                                    pgNum,
                                    pageDoc,
                                    'ledger_front',
                                    'Ledger Front Cover'
                                  )
                                }
                                className="inline-flex min-h-[24px] items-center rounded border border-amber-400/50 bg-amber-500/15 px-1.5 font-mono text-[9px] font-bold text-amber-100 hover:bg-amber-500/25"
                              >
                                [ Move to Front Cover ]
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  void handleMoveCollectionToBookCover(
                                    pgNum,
                                    pageDoc,
                                    'ledger_intro',
                                    'Ledger Intro Page'
                                  )
                                }
                                className="inline-flex min-h-[24px] items-center rounded border border-amber-400/50 bg-amber-500/15 px-1.5 font-mono text-[9px] font-bold text-amber-100 hover:bg-amber-500/25"
                              >
                                [ Move to Intro ]
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  void handleMoveCollectionToBookCover(
                                    pgNum,
                                    pageDoc,
                                    'ledger_back',
                                    'Ledger Back Cover'
                                  )
                                }
                                className="inline-flex min-h-[24px] items-center rounded border border-amber-400/50 bg-amber-500/15 px-1.5 font-mono text-[9px] font-bold text-amber-100 hover:bg-amber-500/25"
                              >
                                [ Move to Back Cover ]
                              </button>
                            </div>
                          )}

                          <div className="flex flex-wrap items-center gap-1.5">
                            {pageDoc && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => void handleMoveCollectionToReward(pgNum, pageDoc)}
                                  title="Move this image to Box 2A Rewards"
                                  className="inline-flex min-h-[28px] items-center gap-1 rounded border border-cyan-400/55 bg-cyan-500/15 px-2 font-mono text-[10px] font-bold text-cyan-100 hover:bg-cyan-500/25"
                                >
                                  <ArrowLeft className="h-3 w-3" />
                                  <span>To Rewards</span>
                                </button>
                                <select
                                  aria-label={`Reassign Page ${pgNum} slot`}
                                  value={pgNum}
                                  onChange={(e) =>
                                    void handleReassignCollectionPage(pgNum, Number(e.target.value))
                                  }
                                  className="min-h-[28px] rounded border border-slate-700 bg-slate-950 px-1.5 font-mono text-[10px] text-amber-200"
                                >
                                  {all23PageNumbers.map((opt) => (
                                    <option key={opt} value={opt}>
                                      Pg {opt}
                                    </option>
                                  ))}
                                </select>
                              </>
                            )}
                            <label className="inline-flex min-h-[28px] flex-1 cursor-pointer items-center justify-center gap-1 rounded border border-cyan-400/50 bg-cyan-500/15 px-2 font-mono text-[10px] font-bold text-cyan-100 hover:bg-cyan-500/25">
                              <Upload className="h-3 w-3" />
                              <span>{pageDoc ? 'Replace' : 'Upload'}</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="sr-only"
                                onChange={(e) => {
                                  const file = e.target.files?.[0] ?? null;
                                  void handleDirectUploadCollectionPage(pgNum, file);
                                  e.target.value = '';
                                }}
                              />
                            </label>
                            {pageDoc && (
                              <button
                                type="button"
                                onClick={() => void handleClearCollectionPage(pgNum)}
                                title={`Remove Page ${pgNum}`}
                                className="inline-flex min-h-[28px] items-center justify-center rounded border border-rose-500/45 bg-rose-500/10 px-2 font-mono text-[10px] font-bold text-rose-200 hover:bg-rose-500/25"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              )}

              {/* BOX 2C: Compendium Covers, Checklist & Capsule Pod */}
              {(box2ActiveTab === 'all' || box2ActiveTab === 'collection_covers') && (
              <div className="rounded-xl border border-emerald-400/30 bg-slate-950/70 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="font-display text-xs font-bold uppercase tracking-wider text-emerald-300">
                      BOX 2C: Compendium Covers, Checklist PDF &amp; Pod
                    </h4>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Drop Compendium covers, Capsule Pod graphic &amp; Checklist PDF here (Ledger Front/Intro/Back live cleanly at the top of Box 2B above).
                    </p>
                  </div>
                  <span className="font-mono text-xs font-bold text-emerald-200 tabular-nums">
                    {box2Book8Count}/8
                  </span>
                </div>

                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setBox2DragOverZone('2C');
                  }}
                  onDragLeave={() => setBox2DragOverZone(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setBox2DragOverZone(null);
                    if (e.dataTransfer.files?.length && !box2Progress) {
                      void handleBox2CBatch(e.dataTransfer.files);
                    }
                  }}
                  className={`flex min-h-[84px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-3.5 text-center transition-colors ${
                    box2DragOverZone === '2C'
                      ? 'border-emerald-300 bg-emerald-500/15'
                      : 'border-slate-700 bg-slate-900/50 hover:border-emerald-400/60'
                  }`}
                >
                  <Upload className="h-5 w-5 text-emerald-300" />
                  <span className="mt-1 font-display text-xs font-bold uppercase tracking-wider text-slate-100">
                    Batch Drop Covers, Intros, Pod &amp; Checklist PDF Here
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/*,application/pdf"
                    className="sr-only"
                    disabled={Boolean(box2Progress)}
                    onChange={(e) => {
                      if (e.target.files?.length) void handleBox2CBatch(e.target.files);
                      e.target.value = '';
                    }}
                  />
                </label>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {BOOK_8_CARDS.filter(
                    (c) =>
                      c.key !== 'ledger_front' &&
                      c.key !== 'ledger_intro' &&
                      c.key !== 'ledger_back'
                  ).map((cardSpec) => {
                    const isChecklist = cardSpec.key === 'checklist_pdf';
                    const docItem = isChecklist
                      ? box2ChecklistDoc
                      : box2.bookPages[cardSpec.key];
                    return (
                      <div
                        key={cardSpec.key}
                        className={`flex items-center justify-between gap-2 rounded-lg border p-2.5 ${
                          docItem
                            ? 'border-emerald-400/40 bg-slate-900/80'
                            : 'border-slate-800 bg-slate-900/40'
                        }`}
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-2.5">
                          <div className="flex h-10 w-16 shrink-0 items-center justify-center overflow-hidden rounded border border-slate-700 bg-black">
                            {docItem && docItem.mimeType.startsWith('image/') ? (
                              <img
                                src={docItem.dataUrl}
                                alt={cardSpec.label}
                                className="h-full w-full object-cover"
                              />
                            ) : isChecklist ? (
                              <FileText
                                className={`h-4 w-4 ${
                                  docItem ? 'text-cyan-300' : 'text-slate-600'
                                }`}
                              />
                            ) : (
                              <BookOpen className="h-4 w-4 text-slate-600" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-slate-100">
                              {cardSpec.label}
                            </p>
                            <p
                              className="truncate font-mono text-[10px] text-slate-400"
                              title={docItem?.fileName}
                            >
                              {docItem ? docItem.fileName : cardSpec.hint}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <label className="inline-flex min-h-[30px] cursor-pointer items-center gap-1 rounded border border-cyan-400/50 bg-cyan-500/15 px-2 font-mono text-[10px] font-bold text-cyan-100 hover:bg-cyan-500/25">
                            <Upload className="h-3 w-3" />
                            <span>{docItem ? 'Replace' : 'Upload'}</span>
                            <input
                              type="file"
                              accept={cardSpec.acceptPdf ? 'image/*,application/pdf' : 'image/*'}
                              className="sr-only"
                              onChange={(e) => {
                                const file = e.target.files?.[0] ?? null;
                                void handleDirectUploadBookSlot(
                                  cardSpec.key,
                                  cardSpec.label,
                                  file
                                );
                                e.target.value = '';
                              }}
                            />
                          </label>
                          {docItem && (
                            <button
                              type="button"
                              onClick={() =>
                                void handleClearBookSlot(cardSpec.key, cardSpec.label)
                              }
                              aria-label={`Clear ${cardSpec.label}`}
                              className="flex min-h-[30px] items-center justify-center rounded border border-rose-500/45 bg-rose-500/10 px-1.5 text-rose-200 hover:bg-rose-500/25"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              )}

              {/* BOX 2D: Creature Dossiers (Unlimited Zone Fauna + 2 Endgame-Locked Zypurium) */}
              {(box2ActiveTab === 'all' || box2ActiveTab === 'creatures') && (
              <div className="rounded-xl border border-teal-400/30 bg-slate-950/70 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="font-display text-xs font-bold uppercase tracking-wider text-teal-300">
                      BOX 2D: Creature Dossiers (Unlimited Zone Fauna + 2 Zypurium)
                    </h4>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Dedicated dropzone for all Zone Fauna (Zones 1–10) plus both Zypurium
                      finale dossier pages and ACT 24/CLT 82 minted species.
                    </p>
                  </div>
                  <span className="font-mono text-xs font-bold text-teal-200 tabular-nums">
                    {box2CreatureCount} Loaded
                  </span>
                </div>

                {/* Unified ACT 24/CLT 82 Unlock & Decoupled End-of-Program Mastery Switch */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <label className="flex items-center justify-between gap-3 rounded-lg border border-amber-400/35 bg-amber-950/20 px-3.5 py-2.5 text-xs text-amber-200 cursor-pointer">
                    <div>
                      <span className="font-bold uppercase tracking-wider">
                        ACT 24/CLT 82 Unlock
                      </span>
                      <p className="text-[11px] text-amber-200/80">
                        Unlocks Aurelian Archipelago beacon, Creature Creation Lab &amp; Initial Zypurium desk note inside the Research Station.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={draft.act24Unlocked}
                      onChange={(e) => {
                        const nextVal = e.target.checked;
                        soundEngine.playUiClick();
                        setDraft((d) => ({
                          ...d,
                          act24Unlocked: nextVal,
                          allowAiImageGeneration: nextVal ? true : d.allowAiImageGeneration,
                        }));
                        void onSaveConfig(
                          nextVal
                            ? { act24Unlocked: true, allowAiImageGeneration: true }
                            : { act24Unlocked: false }
                        );
                      }}
                      className="h-5 w-5 shrink-0 accent-amber-400"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-3 rounded-lg border border-emerald-400/35 bg-emerald-950/20 px-3.5 py-2.5 text-xs text-emerald-200 cursor-pointer">
                    <div>
                      <span className="font-bold uppercase tracking-wider">
                        End of Program: 100% Goals Achieved (Luminous Vault Grand Finale)
                      </span>
                      <p className="text-[11px] text-emerald-200/80">
                        Unlocks Final Zypurium &amp; S.S. Horizon Return inside Field Compendium + Closing Ceremony Transmission 09.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(draft.programMasteryComplete || draft.finaleUnlocked)}
                      onChange={(e) => {
                        const nextVal = e.target.checked;
                        soundEngine.playUiClick();
                        setDraft((d) => ({
                          ...d,
                          programMasteryComplete: nextVal,
                          finaleUnlocked: nextVal,
                          act24GrandFinaleUnlocked: nextVal,
                        }));
                        void onSaveConfig({
                          programMasteryComplete: nextVal,
                          finaleUnlocked: nextVal,
                          act24GrandFinaleUnlocked: nextVal,
                        });
                      }}
                      className="h-5 w-5 shrink-0 accent-emerald-400"
                    />
                  </label>
                </div>

                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setBox2DragOverZone('2D');
                  }}
                  onDragLeave={() => setBox2DragOverZone(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setBox2DragOverZone(null);
                    if (e.dataTransfer.files?.length && !box2Progress) {
                      void handleBox2DBatch(e.dataTransfer.files);
                    }
                  }}
                  className={`flex min-h-[92px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 text-center transition-colors ${
                    box2DragOverZone === '2D'
                      ? 'border-teal-300 bg-teal-500/15'
                      : 'border-slate-700 bg-slate-900/50 hover:border-teal-400/60'
                  }`}
                >
                  <Upload className="h-6 w-6 text-teal-300" />
                  <span className="mt-1.5 font-display text-xs font-bold uppercase tracking-wider text-slate-100">
                    Drop Creature Dossier Images Here (Unlimited Zone Fauna + 2 Zypurium)
                  </span>
                  <span className="mt-0.5 font-mono text-[10px] text-slate-400">
                    Auto-sorts Zones 1–10 and distinguishes Zypurium Initial vs. Final S.S. Horizon
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    className="sr-only"
                    disabled={Boolean(box2Progress)}
                    onChange={(e) => {
                      if (e.target.files?.length) void handleBox2DBatch(e.target.files);
                      e.target.value = '';
                    }}
                  />
                </label>

                {/* Zones 1-10 Fauna Grid */}
                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {CREATURE_ZONES_10.map((zone) => {
                    const zoneCreatures = Object.values(box2.creatures)
                      .filter((c) => !c.isSpoilerZypurium && c.zoneNumber === zone.zoneNumber)
                      .sort((a, b) => a.creatureName.localeCompare(b.creatureName));
                    return (
                      <div
                        key={zone.zoneKey}
                        className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-teal-200">
                              {zone.label}
                            </span>
                            {zone.isEndgameLocked && (
                              <span className="inline-flex items-center gap-1 rounded border border-amber-400/35 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[9px] text-amber-200">
                                <Lock className="h-2.5 w-2.5" />
                                <span>Endgame Zone</span>
                              </span>
                            )}
                            <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                              ({zoneCreatures.length} loaded)
                            </span>
                          </div>
                          <label className="inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded border border-cyan-400/50 bg-cyan-500/15 px-2 font-mono text-[10px] font-bold text-cyan-100 hover:bg-cyan-500/25">
                            <Upload className="h-3 w-3" />
                            <span>Add Creature</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="sr-only"
                              onChange={(e) => {
                                const file = e.target.files?.[0] ?? null;
                                void handleDirectUploadZoneCreature(
                                  zone.zoneKey,
                                  zone.zoneNumber,
                                  file
                                );
                                e.target.value = '';
                              }}
                            />
                          </label>
                        </div>

                        {zoneCreatures.length > 0 && (
                          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                            {zoneCreatures.map((c) => (
                              <div
                                key={c.slug}
                                className="flex items-center justify-between gap-2 rounded-md border border-slate-800 bg-slate-950/80 p-2"
                              >
                                <div className="flex min-w-0 flex-1 items-center gap-2">
                                  <img
                                    src={c.dataUrl}
                                    alt={c.creatureName}
                                    className="h-8 w-14 shrink-0 rounded border border-slate-700 object-cover"
                                  />
                                  <div className="min-w-0">
                                    <p className="truncate text-[11px] font-semibold text-slate-100">
                                      {c.creatureName}
                                    </p>
                                    <p
                                      className="truncate font-mono text-[10px] text-slate-400"
                                      title={c.fileName}
                                    >
                                      {c.fileName}
                                    </p>
                                  </div>
                                </div>
                                {c.lockedNoRevision ? (
                                  <span
                                    title="Permanently sealed (No Revisions)"
                                    className="inline-flex items-center gap-1 rounded border border-amber-400/50 bg-amber-500/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-200 shrink-0"
                                  >
                                    <Lock className="h-2.5 w-2.5" />
                                    <span>Sealed</span>
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void handleClearCreatureSlot(c.slug, c.creatureName)
                                    }
                                    aria-label={`Clear ${c.creatureName}`}
                                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-rose-500/40 bg-rose-500/10 text-rose-200 hover:bg-rose-500/25"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Explicit 2 Zypurium Slots (Strictly Locked Until Program Finale) */}
                <div className="border-t border-slate-800 pt-3 space-y-2">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-300">
                    Endgame-Locked Zypurium Dossier Pages (Slots 21 &amp; 22)
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {ZYPURIUM_SLOTS.map((zSlot) => {
                      const cDoc = box2.creatures[zSlot.slug];
                      const isStageUnlocked =
                        zSlot.slug === 'zypurium_initial'
                          ? hasReachedAcademicTarget(draft)
                          : Boolean(draft.programMasteryComplete || draft.finaleUnlocked);
                      return (
                        <div
                          key={zSlot.slug}
                          className={`flex flex-col justify-between gap-2 rounded-lg border p-3 ${
                            cDoc
                              ? 'border-amber-400/45 bg-amber-950/20'
                              : 'border-slate-800 bg-slate-900/50'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <span
                                className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold ${
                                  isStageUnlocked
                                    ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                                    : 'border-rose-400/50 bg-rose-500/15 text-rose-200'
                                }`}
                              >
                                <Lock className="h-2.5 w-2.5" />
                                <span>
                                  {zSlot.slug === 'zypurium_initial'
                                    ? isStageUnlocked
                                      ? 'ACT 24/CLT 82 UNLOCKED (RESEARCH BENCH)'
                                      : '[ LOCKED UNTIL ACT 24/CLT 82 ]'
                                    : isStageUnlocked
                                      ? 'PROGRAM MASTERY UNLOCKED'
                                      : '[ LOCKED UNTIL 100% PROGRAM MASTERY ]'}
                                </span>
                              </span>
                              <p className="mt-1.5 text-xs font-semibold text-slate-100">
                                {zSlot.label}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            <div className="flex min-w-0 flex-1 items-center gap-2">
                              <div className="flex h-10 w-16 shrink-0 items-center justify-center overflow-hidden rounded border border-slate-700 bg-black">
                                {cDoc ? (
                                  <img
                                    src={cDoc.dataUrl}
                                    alt={zSlot.defaultName}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <Lock className="h-4 w-4 text-slate-600" />
                                )}
                              </div>
                              <p
                                className="truncate font-mono text-[10px] text-slate-400"
                                title={cDoc?.fileName}
                              >
                                {cDoc ? cDoc.fileName : zSlot.hint}
                              </p>
                            </div>

                            <div className="flex shrink-0 items-center gap-1">
                              <label className="inline-flex min-h-[30px] cursor-pointer items-center gap-1 rounded border border-cyan-400/50 bg-cyan-500/15 px-2 font-mono text-[10px] font-bold text-cyan-100 hover:bg-cyan-500/25">
                                <Upload className="h-3 w-3" />
                                <span>{cDoc ? 'Replace' : 'Upload'}</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="sr-only"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0] ?? null;
                                    void handleDirectUploadZypurium(
                                      zSlot.slug,
                                      zSlot.defaultName,
                                      file
                                    );
                                    e.target.value = '';
                                  }}
                                />
                              </label>
                              {cDoc && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleClearCreatureSlot(zSlot.slug, zSlot.defaultName)
                                  }
                                  aria-label={`Clear ${zSlot.defaultName}`}
                                  className="flex min-h-[30px] items-center justify-center rounded border border-rose-500/45 bg-rose-500/10 px-1.5 text-rose-200 hover:bg-rose-500/25"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
              )}

              {/* BOX 2E: SUBTERRANEAN RELICS (#S01–#S18) & BOOK 3 VAULT */}
              {(box2ActiveTab === 'all' || box2ActiveTab === 'relics') && (
              <div className="rounded-xl border border-amber-400/35 bg-slate-950/75 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="font-display text-xs font-bold uppercase tracking-wider text-amber-300">
                      BOX 2E · Subterranean Relics &amp; Vault Book (#S01–#S18 + Covers)
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      Upload custom 16:9 photos for Book 3 covers &amp; Relics #S01–#S18 (or use built-in obsidian plates). Clicking &ldquo;Subterranean Relic &amp; Artifact Vault&rdquo; opens Book 3 directly.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        onOpenDatabankSandbox?.('relics', 'pages');
                      }}
                      className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-amber-400/65 bg-amber-500/20 px-3 font-mono text-[10px] font-bold text-amber-100 hover:bg-amber-500/30"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>Preview Book 3: Relic Vault</span>
                    </button>
                    <span className="font-mono text-xs font-bold text-amber-200 tabular-nums">
                      {(shipState.unlockedRelics ?? []).length}/18 RECOVERED · {box2RelicUploadCount}/21 ARTWORK
                    </span>
                  </div>
                </div>

                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setBox2DragOverZone('2E');
                  }}
                  onDragLeave={() => setBox2DragOverZone(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setBox2DragOverZone(null);
                    if (e.dataTransfer.files?.length && !box2Progress) {
                      void handleBox2EBatch(e.dataTransfer.files);
                    }
                  }}
                  className={`flex min-h-[84px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 text-center transition-colors ${
                    box2DragOverZone === '2E'
                      ? 'border-amber-300 bg-amber-500/15'
                      : 'border-slate-700 bg-slate-900/50 hover:border-amber-400/60'
                  }`}
                >
                  <Upload className="h-5 w-5 text-amber-300" />
                  <span className="mt-1 font-display text-xs font-bold uppercase tracking-wider text-slate-100">
                    Drop Relic Vault Covers &amp; Specimen Artwork (#S01–#S18)
                  </span>
                  <span className="mt-0.5 font-mono text-[10px] text-slate-400">
                    Matches filenames containing #S01–#S18, relic name, or &ldquo;Vault Cover / Intro / Back Cover&rdquo;
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    className="sr-only"
                    disabled={Boolean(box2Progress)}
                    onChange={(e) => {
                      if (e.target.files?.length) void handleBox2EBatch(e.target.files);
                      e.target.value = '';
                    }}
                  />
                </label>

                {/* Book 3 Covers (vault_cover, vault_intro, vault_back_cover) */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {RELIC_BOOK_COVER_SLOTS.map((cSlot) => {
                    const doc = resolveVaultBookPage(box2.bookPages, cSlot.key);
                    return (
                      <div
                        key={cSlot.key}
                        className="flex flex-col justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/80 p-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="h-10 w-16 shrink-0 overflow-hidden rounded border border-slate-700 bg-slate-950 flex items-center justify-center">
                            {doc ? (
                              <img src={doc.dataUrl} alt={cSlot.label} className="h-full w-full object-cover" />
                            ) : (
                              <BookOpen className="h-4 w-4 text-amber-400/70" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-mono text-[11px] font-bold text-slate-100">
                              {cSlot.label}
                            </p>
                            <p className="truncate font-mono text-[10px] text-slate-400">
                              {doc ? doc.fileName : 'Built-in obsidian plate'}
                            </p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center justify-between gap-1 pt-1 border-t border-slate-800/70">
                          <label className="inline-flex min-h-[28px] flex-1 cursor-pointer items-center justify-center gap-1 rounded border border-amber-400/50 bg-amber-500/15 px-2 font-mono text-[10px] font-bold text-amber-100 hover:bg-amber-500/25">
                            <Upload className="h-3 w-3" />
                            <span>{doc ? 'Replace' : 'Upload'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="sr-only"
                              onChange={(e) => {
                                const file = e.target.files?.[0] ?? null;
                                void handleDirectUploadRelicSlot(cSlot.key, cSlot.label, file);
                                e.target.value = '';
                              }}
                            />
                          </label>
                          {doc && (
                            <button
                              type="button"
                              onClick={() => void handleClearBookSlot(doc.slotKey, cSlot.label)}
                              aria-label={`Clear ${cSlot.label}`}
                              className="flex min-h-[28px] items-center justify-center rounded border border-rose-500/45 bg-rose-500/10 px-1.5 text-rose-200 hover:bg-rose-500/25"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* 18 Relics Grid */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 max-h-96 overflow-y-auto pr-1">
                  {SUBTERRANEAN_RELICS.map((relic) => {
                    const customDoc = box2.bookPages[relic.bookSlotKey];
                    const isUnlocked = (shipState.unlockedRelics ?? []).includes(relic.id);
                    return (
                      <div
                        key={relic.id}
                        className={`rounded-lg border p-2.5 space-y-2 ${
                          isUnlocked
                            ? 'border-amber-400/45 bg-amber-950/15'
                            : 'border-slate-800 bg-slate-900/75'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="h-12 w-16 shrink-0 overflow-hidden rounded border border-slate-700 bg-slate-950">
                            {customDoc ? (
                              <img
                                src={customDoc.dataUrl}
                                alt={relic.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <SubterraneanRelicSvg relic={relic} />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-mono text-[10px] font-bold text-amber-300">
                              {relic.code} · {relic.zoneTitle}
                            </p>
                            <p className="truncate text-xs font-semibold text-slate-100">
                              {relic.name}
                            </p>
                            <p className="truncate font-mono text-[9px] text-slate-400">
                              {relic.category} · {relic.depthLabel}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-1.5">
                          <div className="flex items-center gap-1">
                            <label className="inline-flex min-h-[26px] cursor-pointer items-center gap-1 rounded border border-cyan-400/45 bg-cyan-500/15 px-2 font-mono text-[9px] font-bold text-cyan-100 hover:bg-cyan-500/25">
                              <Upload className="h-2.5 w-2.5" />
                              <span>{customDoc ? 'Replace' : 'Art'}</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="sr-only"
                                onChange={(e) => {
                                  const f = e.target.files?.[0] ?? null;
                                  void handleDirectUploadRelicSlot(
                                    relic.bookSlotKey,
                                    `${relic.code} ${relic.name}`,
                                    f
                                  );
                                  e.target.value = '';
                                }}
                              />
                            </label>
                            {customDoc && (
                              <button
                                type="button"
                                onClick={() =>
                                  void handleClearBookSlot(
                                    relic.bookSlotKey,
                                    `${relic.code} ${relic.name}`
                                  )
                                }
                                aria-label={`Clear ${relic.code} artwork`}
                                className="flex min-h-[26px] items-center justify-center rounded border border-rose-500/45 bg-rose-500/10 px-1.5 text-rose-200 hover:bg-rose-500/25"
                              >
                                <X className="h-2.5 w-2.5" />
                              </button>
                            )}
                          </div>

                          {onToggleRelicUnlocked && (
                            <button
                              type="button"
                              onClick={() => {
                                soundEngine.playUiClick();
                                void onToggleRelicUnlocked(relic.id);
                              }}
                              className={`min-h-[26px] rounded border px-2 font-mono text-[9px] font-bold uppercase ${
                                isUnlocked
                                  ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                                  : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-amber-400/50'
                              }`}
                            >
                              {isUnlocked ? 'Recovered ✓' : 'Unlock'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              )}

              {/* BOX 2F: SUIT & SHIP UPGRADES ARTWORK (12 SLOTS: suit_1..6, ship_1..6) */}
              {(box2ActiveTab === 'all' || box2ActiveTab === 'upgrades') && (
              <div className="rounded-xl border border-cyan-400/35 bg-slate-950/75 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="font-display text-xs font-bold uppercase tracking-wider text-cyan-300">
                      BOX 2F · Suit &amp; Ship Upgrades (12 Scenes: suit_1..6 &amp; ship_1..6)
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      Locked blueprints always render as clean cyan wireframes; earned upgrades display your uploaded full-bleed 16:9 underwater scenes.
                    </p>
                  </div>
                  <span className="font-mono text-xs font-bold text-cyan-200 tabular-nums">
                    {box2UpgradeUploadCount}/12 SCENES UPLOADED
                  </span>
                </div>

                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    setBox2DragOverZone('2F');
                  }}
                  onDragLeave={() => setBox2DragOverZone(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setBox2DragOverZone(null);
                    if (e.dataTransfer.files?.length && !box2Progress) {
                      void handleBox2FBatch(e.dataTransfer.files);
                    }
                  }}
                  className={`flex min-h-[84px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 text-center transition-colors ${
                    box2DragOverZone === '2F'
                      ? 'border-cyan-300 bg-cyan-500/15'
                      : 'border-slate-700 bg-slate-900/50 hover:border-cyan-400/60'
                  }`}
                >
                  <Upload className="h-5 w-5 text-cyan-300" />
                  <span className="mt-1 font-display text-xs font-bold uppercase tracking-wider text-slate-100">
                    Drop 16:9 Exo-Suit &amp; S.S. Horizon Upgrade Scenes (Suit 1–6, Ship 1–6)
                  </span>
                  <span className="mt-0.5 font-mono text-[10px] text-slate-400">
                    Matches filenames starting with &ldquo;Suit 1–6&rdquo;, &ldquo;Ship 1–6&rdquo;, or blueprint name
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    className="sr-only"
                    disabled={Boolean(box2Progress)}
                    onChange={(e) => {
                      if (e.target.files?.length) void handleBox2FBatch(e.target.files);
                      e.target.value = '';
                    }}
                  />
                </label>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 max-h-96 overflow-y-auto pr-1">
                  {UPGRADE_VISUAL_SLOTS.map((uSlot) => {
                    const customDoc = box2.bookPages[uSlot.slotKey];
                    const bp = SUIT_AND_SHIP_BLUEPRINTS.find((b) => b.id === uSlot.upgradeId);
                    return (
                      <div
                        key={uSlot.slotKey}
                        className="flex flex-col justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/75 p-2.5"
                      >
                        <div className="space-y-1.5">
                          <div className="aspect-video w-full overflow-hidden rounded border border-slate-700 bg-[#050c18]">
                            {customDoc ? (
                              <img
                                src={customDoc.dataUrl}
                                alt={uSlot.name}
                                className="w-full aspect-video object-cover opacity-100"
                              />
                            ) : bp ? (
                              <HologramSchematicSvg kind={bp.svgKind} unlocked={false} />
                            ) : null}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-mono text-[10px] font-bold text-cyan-300">
                              {uSlot.code} · {uSlot.slotKey}
                            </p>
                            <p className="truncate text-xs font-semibold text-slate-100">
                              {uSlot.name}
                            </p>
                            <p className="truncate font-mono text-[9px] text-slate-400">
                              {customDoc ? customDoc.fileName : 'Cyan wireframe (upload 16:9 scene above)'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 border-t border-slate-800/80 pt-1.5">
                          <label className="inline-flex min-h-[26px] flex-1 cursor-pointer items-center justify-center gap-1 rounded border border-cyan-400/50 bg-cyan-500/15 px-2 font-mono text-[9px] font-bold text-cyan-100 hover:bg-cyan-500/25">
                            <Upload className="h-2.5 w-2.5" />
                            <span>Upload / Replace 16:9 Image</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="sr-only"
                              onChange={(e) => {
                                const f = e.target.files?.[0] ?? null;
                                void handleDirectUploadUpgradeSlot(
                                  uSlot.slotKey,
                                  `${uSlot.code} ${uSlot.name}`,
                                  f
                                );
                                e.target.value = '';
                              }}
                            />
                          </label>
                          {customDoc && (
                            <button
                              type="button"
                              onClick={() =>
                                void handleClearBookSlot(
                                  uSlot.slotKey,
                                  `${uSlot.code} ${uSlot.name}`
                                )
                              }
                              aria-label={`Clear ${uSlot.code} artwork`}
                              className="flex min-h-[26px] items-center justify-center rounded border border-rose-500/45 bg-rose-500/10 px-1.5 text-rose-200 hover:bg-rose-500/25"
                            >
                              <X className="h-2.5 w-2.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              )}
            </section>

            {/* Insignia Crop Fine-Tuner */}
            <section className="rounded-xl border border-cyan-400/25 bg-slate-900/75 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-cyan-300">
                  <Crosshair className="h-4 w-4" />
                  <span>Insignia Crop Fine-Tuner</span>
                </div>
                <span className="font-mono text-[10px] text-slate-400">
                  {Object.keys(previewCroppedInsignias).length}/{INSIGNIA_BADGE_SPECS.length} CROPPED
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-400">
                Auto-crops circular PNG emblems from your uploaded Template &amp; Divider sheets.
                Tap any badge below to switch source or nudge X / Y / Zoom in 2 seconds, then click{' '}
                <strong className="text-cyan-200">Save Calibration</strong>.
              </p>

              {/* Side-by-side Circular Badge Preview Row */}
              <div className="flex flex-wrap gap-2.5">
                {INSIGNIA_BADGE_SPECS.map((spec) => {
                  const png = previewCroppedInsignias[spec.id];
                  const isSel = selectedBadgeId === spec.id;
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        setSelectedBadgeId(spec.id);
                      }}
                      title={spec.label}
                      className={`group relative flex flex-col items-center gap-1 rounded-xl border p-2 transition-all ${
                        isSel
                          ? 'border-cyan-400 bg-cyan-500/15 shadow-[0_0_12px_rgba(0,240,255,0.2)]'
                          : 'border-slate-800 bg-slate-950/75 hover:border-slate-600'
                      }`}
                    >
                      <div className="relative h-11 w-11 overflow-hidden rounded-full border border-cyan-400/40 bg-slate-900 flex items-center justify-center">
                        {png ? (
                          <img
                            src={png}
                            alt={spec.label}
                            className="h-full w-full rounded-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="h-4 w-4 text-slate-600" />
                        )}
                      </div>
                      <span className="max-w-[68px] truncate font-mono text-[9px] text-slate-300">
                        {spec.label.replace(/^\d+\.\s*/, '')}
                      </span>
                      {spec.isLockedZone && (
                        <Lock className="absolute top-1.5 right-1.5 h-2.5 w-2.5 text-amber-300/90" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Active Badge Crop Controls */}
              {(() => {
                const activeSpec =
                  INSIGNIA_BADGE_SPECS.find((s) => s.id === selectedBadgeId) ??
                  INSIGNIA_BADGE_SPECS[0];
                const crop =
                  draft.insigniaCrops[activeSpec.id] ?? DEFAULT_INSIGNIA_CROPS[activeSpec.id];
                const activePng = previewCroppedInsignias[activeSpec.id];

                const updateCrop = (patch: Partial<typeof crop>) => {
                  setDraft((d) => ({
                    ...d,
                    insigniaCrops: {
                      ...d.insigniaCrops,
                      [activeSpec.id]: {
                        ...(d.insigniaCrops[activeSpec.id] ?? DEFAULT_INSIGNIA_CROPS[activeSpec.id]),
                        ...patch,
                      },
                    },
                  }));
                };

                const switchSource = (nextSrc: InsigniaCropSource) => {
                  soundEngine.playUiClick();
                  updateCrop(getDefaultCropForBadge(activeSpec.id, nextSrc));
                };

                return (
                  <div className="rounded-xl border border-slate-800 bg-slate-950/85 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-cyan-400/60 bg-slate-900 flex items-center justify-center">
                          {activePng ? (
                            <img
                              src={activePng}
                              alt={activeSpec.label}
                              className="h-full w-full rounded-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="h-5 w-5 text-slate-600" />
                          )}
                        </div>
                        <div>
                          <p className="font-display text-xs font-bold uppercase tracking-wider text-slate-100">
                            {activeSpec.label}
                          </p>
                          <p className="font-mono text-[10px] text-slate-400">
                            X: {crop.xPct.toFixed(1)}% · Y: {crop.yPct.toFixed(1)}% · Radius:{' '}
                            {crop.radiusPct.toFixed(1)}%
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => switchSource('divider')}
                          className={`rounded-lg border px-2.5 py-1.5 font-mono text-[10px] font-semibold ${
                            crop.source === 'divider'
                              ? 'border-cyan-400 bg-cyan-500/25 text-cyan-100'
                              : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          Divider Center
                        </button>
                        {activeSpec.hasTemplate && (
                          <button
                            type="button"
                            onClick={() => switchSource('template')}
                            className={`rounded-lg border px-2.5 py-1.5 font-mono text-[10px] font-semibold ${
                              crop.source === 'template'
                                ? 'border-cyan-400 bg-cyan-500/25 text-cyan-100'
                                : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            Template Bottom-Left
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playUiClick();
                            updateCrop(DEFAULT_INSIGNIA_CROPS[activeSpec.id]);
                          }}
                          className="rounded-lg border border-slate-700 px-2.5 py-1.5 font-mono text-[10px] text-slate-400 hover:text-cyan-200"
                        >
                          Reset Default
                        </button>
                      </div>
                    </div>

                    {/* Direct 1:1 Square Insignia Upload & Auto-Match Status */}
                    {(() => {
                      const directKey = getDirectInsigniaSlotKey(activeSpec.id);
                      const hasDirect = Boolean(vaultAssets[directKey]);
                      const hasOverride = Boolean(vaultAssets[getInsigniaOverrideSlotKey(activeSpec.id)]);
                      return (
                        <>
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-cyan-500/25 bg-slate-900/65 px-3 py-2">
                            <div className="text-[11px] font-mono text-slate-300">
                              {hasDirect ? (
                                <span className="text-emerald-300 font-semibold">
                                  &check; Direct 1:1 Insignia Loaded (Crop Sliders Bypassed)
                                </span>
                              ) : hasOverride ? (
                                <span className="text-emerald-300 font-semibold">
                                  &check; Direct 1:1 Square Insignia Override Active
                                </span>
                              ) : (
                                <span>
                                  Auto-crop active (or drop/upload a 1:1 *Insignia* image to bypass sliders)
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              <label className="inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-2.5 py-1 font-mono text-[10px] font-bold text-cyan-100 hover:bg-cyan-500/30">
                                {insigniaUploading ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <Upload className="h-3 w-3" />
                                )}
                                <span>Upload 1:1 Square Insignia</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  disabled={insigniaUploading}
                                  className="sr-only"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0] ?? null;
                                    void handleUploadDirectSquareInsignia(
                                      directKey,
                                      activeSpec.label,
                                      file
                                    );
                                    e.target.value = '';
                                  }}
                                />
                              </label>
                              {hasDirect && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleClearDirectSquareInsignia(
                                      directKey,
                                      activeSpec.label
                                    )
                                  }
                                  className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-rose-500/45 bg-rose-500/15 px-2.5 py-1 font-mono text-[10px] text-rose-200 hover:bg-rose-500/25"
                                >
                                  Clear Direct 1:1
                                </button>
                              )}
                              {hasOverride && (
                                <button
                                  type="button"
                                  onClick={() => void handleClearSquareInsigniaOverride(activeSpec.id)}
                                  className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-rose-500/45 bg-rose-500/15 px-2.5 py-1 font-mono text-[10px] text-rose-200 hover:bg-rose-500/25"
                                >
                                  Clear Override
                                </button>
                              )}
                            </div>
                          </div>

                          <div
                            className={`grid grid-cols-1 gap-3 sm:grid-cols-3 transition-opacity ${
                              hasDirect || hasOverride ? 'opacity-45 pointer-events-none' : ''
                            }`}
                          >
                            <div>
                              <div className="flex justify-between font-mono text-[10px] text-slate-300">
                                <span>Center X</span>
                                <span>{crop.xPct.toFixed(1)}%</span>
                              </div>
                              <input
                                type="range"
                                min={2}
                                max={98}
                                step={0.5}
                                disabled={hasDirect || hasOverride}
                                value={crop.xPct}
                                onChange={(e) => updateCrop({ xPct: Number(e.target.value) })}
                                className="mt-1 w-full accent-cyan-400"
                              />
                            </div>
                            <div>
                              <div className="flex justify-between font-mono text-[10px] text-slate-300">
                                <span>Center Y</span>
                                <span>{crop.yPct.toFixed(1)}%</span>
                              </div>
                              <input
                                type="range"
                                min={2}
                                max={98}
                                step={0.5}
                                disabled={hasDirect || hasOverride}
                                value={crop.yPct}
                                onChange={(e) => updateCrop({ yPct: Number(e.target.value) })}
                                className="mt-1 w-full accent-cyan-400"
                              />
                            </div>
                            <div>
                              <div className="flex justify-between font-mono text-[10px] text-slate-300">
                                <span>Zoom (Radius)</span>
                                <span>{crop.radiusPct.toFixed(1)}%</span>
                              </div>
                              <input
                                type="range"
                                min={3}
                                max={30}
                                step={0.5}
                                disabled={hasDirect || hasOverride}
                                value={crop.radiusPct}
                                onChange={(e) => updateCrop({ radiusPct: Number(e.target.value) })}
                                className="mt-1 w-full accent-cyan-400"
                              />
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                );
              })()}
            </section>

            {/* Cloud-Synced Bulk Importer for Aurelia Blue Image Links.txt */}
            <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <div className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-cyan-300">
                <Link2 className="h-4 w-4" />
                <span>Cloud-Synced Drive Links Importer (Optional)</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Or paste <code className="text-cyan-200">Aurelia Blue Image Links.txt</code> to sync
                Google Drive File IDs. Batch-dropped images above automatically sync via Firestore.
              </p>

              <textarea
                rows={3}
                value={bulkLinksText}
                onChange={(e) => setBulkLinksText(e.target.value)}
                placeholder={
                  'Aurelia Blue Map.png - https://drive.google.com/file/d/...\nS.S. Horizon Insignia.png - https://drive.google.com/file/d/...'
                }
                className="mt-3 w-full rounded-lg border border-slate-700 bg-slate-950 p-3 font-mono text-[11px] text-slate-100 placeholder:text-slate-600 outline-none focus:border-cyan-400"
              />

              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={saving || !bulkLinksText.trim()}
                  onClick={() => void handleBulkDriveImport()}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-4 py-2 text-xs font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/30 disabled:opacity-50"
                >
                  <Link2 className="h-3.5 w-3.5" />
                  <span>Parse &amp; Cloud-Sync Drive Links</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleClearDriveLinks()}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:border-rose-500/50 hover:text-rose-200"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear Drive Links</span>
                </button>
              </div>

              {bulkImportMsg && (
                <p className="mt-2.5 font-mono text-[11px] text-teal-300">{bulkImportMsg}</p>
              )}
            </section>

            {/* Visual Canon Assets (Cloud Drive + IndexedDB Override Uploader) */}
            <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-cyan-300">
                  <ImageIcon className="h-4 w-4" />
                  <span>Visual Canon Assets (Drive Sync + Local Upload)</span>
                </div>
                {assetStatusMsg && (
                  <span className="font-mono text-[11px] text-emerald-300">{assetStatusMsg}</span>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Displays cloud-synced Google Drive artwork or local PNG/JPG IndexedDB overrides (local
                uploads take priority without hitting Firestore 1MB limits).
              </p>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {VISUAL_ASSET_SLOTS.map((slot) => {
                  const localSrc = assets[slot.key];
                  const driveId = draft.driveImageIds[slot.key];
                  return (
                    <div
                      key={slot.key}
                      className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-950/80 p-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-md border border-slate-700 bg-slate-900 flex items-center justify-center">
                          <CanonImage
                            overrideSrc={localSrc}
                            driveFileId={driveId}
                            alt={slot.label}
                            className="h-full w-full object-cover"
                            fallback={<ImageIcon className="h-4 w-4 text-slate-600" />}
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-100">
                            {slot.label}
                          </p>
                          <p className="font-mono text-[10px] text-slate-400">
                            {localSrc
                              ? 'Local Upload Override'
                              : driveId
                              ? 'Cloud Drive Synced'
                              : 'Unlinked'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <label className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-md border border-cyan-400/50 bg-cyan-500/15 px-2.5 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25">
                          <Upload className="h-3 w-3" />
                          <span>Upload</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={(e) => {
                              const file = e.target.files?.[0] ?? null;
                              void handleAssetUpload(slot.key, slot.label, file);
                              e.target.value = '';
                            }}
                          />
                        </label>
                        {localSrc && (
                          <button
                            type="button"
                            onClick={() => void handleAssetDelete(slot.key, slot.label)}
                            aria-label={`Clear local upload for ${slot.label}`}
                            className="flex min-h-[34px] min-w-[34px] items-center justify-center rounded-md border border-slate-700 text-slate-400 hover:border-rose-500/50 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Map Hotspot Alignment Nudge Controls */}
            <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-cyan-300">
                  <Crosshair className="h-4 w-4" />
                  <span>Map Hotspot Alignment Nudge Controls</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setDraft((d) => ({ ...d, mapHotspotOffsets: DEFAULT_HOTSPOT_OFFSETS }));
                  }}
                  className="font-mono text-[11px] text-slate-400 hover:text-cyan-300"
                >
                  Reset All Offsets
                </button>
              </div>

              <label className="flex items-center justify-between gap-4 text-xs text-slate-200">
                <span>Show Hotspot Alignment Guides on Aurelia Blue Map</span>
                <input
                  type="checkbox"
                  checked={draft.showHotspotGuides}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, showHotspotGuides: e.target.checked }))
                  }
                  className="h-5 w-5 accent-cyan-400"
                />
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 items-center">
                <div>
                  <label className="block text-xs text-slate-300">Target Map Hotspot</label>
                  <select
                    value={selectedHotspot}
                    onChange={(e) => setSelectedHotspot(e.target.value as SectorId)}
                    className="mt-1 w-full min-h-[40px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-xs text-slate-100"
                  >
                    <option value="horizon">S.S. HORIZON (37.5%, 21.5%)</option>
                    <option value="glowfinLagoon">GLOWFIN LAGOON (43.2%, 29.0%)</option>
                    <option value="verdantShoals">VERDANT SHOALS (59.3%, 34.0%)</option>
                    <option value="crystalReef">CRYSTAL REEF (56.5%, 44.5%)</option>
                    <option value="tidecallersSanctum">TIDECALLER&apos;S SANCTUM (53.6%, 55.2%)</option>
                    <option value="shipyardSector">SHIPYARD SECTOR (49.6%, 74.8%)</option>
                    <option value="liminalLabyrinth">LIMINAL LABYRINTH (60.2%, 86.2%)</option>
                    {draft.abyssalVisible && (
                      <option value="abyssalFrontier">ABYSSAL FRONTIER (41.6%, 57.8%)</option>
                    )}
                  </select>
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 font-mono text-xs">
                  <div className="flex items-center justify-between text-slate-300">
                    <span>
                      Pos:{' '}
                      {(
                        SECTOR_META[selectedHotspot].xPct +
                        (draft.mapHotspotOffsets[selectedHotspot]?.dx ?? 0)
                      ).toFixed(1)}
                      % /{' '}
                      {(
                        SECTOR_META[selectedHotspot].yPct +
                        (draft.mapHotspotOffsets[selectedHotspot]?.dy ?? 0)
                      ).toFixed(1)}
                      %
                    </span>
                    <Compass className="h-3.5 w-3.5 text-cyan-400" />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleNudgeHotspot('dx', -0.5)}
                      className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-200 hover:border-cyan-400/60"
                    >
                      X -0.5%
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNudgeHotspot('dx', 0.5)}
                      className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-200 hover:border-cyan-400/60"
                    >
                      X +0.5%
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNudgeHotspot('dy', -0.5)}
                      className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-200 hover:border-cyan-400/60"
                    >
                      Y -0.5%
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNudgeHotspot('dy', 0.5)}
                      className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-200 hover:border-cyan-400/60"
                    >
                      Y +0.5%
                    </button>
                  </div>
                </div>
              </div>

              {/* Archipelago Beacon Pin Position Calibrator */}
              {(() => {
                const pinPos = draft.archipelagoPinPos ?? DEFAULT_ARCHIPELAGO_PIN_POS;
                const mapPreviewSrc =
                  vaultAssets.map_surface_both ||
                  vaultAssets.map_surface_archipelago ||
                  vaultAssets.aurelia_map_act24 ||
                  vaultAssets.map_stage_2_abyssal ||
                  vaultAssets.map_day_one ||
                  vaultAssets.aurelia_blue_map ||
                  assets.aureliaMap;
                const updatePin = (nextX: number, nextY: number) => {
                  const clampedX = Math.max(0, Math.min(100, Math.round(nextX * 10) / 10));
                  const clampedY = Math.max(0, Math.min(100, Math.round(nextY * 10) / 10));
                  setDraft((d) => ({
                    ...d,
                    archipelagoPinPos: { xPct: clampedX, yPct: clampedY },
                  }));
                };
                return (
                  <div className="border-t border-slate-800 pt-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs font-bold uppercase tracking-wider text-amber-300">
                          Archipelago Beacon Pin Position (ACT 24/CLT 82 Island Overlay)
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Click anywhere on the ACT 24/CLT 82 map preview or use nudge buttons to position the golden island pin ({pinPos.xPct.toFixed(1)}%, {pinPos.yPct.toFixed(1)}%).
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playUiClick();
                          updatePin(
                            DEFAULT_ARCHIPELAGO_PIN_POS.xPct,
                            DEFAULT_ARCHIPELAGO_PIN_POS.yPct
                          );
                        }}
                        className="rounded border border-slate-700 px-2.5 py-1 font-mono text-[10px] text-slate-300 hover:border-amber-400/60 hover:text-amber-200"
                      >
                        Reset Archipelago Pin ({DEFAULT_ARCHIPELAGO_PIN_POS.xPct}%,{' '}
                        {DEFAULT_ARCHIPELAGO_PIN_POS.yPct}%)
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-3 items-start">
                      <div
                        onClick={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          const xPct = ((e.clientX - rect.left) / rect.width) * 100;
                          const yPct = ((e.clientY - rect.top) / rect.height) * 100;
                          soundEngine.playMapBlip();
                          updatePin(xPct, yPct);
                        }}
                        className="md:col-span-2 relative w-full aspect-video cursor-crosshair overflow-hidden rounded-lg border border-amber-400/40 bg-slate-950 select-none"
                        title="Click map to place Archipelago pin"
                      >
                        {mapPreviewSrc ? (
                          <img
                            src={mapPreviewSrc}
                            alt="Act 24 Archipelago Calibration Preview"
                            className="w-full h-full object-fill block"
                            draggable={false}
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center font-mono text-xs text-slate-500">
                            Upload Surface Map 1 or Surface Map 2 in Box 1 to preview
                          </div>
                        )}
                        <div
                          style={{
                            left: `${pinPos.xPct}%`,
                            top: `${pinPos.yPct}%`,
                          }}
                          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                        >
                          <div className="h-6 w-6 rounded-full border-2 border-amber-300 bg-amber-400/25 shadow-[0_0_14px_rgba(251,191,36,0.9)] flex items-center justify-center">
                            <span className="h-2 w-2 rounded-full bg-amber-200" />
                          </div>
                        </div>
                      </div>

                      <div className="rounded-lg border border-slate-800 bg-slate-950/85 p-3 font-mono text-xs space-y-2">
                        <p className="text-amber-200 font-bold">
                          Pin: {pinPos.xPct.toFixed(1)}% / {pinPos.yPct.toFixed(1)}%
                        </p>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => updatePin(pinPos.xPct - 0.5, pinPos.yPct)}
                            className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-200 hover:border-amber-400/60"
                          >
                            X -0.5%
                          </button>
                          <button
                            type="button"
                            onClick={() => updatePin(pinPos.xPct + 0.5, pinPos.yPct)}
                            className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-200 hover:border-amber-400/60"
                          >
                            X +0.5%
                          </button>
                          <button
                            type="button"
                            onClick={() => updatePin(pinPos.xPct, pinPos.yPct - 0.5)}
                            className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-200 hover:border-amber-400/60"
                          >
                            Y -0.5%
                          </button>
                          <button
                            type="button"
                            onClick={() => updatePin(pinPos.xPct, pinPos.yPct + 0.5)}
                            className="rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-200 hover:border-amber-400/60"
                          >
                            Y +0.5%
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </section>

            {/* Day One Launch, Streak & Master Audio Volume Calibration */}
            <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <div className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-cyan-300">
                <RotateCcw className="h-4 w-4" />
                <span>Launch, Streak &amp; Ship Audio Calibration</span>
              </div>

              <div className="mt-4 space-y-3">
                <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-200">
                      <Volume2 className="h-4 w-4 text-cyan-300" />
                      <span>Master Output Gain ({Math.round(masterVolume * 100)}%)</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => soundEngine.playBootChime()}
                      className="rounded border border-cyan-400/50 bg-cyan-500/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
                    >
                      Test Boot Chime
                    </button>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round(masterVolume * 100)}
                    onChange={(e) => onChangeVolume(Number(e.target.value) / 100)}
                    className="mt-2 w-full accent-cyan-400"
                  />
                </div>

                {/* Quota Saver Vault Mode Status & Toggle */}
                <div className="rounded-lg border border-emerald-400/30 bg-slate-950/80 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-slate-100">
                          Blue Voice Vault &amp; Cache Mode
                        </span>
                        <span className="rounded border border-cyan-400/40 bg-cyan-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-200 tabular-nums">
                          {VAULT_SCRIPT_COUNT} Vault Scripts Loaded
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-snug text-slate-400">
                        Routes greetings, routine steps, confirmations, and mode switches through static non-repeating scripts so speakAsBlue reuses permanently cached audio without background page-reload TTS.
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-pressed={quotaSaverVaultMode}
                      onClick={() => {
                        soundEngine.playUiClick();
                        const next = !quotaSaverVaultMode;
                        setQuotaSaverVaultMode(next);
                        setQuotaSaverVaultModeState(next);
                      }}
                      className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[11px] font-bold transition-colors ${
                        quotaSaverVaultMode
                          ? 'border-emerald-400/65 bg-emerald-500/20 text-emerald-100 hover:bg-emerald-500/30'
                          : 'border-slate-600 bg-slate-900 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <span>
                        Quota Saver Vault Mode: {quotaSaverVaultMode ? 'ON' : 'OFF'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Blue's Voice Selector (Blue 1 .. Blue 12 with Preview & Select / Lock) */}
                <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-200">
                      Blue&apos;s Voice (Blue 1 – Blue 12)
                    </span>
                    <span className="font-mono text-[11px] text-cyan-300">
                      Active: {selectedBlueVoice} (1.0x Gemini 3.8 Studio Audio)
                    </span>
                  </div>

                  {/* Live Diagnostic Status Line */}
                  {(() => {
                    const activeDiag = liveTtsStatus ?? ttsDiagnostic;
                    return (
                      <div
                        aria-live="polite"
                        className={`flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2 font-mono text-[11px] ${
                          activeDiag === null
                            ? 'border-slate-800 bg-slate-900/80 text-slate-300'
                            : activeDiag.ok
                            ? 'border-emerald-400/45 bg-emerald-950/30 text-emerald-200'
                            : 'border-rose-400/50 bg-rose-950/35 text-rose-200'
                        }`}
                      >
                        <span className="break-words">
                          {activeDiag
                            ? activeDiag.label
                            : `Ready: gemini-3.8-flash-tts — ${selectedBlueVoice} (${activeGeminiVoice})`}
                        </span>
                        {activeDiag && (
                          <span className="shrink-0 text-[10px] opacity-75">
                            {activeDiag.updatedAt}
                          </span>
                        )}
                      </div>
                    );
                  })()}

                  <div className="grid max-h-[420px] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                    {GEMINI_MALE_VOICES.map((voice) => {
                      const active = activeGeminiVoice === voice.name;
                      const isPreviewing = previewingBlueVoice === voice.name;
                      return (
                        <div
                          key={voice.name}
                          className={`flex flex-col justify-between gap-2.5 rounded-lg border px-3 py-2.5 transition-colors ${
                            active
                              ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100 shadow-[0_0_12px_rgba(0,240,255,0.2)]'
                              : 'border-slate-700 bg-slate-900 text-slate-300'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-slate-100">
                              <span>{voice.displayName}</span>
                              {voice.isDefault && (
                                <span className="rounded border border-cyan-400/40 bg-cyan-500/15 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-cyan-200">
                                  Default
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-[11px] leading-snug text-slate-400">
                              {voice.description}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={async () => {
                                await soundEngine.resumeAudioContext();
                                if (isPreviewing) {
                                  stopBlueVoice();
                                  setPreviewingBlueVoice(null);
                                  return;
                                }
                                stopBlueVoice();
                                setPreviewingBlueVoice(voice.name);
                                try {
                                  await previewBlueVoiceOption(voice.name, voice.testLine, {
                                    duckTransmissionSfx: false,
                                  });
                                } finally {
                                  setPreviewingBlueVoice((cur) => (cur === voice.name ? null : cur));
                                }
                              }}
                              className={`inline-flex min-h-[34px] flex-1 items-center justify-center gap-1 rounded-md border px-2.5 py-1 font-mono text-[11px] font-bold transition-colors ${
                                isPreviewing
                                  ? 'border-amber-300/80 bg-amber-500/20 text-amber-100'
                                  : 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25'
                              }`}
                            >
                              <span>{isPreviewing ? '■ Stop' : '▶ Preview'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                soundEngine.playUiClick();
                                void soundEngine.resumeAudioContext();
                                soundEngine.setVoiceSpeed(1);
                                setDraft((d) => ({
                                  ...d,
                                  selectedVoice: voice.name,
                                  selectedVoiceSpeed: 1,
                                }));
                                void setSelectedBlueVoice(voice.name);
                              }}
                              className={`inline-flex min-h-[34px] flex-1 items-center justify-center gap-1 rounded-md border px-2.5 py-1 font-mono text-[11px] font-bold transition-colors ${
                                active
                                  ? 'border-cyan-300/80 bg-cyan-500/30 text-white'
                                  : 'border-teal-400/50 bg-teal-500/15 text-teal-200 hover:bg-teal-500/25'
                              }`}
                            >
                              <span>{active ? '✓ Locked' : 'Select / Lock'}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 🎭 Comedy, Show, Movie & Meme Soundclips Uploader & Soundboard */}
                <div className="rounded-lg border border-amber-400/30 bg-slate-950/85 p-4 space-y-3.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <h4 className="font-display text-xs sm:text-sm font-bold tracking-wide text-amber-200">
                        🎭 Comedy, Show, Movie &amp; Meme Soundclips
                      </h4>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Stored locally in IndexedDB (&lsquo;horizon_comedy_clips&rsquo;). Trailing ALL-CAPS category names in filenames (e.g. &ldquo;... - yummy - FOOD CELEBRATIONS.mp3&rdquo;) auto-assign multiple categories cleanly.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <span className="rounded border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-200 tabular-nums">
                        {comedyClips.length} {comedyClips.length === 1 ? 'Clip' : 'Clips'} Ready
                      </span>

                      {confirmWipeAllClips ? (
                        <div className="flex items-center gap-1.5 rounded-md border border-rose-500/60 bg-rose-950/70 px-2 py-1">
                          <span className="font-mono text-[10px] font-semibold text-rose-200">
                            Wipe all?
                          </span>
                          <button
                            type="button"
                            onClick={async () => {
                              await clearAllComedyClips();
                              setComedyClips([]);
                              setPlayingComedyClipId(null);
                              setOpenCategoryPickerKey(null);
                              setConfirmWipeAllClips(false);
                              setComedyCategoryFilter('all');
                              setComedyBoardStatus('Removed all sound clips from local IndexedDB.');
                            }}
                            className="rounded bg-rose-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white hover:bg-rose-500"
                          >
                            Yes
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmWipeAllClips(false)}
                            className="rounded border border-slate-600 px-2 py-0.5 font-mono text-[10px] text-slate-300 hover:bg-slate-800"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={comedyClips.length === 0}
                          onClick={() => setConfirmWipeAllClips(true)}
                          className="inline-flex items-center gap-1 rounded-md border border-rose-500/45 bg-rose-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-rose-200 hover:bg-rose-500/25 disabled:opacity-40"
                        >
                          <span>🗑️ Remove All Sound Clips</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* View Mode Toggle + 28-Category Filter Pills (+ Unsorted if count > 0) */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800/80 bg-slate-900/60 px-2.5 py-1.5">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      View Mode
                    </span>
                    <div className="inline-flex rounded-md border border-slate-700 bg-slate-950 p-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setComedyViewMode('grouped');
                          setComedyCategoryFilter('all');
                        }}
                        className={`rounded px-2.5 py-1 font-mono text-[10px] font-semibold transition-colors ${
                          comedyViewMode === 'grouped' && comedyCategoryFilter === 'all'
                            ? 'bg-amber-500/25 text-amber-100 border border-amber-300/60'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        📁 Grouped by Category Folders
                      </button>
                      <button
                        type="button"
                        onClick={() => setComedyViewMode('flat')}
                        className={`rounded px-2.5 py-1 font-mono text-[10px] font-semibold transition-colors ${
                          comedyViewMode === 'flat'
                            ? 'bg-amber-500/25 text-amber-100 border border-amber-300/60'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        📋 Flat List
                      </button>
                    </div>
                  </div>

                  {(() => {
                    const unsortedCount = comedyClips.filter(
                      (c) => Array.isArray(c.categories) && c.categories.includes('Unsorted')
                    ).length;

                    return (
                      <div
                        className="flex max-h-28 flex-wrap gap-1.5 overflow-y-auto pr-1"
                        role="tablist"
                        aria-label="Filter soundclips by category"
                      >
                        <button
                          type="button"
                          onClick={() => setComedyCategoryFilter('all')}
                          className={`rounded-md border px-2 py-1 font-mono text-[11px] font-semibold transition-colors ${
                            comedyCategoryFilter === 'all'
                              ? 'border-amber-300 bg-amber-500/25 text-amber-100'
                              : 'border-slate-700 bg-slate-900/80 text-slate-300 hover:border-amber-400/50'
                          }`}
                        >
                          All ({comedyClips.length})
                        </button>
                        {CANONICAL_COMEDY_CATEGORIES.map((cat) => {
                          const count = comedyClips.filter(
                            (c) => Array.isArray(c.categories) && c.categories.includes(cat.id)
                          ).length;
                          const active = comedyCategoryFilter === cat.id;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => setComedyCategoryFilter(cat.id)}
                              className={`rounded-md border px-2 py-1 font-mono text-[11px] font-semibold transition-colors ${
                                active
                                  ? 'border-amber-300 bg-amber-500/25 text-amber-100'
                                  : count > 0
                                    ? 'border-slate-600 bg-slate-900/90 text-slate-200 hover:border-amber-400/50'
                                    : 'border-slate-800 bg-slate-950/70 text-slate-500 hover:border-slate-600 hover:text-slate-300'
                              }`}
                            >
                              {cat.label} ({count})
                            </button>
                          );
                        })}
                        {unsortedCount > 0 && (
                          <button
                            type="button"
                            onClick={() => setComedyCategoryFilter('Unsorted')}
                            className={`rounded-md border px-2 py-1 font-mono text-[11px] font-semibold transition-colors ${
                              comedyCategoryFilter === 'Unsorted'
                                ? 'border-slate-300 bg-slate-700/70 text-white'
                                : 'border-slate-600 bg-slate-900 text-slate-300 hover:border-slate-400'
                            }`}
                          >
                            Unsorted ({unsortedCount})
                          </button>
                        )}
                      </div>
                    );
                  })()}

                  {/* Multi-File Drag-and-Drop Uploader */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setComedyDragOver(true);
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault();
                      setComedyDragOver(false);
                    }}
                    onDrop={async (e) => {
                      e.preventDefault();
                      setComedyDragOver(false);
                      const files = e.dataTransfer?.files;
                      if (!files || files.length === 0) return;
                      setComedyUploading(true);
                      setComedyBoardStatus(null);
                      try {
                        const updated = await saveComedyClipsBatch(files);
                        setComedyClips(updated);
                        setComedyBoardStatus(
                          `Added ${files.length} file${files.length === 1 ? '' : 's'} — ${updated.length} total clips stored.`
                        );
                      } finally {
                        setComedyUploading(false);
                      }
                    }}
                    onClick={() => comedyFileInputRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        comedyFileInputRef.current?.click();
                      }
                    }}
                    className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-4 text-center transition-colors ${
                      comedyDragOver
                        ? 'border-amber-300 bg-amber-500/15 text-amber-100'
                        : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-amber-400/60 hover:bg-slate-900'
                    }`}
                  >
                    <input
                      ref={comedyFileInputRef}
                      type="file"
                      accept="audio/*"
                      multiple
                      className="hidden"
                      onChange={async (e) => {
                        const files = e.target.files;
                        if (!files || files.length === 0) return;
                        setComedyUploading(true);
                        setComedyBoardStatus(null);
                        try {
                          const updated = await saveComedyClipsBatch(files);
                          setComedyClips(updated);
                          setComedyBoardStatus(
                            `Uploaded ${files.length} audio clip${files.length === 1 ? '' : 's'} into local soundboard.`
                          );
                        } finally {
                          setComedyUploading(false);
                          e.target.value = '';
                        }
                      }}
                    />
                    <div className="flex items-center gap-2 font-mono text-xs font-semibold text-amber-200">
                      {comedyUploading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4" />
                      )}
                      <span>
                        {comedyUploading
                          ? 'Saving audio clips to local IndexedDB...'
                          : 'Drop multiple .mp3 / .wav / .ogg / .m4a clips here, or click to batch upload'}
                      </span>
                    </div>
                    <p className="mt-1 text-[10px] text-slate-400">
                      Auto-parses &ldquo;Show - Character - Quote - CATEGORY 1 - CATEGORY 2.mp3&rdquo; (e.g. &ldquo;Three Stooges - Curly - nyuk nyuk - EMOTIONS - GENERAL HUMOR - COMPLEMENTS.mp3&rdquo;).
                    </p>
                  </div>

                  {/* Global Comedy Clip Volume Slider + Targeted Blue Setup + Clip Tester */}
                  <div className="space-y-3 rounded-lg border border-slate-800 bg-slate-900/75 p-3">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-center">
                      <div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-200">
                            Comedy Clip Volume ({Math.round(comedyClipVolume * 100)}%)
                          </span>
                          <span className="font-mono text-[10px] text-slate-400">Default 85%</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={5}
                          value={Math.round(comedyClipVolume * 100)}
                          onChange={(e) => {
                            const next = setComedyClipVolume(Number(e.target.value) / 100);
                            setComedyClipVolumeState(next);
                          }}
                          className="mt-2 w-full accent-amber-400"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="comedy-test-target"
                          className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400"
                        >
                          Test Target (Specific Clip or Category)
                        </label>
                        <select
                          id="comedy-test-target"
                          value={comedyTestTarget}
                          onChange={(e) => setComedyTestTarget(e.target.value)}
                          className="w-full rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-slate-100 outline-none focus:border-amber-400/70"
                        >
                          <option value="random_eligible">
                            🎲 Random Eligible Clip (Excludes Unsorted)
                          </option>
                          {CANONICAL_COMEDY_CATEGORIES.filter((cat) =>
                            comedyClips.some(
                              (c) => Array.isArray(c.categories) && c.categories.includes(cat.id)
                            )
                          ).map((cat) => (
                            <option key={`cat:${cat.id}`} value={`cat:${cat.id}`}>
                              Category: {cat.label}
                            </option>
                          ))}
                          {comedyClips.map((clip) => (
                            <option key={`clip:${clip.id}`} value={`clip:${clip.id}`}>
                              Clip: {clip.title} — &ldquo;{clip.exactQuoteOrSound}&rdquo;
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-400">
                        Generates a custom Blue setup line tailored to the chosen clip&apos;s categories and Exact Quote / Sound, speaks it, then plays the clip 150ms later.
                      </span>
                      <button
                        type="button"
                        disabled={testingRandomComedyClip || comedyClips.length === 0}
                        onClick={async () => {
                          if (comedyClips.length === 0) return;
                          await soundEngine.resumeAudioContext();
                          stopBlueVoice();
                          stopComedyClipAudio();
                          setPlayingComedyClipId(null);
                          setTestingRandomComedyClip(true);
                          setComedyBoardStatus(null);
                          try {
                            let chosen: ComedyClipMeta | undefined;
                            if (comedyTestTarget.startsWith('clip:')) {
                              const targetId = comedyTestTarget.slice(5);
                              chosen = comedyClips.find((c) => c.id === targetId);
                            } else if (comedyTestTarget.startsWith('cat:')) {
                              const catId = comedyTestTarget.slice(4) as ComedyClipCategory;
                              const catPool = comedyClips.filter((c) =>
                                c.categories.includes(catId)
                              );
                              if (catPool.length > 0) {
                                chosen = catPool[Math.floor(Math.random() * catPool.length)];
                              }
                            }

                            if (!chosen) {
                              const recentIds = new Set(getRecentComedyClipIds());
                              const nonUnsorted = comedyClips.filter((c) =>
                                c.categories.some((cat) => cat !== 'Unsorted')
                              );
                              const activePool = nonUnsorted.length > 0 ? nonUnsorted : comedyClips;
                              const freshPool = activePool.filter((c) => !recentIds.has(c.id));
                              const candidates = freshPool.length > 0 ? freshPool : activePool;
                              chosen = candidates[Math.floor(Math.random() * candidates.length)];
                            }

                            if (!chosen) return;

                            const activeCats = chosen.categories.filter((c) => c !== 'Unsorted');
                            const sendCats =
                              activeCats.length > 0 ? activeCats : (['General Humor'] as ComedyClipCategory[]);

                            setComedyBoardStatus(
                              `Asking Blue (${selectedBlueVoice}) for a setup tailored to "${chosen.exactQuoteOrSound}"...`
                            );

                            let setupLine = '';
                            try {
                              const data = await converseWithBlue({
                                transcript: '',
                                history: [],
                                context: {
                                  selectedTitle: draft.selectedTitle,
                                  sanctumMode: false,
                                  testTargetClip: {
                                    id: chosen.id,
                                    categories: sendCats,
                                    exactQuoteOrSound: chosen.exactQuoteOrSound,
                                    sourceTitle: chosen.sourceTitle,
                                  },
                                },
                              });
                              if (data.spokenReply && data.spokenReply.trim()) {
                                setupLine = data.spokenReply.trim();
                              }
                            } catch {
                              // Use contextual local fallback if offline
                            }

                            if (!setupLine) {
                              const primaryCat = sendCats[0];
                              if (primaryCat === 'Food') {
                                setupLine = `Checking the submarine galley for ${draft.selectedTitle}—wait until you see what is on the menu today.`;
                              } else if (
                                primaryCat === 'Celebrations' ||
                                primaryCat === 'Completion'
                              ) {
                                setupLine = `Mission locked in and telemetry looks unstoppable, ${draft.selectedTitle}!`;
                              } else if (primaryCat === 'Greetings' || primaryCat === 'Salutations') {
                                setupLine = `Bridge comms are crystal clear right now, ${draft.selectedTitle}.`;
                              } else if (primaryCat === 'Spooky') {
                                setupLine = `Wait a second, something huge just drifted past the viewport in the deep trench.`;
                              } else {
                                setupLine = `The sonar room is reporting very interesting readings today, ${draft.selectedTitle}.`;
                              }
                            }

                            setComedyBoardStatus(
                              `Blue: "${setupLine}" -> [${chosen.exactQuoteOrSound}]`
                            );
                            const voiceRes = await speakAsBlue(setupLine, {
                              duckTransmissionSfx: false,
                            });
                            if (!voiceRes.ok) {
                              setComedyBoardStatus(
                                `${voiceRes.error || 'Blue voice unavailable'} — playing "${chosen.exactQuoteOrSound}" anyway.`
                              );
                            }
                            await new Promise<void>((r) => window.setTimeout(r, 150));
                            setPlayingComedyClipId(chosen.id);
                            const played = await playComedyClipById(chosen.id, {
                              volumeOverride: comedyClipVolume,
                            });
                            if (played && activeCats.length > 0) {
                              recordPlayedComedyClip(chosen.id);
                            }
                          } finally {
                            setPlayingComedyClipId(null);
                            setTestingRandomComedyClip(false);
                          }
                        }}
                        className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-lg border border-amber-400/60 bg-amber-500/20 px-3.5 py-1.5 font-mono text-xs font-bold text-amber-100 hover:bg-amber-500/30 disabled:opacity-45"
                      >
                        {testingRandomComedyClip ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : null}
                        <span>
                          {testingRandomComedyClip
                            ? 'Playing Blue + Clip...'
                            : '🎲 Test Random Blue Joke + Clip'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {comedyBoardStatus && (
                    <p className="font-mono text-[11px] text-amber-200/90">{comedyBoardStatus}</p>
                  )}

                  {/* Filtered / Grouped Uploaded Clips List (clips appear under ALL their assigned category folders & tabs) */}
                  {(() => {
                    if (comedyClips.length === 0) {
                      return (
                        <div className="rounded-lg border border-slate-800/80 bg-slate-900/50 px-3 py-4 text-center text-xs text-slate-400">
                          No comedy, show, movie, or meme soundclips uploaded yet. Drag and drop audio files above to build Blue&apos;s soundboard.
                        </div>
                      );
                    }

                    const visibleClips =
                      comedyCategoryFilter === 'all'
                        ? comedyClips
                        : comedyClips.filter(
                            (c) =>
                              Array.isArray(c.categories) &&
                              c.categories.includes(comedyCategoryFilter)
                          );

                    if (visibleClips.length === 0 && comedyCategoryFilter !== 'all') {
                      return (
                        <div className="rounded-lg border border-slate-800/80 bg-slate-900/50 px-3 py-4 text-center text-xs text-slate-400">
                          No clips tagged with &ldquo;{getComedyCategoryLabel(comedyCategoryFilter)}&rdquo; yet. Use &ldquo;+ Category&rdquo; under All to tag clips here.
                        </div>
                      );
                    }

                    const toggleClipCategory = (
                      clip: ComedyClipMeta,
                      catId: CanonicalComedyCategoryId
                    ) => {
                      const withoutUnsorted = clip.categories.filter((c) => c !== 'Unsorted');
                      const hasCat = withoutUnsorted.includes(catId);
                      const nextList = hasCat
                        ? withoutUnsorted.filter((c) => c !== catId)
                        : [...withoutUnsorted, catId];
                      const normalized = normalizeCategoriesList(nextList);

                      setComedyClips((prev) =>
                        prev.map((c) => (c.id === clip.id ? { ...c, categories: normalized } : c))
                      );
                      void updateComedyClipMeta(clip.id, { categories: normalized });
                    };

                    const removeClipCategory = (
                      clip: ComedyClipMeta,
                      catId: ComedyClipCategory
                    ) => {
                      const nextList = clip.categories.filter((c) => c !== catId);
                      const normalized = normalizeCategoriesList(nextList);
                      setComedyClips((prev) =>
                        prev.map((c) => (c.id === clip.id ? { ...c, categories: normalized } : c))
                      );
                      void updateComedyClipMeta(clip.id, { categories: normalized });
                    };

                    const renderClipRow = (clip: ComedyClipMeta, categoryName: string) => {
                      const isClipPlaying = playingComedyClipId === clip.id;
                      const pickerKey = `${categoryName}-${clip.id}`;
                      const isPickerOpen = openCategoryPickerKey === pickerKey;
                      const rawFileLabel = clip.originalFilename || clip.fileName;

                      return (
                        <div
                          key={`${categoryName}-${clip.id}`}
                          className="rounded-lg border border-slate-800 bg-slate-900/80 p-3 space-y-2.5"
                        >
                          <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
                            <div className="flex items-center gap-2.5 min-w-0 lg:w-[270px] shrink-0">
                              <button
                                type="button"
                                aria-label={
                                  isClipPlaying ? `Stop ${clip.title}` : `Play ${clip.title}`
                                }
                                onClick={async () => {
                                  if (isClipPlaying) {
                                    stopComedyClipAudio();
                                    setPlayingComedyClipId(null);
                                    return;
                                  }
                                  stopBlueVoice();
                                  stopComedyClipAudio();
                                  setPlayingComedyClipId(clip.id);
                                  try {
                                    await playComedyClipById(clip.id, {
                                      volumeOverride: comedyClipVolume,
                                    });
                                  } finally {
                                    setPlayingComedyClipId((cur) =>
                                      cur === clip.id ? null : cur
                                    );
                                  }
                                }}
                                className={`inline-flex min-h-[34px] min-w-[40px] shrink-0 items-center justify-center rounded-md border px-2.5 py-1 font-mono text-xs font-bold transition-colors ${
                                  isClipPlaying
                                    ? 'border-amber-300 bg-amber-500/25 text-amber-100'
                                    : 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                                }`}
                              >
                                {isClipPlaying ? '■' : '▶'}
                              </button>

                              <div className="min-w-0 flex-1">
                                <div className="truncate font-mono text-xs font-semibold text-slate-100">
                                  {clip.title}
                                </div>
                                <div
                                  className="break-all font-mono text-[10px] text-slate-400"
                                  title={rawFileLabel}
                                >
                                  {rawFileLabel}
                                </div>
                              </div>
                            </div>

                            <div className="min-w-0 flex-1">
                              <label className="sr-only">
                                Exact Quote / Sound for {clip.title}
                              </label>
                              <input
                                type="text"
                                value={clip.exactQuoteOrSound}
                                aria-label={`Exact Quote / Sound for ${clip.title}`}
                                placeholder="Exact Quote / Sound"
                                onChange={(e) => {
                                  const nextQuote = e.target.value;
                                  setComedyClips((prev) =>
                                    prev.map((c) =>
                                      c.id === clip.id
                                        ? { ...c, exactQuoteOrSound: nextQuote }
                                        : c
                                    )
                                  );
                                  void updateComedyClipMeta(clip.id, {
                                    exactQuoteOrSound: nextQuote,
                                  });
                                }}
                                className="w-full rounded border border-slate-700/80 bg-slate-950/90 px-2.5 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 outline-none focus:border-amber-400/70"
                              />
                            </div>

                            <button
                              type="button"
                              aria-label={`Delete ${clip.title}`}
                              onClick={async () => {
                                if (isClipPlaying) {
                                  stopComedyClipAudio();
                                  setPlayingComedyClipId(null);
                                }
                                if (isPickerOpen) {
                                  setOpenCategoryPickerKey(null);
                                }
                                await deleteComedyClip(clip.id);
                                setComedyClips((prev) => prev.filter((c) => c.id !== clip.id));
                              }}
                              className="inline-flex min-h-[34px] min-w-[34px] shrink-0 items-center justify-center self-end lg:self-center rounded-md border border-rose-500/40 bg-rose-500/10 px-2 font-mono text-xs font-bold text-rose-200 hover:bg-rose-500/25"
                            >
                              ✕
                            </button>
                          </div>

                          {/* Active Category Pills + Multi-Checkbox Menu Trigger */}
                          <div className="relative flex flex-wrap items-center gap-1.5">
                            {clip.categories.map((catId) => (
                              <span
                                key={catId}
                                className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                                  catId === 'Unsorted'
                                    ? 'border-slate-600 bg-slate-800 text-slate-300'
                                    : 'border-amber-400/45 bg-amber-500/15 text-amber-100'
                                }`}
                              >
                                <span>{getComedyCategoryLabel(catId)}</span>
                                {catId !== 'Unsorted' && (
                                  <button
                                    type="button"
                                    aria-label={`Remove ${getComedyCategoryLabel(catId)} from ${clip.title}`}
                                    onClick={() => removeClipCategory(clip, catId)}
                                    className="ml-0.5 text-amber-300/80 hover:text-white"
                                  >
                                    ×
                                  </button>
                                )}
                              </span>
                            ))}

                            <button
                              type="button"
                              onClick={() =>
                                setOpenCategoryPickerKey((cur) =>
                                  cur === pickerKey ? null : pickerKey
                                )
                              }
                              className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold transition-colors ${
                                isPickerOpen
                                  ? 'border-cyan-300 bg-cyan-500/25 text-cyan-100'
                                  : 'border-cyan-400/40 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/20'
                              }`}
                            >
                              {isPickerOpen ? 'Done' : '+ Category'}
                            </button>

                            {isPickerOpen && (
                              <div className="mt-2 w-full rounded-lg border border-cyan-400/40 bg-slate-950/95 p-2.5 shadow-xl">
                                <div className="mb-2 flex items-center justify-between">
                                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-200">
                                    Assign Categories ({clip.title})
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setOpenCategoryPickerKey(null)}
                                    className="rounded border border-slate-700 px-2 py-0.5 font-mono text-[10px] text-slate-300 hover:bg-slate-800"
                                  >
                                    Close
                                  </button>
                                </div>
                                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-4">
                                  {CANONICAL_COMEDY_CATEGORIES.map((cat) => {
                                    const selected =
                                      Array.isArray(clip.categories) &&
                                      clip.categories.includes(cat.id);
                                    return (
                                      <label
                                        key={cat.id}
                                        className={`flex cursor-pointer items-center gap-1.5 rounded border px-2 py-1 font-mono text-[10px] font-semibold transition-colors ${
                                          selected
                                            ? 'border-amber-300 bg-amber-500/20 text-amber-100'
                                            : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-400/50'
                                        }`}
                                      >
                                        <input
                                          type="checkbox"
                                          checked={selected}
                                          onChange={() => toggleClipCategory(clip, cat.id)}
                                          className="h-3.5 w-3.5 accent-amber-400"
                                        />
                                        <span className="truncate">{cat.label}</span>
                                      </label>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    };

                    if (comedyCategoryFilter === 'all' && comedyViewMode === 'grouped') {
                      const folderList: Array<{ id: ComedyClipCategory; label: string; clips: ComedyClipMeta[] }> = [];
                      for (const cat of CANONICAL_COMEDY_CATEGORIES) {
                        const matching = comedyClips.filter(
                          (c) => Array.isArray(c.categories) && c.categories.includes(cat.id)
                        );
                        if (matching.length > 0) {
                          folderList.push({ id: cat.id, label: cat.label, clips: matching });
                        }
                      }
                      const unsortedClips = comedyClips.filter(
                        (c) => Array.isArray(c.categories) && c.categories.includes('Unsorted')
                      );
                      if (unsortedClips.length > 0) {
                        folderList.push({ id: 'Unsorted', label: 'Unsorted', clips: unsortedClips });
                      }

                      return (
                        <div className="max-h-[480px] space-y-3.5 overflow-y-auto pr-1">
                          {folderList.map((folder) => (
                            <div
                              key={`folder:${folder.id}`}
                              className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5 space-y-2"
                            >
                              <div className="flex items-center justify-between border-b border-slate-800/80 pb-1.5">
                                <span className="font-mono text-xs font-bold text-amber-200">
                                  📁 {folder.label}
                                </span>
                                <span className="rounded border border-amber-400/35 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-200 tabular-nums">
                                  {folder.clips.length} {folder.clips.length === 1 ? 'clip' : 'clips'}
                                </span>
                              </div>
                              <div className="space-y-2">
                                {folder.clips.map((clip) => renderClipRow(clip, folder.label))}
                              </div>
                            </div>
                          ))}
                        </div>
                      );
                    }

                    return (
                      <div className="max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
                        {visibleClips.map((clip) => renderClipRow(clip, String(comedyCategoryFilter)))}
                      </div>
                    );
                  })()}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    System Streak (Days)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={9999}
                    value={draft.streakDays}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        streakDays: Math.max(0, Math.min(9999, Number(e.target.value) || 0)),
                      }))
                    }
                    className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-700 bg-slate-950 px-3 font-mono text-sm text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Explorer Front-Door Code (4 Digits)
                  </label>
                  <input
                    type="text"
                    maxLength={4}
                    pattern="[0-9]{4}"
                    value={draft.explorerAccessCode}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                      setDraft((d) => ({ ...d, explorerAccessCode: val }));
                    }}
                    className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-700 bg-slate-950 px-3 font-mono text-sm text-slate-100"
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => void handleSensorDesync()}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-amber-400/40 bg-amber-500/10 px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/20"
                >
                  <span>Sensor Desync (Reset Streak to 000)</span>
                </button>

                {!confirmDayOneReset ? (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setConfirmDayOneReset(true);
                    }}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-rose-500/45 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/20"
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>Reset for Fresh Day One Launch</span>
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 rounded-lg border border-rose-500/60 bg-rose-950/50 p-2">
                    <span className="text-xs text-rose-200 px-1">
                      Clear test logs, zero zones, set streak 000 & lock spoilers?
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleFreshDayOneReset()}
                      className="min-h-[36px] rounded-md bg-rose-600 px-3 text-xs font-bold text-white hover:bg-rose-500"
                    >
                      Confirm Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDayOneReset(false)}
                      className="min-h-[36px] rounded-md border border-slate-600 px-3 text-xs text-slate-300"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
              <p className="mt-2 font-mono text-[10px] text-emerald-300/80">
                ✓ Resetting preserves all permanently cached $0 Blue Voice Vault audio (pure_v7_*) and uploaded Comedy Soundboard clips in IndexedDB.
              </p>
            </section>

            {/* Zone Sliders, Precision Override Inputs & Pacing Multiplier */}
            <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-cyan-300">
                  <Sliders className="h-4 w-4" />
                  <span>Zone Pacing &amp; Surface Calibration (0.0–100.0%)</span>
                </div>
              </div>

              {/* Zone Pacing Multiplier */}
              <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200">Zone Pacing Multiplier</span>
                  <span className="font-mono text-[11px] text-cyan-300">
                    Active: {draft.zonePacingMultiplier}x
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {(
                    [
                      { value: 0.5, label: '0.5x Slower' },
                      { value: 1, label: '1.0x Standard Senior-Year Pace' },
                      { value: 1.5, label: '1.5x Faster' },
                    ] as Array<{ value: ZonePacingMultiplier; label: string }>
                  ).map((opt) => {
                    const active = (draft.zonePacingMultiplier ?? 1) === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          soundEngine.playUiClick();
                          setDraft((d) => ({ ...d, zonePacingMultiplier: opt.value }));
                        }}
                        className={`min-h-[38px] rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold transition-colors ${
                          active
                            ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                            : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-4">
                {SURFACE_ZONES.map((z) => (
                  <div key={z.key}>
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="font-mono text-slate-200">{z.label}</span>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          step={0.1}
                          value={Number(draft.zones[z.key].toFixed(2))}
                          aria-label={`${z.label} percentage override`}
                          onChange={(e) => {
                            const raw = parseFloat(e.target.value);
                            const clamped = Number.isFinite(raw)
                              ? Math.max(0, Math.min(100, Math.round(raw * 100) / 100))
                              : 0;
                            setDraft((d) => ({
                              ...d,
                              zones: { ...d.zones, [z.key]: clamped },
                            }));
                          }}
                          className="w-20 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-right font-mono text-xs font-bold text-cyan-300 tabular-nums"
                        />
                        <span className="font-mono text-xs text-slate-400">%</span>
                      </div>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={0.1}
                      value={draft.zones[z.key]}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          zones: { ...d.zones, [z.key]: Number(e.target.value) },
                        }))
                      }
                      className="mt-1.5 w-full accent-cyan-400"
                    />
                  </div>
                ))}

                <div className="border-t border-slate-800 pt-4">
                  <label className="flex items-center justify-between gap-3 text-xs font-medium text-rose-300">
                    <span>Reveal Zone 7: ABYSSAL FRONTIER (Deep Crimson)</span>
                    <input
                      type="checkbox"
                      checked={draft.abyssalVisible}
                      onChange={(e) =>
                        setDraft((d) => ({ ...d, abyssalVisible: e.target.checked }))
                      }
                      className="h-5 w-5 accent-rose-500"
                    />
                  </label>
                  {draft.abyssalVisible && (
                    <div className="mt-3">
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="font-mono text-rose-300">{ABYSSAL_ZONE.label}</span>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            step={0.1}
                            value={Number(draft.zones.abyssalFrontier.toFixed(2))}
                            aria-label="Abyssal Frontier percentage override"
                            onChange={(e) => {
                              const raw = parseFloat(e.target.value);
                              const clamped = Number.isFinite(raw)
                                ? Math.max(0, Math.min(100, Math.round(raw * 100) / 100))
                                : 0;
                              setDraft((d) => ({
                                ...d,
                                zones: { ...d.zones, abyssalFrontier: clamped },
                              }));
                            }}
                            className="w-20 rounded border border-rose-500/40 bg-slate-950 px-2 py-1 text-right font-mono text-xs font-bold text-rose-300 tabular-nums"
                          />
                          <span className="font-mono text-xs text-slate-400">%</span>
                        </div>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={0.1}
                        value={draft.zones.abyssalFrontier}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            zones: {
                              ...d.zones,
                              abyssalFrontier: Number(e.target.value),
                            },
                          }))
                        }
                        className="mt-1.5 w-full accent-rose-500"
                      />
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Containment, Databank Gating, Video & Scaffolding Toggles */}
            <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-cyan-300">
                Databanks, Containment & Scaffolding
              </h3>

              <label className="flex items-center justify-between gap-4 text-xs text-slate-200">
                <span>Hold Evening Capsules in Overnight Containment</span>
                <input
                  type="checkbox"
                  checked={draft.overnightContainmentEnabled}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, overnightContainmentEnabled: e.target.checked }))
                  }
                  className="h-5 w-5 accent-cyan-400"
                />
              </label>

              <label className="flex items-center justify-between gap-4 text-xs text-slate-200">
                <span>Unlock Resonance Ledger Slot</span>
                <input
                  type="checkbox"
                  checked={draft.ledgerUnlocked}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, ledgerUnlocked: e.target.checked }))
                  }
                  className="h-5 w-5 accent-cyan-400"
                />
              </label>

              <label className="flex items-center justify-between gap-4 text-xs text-slate-200">
                <span>
                  Unlock Field Compendium Milestone (Requires 7-Day Streak; currently{' '}
                  {draft.streakDays}/7 days)
                </span>
                <input
                  type="checkbox"
                  checked={draft.compendiumUnlocked && draft.streakDays >= 7}
                  disabled={draft.streakDays < 7}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      compendiumUnlocked: d.streakDays >= 7 ? e.target.checked : false,
                    }))
                  }
                  className="h-5 w-5 accent-cyan-400 disabled:opacity-40"
                />
              </label>

              {(onTogglePreviewUnlockLedger ||
                onToggleChiefEngineerPreviewCompendium ||
                onTogglePreviewUnlockRelicBook) && (
                <div className="rounded-lg border border-cyan-500/35 bg-slate-950/75 p-3 space-y-2">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                    2027 Sandbox Test Book Unlocks (Simultaneous Top Bar + Bottom Telemetry Lighting)
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {onTogglePreviewUnlockLedger && (
                      <label className="flex items-center justify-between gap-2 rounded-lg border border-cyan-500/35 bg-cyan-950/20 px-3 py-2 text-xs text-cyan-200 cursor-pointer">
                        <span>Test Unlock Ledger</span>
                        <input
                          type="checkbox"
                          checked={previewUnlockLedger}
                          onChange={(e) => onTogglePreviewUnlockLedger(e.target.checked)}
                          className="h-4 w-4 accent-cyan-400"
                        />
                      </label>
                    )}
                    {onToggleChiefEngineerPreviewCompendium && (
                      <label className="flex items-center justify-between gap-2 rounded-lg border border-emerald-500/35 bg-emerald-950/20 px-3 py-2 text-xs text-emerald-200 cursor-pointer">
                        <span>Test Unlock Compendium</span>
                        <input
                          type="checkbox"
                          checked={chiefEngineerPreviewCompendium}
                          onChange={(e) => onToggleChiefEngineerPreviewCompendium(e.target.checked)}
                          className="h-4 w-4 accent-emerald-400"
                        />
                      </label>
                    )}
                    {onTogglePreviewUnlockRelicBook && (
                      <label className="flex items-center justify-between gap-2 rounded-lg border border-amber-500/35 bg-amber-950/20 px-3 py-2 text-xs text-amber-200 cursor-pointer">
                        <span>Test Unlock Relic Book</span>
                        <input
                          type="checkbox"
                          checked={previewUnlockRelicBook}
                          onChange={(e) => onTogglePreviewUnlockRelicBook(e.target.checked)}
                          className="h-4 w-4 accent-amber-400"
                        />
                      </label>
                    )}
                  </div>
                </div>
              )}

              <label className="flex items-center justify-between gap-4 text-xs text-amber-200">
                <span>Unlock Relic Book Slot</span>
                <input
                  type="checkbox"
                  checked={draft.relicBookUnlocked}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, relicBookUnlocked: e.target.checked }))
                  }
                  className="h-5 w-5 accent-amber-400"
                />
              </label>

              <label className="flex items-center justify-between gap-4 text-xs text-amber-200">
                <span>
                  ACT 24/CLT 82 Unlock · Aurelian Archipelago, 4-Step Creature Creation Lab &amp; Research Desk Fragment
                </span>
                <input
                  type="checkbox"
                  checked={draft.act24Unlocked}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setDraft((d) => ({
                      ...d,
                      act24Unlocked: checked,
                      allowAiImageGeneration: checked ? true : d.allowAiImageGeneration,
                    }));
                  }}
                  className="h-5 w-5 accent-amber-400"
                />
              </label>

              <label className="flex items-center justify-between gap-4 text-xs text-emerald-200">
                <span>
                  End of Program: 100% Goals Achieved (Luminous Vault Grand Finale) · Reveals Zypurium Final, S.S. Horizon Return &amp; Transmission 09
                </span>
                <input
                  type="checkbox"
                  checked={Boolean(draft.programMasteryComplete || draft.finaleUnlocked)}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setDraft((d) => ({
                      ...d,
                      programMasteryComplete: checked,
                      finaleUnlocked: checked,
                      act24GrandFinaleUnlocked: checked,
                    }));
                  }}
                  className="h-5 w-5 accent-emerald-400"
                />
              </label>

              <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3 space-y-1.5">
                <label className="block text-xs font-semibold text-cyan-200">
                  Master Archivist Canva Compendium URL (Module 12 Step 4 Sync)
                </label>
                <input
                  type="url"
                  value={draft.compendiumUrl || ''}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, compendiumUrl: e.target.value }))
                  }
                  placeholder="https://www.canva.com/design/..."
                  className="w-full min-h-[38px] rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-xs text-slate-100 placeholder:text-slate-500"
                />
                <p className="text-[11px] text-slate-400">
                  Saved to cloud and surfaced on the Archipelago Research Bench &amp; Creature Lab Step 4 for 1-click Canva Compendium syncing after G:\ Drive backup.
                </p>
              </div>

              <label className="flex items-center justify-between gap-4 text-xs text-slate-200">
                <span>Show Full Artifact Names on Unearned Check-Off Sheet</span>
                <input
                  type="checkbox"
                  checked={draft.showFullChecklistNames}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, showFullChecklistNames: e.target.checked }))
                  }
                  className="h-5 w-5 accent-cyan-400"
                />
              </label>

              <label className="flex items-center justify-between gap-4 text-xs text-amber-200">
                <span>Prioritize Unowned Physical Toys on New Draws</span>
                <input
                  type="checkbox"
                  checked={draft.prioritizeUnownedToys}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, prioritizeUnownedToys: e.target.checked }))
                  }
                  className="h-5 w-5 accent-amber-400"
                />
              </label>

              <label className="flex items-center justify-between gap-4 text-xs text-slate-200">
                <span>Auto-Play Opening Video on Day One</span>
                <input
                  type="checkbox"
                  checked={draft.autoPlayOpeningVideo}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, autoPlayOpeningVideo: e.target.checked }))
                  }
                  className="h-5 w-5 accent-cyan-400"
                />
              </label>

              {/* Underground Descent & Subterranean Chamber Unlocks (Zones 8–10) */}
              <div className="border-t border-slate-800 pt-3 space-y-2.5">
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                  Underground Descent &amp; Subterranean Chambers (Zones 8–10)
                </p>
                <p className="text-[11px] text-slate-400">
                  The expandable Deep Descent button stays hidden on the Bridge until Zone 8 (Nova Gloom), Zone 9 (Lucent Geode), or Zone 10 (Luminous Vault) is unlocked, then automatically displays Subterranean Map 1, 2, or 3.
                </p>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <label className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-emerald-200 cursor-pointer">
                    <span>Zone 8 · Nova Gloom</span>
                    <input
                      type="checkbox"
                      checked={draft.novaGloomUnlocked}
                      onChange={(e) =>
                        setDraft((d) => ({ ...d, novaGloomUnlocked: e.target.checked }))
                      }
                      className="h-4 w-4 accent-emerald-400"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-purple-200 cursor-pointer">
                    <span>Zone 9 · Lucent Geode</span>
                    <input
                      type="checkbox"
                      checked={draft.lucentGeodeUnlocked}
                      onChange={(e) =>
                        setDraft((d) => ({ ...d, lucentGeodeUnlocked: e.target.checked }))
                      }
                      className="h-4 w-4 accent-purple-400"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs text-amber-200 cursor-pointer">
                    <span>Zone 10 · Luminous Vault</span>
                    <input
                      type="checkbox"
                      checked={draft.luminousVaultUnlocked}
                      onChange={(e) =>
                        setDraft((d) => ({ ...d, luminousVaultUnlocked: e.target.checked }))
                      }
                      className="h-4 w-4 accent-amber-400"
                    />
                  </label>
                </div>
              </div>

              {/* ACT & CLT Scores (Unlock Archipelago + Creature Creation Lab at ACT 24 OR CLT 82) */}
              <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="block text-xs text-amber-200">
                    ACT Score (Baseline 17 · 24+ unlocks milestone)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={36}
                    value={draft.actScore}
                    onChange={(e) => {
                      const val = Math.max(0, Math.min(36, Number(e.target.value) || 0));
                      setDraft((d) => ({
                        ...d,
                        actScore: val,
                        act24Unlocked: d.act24Unlocked || val >= 24 || d.cltScore >= 82,
                      }));
                    }}
                    className="mt-1 w-full min-h-[40px] rounded-lg border border-amber-500/40 bg-slate-950 px-3 font-mono text-xs text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-amber-200">
                    CLT Score (Baseline 57 · {draft.cltTarget ?? 82}+ unlocks milestone)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={120}
                    value={draft.cltScore}
                    onChange={(e) => {
                      const val = Math.max(0, Math.min(120, Number(e.target.value) || 0));
                      setDraft((d) => ({
                        ...d,
                        cltScore: val,
                        act24Unlocked: d.act24Unlocked || d.actScore >= 24 || val >= 82,
                      }));
                    }}
                    className="mt-1 w-full min-h-[40px] rounded-lg border border-amber-500/40 bg-slate-950 px-3 font-mono text-xs text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300">Resonance Ledger Count</label>
                  <input
                    type="number"
                    min={0}
                    max={9999}
                    value={draft.ledgerCount}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        ledgerCount: Math.max(0, Number(e.target.value) || 0),
                      }))
                    }
                    className="mt-1 w-full min-h-[40px] rounded-lg border border-slate-700 bg-slate-950 px-3 font-mono text-xs text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300">Field Compendium Count</label>
                  <input
                    type="number"
                    min={0}
                    max={9999}
                    value={draft.compendiumCount}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        compendiumCount: Math.max(0, Number(e.target.value) || 0),
                      }))
                    }
                    className="mt-1 w-full min-h-[40px] rounded-lg border border-slate-700 bg-slate-950 px-3 font-mono text-xs text-slate-100"
                  />
                </div>
              </div>

              <div className="border-t border-slate-800 pt-4 space-y-5">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-300">
                      Protocol Scaffolding Mode (Stages 0–5 · Default: Stage 1 Strict Micro-Scaffolding)
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        setDraft((d) => {
                          const baseGoals = {
                            ...buildDefaultGoalProgress(),
                            ...(d.goalProgress ?? {}),
                          };
                          const downshiftedGoals: typeof baseGoals = {};
                          Object.entries(baseGoals).forEach(([gid, entry]) => {
                            downshiftedGoals[gid] = {
                              ...entry,
                              stage: 1,
                            };
                          });
                          return {
                            ...d,
                            protocolStages: { A: 1, B: 1, C: 1, D: 1, E: 1 },
                            targetRoutineStages: {
                              shower: 1,
                              amHygiene: 1,
                              pmHygiene: 1,
                              bedroom: 1,
                              laundry: 1,
                              studying: 1,
                            },
                            goalProgress: downshiftedGoals,
                          };
                        });
                      }}
                      className="inline-flex min-h-[30px] items-center gap-1.5 rounded-lg border border-teal-400/50 bg-teal-500/15 px-2.5 font-mono text-[10px] font-bold uppercase tracking-wider text-teal-100 hover:bg-teal-500/25"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Downshift All to Stage 1</span>
                    </button>
                  </div>
                  <div className="mt-3 space-y-2">
                    {(['A', 'B', 'C', 'D', 'E'] as ProtocolId[]).map((pid) => (
                      <div
                        key={pid}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs"
                      >
                        <span className="text-slate-200">
                          {PROTOCOLS[pid].codeName}: {PROTOCOLS[pid].shortName}
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {([0, 1, 2, 3, 4, 5] as ScaffoldingStage[]).map((stg) => (
                            <button
                              key={stg}
                              type="button"
                              title={SCAFFOLDING_STAGE_META[stg].title}
                              onClick={() =>
                                setDraft((d) => {
                                  const nextProto = { ...d.protocolStages, [pid]: stg };
                                  const nextTarget = normalizeTargetRoutineStages(
                                    d.targetRoutineStages,
                                    nextProto
                                  );
                                  if (pid === 'C') nextTarget.shower = stg;
                                  if (pid === 'D') nextTarget.pmHygiene = stg;
                                  return {
                                    ...d,
                                    protocolStages: nextProto,
                                    targetRoutineStages: nextTarget,
                                  };
                                })
                              }
                              className={`rounded px-2 py-1 font-mono text-[11px] font-semibold ${
                                draft.protocolStages[pid] === stg
                                  ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/50'
                                  : 'text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              Stage {stg}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2-Counter Ladder: 6 Target Routines (Separate from System Honesty Streak) */}
                <div className="border-t border-slate-800 pt-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-cyan-200">
                        6-Routine Target Mastery Ladder (Stages 0–5 · 0/14 Passes + 3-Miss Reset)
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Independent per-routine counters. System Honesty Streak ({draft.streakDays}d) is NEVER penalized by quality misses.
                      </p>
                    </div>
                    <span className="rounded-md border border-emerald-500/40 bg-emerald-950/30 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-200">
                      🛡️ Honesty Streak: {draft.streakDays}d Locked Safe
                    </span>
                  </div>

                  {(() => {
                    const targetStages = normalizeTargetRoutineStages(
                      draft.targetRoutineStages,
                      draft.protocolStages
                    );
                    const mastery = normalizeRoutineMasteryStreaks(draft.routineMasteryStreaks);
                    const misses = normalizeRoutineMissCounters(draft.routineMissCounters);
                    return (
                      <div className="space-y-2">
                        {TARGET_ROUTINE_IDS.map((rid) => (
                          <div
                            key={rid}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs"
                          >
                            <div className="space-y-0.5">
                              <p className="font-semibold text-slate-100">
                                {TARGET_ROUTINE_LABELS[rid].label}
                              </p>
                              <p className="font-mono text-[10px] text-slate-400">
                                Mastery:{' '}
                                <span className="text-emerald-300 font-bold">
                                  {mastery[rid]}/14
                                </span>{' '}
                                · Quality Misses:{' '}
                                <span
                                  className={
                                    misses[rid] > 0 ? 'text-amber-300 font-bold' : 'text-slate-300'
                                  }
                                >
                                  {misses[rid]}/3
                                </span>
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-1">
                              {([0, 1, 2, 3, 4, 5] as ScaffoldingStage[]).map((stg) => (
                                <button
                                  key={stg}
                                  type="button"
                                  title={SCAFFOLDING_STAGE_META[stg].title}
                                  onClick={() =>
                                    setDraft((d) => {
                                      const nextTargets = normalizeTargetRoutineStages(
                                        d.targetRoutineStages,
                                        d.protocolStages
                                      );
                                      nextTargets[rid] = stg;
                                      const nextProto = { ...d.protocolStages };
                                      if (rid === 'shower') nextProto.C = stg;
                                      if (rid === 'pmHygiene') nextProto.D = stg;
                                      return {
                                        ...d,
                                        targetRoutineStages: nextTargets,
                                        protocolStages: nextProto,
                                      };
                                    })
                                  }
                                  className={`rounded px-2 py-1 font-mono text-[10px] font-semibold ${
                                    targetStages[rid] === stg
                                      ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/50'
                                      : 'text-slate-400 hover:text-slate-200'
                                  }`}
                                >
                                  S{stg}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              </div>
            </section>

            {/* Master Curriculum & Scaffolding Control (Modules 2, 5, 9, 10, 12) */}
            <section className="rounded-xl border border-cyan-400/40 bg-slate-900/75 p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-300">
                    Modules 2, 5, 9, 10 &amp; 12 · Parent Calibration Deck
                  </p>
                  <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-100">
                    Curriculum &amp; Scaffolding Control (51 Canonical Goals)
                  </h3>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSave()}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-cyan-400/70 bg-cyan-500/20 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/30 disabled:opacity-50"
                >
                  {savedFeedback ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
                  <span>{savedFeedback ? 'Saved' : 'Save Curriculum'}</span>
                </button>
              </div>

              {/* [ 🎭 AUDITION SCOTT'S LIVE ROUTINE EXPERIENCE ] — Isolated Routine Theater Simulator */}
              <div className="rounded-xl border border-emerald-400/45 bg-gradient-to-br from-slate-950/90 via-[#071b24] to-slate-950/90 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-300">
                      🎭 Audition Scott&apos;s Live Routine Experience · Isolated Sandbox
                    </p>
                    <h4 className="font-display text-sm font-bold uppercase tracking-wide text-slate-100">
                      Routine Theater Simulator (Zero Writes to Explorer Stats or Logs)
                    </h4>
                  </div>
                  <label className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono text-[10px] text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!auditionMuteAudio}
                      onChange={(e) => {
                        const playAudio = e.target.checked;
                        setAuditionMuteAudio(!playAudio);
                        if (!playAudio) {
                          stopBlueVoice();
                          stopComedyClipAudio();
                        }
                      }}
                      className="h-3.5 w-3.5 accent-emerald-400"
                    />
                    <span>Play Live Voice &amp; SFX</span>
                  </label>
                </div>

                {/* 12-Module Rules Connected Status Strip */}
                <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                  {[
                    'Sync Gate Connected',
                    '51-Goal Auto-Curve (Stages 1–5)',
                    '100% Quality Gate',
                    '20-Clip Comedy Cooldown',
                    '$0 Shuffled Vault Deck',
                    '50-Item Live Banlist',
                    'Honest Streak Lock',
                    'Sunday 3-Step Briefing',
                  ].map((pill) => (
                    <span
                      key={pill}
                      className="rounded border border-emerald-500/35 bg-emerald-950/30 px-2 py-0.5 text-emerald-200"
                    >
                      ✓ {pill}
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                      Routine Selector
                    </label>
                    <select
                      value={auditionTargetRoutine ? `target:${auditionTargetRoutine}` : auditionRoutine}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val.startsWith('target:')) {
                          const rid = val.slice(7) as TargetRoutineId;
                          setAuditionTargetRoutine(rid);
                          setAuditionStage(0);
                        } else {
                          setAuditionTargetRoutine(null);
                          setAuditionRoutine(val as ProtocolId);
                        }
                        setAuditionStepIdx(0);
                        setAuditionQualityGate(false);
                      }}
                      className="w-full min-h-[38px] rounded-lg border border-slate-700 bg-slate-900 px-2.5 font-mono text-xs text-slate-100"
                    >
                      {(['A', 'B', 'C', 'D', 'E'] as ProtocolId[]).map((pid) => (
                        <option key={pid} value={pid}>
                          {PROTOCOLS[pid].codeName}: {PROTOCOLS[pid].shortName}
                        </option>
                      ))}
                      {(['amHygiene', 'bedroom', 'laundry', 'studying'] as TargetRoutineId[]).map(
                        (rid) => (
                          <option key={`target:${rid}`} value={`target:${rid}`}>
                            Target Routine · {TARGET_ROUTINE_LABELS[rid].label}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                      Scaffolding Stage
                    </label>
                    <select
                      value={auditionStage}
                      onChange={(e) => setAuditionStage(Number(e.target.value) as ScaffoldingStage)}
                      className="w-full min-h-[38px] rounded-lg border border-slate-700 bg-slate-900 px-2.5 font-mono text-xs text-slate-100"
                    >
                      <option value={0}>Stage 0 · Full Body-Doubling Co-Pilot</option>
                      <option value={1}>Stage 1 · Strict Micro-Step</option>
                      <option value={2}>Stage 2 · Tactical Clusters &amp; Self-Cue</option>
                      <option value={3}>Stage 3 · Guided Milestone Single-Cue</option>
                      <option value={4}>Stage 4 · Independent Self-Monitor</option>
                      <option value={5}>Stage 5 · Autonomous Mastery</option>
                    </select>
                  </div>

                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={handleLaunchLiveAudition}
                      className="w-full min-h-[38px] inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-400/70 bg-emerald-500/20 px-3 font-mono text-xs font-bold uppercase tracking-wider text-emerald-100 hover:bg-emerald-500/30"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>Launch Live Audition</span>
                    </button>
                  </div>
                </div>

                {auditionAudioBadge && (
                  <div className="rounded-lg border border-slate-800 bg-slate-900/85 p-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {auditionAudioBadge.source === 'saved_vault' ? (
                        <span className="inline-flex items-center gap-1.5 rounded border border-emerald-400/50 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-200">
                          💰 $0 SAVED VAULT (Deck Variant {auditionAudioBadge.variantIndex} of{' '}
                          {auditionAudioBadge.totalVariants})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded border border-amber-400/50 bg-amber-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-200">
                          ⚡ LIVE ON-THE-FLY FALLBACK (50-Item Banlist Active)
                        </span>
                      )}
                      {auditionAudioBadge.clipLabel && (
                        <span className="font-mono text-[10px] text-cyan-300">
                          Paired Comedy Clip Ready: {auditionAudioBadge.clipLabel}
                        </span>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed text-slate-200">&ldquo;{auditionReplyText}&rdquo;</p>
                    {auditionGateBadges && (
                      <div className="flex flex-wrap gap-1.5 pt-1 font-mono text-[10px]">
                        {auditionGateBadges.sfxMuted ? (
                          <span className="rounded border border-rose-400/50 bg-rose-950/40 px-2 py-0.5 font-bold text-rose-200">
                            🔇 Differential Gate: SFX &amp; Comedy Clips Muted
                          </span>
                        ) : (
                          <span className="rounded border border-emerald-400/45 bg-emerald-950/30 px-2 py-0.5 text-emerald-200">
                            🔊 On-Goal Alignment Confirmed
                          </span>
                        )}
                        {auditionGateBadges.holdStep && (
                          <span className="rounded border border-amber-400/50 bg-amber-950/40 px-2 py-0.5 font-bold text-amber-200">
                            ⏸️ Step Held Open (advanceCurrentStep: false)
                          </span>
                        )}
                        {auditionGateBadges.isRushed && (
                          <span className="rounded border border-amber-400/50 bg-amber-950/40 px-2 py-0.5 font-bold text-amber-200">
                            ⚡ Rush Caught
                          </span>
                        )}
                        {auditionGateBadges.helpRequested && (
                          <span className="rounded border border-cyan-400/50 bg-cyan-950/40 px-2 py-0.5 font-bold text-cyan-200">
                            🛟 Help Requested → Stage 0 Co-Pilot
                          </span>
                        )}
                        {auditionGateBadges.abChoicePrompt && (
                          <span className="rounded border border-cyan-400/45 bg-cyan-950/30 px-2 py-0.5 text-cyan-200">
                            🧭 A/B Choice: {auditionGateBadges.abChoicePrompt}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {auditionActive && (
                  <div className="rounded-lg border border-cyan-500/30 bg-slate-950/80 p-3.5 space-y-3">
                    {(() => {
                      const simBp = auditionTargetRoutine
                        ? STAGE0_COPILOT_SCRIPTS[auditionTargetRoutine]
                        : null;
                      const simProto = PROTOCOLS[auditionRoutine];
                      const stepsLen = simBp ? simBp.steps.length : simProto.steps.length;
                      const safeIdx = Math.min(auditionStepIdx, Math.max(0, stepsLen - 1));
                      const simTitle = simBp ? simBp.codeName : simProto.codeName;
                      const simStepObj = simBp ? simBp.steps[safeIdx] : simProto.steps[safeIdx];
                      const simStepAb = simBp ? simBp.steps[safeIdx]?.abChoice : undefined;

                      return (
                        <>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-[11px] font-bold text-cyan-300">
                              {simTitle} · Stage {auditionStage} · Step {safeIdx + 1}/{stepsLen}
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  if (auditionTargetRoutine) {
                                    void playAuditionVault('stage0_copilot_openers', auditionTargetRoutine);
                                  } else {
                                    void playAuditionVault(
                                      auditionStage >= 3
                                        ? 'stage3_single_cue'
                                        : auditionStage === 2
                                          ? 'stage2_self_cue'
                                          : 'routine_steps',
                                      auditionStage <= 1 && simStepObj
                                        ? (simStepObj.id as RoutineStepKey)
                                        : undefined
                                    );
                                  }
                                }}
                                className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-[10px] text-cyan-200 hover:border-cyan-400/60"
                              >
                                🎲 Re-Draw Deck Variant
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  playCanonSonarPing({ sanctumMode: false });
                                  void playAuditionVault(
                                    auditionStage >= 3 ? 'stage3_single_cue' : 'stage2_self_cue'
                                  );
                                }}
                                className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-[10px] text-slate-200 hover:border-cyan-400/60"
                              >
                                Self-Cue / Single-Cue
                              </button>
                            </div>
                          </div>

                          <p className="text-sm font-semibold text-white">
                            {simStepObj?.instruction}
                          </p>

                          {simStepAb && (
                            <div className="rounded-lg border border-cyan-400/40 bg-slate-900/80 p-2.5 space-y-1.5">
                              <p className="font-mono text-[10px] font-bold uppercase text-cyan-300">
                                🧭 Simulator A/B Choice
                              </p>
                              <p className="text-xs text-slate-200">{simStepAb.prompt}</p>
                              <div className="flex flex-wrap gap-2">
                                <span className="rounded border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-semibold text-cyan-100">
                                  {simStepAb.optionA.label}
                                </span>
                                <span className="rounded border border-teal-400/40 bg-teal-500/15 px-2.5 py-1 text-[11px] font-semibold text-teal-100">
                                  {simStepAb.optionB.label}
                                </span>
                              </div>
                            </div>
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            <label className="inline-flex items-center gap-2 text-xs text-emerald-200 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={auditionQualityGate}
                                onChange={(e) => setAuditionQualityGate(e.target.checked)}
                                className="h-4 w-4 accent-emerald-400"
                              />
                              <span>100% Quality Gate Verified (Simulator)</span>
                            </label>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={handleAuditionNextStep}
                                className="min-h-[34px] rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-3 font-mono text-[11px] font-bold text-cyan-100 hover:bg-cyan-500/30"
                              >
                                {safeIdx + 1 < stepsLen
                                  ? 'Next Step →'
                                  : 'Complete Simulated Routine'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  stopBlueVoice();
                                  stopComedyClipAudio();
                                  setAuditionActive(false);
                                }}
                                className="min-h-[34px] rounded-lg border border-slate-700 px-2.5 font-mono text-[11px] text-slate-400 hover:text-slate-200"
                              >
                                Stop
                              </button>
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                )}

                {/* Custom Live Fallback Test Input ("What if Scott says...") */}
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={auditionChatInput}
                    onChange={(e) => setAuditionChatInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        void handleAuditionLiveFallbackChat();
                      }
                    }}
                    placeholder='Live Test Input: e.g., "I had a busy shift at Walgreens and forgot to check the weather"'
                    className="flex-1 min-h-[38px] rounded-lg border border-slate-700 bg-slate-950 px-3 text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-amber-400"
                  />
                  <button
                    type="button"
                    disabled={auditionChatBusy || !auditionChatInput.trim()}
                    onClick={() => void handleAuditionLiveFallbackChat()}
                    className="min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-400/60 bg-amber-500/20 px-4 font-mono text-[11px] font-bold uppercase tracking-wider text-amber-100 hover:bg-amber-500/30 disabled:opacity-50"
                  >
                    {auditionChatBusy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Radio className="h-3.5 w-3.5" />
                    )}
                    <span>Test Live Fallback</span>
                  </button>
                </div>

                {/* 5 One-Click Parent Verification Buttons (Zero Writes to Explorer Stats) */}
                <div className="rounded-lg border border-slate-800 bg-slate-950/75 p-3 space-y-2.5">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                    One-Click Parent Verification Suite (Stage 0 · Stall · Differential Gate · 2-Counter Ladder)
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        setAuditionTargetRoutine('bedroom');
                        setAuditionStage(0);
                        setAuditionStepIdx(2);
                        setAuditionActive(true);
                        setAuditionMissSimResult(null);
                        setAuditionGateBadges({
                          abChoicePrompt:
                            'Explorer Scott, would you like to go clockwise or counter-clockwise when dusting your room?',
                        });
                        void playAuditionVault('stage0_ab_choices', undefined, [
                          'Chores',
                          'Keep Going',
                        ]);
                      }}
                      className="min-h-[36px] rounded-lg border border-cyan-400/50 bg-cyan-500/15 px-2.5 py-1.5 text-left font-mono text-[10px] font-bold text-cyan-100 hover:bg-cyan-500/25"
                    >
                      🧭 Test A/B Choice (&ldquo;Clockwise vs. Counter-Clockwise Dusting&rdquo;)
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        setAuditionMissSimResult(null);
                        setAuditionGateBadges({
                          helpRequested: true,
                          abChoicePrompt:
                            'Piece 1 Co-Pilot | Shrink to 2-Minute Starter | Snooze Working Offline (10m)',
                        });
                        void playAuditionVault('stall_checkin_prompt');
                      }}
                      className="min-h-[36px] rounded-lg border border-teal-400/50 bg-teal-500/15 px-2.5 py-1.5 text-left font-mono text-[10px] font-bold text-teal-100 hover:bg-teal-500/25"
                    >
                      ⏳ Test Stall Check-In (&ldquo;Timer Running — Need Help Starting?&rdquo;)
                    </button>

                    <button
                      type="button"
                      disabled={auditionChatBusy}
                      onClick={() => {
                        setAuditionTargetRoutine(null);
                        setAuditionRoutine('A');
                        setAuditionStage(1);
                        setAuditionStepIdx(1);
                        setAuditionMissSimResult(null);
                        void handleAuditionLiveFallbackChat('I ate cheese and candy for breakfast!', {
                          routine: 'A',
                          targetRoutine: 'amHygiene',
                          stage: 1,
                          stepInstruction: PROTOCOLS.A.steps[1]?.instruction,
                        });
                      }}
                      className="min-h-[36px] rounded-lg border border-rose-400/50 bg-rose-500/15 px-2.5 py-1.5 text-left font-mono text-[10px] font-bold text-rose-100 hover:bg-rose-500/25 disabled:opacity-50"
                    >
                      🍬 Test Off-Goal Redirect (&ldquo;Cheese &amp; candy for breakfast&rdquo; — Muted SFX)
                    </button>

                    <button
                      type="button"
                      disabled={auditionChatBusy}
                      onClick={() => {
                        setAuditionTargetRoutine('shower');
                        setAuditionRoutine('C');
                        setAuditionStage(1);
                        setAuditionStepIdx(2);
                        setAuditionMissSimResult(null);
                        void handleAuditionLiveFallbackChat('I finished shampooing in 15 seconds!', {
                          routine: 'C',
                          targetRoutine: 'shower',
                          stage: 1,
                          stepInstruction: PROTOCOLS.C.steps[4]?.instruction,
                        });
                      }}
                      className="min-h-[36px] rounded-lg border border-amber-400/50 bg-amber-500/15 px-2.5 py-1.5 text-left font-mono text-[10px] font-bold text-amber-100 hover:bg-amber-500/25 disabled:opacity-50"
                    >
                      ⚡ Test Rush Catch (&ldquo;Done with 2-min shampoo in 15s&rdquo; — Muted SFX)
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        let simState = {
                          protocolStages: { ...draft.protocolStages },
                          targetRoutineStages: {
                            ...normalizeTargetRoutineStages(
                              draft.targetRoutineStages,
                              draft.protocolStages
                            ),
                            shower: 2 as ScaffoldingStage,
                          },
                          routineMasteryStreaks: {
                            ...normalizeRoutineMasteryStreaks(draft.routineMasteryStreaks),
                            shower: 9,
                          },
                          routineMissCounters: {
                            ...normalizeRoutineMissCounters(draft.routineMissCounters),
                            shower: 0,
                          },
                        };
                        const step1 = recordRoutineQualityMiss(simState, 'shower');
                        simState = {
                          protocolStages: step1.nextProtocolStages,
                          targetRoutineStages: step1.nextTargetStages,
                          routineMasteryStreaks: step1.nextMastery,
                          routineMissCounters: step1.nextMiss,
                        };
                        const step2 = recordRoutineQualityMiss(simState, 'shower');
                        simState = {
                          protocolStages: step2.nextProtocolStages,
                          targetRoutineStages: step2.nextTargetStages,
                          routineMasteryStreaks: step2.nextMastery,
                          routineMissCounters: step2.nextMiss,
                        };
                        const step3 = recordRoutineQualityMiss(simState, 'shower');
                        setAuditionMissSimResult(
                          `Isolated Dry-Run on Shower (Stage 2, 9/14 Mastery) -> Miss 1 (9/14) -> Miss 2 (9/14) -> Miss 3 Triggered: Counter reset ${step3.nextMastery.shower}/14, Stage downshifted to Stage ${step3.newStage}, System Honesty Streak (${draft.streakDays}d) stayed 100% untouched!`
                        );
                      }}
                      className="min-h-[36px] rounded-lg border border-indigo-400/50 bg-indigo-500/15 px-2.5 py-1.5 text-left font-mono text-[10px] font-bold text-indigo-100 hover:bg-indigo-500/25 sm:col-span-2 lg:col-span-2"
                    >
                      🔄 Test 3-Day Quality Miss Counter Reset (Isolated Ladder Dry-Run)
                    </button>
                  </div>

                  {auditionMissSimResult && (
                    <div className="rounded-lg border border-indigo-400/45 bg-indigo-950/35 px-3 py-2 font-mono text-[11px] text-indigo-100">
                      {auditionMissSimResult}
                    </div>
                  )}
                </div>
              </div>

              {/* Weekly Focus Target Pinning (Module 10) */}
              <div className="rounded-lg border border-amber-400/35 bg-amber-950/15 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-amber-300 fill-amber-300/30" />
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-amber-200">
                      Weekly Focus Target Pinning ({(draft.pinnedWeeklyGoalIds ?? []).length}/3 Pinned)
                    </span>
                  </div>
                  {(draft.pinnedWeeklyGoalIds ?? []).length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((d) => ({ ...d, pinnedWeeklyGoalIds: [] }))
                      }
                      className="font-mono text-[10px] uppercase tracking-wider text-slate-400 hover:text-rose-200"
                    >
                      Clear Pinned
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-slate-300">
                  Pin 2–3 priority goals below. Blue weaves these into the 60-Second Post-School Debriefing and Bonus Check-In 2-Option Radar.
                </p>

                {(draft.pinnedWeeklyGoalIds ?? []).length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {(draft.pinnedWeeklyGoalIds ?? []).map((gid) => {
                      const g = CANONICAL_GOAL_BY_ID[gid];
                      if (!g) return null;
                      return (
                        <button
                          key={gid}
                          type="button"
                          onClick={() =>
                            setDraft((d) => ({
                              ...d,
                              pinnedWeeklyGoalIds: (d.pinnedWeeklyGoalIds ?? []).filter(
                                (x) => x !== gid
                              ),
                            }))
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-500/20 px-2.5 py-1 text-[11px] font-semibold text-amber-100 hover:bg-rose-500/20 hover:border-rose-400/50"
                          title="Click to unpin Weekly Focus target"
                        >
                          <Star className="h-3 w-3 text-amber-300 fill-amber-300" />
                          <span>
                            #{g.number} {g.label}
                          </span>
                          <X className="h-3 w-3 opacity-75" />
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="font-mono text-[11px] text-slate-500">
                    No weekly focus targets pinned yet — tap &quot;Pin Weekly Focus&quot; on any goal in the 51-Goal Matrix below.
                  </p>
                )}

                <div>
                  <label className="block text-[11px] font-semibold text-amber-200/90">
                    Parent Weekly Calibration Note (Upcoming Exams / Schedule Shifts — Max 600 chars)
                  </label>
                  <textarea
                    rows={2}
                    maxLength={600}
                    value={draft.parentCalibrationNote ?? ''}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, parentCalibrationNote: e.target.value }))
                    }
                    placeholder="e.g., Thursday Algebra quiz + early dismissal Friday; focus on Bedtime Step 7 If/Then radar..."
                    className="mt-1.5 w-full rounded-lg border border-amber-500/35 bg-slate-950 p-2.5 text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-amber-300"
                  />
                </div>
              </div>

              {/* Active EVA Databank Passage Upload Box (Module 5 Paths A/B/C) */}
              <div className="rounded-lg border border-sky-400/35 bg-sky-950/15 p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs font-bold uppercase tracking-wider text-sky-200">
                      Active EVA Databank Passage / Practice Material (Module 5)
                    </p>
                    <p className="text-[11px] text-slate-300">
                      Paste reading passages, vocabulary lists, Spanish phrases, or ACT/CLT study material. Crystal Reef surfaces &quot;Alien Terminal Decryption&quot; from this exact text.
                    </p>
                  </div>
                  {(draft.activeEvaPassage ?? '').trim().length > 0 && (
                    <button
                      type="button"
                      onClick={() => setDraft((d) => ({ ...d, activeEvaPassage: '' }))}
                      className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 font-mono text-[10px] uppercase text-slate-300 hover:border-rose-400/50 hover:text-rose-200"
                    >
                      Clear Passage
                    </button>
                  )}
                </div>
                <textarea
                  rows={4}
                  maxLength={6000}
                  value={draft.activeEvaPassage ?? ''}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, activeEvaPassage: e.target.value }))
                  }
                  placeholder="Paste reading passage, Spanish vocabulary, or study excerpt for Crystal Reef Alien Terminal Decryption..."
                  className="w-full rounded-lg border border-sky-500/35 bg-slate-950 p-3 text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 outline-none focus:border-sky-300"
                />
                <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
                  <span>
                    {(draft.activeEvaPassage ?? '').trim().length > 0
                      ? '✓ Alien Terminal Decryption Active in Crystal Reef'
                      : 'Empty — Crystal Reef Alien Terminal EVA stands by'}
                  </span>
                  <span>{(draft.activeEvaPassage ?? '').length}/6000</span>
                </div>
              </div>

              {/* 51-Goal Master Matrix (Grouped by All 11 Canonical Zones) */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ListChecks className="h-4 w-4 text-cyan-300" />
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-slate-200">
                      51-Goal Master Matrix (11 Canonical Zones)
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={curriculumSearch}
                      onChange={(e) => setCurriculumSearch(e.target.value)}
                      placeholder="Filter goals..."
                      className="min-h-[32px] w-40 rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-cyan-400"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const allExpanded = CANONICAL_ZONE_GROUPS.every(
                          (z) => expandedCurriculumZones[z.zoneId]
                        );
                        const next: Partial<Record<CanonicalZoneKey, boolean>> = {};
                        CANONICAL_ZONE_GROUPS.forEach((z) => {
                          next[z.zoneId] = !allExpanded;
                        });
                        setExpandedCurriculumZones(next);
                      }}
                      className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-[10px] uppercase text-slate-300 hover:border-cyan-400/50"
                    >
                      {CANONICAL_ZONE_GROUPS.every((z) => expandedCurriculumZones[z.zoneId])
                        ? 'Collapse All'
                        : 'Expand All'}
                    </button>
                  </div>
                </div>

                {/* Scaffolding Stage Legend */}
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-6">
                  {([0, 1, 2, 3, 4, 5] as ScaffoldingStage[]).map((stg) => (
                    <div
                      key={stg}
                      className="rounded border border-slate-800 bg-slate-950/75 px-2 py-1.5"
                      title={SCAFFOLDING_STAGE_META[stg].description}
                    >
                      <p className="font-mono text-[10px] font-bold text-cyan-200">
                        {SCAFFOLDING_STAGE_META[stg].shortLabel}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5">
                  {CANONICAL_ZONE_GROUPS.map((group) => {
                    const q = curriculumSearch.trim().toLowerCase();
                    const zoneGoals = CANONICAL_51_GOALS.filter(
                      (g) =>
                        g.zoneId === group.zoneId &&
                        (!q ||
                          g.label.toLowerCase().includes(q) ||
                          g.category.toLowerCase().includes(q) ||
                          group.zoneTitle.toLowerCase().includes(q))
                    );
                    if (q && zoneGoals.length === 0) return null;

                    const isExpanded = Boolean(q || expandedCurriculumZones[group.zoneId]);
                    const practicedInZone = zoneGoals.filter(
                      (g) => (draft.goalProgress?.[g.id]?.practiceCount ?? 0) > 0
                    ).length;

                    return (
                      <div
                        key={group.zoneId}
                        className="rounded-lg border border-slate-800 bg-slate-950/80 overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedCurriculumZones((prev) => ({
                              ...prev,
                              [group.zoneId]: !prev[group.zoneId],
                            }))
                          }
                          className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left hover:bg-slate-900/70"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="h-2.5 w-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: group.accentColor }}
                            />
                            <span className="font-mono text-xs font-bold uppercase tracking-wider text-slate-100 truncate">
                              {group.zoneTitle}
                            </span>
                            <span className="font-mono text-[10px] text-slate-400">
                              ({zoneGoals.length} goals · {practicedInZone}/{zoneGoals.length} practiced)
                            </span>
                          </div>
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4 text-slate-400 shrink-0" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
                          )}
                        </button>

                        {isExpanded && (
                          <div className="divide-y divide-slate-800/80 border-t border-slate-800/80">
                            {zoneGoals.map((goal) => {
                              const entry = draft.goalProgress?.[goal.id] ?? {
                                practiceCount: 0,
                                stage: goal.defaultStage,
                                lastPracticedAt: 0,
                              };
                              const pinned = (draft.pinnedWeeklyGoalIds ?? []).includes(goal.id);
                              const atPinLimit =
                                !pinned && (draft.pinnedWeeklyGoalIds ?? []).length >= 3;

                              return (
                                <div
                                  key={goal.id}
                                  className="px-3.5 py-2.5 space-y-2 bg-slate-950/60"
                                >
                                  <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div className="min-w-0 flex-1">
                                      <p className="text-xs font-semibold text-slate-100">
                                        <span className="font-mono text-cyan-300 mr-1.5">
                                          #{String(goal.number).padStart(2, '0')}
                                        </span>
                                        {goal.label}
                                      </p>
                                      <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                                        {goal.category} · Practiced:{' '}
                                        <span className="text-emerald-300 font-bold">
                                          {entry.practiceCount ?? 0}x
                                        </span>{' '}
                                        · Active: Stage {entry.stage ?? 1}
                                      </p>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          soundEngine.playUiClick();
                                          setDraft((d) => ({
                                            ...d,
                                            goalProgress: incrementGoalProgressMap(
                                              d.goalProgress,
                                              [goal.id]
                                            ),
                                          }));
                                        }}
                                        className="rounded border border-emerald-500/40 bg-emerald-500/15 px-2 py-1 font-mono text-[10px] font-bold text-emerald-200 hover:bg-emerald-500/25"
                                        title="Manually log +1 practice repetition"
                                      >
                                        +1 Practiced
                                      </button>

                                      <button
                                        type="button"
                                        disabled={atPinLimit}
                                        onClick={() => {
                                          soundEngine.playUiClick();
                                          setDraft((d) => {
                                            const cur = d.pinnedWeeklyGoalIds ?? [];
                                            if (cur.includes(goal.id)) {
                                              return {
                                                ...d,
                                                pinnedWeeklyGoalIds: cur.filter(
                                                  (id) => id !== goal.id
                                                ),
                                              };
                                            }
                                            if (cur.length >= 3) return d;
                                            return {
                                              ...d,
                                              pinnedWeeklyGoalIds: [...cur, goal.id],
                                            };
                                          });
                                        }}
                                        title={
                                          atPinLimit
                                            ? 'Max 3 Weekly Focus targets pinned — unpin one above first'
                                            : pinned
                                            ? 'Unpin from Weekly Focus'
                                            : 'Pin as Weekly Focus Target'
                                        }
                                        className={`inline-flex items-center gap-1 rounded border px-2 py-1 font-mono text-[10px] font-bold ${
                                          pinned
                                            ? 'border-amber-400/70 bg-amber-500/25 text-amber-100'
                                            : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-400/50 disabled:opacity-40'
                                        }`}
                                      >
                                        <Star
                                          className={`h-3 w-3 ${
                                            pinned ? 'text-amber-300 fill-amber-300' : ''
                                          }`}
                                        />
                                        <span>{pinned ? 'Pinned Focus' : 'Pin Weekly Focus'}</span>
                                      </button>
                                    </div>
                                  </div>

                                  <div className="flex flex-wrap items-center gap-1">
                                    {([0, 1, 2, 3, 4, 5] as ScaffoldingStage[]).map((stg) => (
                                      <button
                                        key={stg}
                                        type="button"
                                        title={SCAFFOLDING_STAGE_META[stg].title}
                                        onClick={() =>
                                          setDraft((d) => {
                                            const nextMap = {
                                              ...buildDefaultGoalProgress(),
                                              ...(d.goalProgress ?? {}),
                                            };
                                            const prev = nextMap[goal.id] ?? {
                                              practiceCount: 0,
                                              stage: 1,
                                              lastPracticedAt: 0,
                                            };
                                            nextMap[goal.id] = { ...prev, stage: stg };
                                            return { ...d, goalProgress: nextMap };
                                          })
                                        }
                                        className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
                                          (entry.stage ?? 1) === stg
                                            ? 'border border-cyan-400/60 bg-cyan-500/25 text-cyan-100'
                                            : 'border border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200'
                                        }`}
                                      >
                                        S{stg}
                                      </button>
                                    ))}
                                    {(entry.stage ?? 1) > 1 && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setDraft((d) => {
                                            const nextMap = {
                                              ...buildDefaultGoalProgress(),
                                              ...(d.goalProgress ?? {}),
                                            };
                                            const prev = nextMap[goal.id] ?? {
                                              practiceCount: 0,
                                              stage: 1,
                                              lastPracticedAt: 0,
                                            };
                                            nextMap[goal.id] = { ...prev, stage: 1 };
                                            return { ...d, goalProgress: nextMap };
                                          })
                                        }
                                        className="ml-1 rounded border border-teal-400/50 bg-teal-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-teal-200 hover:bg-teal-500/25"
                                      >
                                        Downshift → S1
                                      </button>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Buoyancy Beacon Archive Vault — 100% Secret Self-Advocacy Rewards (Parent Only) */}
            <section className="rounded-xl border border-amber-400/45 bg-gradient-to-br from-slate-900/90 via-amber-950/20 to-slate-900/85 p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-amber-300">
                    100% Hidden From Explorer Scott&apos;s UI · Parent-Only Calibration
                  </p>
                  <h3 className="font-display text-sm font-bold uppercase tracking-wider text-amber-100">
                    🦆 Buoyancy Beacon Archive Vault (Secret Self-Advocacy Rewards)
                  </h3>
                  <p className="mt-1 text-xs text-slate-300 max-w-2xl">
                    Tracks genuine self-advocacy moments silently (+1 in-app help/vocab/Sanctum on a
                    3-hour anti-spam cooldown; +2 real-world advocacy win max once per check-in). When the
                    target threshold hits, Scott unlocks an unannounced 100% digital{' '}
                    <span className="font-semibold text-amber-200">Buoyancy Beacon</span> specimen card
                    (<code className="text-cyan-300">Beacon 001</code>–<code className="text-cyan-300">Beacon 012</code>, held until 7:30 AM Morning Check-In if earned at bedtime), decrypts it permanently into his Buoyancy Beacon Archive flipbook, and auto-rolls a random 6–8 point variable-ratio target.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePreviewSurpriseDuck}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-amber-400/70 bg-amber-500/20 px-3 py-1.5 font-mono text-[11px] font-bold text-amber-100 hover:bg-amber-500/30"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>🦆 Preview Surprise Digital Beacon Reveal</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      onPreviewFullBuoyancyFlipbook?.();
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-cyan-400/70 bg-cyan-500/20 px-3 py-1.5 font-mono text-[11px] font-bold text-cyan-100 hover:bg-cyan-500/30"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>📖 Preview Full Buoyancy Beacon Flipbook</span>
                  </button>
                </div>
              </div>

              {duckVaultStatus && (
                <div className="rounded-lg border border-emerald-400/50 bg-emerald-950/40 px-3 py-2 font-mono text-xs text-emerald-200">
                  {duckVaultStatus}
                </div>
              )}

              {/* Live Secret Counter + Variable Ratio Threshold + Cooldown Status */}
              {(() => {
                const nowMs = Date.now();
                const msSinceInApp =
                  selfAdvocacy.lastInAppHelpCreditAt > 0
                    ? nowMs - selfAdvocacy.lastInAppHelpCreditAt
                    : IN_APP_ADVOCACY_COOLDOWN_MS + 1;
                const cooldownRemainingMin = Math.max(
                  0,
                  Math.ceil((IN_APP_ADVOCACY_COOLDOWN_MS - msSinceInApp) / 60000)
                );
                const sourceLabelMap: Record<AdvocacySourceType, string> = {
                  in_app_help: 'In-App Help (+1)',
                  in_app_vocab: 'Vocab Clarify (+1)',
                  in_app_sanctum: 'Sanctum (+1)',
                  real_world: 'Real-World (+2)',
                  parent_manual: 'Parent Win (+2)',
                };

                return (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="rounded-lg border border-amber-400/40 bg-slate-950/80 p-3">
                        <p className="font-mono text-[10px] uppercase tracking-wider text-amber-300">
                          Secret Counter
                        </p>
                        <p className="mt-1 font-display text-xl font-bold text-amber-100">
                          {selfAdvocacy.secretPoints} / {selfAdvocacy.targetThreshold}{' '}
                          <span className="font-mono text-xs font-normal text-slate-400">
                            Secret Pts
                          </span>
                        </p>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full bg-gradient-to-r from-amber-400 to-cyan-400 transition-all"
                            style={{
                              width: `${Math.min(
                                100,
                                Math.round(
                                  (selfAdvocacy.secretPoints /
                                    Math.max(1, selfAdvocacy.targetThreshold)) *
                                    100
                                )
                              )}%`,
                            }}
                          />
                        </div>
                      </div>

                      <div className="rounded-lg border border-cyan-500/30 bg-slate-950/80 p-3">
                        <p className="font-mono text-[10px] uppercase tracking-wider text-cyan-300">
                          Digital Beacons Earned
                        </p>
                        <p className="mt-1 font-display text-xl font-bold text-slate-100">
                          {selfAdvocacy.totalDucksEarned}{' '}
                          <span className="font-mono text-xs font-normal text-slate-400">
                            Unlocked · {buoyancyArchive.duck_beacons.length} Uploaded
                          </span>
                        </p>
                        <p className="mt-1 font-mono text-[10px] text-slate-400">
                          {selfAdvocacy.pendingOvernightDuckDrop
                            ? `🌙 Held until 7:30 AM: ${selfAdvocacy.pendingOvernightDuckDrop.duckName}`
                            : 'No overnight hold pending'}
                        </p>
                      </div>

                      <div className="rounded-lg border border-slate-700 bg-slate-950/80 p-3">
                        <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                          3h In-App Cooldown
                        </p>
                        <p
                          className={`mt-1 font-mono text-sm font-bold ${
                            cooldownRemainingMin === 0 ? 'text-emerald-300' : 'text-amber-300'
                          }`}
                        >
                          {cooldownRemainingMin === 0
                            ? 'READY (+1 Eligible)'
                            : `COOLDOWN (${cooldownRemainingMin}m left)`}
                        </p>
                        <p className="mt-1 font-mono text-[10px] text-slate-500">
                          Anti-spam lock on Help / Vocab / Sanctum
                        </p>
                      </div>

                      <div className="rounded-lg border border-slate-700 bg-slate-950/80 p-3">
                        <label
                          htmlFor="duck-threshold-input"
                          className="block font-mono text-[10px] uppercase tracking-wider text-slate-400"
                        >
                          Current Target Threshold
                        </label>
                        <div className="mt-1.5 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setSelfAdvocacy(
                                setSelfAdvocacyThreshold(selfAdvocacy.targetThreshold - 1)
                              )
                            }
                            className="h-8 w-8 rounded border border-slate-700 bg-slate-900 font-mono text-sm font-bold text-slate-200 hover:border-amber-400/60"
                          >
                            −
                          </button>
                          <input
                            id="duck-threshold-input"
                            type="number"
                            min={1}
                            max={25}
                            value={selfAdvocacy.targetThreshold}
                            onChange={(e) =>
                              setSelfAdvocacy(setSelfAdvocacyThreshold(Number(e.target.value) || 5))
                            }
                            className="h-8 w-16 rounded border border-slate-700 bg-slate-900 px-2 text-center font-mono text-sm font-bold text-amber-200"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setSelfAdvocacy(
                                setSelfAdvocacyThreshold(selfAdvocacy.targetThreshold + 1)
                              )
                            }
                            className="h-8 w-8 rounded border border-slate-700 bg-slate-900 font-mono text-sm font-bold text-slate-200 hover:border-amber-400/60"
                          >
                            +
                          </button>
                        </div>
                        <p className="mt-1 font-mono text-[10px] text-slate-500">
                          Day-1 resets to 5; post-Beacon rolls 6–8
                        </p>
                      </div>
                    </div>

                    {/* 1-Click Real-World Self-Advocacy Win Logger */}
                    <div className="rounded-lg border border-emerald-500/35 bg-slate-950/75 p-3.5 space-y-2.5">
                      <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                        Log Real-World Self-Advocacy Win (+2 Secret Points)
                      </p>
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <input
                          type="text"
                          value={realWorldWinNote}
                          onChange={(e) => setRealWorldWinNote(e.target.value)}
                          placeholder="e.g., Asked Walgreens supervisor a clarifying question or asked tutor to slow down..."
                          className="flex-1 min-h-[38px] rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs text-slate-100 placeholder:text-slate-500"
                        />
                        <button
                          type="button"
                          onClick={handleLogParentRealWorldWin}
                          className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-emerald-400/70 bg-emerald-500/20 px-3.5 py-2 font-mono text-[11px] font-bold text-emerald-100 hover:bg-emerald-500/30"
                        >
                          <span>+ Log Real-World Self-Advocacy Win</span>
                        </button>
                      </div>
                    </div>

                    {/* 16:9 Widescreen Buoyancy Beacon Archive Flipbook Upload & Auto-Routing */}
                    <div className="rounded-lg border border-yellow-400/40 bg-slate-950/80 p-4 space-y-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-yellow-200">
                            📖 16:9 Buoyancy Beacon Archive Flipbook (IndexedDB · Zero-Spoiler)
                          </p>
                          <p className="text-[11px] text-slate-400">
                            100% hidden from Scott until <code className="text-amber-300">totalDucksEarned &ge; 1</code>. Once unlocked, shows Front Cover + Intro Lore + ONLY earned Beacons + Back Page.
                          </p>
                        </div>
                        <span className="font-mono text-[10px] text-cyan-300">
                          {buoyancyArchive.duck_beacons.length} Beacon Card{buoyancyArchive.duck_beacons.length === 1 ? '' : 's'} Stored
                        </span>
                      </div>

                      {archiveStatusMsg && (
                        <div className="rounded-lg border border-cyan-400/50 bg-cyan-950/40 px-3 py-2 font-mono text-xs text-cyan-100">
                          {archiveStatusMsg}
                        </div>
                      )}

                      {/* Editable Canva Buoyancy Beacon Archive URL */}
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <input
                          type="url"
                          value={canvaArchiveDraft}
                          onChange={(e) => setCanvaArchiveDraft(e.target.value)}
                          placeholder="Optional Canva Buoyancy Beacon Archive URL (https://www.canva.com/...)"
                          className="flex-1 min-h-[38px] rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-xs text-slate-100 placeholder:text-slate-500"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const updated = setCanvaBuoyancyArchiveUrl(canvaArchiveDraft);
                            setSelfAdvocacy(updated);
                            soundEngine.playUiClick();
                            flashArchiveStatus(
                              canvaArchiveDraft.trim()
                                ? 'Saved Canva Buoyancy Beacon Archive link.'
                                : 'Cleared Canva Buoyancy Beacon Archive link.'
                            );
                          }}
                          className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-3 py-1.5 font-mono text-[11px] font-bold text-cyan-100 hover:bg-cyan-500/30"
                        >
                          <Save className="h-3.5 w-3.5" />
                          <span>Save Canva Link</span>
                        </button>
                      </div>

                      {/* Batch Drag & Drop Auto-Router */}
                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setArchiveDragOver(true);
                        }}
                        onDragLeave={() => setArchiveDragOver(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setArchiveDragOver(false);
                          void handleBatchUploadArchiveFiles(e.dataTransfer.files);
                        }}
                        className={`rounded-xl border-2 border-dashed p-4 text-center transition-colors ${
                          archiveDragOver
                            ? 'border-yellow-400 bg-yellow-500/10'
                            : 'border-slate-700 bg-slate-900/60 hover:border-yellow-400/50'
                        }`}
                      >
                        <input
                          ref={archiveBatchInputRef}
                          type="file"
                          accept="image/*"
                          multiple
                          className="sr-only"
                          onChange={(e) => {
                            void handleBatchUploadArchiveFiles(e.target.files);
                            e.target.value = '';
                          }}
                        />
                        <p className="text-xs font-semibold text-amber-100">
                          Batch Drag &amp; Drop 16:9 Buoyancy Beacon Archive Pages Here
                        </p>
                        <p className="mt-1 font-mono text-[10px] text-slate-400">
                          Auto-routes: &quot;Front Cover + Buoyancy&quot; / &quot;000 Buoyancy&quot; · &quot;Intro + Buoyancy&quot; / &quot;001 Buoyancy&quot; · &quot;Beacon 001&quot;–&quot;Beacon 012&quot; · &quot;Back Page / Back Cover + Buoyancy&quot; / &quot;999 Buoyancy&quot;
                        </p>
                        <button
                          type="button"
                          disabled={archiveUploading}
                          onClick={() => archiveBatchInputRef.current?.click()}
                          className="mt-2.5 inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-yellow-400/60 bg-yellow-500/20 px-3 py-1 font-mono text-[11px] font-bold text-yellow-100 hover:bg-yellow-500/30 disabled:opacity-50"
                        >
                          {archiveUploading ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <FolderUp className="h-3.5 w-3.5" />
                          )}
                          <span>Select Archive Page Files</span>
                        </button>
                      </div>

                      {/* Individual Cover / Intro / Back Cover Slots */}
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                        {(
                          [
                            {
                              slot: 'duck_book_front',
                              label: 'Front Cover (duck_book_front)',
                              hint: '"Front Cover" + "Buoyancy" or "000 Buoyancy"',
                              doc: buoyancyArchive.duck_book_front,
                            },
                            {
                              slot: 'duck_book_intro',
                              label: 'Intro Lore Page (duck_book_intro)',
                              hint: '"Intro" + "Buoyancy" or "001 Buoyancy"',
                              doc: buoyancyArchive.duck_book_intro,
                            },
                            {
                              slot: 'duck_book_back',
                              label: 'Back Page (duck_book_back)',
                              hint: '"Back Page" / "Back Cover" + "Buoyancy" or "999 Buoyancy"',
                              doc: buoyancyArchive.duck_book_back,
                            },
                          ] as const
                        ).map((slotDef) => (
                          <div
                            key={slotDef.slot}
                            className="rounded-lg border border-slate-800 bg-slate-900/75 p-2.5 space-y-2"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[10px] font-bold text-amber-200 truncate">
                                {slotDef.label}
                              </span>
                              {slotDef.doc && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void deleteBuoyancyArchivePage(slotDef.slot).then(
                                      setBuoyancyArchive
                                    )
                                  }
                                  className="text-rose-400 hover:text-rose-200"
                                  title={`Remove ${slotDef.label}`}
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              )}
                            </div>

                            <div className="aspect-video w-full overflow-hidden rounded border border-slate-800 bg-slate-950 flex items-center justify-center">
                              {slotDef.doc?.dataUrl ? (
                                <img
                                  src={slotDef.doc.dataUrl}
                                  alt={slotDef.label}
                                  className="h-full w-full object-contain"
                                />
                              ) : (
                                <span className="px-2 text-center font-mono text-[10px] text-slate-500">
                                  {slotDef.hint}
                                </span>
                              )}
                            </div>

                            <label className="flex min-h-[32px] w-full cursor-pointer items-center justify-center gap-1.5 rounded border border-slate-700 bg-slate-800 px-2 py-1 font-mono text-[10px] font-semibold text-slate-200 hover:border-amber-400/60">
                              <Upload className="h-3 w-3" />
                              <span>{slotDef.doc ? 'Replace 16:9 Page' : 'Upload 16:9 Page'}</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="sr-only"
                                onChange={(e) => {
                                  void handleSingleSlotArchiveUpload(slotDef.slot, e.target.files);
                                  e.target.value = '';
                                }}
                              />
                            </label>
                          </div>
                        ))}
                      </div>

                      {/* Ordered Beacon Cards List (duck_beacons[] sorted 001 -> 002 -> 003...) */}
                      <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-200">
                            Beacon Cards Queue (Sorted 001 → 002 → 003...)
                          </span>
                          <label className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded border border-cyan-400/60 bg-cyan-500/20 px-2.5 py-1 font-mono text-[10px] font-bold text-cyan-100 hover:bg-cyan-500/30">
                            <Upload className="h-3 w-3" />
                            <span>+ Upload Beacon Page(s)</span>
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              className="sr-only"
                              onChange={(e) => {
                                void handleSingleSlotArchiveUpload('duck_beacon', e.target.files);
                                e.target.value = '';
                              }}
                            />
                          </label>
                        </div>

                        {buoyancyArchive.duck_beacons.length === 0 ? (
                          <p className="font-mono text-[11px] text-slate-400">
                            No 16:9 Beacon cards uploaded yet. Name files &quot;Beacon 001&quot;, &quot;Beacon 002&quot;, etc. or upload above.
                          </p>
                        ) : (
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                            {buoyancyArchive.duck_beacons.map((beacon, bIdx) => {
                              const unlockedByScott = bIdx < selfAdvocacy.totalDucksEarned;
                              return (
                                <div
                                  key={beacon.id}
                                  className={`flex items-center gap-2.5 rounded-lg border p-2 ${
                                    unlockedByScott
                                      ? 'border-emerald-500/40 bg-emerald-950/20'
                                      : 'border-slate-800 bg-slate-950/75'
                                  }`}
                                >
                                  <div className="aspect-video w-20 shrink-0 overflow-hidden rounded border border-slate-800 bg-slate-950">
                                    <img
                                      src={beacon.dataUrl}
                                      alt={beacon.title}
                                      className="h-full w-full object-contain"
                                    />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-xs font-bold text-slate-100">
                                      #{String(beacon.beaconNumber ?? bIdx + 1).padStart(3, '0')} · {beacon.title}
                                    </p>
                                    <p className="truncate font-mono text-[10px] text-slate-400">
                                      {unlockedByScott ? 'Unlocked for Scott ✓' : 'Hidden until earned'}
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void deleteBuoyancyArchivePage(beacon.id).then(
                                        setBuoyancyArchive
                                      )
                                    }
                                    className="shrink-0 text-rose-400 hover:text-rose-200"
                                    title={`Delete ${beacon.title}`}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Dated Log of Scott's Self-Advocacy Moments */}
                    <div className="rounded-lg border border-slate-800 bg-slate-950/75 p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                          Dated Self-Advocacy Log ({selfAdvocacy.advocacyHistory.length})
                        </p>
                        <span className="font-mono text-[10px] text-slate-500">
                          Parent audit view only
                        </span>
                      </div>
                      {selfAdvocacy.advocacyHistory.length === 0 ? (
                        <p className="text-xs text-slate-400">
                          No self-advocacy events logged yet. In-app help requests, unfamiliar word
                          questions, Sanctum calm resets, and real-world wins will appear here
                          automatically.
                        </p>
                      ) : (
                        <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                          {selfAdvocacy.advocacyHistory.map((entry) => (
                            <div
                              key={entry.id}
                              className="flex flex-wrap items-center justify-between gap-2 rounded border border-slate-800 bg-slate-900/80 px-2.5 py-1.5 text-xs"
                            >
                              <div className="min-w-0 flex-1">
                                <span className="mr-2 font-mono text-[10px] text-slate-400">
                                  {entry.dateLabel}
                                </span>
                                <span className="mr-2 rounded bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-200">
                                  {sourceLabelMap[entry.source] ?? entry.source}
                                </span>
                                <span className="text-slate-200">{entry.detail}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </section>

            {/* Transmission Video URLs & Progress Gates (Canonical 00-09) */}
            <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold uppercase tracking-wider text-cyan-300">
                  Ship Transmissions (00–09 Video Slots &amp; Progress Locks)
                </h3>
                <span className="font-mono text-[10px] text-emerald-300">
                  00–02 Locked · 03–09 Chronological + IndexedDB .mp4 Overrides
                </span>
              </div>

              <div>
                <label className="block text-xs text-slate-300">
                  Manual Transmission Unlock Override (1 = 00 Day One Only, 2–9 = Unlock Sequential Channels 01–08; 09 triggers on programMasteryComplete)
                </label>
                <input
                  type="number"
                  min={1}
                  max={9}
                  value={draft.unlockedTransmissions}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      unlockedTransmissions: Math.max(1, Math.min(9, Number(e.target.value) || 1)),
                    }))
                  }
                  className="mt-1 w-full min-h-[42px] rounded-lg border border-slate-700 bg-slate-950 px-3 font-mono text-xs text-slate-100"
                />
              </div>

              <div className="space-y-3 pt-1">
                {CANONICAL_TRANSMISSIONS.map((slot) => {
                  const txVideoSlot = `tx_video_${slot.number}` as VideoSlot;
                  const legacySlot = (slot.id === 't00' ? 'opening' : slot.id) as VideoSlot;
                  const meta = videoMeta[txVideoSlot] ?? videoMeta[legacySlot];
                  const busy = videoBusySlot === txVideoSlot || videoBusySlot === legacySlot;
                  const isOverride03To09 =
                    slot.id !== 't00' && slot.id !== 't01' && slot.id !== 't02';
                  const urlVal =
                    slot.id === 't00'
                      ? draft.openingVideoUrl
                      : slot.id === 't09'
                        ? tx09UrlOverride
                        : draft.transmissionUrls[slot.id] ?? '';
                  const hasAnyOverride = Boolean(meta || urlVal.trim());

                  return (
                    <div
                      key={slot.id}
                      className="rounded-lg border border-slate-800 bg-slate-950/75 p-3 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-cyan-200 truncate">{slot.title}</p>
                          <p className="font-mono text-[10px] text-slate-400">
                            Slot: <code className="text-cyan-300">{txVideoSlot}</code> ·{' '}
                            {slot.unlockRequirement}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playSonarPing();
                              onPreviewHolographicTransmission?.(slot.id);
                            }}
                            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-emerald-400/60 bg-emerald-500/20 px-2.5 font-mono text-[10px] font-bold text-emerald-100 hover:bg-emerald-500/30"
                          >
                            <span>{isOverride03To09 ? '▶ Preview' : '▶ Preview Transmission'}</span>
                          </button>

                          <label className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-2.5 font-mono text-[10px] font-bold text-cyan-100 hover:bg-cyan-500/30">
                            {busy ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Film className="h-3 w-3" />
                            )}
                            <span>
                              {isOverride03To09
                                ? meta
                                  ? '📁 Replace Custom .mp4 Override'
                                  : '📁 Upload Custom .mp4 Override'
                                : meta
                                  ? 'Replace .mp4 Video'
                                  : 'Upload .mp4 Video'}
                            </span>
                            <input
                              type="file"
                              accept="video/mp4,video/webm,video/quicktime,video/*"
                              disabled={busy}
                              className="sr-only"
                              onChange={(e) => {
                                const f = e.target.files?.[0] ?? null;
                                void handleUploadLocalVideo(txVideoSlot, f);
                                e.target.value = '';
                              }}
                            />
                          </label>
                          {isOverride03To09 ? (
                            <button
                              type="button"
                              onClick={async () => {
                                if (meta) {
                                  await handleDeleteLocalVideo(txVideoSlot);
                                }
                                if (slot.id === 't09') {
                                  setTx09UrlOverride('');
                                  if (typeof window !== 'undefined') {
                                    window.localStorage.removeItem('ss_horizon_tx09_url');
                                  }
                                } else {
                                  setDraft((d) => ({
                                    ...d,
                                    transmissionUrls: {
                                      ...d.transmissionUrls,
                                      [slot.id]: '',
                                    },
                                  }));
                                }
                                setAssetStatusMsg(`Cleared custom video override for Transmission ${slot.number}.`);
                              }}
                              disabled={busy || !hasAnyOverride}
                              title={`Clear ${txVideoSlot} override`}
                              className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-rose-500/45 bg-rose-500/15 px-2.5 font-mono text-[10px] font-bold text-rose-200 hover:bg-rose-500/25 disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                              <span>🗑️ Clear Override</span>
                            </button>
                          ) : (
                            meta && (
                              <button
                                type="button"
                                onClick={() => void handleDeleteLocalVideo(txVideoSlot)}
                                disabled={busy}
                                title={`Delete ${txVideoSlot} local video`}
                                className="inline-flex min-h-[32px] items-center justify-center rounded-lg border border-rose-500/45 bg-rose-500/15 px-2 font-mono text-[10px] text-rose-200 hover:bg-rose-500/25"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            )
                          )}
                        </div>
                      </div>

                      {meta && (
                        <p className="font-mono text-[10px] text-emerald-300 truncate">
                          &check; {isOverride03To09 ? 'IndexedDB .mp4 Override Active' : 'Local Video Loaded'}: {meta.name} ({formatVideoSize(meta.size)})
                          {isOverride03To09 ? ' — Plays full audio (TTS & chimes muted)' : ''}
                        </p>
                      )}

                      <input
                        type="url"
                        placeholder={
                          slot.id === 't00'
                            ? 'https://... fallback video URL (or upload local .mp4 video above)'
                            : 'Optional https://... video override (otherwise plays live Blue 1 Hologram)'
                        }
                        value={urlVal}
                        onChange={(e) => {
                          const nextVal = e.target.value;
                          if (slot.id === 't00') {
                            setDraft((d) => ({ ...d, openingVideoUrl: nextVal }));
                          } else if (slot.id === 't09') {
                            setTx09UrlOverride(nextVal);
                            if (typeof window !== 'undefined') {
                              window.localStorage.setItem('ss_horizon_tx09_url', nextVal);
                            }
                          } else {
                            setDraft((d) => ({
                              ...d,
                              transmissionUrls: {
                                ...d.transmissionUrls,
                                [slot.id]: nextVal,
                              },
                            }));
                          }
                        }}
                        className="w-full min-h-[36px] rounded border border-slate-800 bg-slate-900 px-2.5 font-mono text-[11px] text-slate-100"
                      />
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Videos & Day-One Onboarding Section */}
            <section className="rounded-xl border border-cyan-500/30 bg-slate-900/75 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-cyan-300">
                  <Film className="h-4 w-4" />
                  <span>Day-One Onboarding &amp; Special Sequence Videos</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {onTestOpeningVideo && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        onTestOpeningVideo();
                      }}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-3 py-1.5 font-mono text-[11px] font-bold text-cyan-100 hover:bg-cyan-500/30"
                    >
                      <Film className="h-3.5 w-3.5" />
                      <span>Test Opening Video Fullscreen</span>
                    </button>
                  )}
                  {onPreviewCapsuleAnim && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        onPreviewCapsuleAnim();
                      }}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-emerald-400/60 bg-emerald-500/20 px-3 py-1.5 font-mono text-[11px] font-bold text-emerald-100 hover:bg-emerald-500/30"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Preview 3D Capsule Animation</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      onReplayOpeningOnboarding();
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-amber-400/60 bg-amber-500/20 px-3 py-1.5 font-mono text-[11px] font-bold text-amber-100 hover:bg-amber-500/30"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset Onboarding &amp; Replay Opening Sequence</span>
                  </button>
                </div>
              </div>
              <p className="text-xs text-slate-400">
                Transmission 00 (.mp4) above controls the Day-One Awakening video. Dedicated Capsule &amp; Bio-Scan video slots live below.
              </p>

              <label className="flex items-center justify-between gap-3 rounded-lg border border-cyan-500/30 bg-slate-950/75 px-3.5 py-2.5 text-xs text-cyan-100 cursor-pointer">
                <div>
                  <span className="font-semibold">
                    Prefer Built-In 3D Capsule Animation (Save Video Credits)
                  </span>
                  <p className="text-[11px] text-slate-400">
                    Plays the zero-credit GPU 3D Resonance Capsule spin &amp; burst sequence on DECRYPT CAPSULE even if an MP4 fallback exists.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={draft.preferBuiltInCapsuleAnim}
                  onChange={(e) => {
                    const nextVal = e.target.checked;
                    soundEngine.playUiClick();
                    setDraft((d) => ({ ...d, preferBuiltInCapsuleAnim: nextVal }));
                    void onSaveConfig({ preferBuiltInCapsuleAnim: nextVal });
                  }}
                  className="h-5 w-5 shrink-0 accent-cyan-400"
                />
              </label>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(
                  [
                    {
                      slot: 'capsule' as VideoSlot,
                      title: 'Resonance Capsule Spin & Open Video',
                      urlKey: 'capsuleVideoUrl' as const,
                    },
                    {
                      slot: 'bioscan' as VideoSlot,
                      title: 'Creature Bio-Scan Reveal Video',
                      urlKey: 'bioScanVideoUrl' as const,
                    },
                  ] as const
                ).map((item) => {
                  const meta = videoMeta[item.slot];
                  const busy = videoBusySlot === item.slot;
                  return (
                    <div
                      key={item.slot}
                      className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-2.5 flex flex-col justify-between"
                    >
                      <div>
                        <p className="font-mono text-xs font-bold text-cyan-200">{item.title}</p>
                        {meta ? (
                          <p className="mt-1 font-mono text-[10px] text-emerald-300 truncate">
                            &check; {meta.name} ({formatVideoSize(meta.size)})
                          </p>
                        ) : (
                          <p className="mt-1 font-mono text-[10px] text-slate-500">
                            No local MP4/WebM loaded
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-1.5">
                          <label className="flex-1 inline-flex min-h-[34px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-2.5 font-mono text-[10px] font-bold text-cyan-100 hover:bg-cyan-500/30">
                            {busy ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Upload className="h-3 w-3" />
                            )}
                            <span>{meta ? 'Replace Video' : 'Upload MP4/WebM'}</span>
                            <input
                              type="file"
                              accept="video/mp4,video/webm,video/quicktime,video/*"
                              disabled={busy}
                              className="sr-only"
                              onChange={(e) => {
                                const f = e.target.files?.[0] ?? null;
                                void handleUploadLocalVideo(item.slot, f);
                                e.target.value = '';
                              }}
                            />
                          </label>
                          {meta && (
                            <button
                              type="button"
                              onClick={() => void handleDeleteLocalVideo(item.slot)}
                              disabled={busy}
                              className="inline-flex min-h-[34px] items-center justify-center rounded-lg border border-rose-500/45 bg-rose-500/15 px-2.5 font-mono text-[10px] text-rose-200 hover:bg-rose-500/25"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                        <input
                          type="url"
                          placeholder="Optional Fallback URL (.mp4 / YouTube)"
                          value={draft[item.urlKey]}
                          onChange={(e) =>
                            setDraft((d) => ({ ...d, [item.urlKey]: e.target.value }))
                          }
                          className="w-full min-h-[34px] rounded border border-slate-800 bg-slate-900 px-2.5 font-mono text-[10px] text-slate-200"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Dedicated Transmission 00 Hero Image Upload Slot (synced with Box 1 transmission_00) */}
              <div className="rounded-xl border border-cyan-400/40 bg-slate-950/85 p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-14 w-24 shrink-0 overflow-hidden rounded-lg border border-slate-700 bg-slate-900 flex items-center justify-center">
                    {vaultAssets.transmission_00 ? (
                      <img
                        src={vaultAssets.transmission_00}
                        alt="Transmission 00 Hero Scene"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="h-5 w-5 text-slate-600" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-bold text-cyan-200">
                      Transmission 00 Hero Image (Opening Scene)
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Custom artwork/photo featuring Scott shown as the Transmission 00 opening backdrop &amp; video poster. Synced with Box 1.
                    </p>
                    <p className="mt-0.5 font-mono text-[10px]">
                      {vaultAssets.transmission_00 ? (
                        <span className="text-emerald-300 font-semibold">
                          &check; Custom Transmission 00 Image Loaded (Cloud + IndexedDB)
                        </span>
                      ) : (
                        <span className="text-slate-500">Using default poster fallback</span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-3 font-mono text-[11px] font-bold text-cyan-100 hover:bg-cyan-500/30">
                    <Upload className="h-3.5 w-3.5" />
                    <span>
                      {vaultAssets.transmission_00 ? 'Replace Image' : 'Upload Transmission 00 Image'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (!file) return;
                        try {
                          const compressed = await compressImageToDataUrl(file);
                          await saveVisualAsset('transmission_00', compressed);
                          await saveCloudVaultAsset('transmission_00', compressed, file.name);
                          soundEngine.playScannerSweep();
                          setBatchSummary(
                            `Synced Transmission 00 Hero Scene ("${file.name}") across Cloud + IndexedDB.`
                          );
                        } catch (err) {
                          setBatchSummary(
                            `Failed to upload Transmission 00 image: ${
                              err instanceof Error ? err.message : 'Unknown error'
                            }`
                          );
                        }
                      }}
                    />
                  </label>
                  {vaultAssets.transmission_00 && (
                    <button
                      type="button"
                      onClick={() =>
                        void handleClearVaultSlot('transmission_00', 'Transmission 00 Hero Scene')
                      }
                      aria-label="Remove Transmission 00 Hero Image"
                      className="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-rose-500/45 bg-rose-500/15 px-2.5 font-mono text-[11px] text-rose-200 hover:bg-rose-500/25"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </section>

            {/* Scott's Nutrient Capsule Loadout Editor */}
            <section className="rounded-xl border border-indigo-400/30 bg-slate-900/75 p-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-indigo-300">
                  <Pill className="h-4 w-4" />
                  <span>Nutrient Capsule Loadout Editor (S.S. Horizon)</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setDraft((d) => ({ ...d, pillLoadout: DEFAULT_PILL_LOADOUT }));
                  }}
                  className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 font-mono text-[10px] text-slate-300 hover:text-white"
                >
                  Restore Scott&apos;s Default Loadout
                </button>
              </div>
              <p className="text-xs text-slate-400">
                Displayed in Scott&apos;s S.S. Horizon Dispensary &amp; 4-Week Refill Sheet. Blue&apos;s voice never speaks medication names aloud.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-amber-300 mb-1">
                    AM Compartments (1 per line)
                  </label>
                  <textarea
                    rows={5}
                    value={draft.pillLoadout.amItems.join('\n')}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        pillLoadout: {
                          ...d.pillLoadout,
                          amItems: e.target.value
                            .split('\n')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      }))
                    }
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 font-mono text-xs text-slate-100"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-indigo-300 mb-1">
                    PM Compartments (1 per line)
                  </label>
                  <textarea
                    rows={5}
                    value={draft.pillLoadout.pmItems.join('\n')}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        pillLoadout: {
                          ...d.pillLoadout,
                          pmItems: e.target.value
                            .split('\n')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      }))
                    }
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 font-mono text-xs text-slate-100"
                  />
                </div>
              </div>
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-amber-200 mb-1">
                  With Breakfast Note
                </label>
                <input
                  type="text"
                  value={draft.pillLoadout.breakfastNote}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      pillLoadout: { ...d.pillLoadout, breakfastNote: e.target.value },
                    }))
                  }
                  className="w-full min-h-[38px] rounded-lg border border-slate-700 bg-slate-950 px-3 font-mono text-xs text-slate-100"
                />
              </div>
            </section>

            {/* In-App AI Image Generator Studio (gemini-3.1-flash-lite-image) & ACT 24/CLT 82 Lab */}
            <section className="rounded-xl border border-cyan-400/35 bg-slate-900/75 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-cyan-300">
                  <Sparkles className="h-4 w-4" />
                  <span>AI Image Generator Studio (Gemini 3.1 Flash Lite Image)</span>
                </div>
                {(hasReachedAcademicTarget(draft) || draft.act24GrandFinaleUnlocked) && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      onOpenCreatureLab();
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-amber-400/70 bg-amber-500/20 px-3 py-1.5 font-mono text-[11px] font-bold text-amber-100 hover:bg-amber-500/30"
                  >
                    <Dna className="h-3.5 w-3.5 text-amber-300" />
                    <span>Open ACT 24/CLT 82 Creature Lab</span>
                  </button>
                )}
              </div>

              <label className="flex items-center justify-between gap-4 rounded-xl border border-amber-400/40 bg-slate-950/80 px-4 py-3 text-xs cursor-pointer">
                <div>
                  <span className="font-mono font-bold uppercase tracking-wider text-amber-200">
                    Allow In-App AI Image Generation (~$0.04/image)
                  </span>
                  <p className="text-[11px] text-slate-300 mt-0.5">
                    Default ON when ACT 24/CLT 82 is unlocked. Toggle OFF anytime to force $0 Sketch/File Upload mode across Creature Lab &amp; Zone Studio (never triggers automatically).
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={draft.allowAiImageGeneration}
                  onChange={(e) => {
                    const nextVal = e.target.checked;
                    soundEngine.playUiClick();
                    setDraft((d) => ({ ...d, allowAiImageGeneration: nextVal }));
                    void onSaveConfig({ allowAiImageGeneration: nextVal });
                  }}
                  className="h-5 w-5 shrink-0 accent-amber-400"
                />
              </label>

              {!draft.allowAiImageGeneration ? (
                <div className="rounded-xl border border-emerald-400/40 bg-emerald-950/20 p-4 text-xs text-emerald-100">
                  <strong>$0 Sketch / File Upload Mode Active:</strong> In-app AI image generation is paused. Drop zone artwork into Box 1 above or upload hand-drawn creature sketches directly in the Creature Lab at zero API cost.
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-3">
                    <div>
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-cyan-200 mb-1">
                        Target Sector (Auto-Loads Sector Theme &amp; Atmosphere)
                      </label>
                      <select
                        value={aiZoneId}
                        onChange={(e) => {
                          const nextId = e.target.value as ActiveSectorSelection;
                          setAiZoneId(nextId);
                          setAiPrompt(buildDefaultAiPromptForZone(nextId));
                        }}
                        className="w-full min-h-[38px] rounded-lg border border-slate-700 bg-slate-950 px-3 font-mono text-xs text-slate-100"
                      >
                        {EXTRA_SECTOR_BIOME_PREFIXES.map((z) => (
                          <option key={z.id} value={z.id}>
                            {z.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[11px] uppercase tracking-wider text-cyan-200 mb-1">
                      Custom Visual Prompt (Editable)
                    </label>
                    <textarea
                      rows={3}
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-xs text-slate-100"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={aiGenerating || !aiPrompt.trim()}
                      onClick={() => void handleAiGenerateZoneArt()}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-cyan-400/70 bg-cyan-500/20 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/30 disabled:opacity-50"
                    >
                      {aiGenerating ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Sparkles className="h-4 w-4" />
                      )}
                      <span>{aiGenerating ? 'Generating 16:9 Art...' : 'Generate 16:9 Zone Art'}</span>
                    </button>

                    {aiPreviewUrl && (
                      <button
                        type="button"
                        disabled={aiSaving}
                        onClick={() => void handleAiSaveToZoneGallery()}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-emerald-400/70 bg-emerald-500/20 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-emerald-100 hover:bg-emerald-500/30 disabled:opacity-50"
                      >
                        {aiSaving ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Save className="h-4 w-4" />
                        )}
                        <span>
                          1-Click Save to{' '}
                          {EXTRA_SECTOR_BIOME_PREFIXES.find((z) => z.id === aiZoneId)?.label ?? aiZoneId}{' '}
                          Gallery
                        </span>
                      </button>
                    )}
                  </div>
                </>
              )}

              {aiStatusMsg && (
                <p className="font-mono text-xs text-cyan-200">{aiStatusMsg}</p>
              )}

              {aiPreviewUrl && (
                <div className="rounded-xl overflow-hidden border border-cyan-400/40 bg-black aspect-video">
                  <img
                    src={aiPreviewUrl}
                    alt="AI Generated Zone Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </section>

            {/* Save Button */}
            <div className="sticky bottom-0 flex items-center justify-between gap-4 border-t border-slate-800 bg-[#0b1325]/95 py-4 backdrop-blur-md">
              <span className="text-xs text-teal-300">
                {savedFeedback ? 'Configuration synced to Firestore.' : ''}
              </span>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave()}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-cyan-400/70 bg-cyan-500/20 px-6 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/30 disabled:opacity-50"
              >
                {savedFeedback ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
                <span>{saving ? 'Saving...' : 'Save Calibration'}</span>
              </button>
            </div>

            {/* Executive Sensor & Calibration Log (Sunday Review) */}
            <section className="rounded-xl border border-cyan-500/35 bg-slate-900/75 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-300">
                    Sunday Parent Telemetry Review · Zero-Penalty Executive Log
                  </p>
                  <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-100">
                    Executive Sensor &amp; Calibration Log
                  </h3>
                </div>
                {(execTelemetry.calibrations.length > 0 ||
                  execTelemetry.prosthetics.length > 0 ||
                  execTelemetry.traps.length > 0) && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      clearExecTelemetry();
                      setExecTelemetry(loadExecTelemetry());
                    }}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1 font-mono text-[11px] text-slate-300 hover:border-rose-400/50 hover:text-rose-200"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear Executive Log</span>
                  </button>
                )}
              </div>

              {(() => {
                const withinTargetCount = execTelemetry.calibrations.filter(
                  (c) => Math.abs(c.actualMin - c.estimatedMin) <= 5
                ).length;
                const prostheticCounts = {
                  'Graph Paper': execTelemetry.prosthetics.filter(
                    (p) => p.prosthetic === 'Graph Paper'
                  ).length,
                  'Paper Line Blinder': execTelemetry.prosthetics.filter(
                    (p) => p.prosthetic === 'Paper Line Blinder'
                  ).length,
                  '3-Keyword Outline': execTelemetry.prosthetics.filter(
                    (p) => p.prosthetic === '3-Keyword Outline'
                  ).length,
                  'Speech-to-Text': execTelemetry.prosthetics.filter(
                    (p) => p.prosthetic === 'Speech-to-Text'
                  ).length,
                };
                const trapCounts = {
                  'Thruster Rush': execTelemetry.traps.filter(
                    (t) => t.trap === 'Thruster Rush'
                  ).length,
                  'Visual Fog': execTelemetry.traps.filter((t) => t.trap === 'Visual Fog').length,
                  'Clear Navigation': execTelemetry.traps.filter(
                    (t) => t.trap === 'Clear Navigation'
                  ).length,
                };

                return (
                  <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
                    {/* 1. Time-Estimation Accuracy */}
                    <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-300">
                          Time-Estimation Accuracy
                        </span>
                        <span className="font-mono text-[11px] text-emerald-300">
                          {withinTargetCount}/{execTelemetry.calibrations.length} within 5m
                        </span>
                      </div>
                      {execTelemetry.calibrations.length === 0 ? (
                        <p className="text-xs text-slate-500">
                          No Call-Your-Shot blocks logged yet.
                        </p>
                      ) : (
                        <div className="max-h-36 space-y-1.5 overflow-y-auto text-xs">
                          {execTelemetry.calibrations.slice(0, 8).map((c) => (
                            <div
                              key={c.id}
                              className="flex items-center justify-between gap-2 rounded border border-slate-800/90 bg-slate-900/70 px-2.5 py-1.5"
                            >
                              <span className="truncate text-slate-200">{c.task}</span>
                              <span className="shrink-0 font-mono text-[11px] text-cyan-200">
                                Called {c.estimatedMin}m | Actual {c.actualMin}m
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* 2. Desk Prosthetic Habits */}
                    <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-sky-300">
                          Desk Prosthetic Habits
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">
                          {execTelemetry.prosthetics.length} total
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px]">
                        {Object.entries(prostheticCounts).map(([name, count]) => (
                          <div
                            key={name}
                            className="flex items-center justify-between rounded border border-slate-800/90 bg-slate-900/70 px-2 py-1.5"
                          >
                            <span className="truncate text-slate-300">{name}</span>
                            <span className="font-bold text-sky-200">{count}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 3. ACT/CLT Trap Trends (Zero Raw Scores) */}
                    <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-fuchsia-300">
                          ACT/CLT Sensor Trap Trends
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">
                          {execTelemetry.traps.length} tagged
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 font-mono text-[11px]">
                        <div className="rounded border border-amber-500/30 bg-amber-950/20 px-2 py-1.5 text-center">
                          <div className="text-amber-200 font-bold">{trapCounts['Thruster Rush']}</div>
                          <div className="text-[10px] text-slate-400 truncate">Thruster Rush</div>
                        </div>
                        <div className="rounded border border-sky-500/30 bg-sky-950/20 px-2 py-1.5 text-center">
                          <div className="text-sky-200 font-bold">{trapCounts['Visual Fog']}</div>
                          <div className="text-[10px] text-slate-400 truncate">Visual Fog</div>
                        </div>
                        <div className="rounded border border-emerald-500/30 bg-emerald-950/20 px-2 py-1.5 text-center">
                          <div className="text-emerald-200 font-bold">{trapCounts['Clear Navigation']}</div>
                          <div className="text-[10px] text-slate-400 truncate">Clear Nav</div>
                        </div>
                      </div>
                      {execTelemetry.traps.length > 0 && (
                        <div className="max-h-20 space-y-1 overflow-y-auto font-mono text-[11px]">
                          {execTelemetry.traps.slice(0, 4).map((t) => (
                            <div key={t.id} className="flex justify-between text-slate-300">
                              <span>{t.trap}</span>
                              <span className="text-slate-500">{t.date}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </section>

            {/* Recent Logs */}
            <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-200">
                Recent Ship Logs ({logs.length}) & Vault ({vaultEntries.length})
              </h3>
              <div className="mt-3 max-h-56 space-y-2 overflow-y-auto text-xs">
                {logs.length === 0 ? (
                  <p className="text-slate-500">No mission logs recorded yet.</p>
                ) : (
                  logs.map((l) => (
                    <div
                      key={l.id}
                      className="rounded-lg border border-slate-800 bg-slate-950/80 p-2.5"
                    >
                      <div className="flex justify-between font-mono text-[11px] text-cyan-300">
                        <span>{l.title}</span>
                        <span>{l.authorizedTitle}</span>
                      </div>
                      <p className="mt-1 text-slate-300">{l.summary}</p>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        )}
      </div>

      <DividerQuickPatchModal
        open={Boolean(quickPatchSlot)}
        slotKey={quickPatchSlot?.slotKey ?? null}
        label={quickPatchSlot?.label ?? ''}
        sourceDataUrl={quickPatchSlot ? vaultAssets[quickPatchSlot.slotKey] ?? null : null}
        onClose={() => setQuickPatchSlot(null)}
        onSaveCleaned={handleSaveQuickPatchDivider}
      />
    </div>
  );
};
