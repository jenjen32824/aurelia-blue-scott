import { initializeApp } from 'firebase/app';
import {
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  normalizeBox1VaultAssets,
  resolveCanonicalBox1SlotKey,
  SCENE_1_TO_LEGACY_BIOME,
  type CloudAssetsMap,
} from './assetVaultSlots';
import { clearExecTelemetry } from './execTelemetryStore';
import { CANONICAL_GOAL_BY_ID, buildDefaultGoalProgress } from './curriculumGoals';
import {
  BLUE_VOICE_LABELS,
  DEFAULT_ARCHIPELAGO_PIN_POS,
  DEFAULT_DRIVE_IMAGE_IDS,
  DEFAULT_HORIZON_STATE,
  DEFAULT_HOTSPOT_OFFSETS,
  DEFAULT_INSIGNIA_CROPS,
  DEFAULT_ONBOARDING_PROFILE,
  DEFAULT_PILL_LOADOUT,
  DEFAULT_PILL_REFILL_PROGRESS,
  DEFAULT_SUB_MAP_COORDS,
  GEMINI_VOICE_NAMES,
  getVoiceDisplayLabel,
  resolveBlueVoiceName,
  type ArchipelagoPinPos,
  type BlueVoiceLabel,
  type BookPageDoc,
  type BookPageSlotKey,
  type CollectionPageDoc,
  type CreatureDossierDoc,
  type DriveImageIdsMap,
  type GeminiVoiceName,
  type HorizonShipState,
  type HorizonUserList,
  type InsigniaBadgeId,
  type InsigniaCropConfig,
  type InsigniaCropsMap,
  type MapHotspotOffsetsMap,
  type MapPinCoord,
  type MissionLogEntry,
  type OnboardingProfile,
  type PillLoadoutConfig,
  type PillRefillProgress,
  type PillRefillWeek,
  type RewardCardDoc,
  type RoutineMasteryMap,
  type RoutineMissCounterMap,
  type ScaffoldingStage,
  type GoalProgressEntry,
  type SubMapCoordsMap,
  type TargetRoutineStagesMap,
  type VaultEntry,
  type VoiceSpeedPreset,
  type ZonePacingMultiplier,
} from '../types/horizon';
import { ensureBuiltInLists, saveUserListsLocal } from './listUtils';
import {
  deleteLocalBox2CollectionPage,
  deleteLocalBox2Creature,
  isValidCreatureEntry,
  resetLocalBox2UnlockStates,
} from './box2Vault';

import {
  ACTIVE_BLUE_VOICE_STORAGE_KEY,
  setGlobalActiveBlueVoice,
} from './activeBlueVoiceStore';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const storage = getStorage(
  app,
  firebaseConfig.storageBucket
    ? `gs://${firebaseConfig.storageBucket}`
    : 'gs://operating-nectar-m5gvv.firebasestorage.app'
);

export const SHIP_DOC_PATH = 'horizons/explorer_scott';
const LOCAL_CACHE_KEY = 'ss_horizon_state_cache_v1';
const CHIEF_CALIBRATED_ZONES_KEY = 'ss_horizon_chief_calibrated_zones_v1';
export const V_ZERO_FIX_1_KEY = 'ss_horizon_v_zero_fix_1';
export const BLUE_1_DEFAULT_V1_KEY = 'ss_horizon_blue1_default_v1';
export const HORIZON_CLT_DAY1_FIX_V1_KEY = 'horizon_clt_day1_fix_v1';
export const HORIZON_ACT17_DAY1_FIX_V1_KEY = 'horizon_act17_day1_fix_v1';
const BLUE_VOICE_LABEL_KEY = ACTIVE_BLUE_VOICE_STORAGE_KEY;

export function isCltDay1FixV1Done(): boolean {
  try {
    return localStorage.getItem(HORIZON_CLT_DAY1_FIX_V1_KEY) === 'done';
  } catch {
    return false;
  }
}

export function markCltDay1FixV1Done(): void {
  try {
    localStorage.setItem(HORIZON_CLT_DAY1_FIX_V1_KEY, 'done');
  } catch {
    // Ignore storage issues
  }
}

export function isAct17Day1FixV1Done(): boolean {
  try {
    return localStorage.getItem(HORIZON_ACT17_DAY1_FIX_V1_KEY) === 'done';
  } catch {
    return false;
  }
}

export function markAct17Day1FixV1Done(): void {
  try {
    localStorage.setItem(HORIZON_ACT17_DAY1_FIX_V1_KEY, 'done');
  } catch {
    // Ignore storage issues
  }
}

export function isVZeroFix1LocalDone(): boolean {
  try {
    return localStorage.getItem(V_ZERO_FIX_1_KEY) === '1';
  } catch {
    return false;
  }
}

export function markVZeroFix1LocalDone(): void {
  try {
    localStorage.setItem(V_ZERO_FIX_1_KEY, '1');
  } catch {
    // Ignore storage issues
  }
}

export function isBlue1DefaultV1Done(): boolean {
  try {
    return localStorage.getItem(BLUE_1_DEFAULT_V1_KEY) === '1';
  } catch {
    return false;
  }
}

export function markBlue1DefaultV1Done(): void {
  try {
    localStorage.setItem(BLUE_1_DEFAULT_V1_KEY, '1');
  } catch {
    // Ignore storage issues
  }
}

export function migrateLocalStorageToBlue1Default(): void {
  try {
    const existingVoice = localStorage.getItem(BLUE_VOICE_LABEL_KEY);
    const hasValidExisting =
      typeof existingVoice === 'string' &&
      BLUE_VOICE_LABELS.includes(existingVoice as BlueVoiceLabel);
    const resolvedVoice: GeminiVoiceName = hasValidExisting
      ? resolveBlueVoiceName(existingVoice)
      : 'Orus';
    const raw = localStorage.getItem(LOCAL_CACHE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<HorizonShipState>) : {};
    const next = mergeWithDefaults({
      ...parsed,
      selectedVoice: resolvedVoice,
      selectedVoiceSpeed: 1,
    });
    localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(next));
    localStorage.setItem(BLUE_VOICE_LABEL_KEY, getVoiceDisplayLabel(resolvedVoice));
    localStorage.setItem('ss_horizon_voice_speed_v1', '1');
    setGlobalActiveBlueVoice(resolvedVoice, { persistStorage: false });
  } catch {
    // Ignore storage issues
  }
}

export function markChiefZoneCalibrated(active: boolean): void {
  try {
    if (active) {
      localStorage.setItem(CHIEF_CALIBRATED_ZONES_KEY, '1');
    } else {
      localStorage.removeItem(CHIEF_CALIBRATED_ZONES_KEY);
    }
  } catch {
    // Ignore storage issues
  }
}

export function isChiefZoneCalibrated(): boolean {
  try {
    return localStorage.getItem(CHIEF_CALIBRATED_ZONES_KEY) === '1';
  } catch {
    return false;
  }
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

const QUOTA_BACKOFF_STORAGE_KEY = 'ss_horizon_firestore_quota_pause_until_v1';
let writeQuotaPausedUntil = 0;

export const QUOTA_EXCEEDED_USER_MESSAGE =
  'Firestore free daily write quota reached (resets midnight Pacific). Progress is saved locally.';

export class FirestoreQuotaPauseError extends Error {
  constructor(message = QUOTA_EXCEEDED_USER_MESSAGE) {
    super(message);
    this.name = 'FirestoreQuotaPauseError';
  }
}

function getNextPacificMidnightMs(): number {
  const now = Date.now();
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Los_Angeles',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(new Date(now));
    const lookup = (type: string): number =>
      Number(parts.find((p) => p.type === type)?.value ?? 0);
    const hour = lookup('hour') % 24;
    const minute = lookup('minute');
    const second = lookup('second');
    const elapsedTodayMs = ((hour * 60 + minute) * 60 + second) * 1000;
    const remainingUntilMidnightMs = Math.max(60 * 60 * 1000, 24 * 60 * 60 * 1000 - elapsedTodayMs + 2 * 60 * 1000);
    return now + remainingUntilMidnightMs;
  } catch {
    return now + 6 * 60 * 60 * 1000;
  }
}

export function isQuotaExceededError(error: unknown): boolean {
  if (error instanceof FirestoreQuotaPauseError) return true;
  const code =
    typeof (error as { code?: unknown })?.code === 'string'
      ? (error as { code: string }).code.toLowerCase()
      : '';
  const msg = error instanceof Error ? error.message : String(error);
  const lower = msg.toLowerCase();
  return (
    code.includes('resource-exhausted') ||
    lower.includes('resource-exhausted') ||
    lower.includes('quota exceeded') ||
    lower.includes('quota limit exceeded') ||
    lower.includes('free daily write units') ||
    lower.includes('daily write quota')
  );
}

export function markFirestoreWriteQuotaExhausted(): void {
  const until = getNextPacificMidnightMs();
  if (until > writeQuotaPausedUntil) {
    writeQuotaPausedUntil = until;
  }
  try {
    sessionStorage.setItem(QUOTA_BACKOFF_STORAGE_KEY, String(writeQuotaPausedUntil));
  } catch {
    // Ignore storage issues
  }
  try {
    localStorage.setItem(QUOTA_BACKOFF_STORAGE_KEY, String(writeQuotaPausedUntil));
  } catch {
    // Ignore storage issues
  }
}

export function isFirestoreWriteQuotaPaused(): boolean {
  if (writeQuotaPausedUntil > Date.now()) return true;
  for (const store of [
    () => sessionStorage.getItem(QUOTA_BACKOFF_STORAGE_KEY),
    () => localStorage.getItem(QUOTA_BACKOFF_STORAGE_KEY),
  ]) {
    try {
      const raw = store();
      if (raw) {
        const parsed = Number(raw);
        if (Number.isFinite(parsed) && parsed > Date.now()) {
          writeQuotaPausedUntil = parsed;
          return true;
        }
      }
    } catch {
      // Ignore storage issues
    }
  }
  return false;
}

export function clearFirestoreWriteQuotaPause(): void {
  writeQuotaPausedUntil = 0;
  try {
    sessionStorage.removeItem(QUOTA_BACKOFF_STORAGE_KEY);
  } catch {
    // Ignore storage issues
  }
  try {
    localStorage.removeItem(QUOTA_BACKOFF_STORAGE_KEY);
  } catch {
    // Ignore storage issues
  }
}

/**
 * Guards every Firestore write against SDK WriteStream `resource-exhausted` indefinite backoff hangs.
 */
export async function execFirestoreWrite<T>(
  writeOp: () => Promise<T>,
  timeoutMs = 12000
): Promise<T> {
  if (isFirestoreWriteQuotaPaused()) {
    throw new FirestoreQuotaPauseError();
  }
  let timerId: number | null = null;
  try {
    return await Promise.race([
      writeOp().catch((err) => {
        if (isQuotaExceededError(err)) {
          markFirestoreWriteQuotaExhausted();
          throw new FirestoreQuotaPauseError();
        }
        throw err;
      }),
      new Promise<never>((_, reject) => {
        timerId = window.setTimeout(() => {
          markFirestoreWriteQuotaExhausted();
          reject(new FirestoreQuotaPauseError());
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timerId !== null) {
      window.clearTimeout(timerId);
    }
  }
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  if (isQuotaExceededError(error)) {
    markFirestoreWriteQuotaExhausted();
  }
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: 'direct_db_access',
      email: null,
      emailVerified: null,
      isAnonymous: null,
      tenantId: null,
      providerInfo: [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function loadCachedHorizonState(): HorizonShipState {
  try {
    const storedActiveLabel = localStorage.getItem(BLUE_VOICE_LABEL_KEY);
    const raw = localStorage.getItem(LOCAL_CACHE_KEY);
    if (!raw) {
      if (storedActiveLabel && BLUE_VOICE_LABELS.includes(storedActiveLabel as BlueVoiceLabel)) {
        return {
          ...DEFAULT_HORIZON_STATE,
          selectedVoice: resolveBlueVoiceName(storedActiveLabel),
        };
      }
      return DEFAULT_HORIZON_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<HorizonShipState>;
    const merged = mergeWithDefaults(parsed);
    const hasStoredActiveLabel =
      typeof storedActiveLabel === 'string' &&
      BLUE_VOICE_LABELS.includes(storedActiveLabel as BlueVoiceLabel);
    const needsBlue1Default = !isBlue1DefaultV1Done() && !hasStoredActiveLabel;
    const resolvedVoice: GeminiVoiceName = hasStoredActiveLabel
      ? resolveBlueVoiceName(storedActiveLabel)
      : needsBlue1Default
        ? 'Orus'
        : merged.selectedVoice;
    const withVoice = {
      ...merged,
      selectedVoice: resolvedVoice,
      selectedVoiceSpeed: 1 as const,
    };
    const withZones = !isVZeroFix1LocalDone()
      ? {
          ...withVoice,
          zones: { ...DEFAULT_HORIZON_STATE.zones },
        }
      : withVoice;
    const withCltFix = !isCltDay1FixV1Done()
      ? {
          ...withZones,
          cltScore:
            !withZones.cltScore || withZones.cltScore === 0
              ? DEFAULT_HORIZON_STATE.cltScore
              : withZones.cltScore,
          cltTarget: 82,
          legendaryUpgradeCount: 0,
          legendaryUpgradeUnlocked: false,
          earnedSuitUpgrades: [],
          earnedShipUpgrades: [],
          unlockedUpgrades: [],
          unlockedUpgradeIds: [],
          overnightContainmentPod: 0,
        }
      : withZones;
    if (!isAct17Day1FixV1Done() && withCltFix.actScore === 0 && !withCltFix.act24Unlocked) {
      return {
        ...withCltFix,
        actScore: DEFAULT_HORIZON_STATE.actScore,
      };
    }
    if (localStorage.getItem('ab_act19_migrated_v1') !== '1' && withCltFix.actScore === 17) {
      return {
        ...withCltFix,
        actScore: 19,
      };
    }
    return withCltFix;
  } catch {
    return DEFAULT_HORIZON_STATE;
  }
}

export function saveCachedHorizonState(state: HorizonShipState): void {
  try {
    localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(state));
    const label = getVoiceDisplayLabel(state.selectedVoice);
    localStorage.setItem(BLUE_VOICE_LABEL_KEY, label);
    setGlobalActiveBlueVoice(label, { persistStorage: false });
  } catch {
    // Ignore storage quota issues
  }
}

function clampPct(val: unknown): number {
  const n = typeof val === 'number' && Number.isFinite(val) ? Math.round(val * 100) / 100 : 0;
  return Math.max(0, Math.min(100, n));
}

function sanitizePacingMultiplier(val: unknown): ZonePacingMultiplier {
  if (val === 0.5 || val === 1.5) return val;
  return 1;
}

function sanitizeVoiceSpeed(val: unknown): VoiceSpeedPreset {
  if (val === 0.85 || val === 0.91 || val === 0.96 || val === 1) return val;
  return 1;
}

function clampInt(val: unknown, max: number): number {
  const n = typeof val === 'number' && Number.isFinite(val) ? Math.floor(val) : 0;
  return Math.max(0, Math.min(max, n));
}

function clampOffset(val: unknown): number {
  const n = typeof val === 'number' && Number.isFinite(val) ? Math.round(val * 2) / 2 : 0;
  return Math.max(-25, Math.min(25, n));
}

function sanitizeClipTimeSec(val: unknown, fallback: number): number {
  const n = typeof val === 'number' && Number.isFinite(val) ? Math.round(val * 10) / 10 : fallback;
  return Math.max(0, Math.min(3600, n));
}

function sanitizeTopMaskHeightPct(val: unknown): number {
  const n =
    typeof val === 'number' && Number.isFinite(val)
      ? Math.round(val)
      : DEFAULT_HORIZON_STATE.topMaskHeightPct;
  return Math.max(20, Math.min(45, n));
}

function sanitizeExplosionFromEnd(val: unknown): number {
  const n =
    typeof val === 'number' && Number.isFinite(val)
      ? Math.round(val * 100) / 100
      : DEFAULT_HORIZON_STATE.explosionTriggerFromEnd;
  return Math.max(0, Math.min(2, n));
}

function sanitizeCapsuleHeaderText(val: unknown): string {
  if (typeof val !== 'string') return DEFAULT_HORIZON_STATE.capsuleHeaderText;
  return val.slice(0, 140);
}

function sanitizeDriveId(val: unknown): string {
  if (typeof val !== 'string') return '';
  const clean = val.trim().slice(0, 128);
  return /^[a-zA-Z0-9_-]+$/.test(clean) ? clean : '';
}

function sanitizeDriveImageIds(raw?: Partial<DriveImageIdsMap>): DriveImageIdsMap {
  const d = raw ?? {};
  return {
    aureliaMap: sanitizeDriveId(d.aureliaMap),
    horizonInsignia: sanitizeDriveId(d.horizonInsignia),
    horizonInterior: sanitizeDriveId(d.horizonInterior),
    glowfinLagoon: sanitizeDriveId(d.glowfinLagoon),
    verdantShoals: sanitizeDriveId(d.verdantShoals),
    crystalReef: sanitizeDriveId(d.crystalReef),
    tidecallersSanctum: sanitizeDriveId(d.tidecallersSanctum),
    shipyardSector: sanitizeDriveId(d.shipyardSector),
    liminalLabyrinth: sanitizeDriveId(d.liminalLabyrinth),
    abyssalFrontier: sanitizeDriveId(d.abyssalFrontier),
  };
}

function sanitizeHotspotOffsets(raw?: Partial<MapHotspotOffsetsMap>): MapHotspotOffsetsMap {
  const m = raw ?? {};
  const pair = (p?: { dx?: unknown; dy?: unknown }) => ({
    dx: clampOffset(p?.dx),
    dy: clampOffset(p?.dy),
  });
  return {
    horizon: pair(m.horizon),
    glowfinLagoon: pair(m.glowfinLagoon),
    verdantShoals: pair(m.verdantShoals),
    crystalReef: pair(m.crystalReef),
    tidecallersSanctum: pair(m.tidecallersSanctum),
    shipyardSector: pair(m.shipyardSector),
    liminalLabyrinth: pair(m.liminalLabyrinth),
    abyssalFrontier: pair(m.abyssalFrontier),
  };
}

function sanitizeArchipelagoPinPos(raw?: Partial<ArchipelagoPinPos>): ArchipelagoPinPos {
  const x =
    typeof raw?.xPct === 'number' && Number.isFinite(raw.xPct)
      ? Math.round(raw.xPct * 10) / 10
      : DEFAULT_ARCHIPELAGO_PIN_POS.xPct;
  const y =
    typeof raw?.yPct === 'number' && Number.isFinite(raw.yPct)
      ? Math.round(raw.yPct * 10) / 10
      : DEFAULT_ARCHIPELAGO_PIN_POS.yPct;
  return {
    xPct: Math.max(0, Math.min(100, x)),
    yPct: Math.max(0, Math.min(100, y)),
  };
}

function sanitizeSubMapCoord(
  raw: Partial<MapPinCoord> | undefined,
  fallback: MapPinCoord
): MapPinCoord {
  const x =
    typeof raw?.x === 'number' && Number.isFinite(raw.x)
      ? Math.round(raw.x * 10) / 10
      : fallback.x;
  const y =
    typeof raw?.y === 'number' && Number.isFinite(raw.y)
      ? Math.round(raw.y * 10) / 10
      : fallback.y;
  return {
    x: Math.max(0, Math.min(100, x)),
    y: Math.max(0, Math.min(100, y)),
  };
}

function sanitizeSubMapCoords(raw?: Partial<SubMapCoordsMap>): SubMapCoordsMap {
  const m = raw ?? {};
  return {
    nova_gloom: sanitizeSubMapCoord(m.nova_gloom, DEFAULT_SUB_MAP_COORDS.nova_gloom),
    lucent_geode: sanitizeSubMapCoord(m.lucent_geode, DEFAULT_SUB_MAP_COORDS.lucent_geode),
    luminous_vault: sanitizeSubMapCoord(m.luminous_vault, DEFAULT_SUB_MAP_COORDS.luminous_vault),
  };
}

function sanitizeInsigniaCrop(
  raw: Partial<InsigniaCropConfig> | undefined,
  fallback: InsigniaCropConfig
): InsigniaCropConfig {
  const c = raw ?? fallback;
  const source = c.source === 'divider' || c.source === 'template' ? c.source : fallback.source;
  const clampCoord = (v: unknown, def: number, min: number, max: number) => {
    const n = typeof v === 'number' && Number.isFinite(v) ? Math.round(v * 10) / 10 : def;
    return Math.max(min, Math.min(max, n));
  };
  return {
    source,
    xPct: clampCoord(c.xPct, fallback.xPct, 0, 100),
    yPct: clampCoord(c.yPct, fallback.yPct, 0, 100),
    radiusPct: clampCoord(c.radiusPct, fallback.radiusPct, 2, 45),
  };
}

function sanitizeInsigniaCrops(raw?: Partial<InsigniaCropsMap>): InsigniaCropsMap {
  const m = raw ?? {};
  const ids = Object.keys(DEFAULT_INSIGNIA_CROPS) as InsigniaBadgeId[];
  const out = {} as InsigniaCropsMap;
  ids.forEach((id) => {
    out[id] = sanitizeInsigniaCrop(m[id], DEFAULT_INSIGNIA_CROPS[id]);
  });
  return out;
}

function sanitizeOnboardingProfile(raw?: Partial<OnboardingProfile>): OnboardingProfile {
  const p = raw ?? DEFAULT_ONBOARDING_PROFILE;
  return {
    explorerName:
      typeof p.explorerName === 'string' && p.explorerName.trim().length > 0
        ? p.explorerName.trim().slice(0, 60)
        : DEFAULT_ONBOARDING_PROFILE.explorerName,
    primaryGoal:
      typeof p.primaryGoal === 'string' && p.primaryGoal.trim().length > 0
        ? p.primaryGoal.trim().slice(0, 100)
        : DEFAULT_ONBOARDING_PROFILE.primaryGoal,
    wakeTime:
      typeof p.wakeTime === 'string' && p.wakeTime.trim().length > 0
        ? p.wakeTime.trim().slice(0, 30)
        : DEFAULT_ONBOARDING_PROFILE.wakeTime,
  };
}

function sanitizePillLoadout(raw?: Partial<PillLoadoutConfig>): PillLoadoutConfig {
  const l = raw ?? DEFAULT_PILL_LOADOUT;
  const cleanList = (arr: unknown, fallback: string[]) =>
    Array.isArray(arr)
      ? arr
          .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
          .map((x) => x.trim().slice(0, 80))
          .slice(0, 24)
      : fallback;

  return {
    amItems: cleanList(l.amItems, DEFAULT_PILL_LOADOUT.amItems),
    breakfastNote:
      typeof l.breakfastNote === 'string'
        ? l.breakfastNote.slice(0, 240)
        : DEFAULT_PILL_LOADOUT.breakfastNote,
    pmItems: cleanList(l.pmItems, DEFAULT_PILL_LOADOUT.pmItems),
  };
}

function sanitizePillWeek(raw?: Partial<PillRefillWeek>): PillRefillWeek {
  const w = raw ?? { am: false, pm: false, verifiedAt: 0 };
  return {
    am: Boolean(w.am),
    pm: Boolean(w.pm),
    verifiedAt: typeof w.verifiedAt === 'number' && Number.isFinite(w.verifiedAt) ? Math.max(0, Math.floor(w.verifiedAt)) : 0,
  };
}

function sanitizePillRefillProgress(raw?: Partial<PillRefillProgress>): PillRefillProgress {
  const p = raw ?? DEFAULT_PILL_REFILL_PROGRESS;
  return {
    w1: sanitizePillWeek(p.w1),
    w2: sanitizePillWeek(p.w2),
    w3: sanitizePillWeek(p.w3),
    w4: sanitizePillWeek(p.w4),
    monthLabel: typeof p.monthLabel === 'string' ? p.monthLabel.slice(0, 40) : '',
  };
}

function sanitizeUserListsForFirestore(raw?: HorizonUserList[]): HorizonUserList[] {
  const ensured = ensureBuiltInLists(raw);
  return ensured.map((list) => ({
    id: list.id.slice(0, 80),
    title: list.title.slice(0, 100),
    sectorId: list.sectorId,
    isBuiltIn: Boolean(list.isBuiltIn),
    updatedAt: typeof list.updatedAt === 'number' && Number.isFinite(list.updatedAt) ? Math.max(0, Math.floor(list.updatedAt)) : 0,
    items: list.items.slice(0, 150).map((item) => ({
      id: item.id.slice(0, 64),
      text: item.text.slice(0, 180),
      completed: Boolean(item.completed),
      createdAt:
        typeof item.createdAt === 'number' && Number.isFinite(item.createdAt)
          ? Math.max(0, Math.floor(item.createdAt))
          : 0,
      completedAt:
        typeof item.completedAt === 'number' && Number.isFinite(item.completedAt)
          ? Math.max(0, Math.floor(item.completedAt))
          : 0,
      rewardedTelemetry: Boolean(item.rewardedTelemetry),
      ...(typeof item.subjectTag === 'string' && item.subjectTag.trim()
        ? { subjectTag: item.subjectTag.trim().slice(0, 40) }
        : {}),
      ...(typeof item.dueDate === 'string' && item.dueDate.trim()
        ? { dueDate: item.dueDate.trim().slice(0, 30) }
        : {}),
    })),
  }));
}

function sanitizeScaffoldingStage(v: unknown): ScaffoldingStage {
  if (v === 0 || v === 1 || v === 2 || v === 3 || v === 4 || v === 5) return v;
  return 1;
}

function sanitizeTargetRoutineStages(
  raw?: Partial<TargetRoutineStagesMap>,
  protocolStages?: Partial<HorizonShipState['protocolStages']>
): TargetRoutineStagesMap {
  return {
    shower: sanitizeScaffoldingStage(raw?.shower ?? protocolStages?.C ?? 1),
    amHygiene: sanitizeScaffoldingStage(raw?.amHygiene ?? protocolStages?.A ?? 1),
    pmHygiene: sanitizeScaffoldingStage(raw?.pmHygiene ?? protocolStages?.D ?? 1),
    bedroom: sanitizeScaffoldingStage(raw?.bedroom ?? 1),
    laundry: sanitizeScaffoldingStage(raw?.laundry ?? 1),
    studying: sanitizeScaffoldingStage(raw?.studying ?? 1),
  };
}

function sanitizeRoutineCounterMap(
  raw: Partial<RoutineMasteryMap> | Partial<RoutineMissCounterMap> | undefined,
  maxVal: number
): RoutineMasteryMap {
  return {
    shower: clampInt(raw?.shower ?? 0, maxVal),
    amHygiene: clampInt(raw?.amHygiene ?? 0, maxVal),
    pmHygiene: clampInt(raw?.pmHygiene ?? 0, maxVal),
    bedroom: clampInt(raw?.bedroom ?? 0, maxVal),
    laundry: clampInt(raw?.laundry ?? 0, maxVal),
    studying: clampInt(raw?.studying ?? 0, maxVal),
  };
}

function sanitizeGoalProgressMap(raw?: Record<string, Partial<GoalProgressEntry>>): Record<string, GoalProgressEntry> {
  const base = buildDefaultGoalProgress();
  if (!raw || typeof raw !== 'object') return base;
  Object.entries(raw).forEach(([id, entry]) => {
    if (!CANONICAL_GOAL_BY_ID[id] || !entry || typeof entry !== 'object') return;
    base[id] = {
      practiceCount: clampInt(entry.practiceCount, 9999),
      stage: sanitizeScaffoldingStage(entry.stage),
      lastPracticedAt:
        typeof entry.lastPracticedAt === 'number' && Number.isFinite(entry.lastPracticedAt)
          ? Math.max(0, Math.floor(entry.lastPracticedAt))
          : 0,
    };
  });
  return base;
}

function sanitizePinnedWeeklyGoalIds(raw?: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && CANONICAL_GOAL_BY_ID[item] && !out.includes(item)) {
      out.push(item);
      if (out.length >= 3) break;
    }
  }
  return out;
}

export function mergeWithDefaults(raw: Partial<HorizonShipState> | undefined): HorizonShipState {
  const r = raw ?? {};
  const z = r.zones ?? DEFAULT_HORIZON_STATE.zones;
  const p = r.protocolStages ?? DEFAULT_HORIZON_STATE.protocolStages;
  const t = r.transmissionUrls ?? DEFAULT_HORIZON_STATE.transmissionUrls;

  const selectedVoice: GeminiVoiceName =
    typeof r.selectedVoice === 'string' &&
    (GEMINI_VOICE_NAMES.includes(r.selectedVoice as GeminiVoiceName) ||
      BLUE_VOICE_LABELS.includes(r.selectedVoice as BlueVoiceLabel))
      ? resolveBlueVoiceName(r.selectedVoice)
      : DEFAULT_HORIZON_STATE.selectedVoice;

  return {
    selectedTitle:
      typeof r.selectedTitle === 'string' && r.selectedTitle.length > 0 && r.selectedTitle.length <= 40
        ? r.selectedTitle
        : DEFAULT_HORIZON_STATE.selectedTitle,
    selectedVoice,
    selectedVoiceSpeed: sanitizeVoiceSpeed(r.selectedVoiceSpeed),
    vVoiceSpeed10Applied: Boolean(r.vVoiceSpeed10Applied),
    explorerAccessCode:
      typeof r.explorerAccessCode === 'string' && /^[0-9]{4}$/.test(r.explorerAccessCode)
        ? r.explorerAccessCode
        : DEFAULT_HORIZON_STATE.explorerAccessCode,
    streakDays: clampInt(r.streakDays, 9999),
    zones: {
      glowfinLagoon: clampPct(z.glowfinLagoon),
      verdantShoals: clampPct(z.verdantShoals),
      crystalReef: clampPct(z.crystalReef),
      tidecallersSanctum: clampPct(z.tidecallersSanctum),
      shipyardSector: clampPct(z.shipyardSector),
      liminalLabyrinth: clampPct(z.liminalLabyrinth),
      abyssalFrontier: clampPct(z.abyssalFrontier),
    },
    abyssalVisible: Boolean(r.abyssalVisible),
    overnightContainmentEnabled:
      r.overnightContainmentEnabled !== undefined ? Boolean(r.overnightContainmentEnabled) : true,
    overnightContainmentPod: clampInt(r.overnightContainmentPod, 999),
    earnedCapsules: clampInt(r.earnedCapsules, 9999),
    ledgerUnlocked: Boolean(r.ledgerUnlocked),
    ledgerCount: clampInt(r.ledgerCount, 9999),
    ledgerUrl: typeof r.ledgerUrl === 'string' ? r.ledgerUrl.slice(0, 500) : '',
    compendiumUnlocked: clampInt(r.streakDays, 9999) >= 7 ? Boolean(r.compendiumUnlocked) : false,
    compendiumCount: clampInt(r.compendiumCount, 9999),
    compendiumUrl: typeof r.compendiumUrl === 'string' ? r.compendiumUrl.slice(0, 500) : '',
    checklistDriveUrl:
      typeof r.checklistDriveUrl === 'string' ? r.checklistDriveUrl.slice(0, 500) : '',
    showFullChecklistNames: Boolean(r.showFullChecklistNames),
    prioritizeUnownedToys:
      r.prioritizeUnownedToys !== undefined ? Boolean(r.prioritizeUnownedToys) : true,
    actScore:
      typeof r.actScore === 'number' && Number.isFinite(r.actScore)
        ? clampInt(r.actScore, 36)
        : DEFAULT_HORIZON_STATE.actScore,
    cltScore:
      typeof r.cltScore === 'number' && Number.isFinite(r.cltScore)
        ? clampInt(r.cltScore, 120)
        : DEFAULT_HORIZON_STATE.cltScore,
    cltTarget:
      typeof r.cltTarget === 'number' && Number.isFinite(r.cltTarget) && r.cltTarget >= 1
        ? Math.max(1, clampInt(r.cltTarget, 200))
        : DEFAULT_HORIZON_STATE.cltTarget,
    act24Unlocked:
      r.act24Unlocked !== undefined
        ? Boolean(r.act24Unlocked)
        : Boolean(r.act24GrandFinaleUnlocked),
    subterraneanMapUnlocked: Boolean(r.subterraneanMapUnlocked),
    novaGloomUnlocked: Boolean(r.novaGloomUnlocked),
    lucentGeodeUnlocked: Boolean(r.lucentGeodeUnlocked),
    luminousVaultUnlocked: Boolean(r.luminousVaultUnlocked),
    relicBookUnlocked: Boolean(r.relicBookUnlocked),
    upgradesBayUnlocked: Boolean(r.upgradesBayUnlocked),
    programMasteryComplete:
      r.finaleUnlocked !== undefined
        ? Boolean(r.finaleUnlocked)
        : Boolean(r.act24GrandFinaleUnlocked),
    finaleUnlocked:
      r.finaleUnlocked !== undefined
        ? Boolean(r.finaleUnlocked)
        : Boolean(r.act24GrandFinaleUnlocked),
    act24GrandFinaleUnlocked:
      r.finaleUnlocked !== undefined
        ? Boolean(r.finaleUnlocked)
        : Boolean(r.act24GrandFinaleUnlocked),
    earnedSuitUpgrades: Array.isArray(r.earnedSuitUpgrades)
      ? r.earnedSuitUpgrades.filter((x): x is string => typeof x === 'string').slice(0, 12)
      : [],
    earnedShipUpgrades: Array.isArray(r.earnedShipUpgrades)
      ? r.earnedShipUpgrades.filter((x): x is string => typeof x === 'string').slice(0, 12)
      : [],
    unlockedUpgrades: Array.isArray(r.unlockedUpgrades)
      ? r.unlockedUpgrades.filter((x): x is string => typeof x === 'string').slice(0, 24)
      : Array.isArray(r.unlockedUpgradeIds)
        ? r.unlockedUpgradeIds.filter((x): x is string => typeof x === 'string').slice(0, 24)
        : [],
    unlockedRelics: Array.isArray(r.unlockedRelics)
      ? r.unlockedRelics.filter((x): x is string => typeof x === 'string').slice(0, 24)
      : Array.isArray(r.unlockedRelicIds)
        ? r.unlockedRelicIds.filter((x): x is string => typeof x === 'string').slice(0, 24)
        : [],
    unlockedCreatureIds: Array.isArray(r.unlockedCreatureIds)
      ? r.unlockedCreatureIds.filter((x): x is string => typeof x === 'string').slice(0, 200)
      : [],
    unlockedRewardIds: Array.isArray(r.unlockedRewardIds)
      ? r.unlockedRewardIds.filter((x): x is string => typeof x === 'string').slice(0, 200)
      : [],
    unlockedRelicIds: Array.isArray(r.unlockedRelicIds)
      ? r.unlockedRelicIds.filter((x): x is string => typeof x === 'string').slice(0, 24)
      : Array.isArray(r.unlockedRelics)
        ? r.unlockedRelics.filter((x): x is string => typeof x === 'string').slice(0, 24)
        : [],
    unlockedUpgradeIds: Array.isArray(r.unlockedUpgradeIds)
      ? r.unlockedUpgradeIds.filter((x): x is string => typeof x === 'string').slice(0, 24)
      : Array.isArray(r.unlockedUpgrades)
        ? r.unlockedUpgrades.filter((x): x is string => typeof x === 'string').slice(0, 24)
        : [],
    briefingSeen: Boolean(r.briefingSeen),
    usedGreetingIds: Array.isArray(r.usedGreetingIds)
      ? r.usedGreetingIds.filter((x): x is string => typeof x === 'string').slice(0, 95)
      : [],
    allowAiImageGeneration:
      r.allowAiImageGeneration !== undefined
        ? Boolean(r.allowAiImageGeneration)
        : r.act24Unlocked !== undefined
          ? Boolean(r.act24Unlocked)
          : Boolean(r.act24GrandFinaleUnlocked),
    archipelagoPinPos: sanitizeArchipelagoPinPos(r.archipelagoPinPos),
    preferBuiltInCapsuleAnim: Boolean(r.preferBuiltInCapsuleAnim),
    lastShowerDateKey:
      typeof r.lastShowerDateKey === 'string' ? r.lastShowerDateKey.slice(0, 20) : '',
    openingVideoUrl: typeof r.openingVideoUrl === 'string' ? r.openingVideoUrl.slice(0, 500) : '',
    capsuleVideoUrl: typeof r.capsuleVideoUrl === 'string' ? r.capsuleVideoUrl.slice(0, 500) : '',
    capsuleClipStartSec: sanitizeClipTimeSec(
      r.capsuleClipStartSec,
      DEFAULT_HORIZON_STATE.capsuleClipStartSec
    ),
    capsuleClipEndSec: sanitizeClipTimeSec(
      r.capsuleClipEndSec,
      DEFAULT_HORIZON_STATE.capsuleClipEndSec
    ),
    capsuleMuteOriginalAudio:
      r.capsuleMuteOriginalAudio !== undefined
        ? Boolean(r.capsuleMuteOriginalAudio)
        : DEFAULT_HORIZON_STATE.capsuleMuteOriginalAudio,
    capsuleExplosionTimestampSec: sanitizeClipTimeSec(
      r.capsuleExplosionTimestampSec,
      DEFAULT_HORIZON_STATE.capsuleExplosionTimestampSec
    ),
    playOriginalVideoAudio:
      r.playOriginalVideoAudio !== undefined
        ? Boolean(r.playOriginalVideoAudio)
        : DEFAULT_HORIZON_STATE.playOriginalVideoAudio,
    topMaskHeightPct: sanitizeTopMaskHeightPct(r.topMaskHeightPct),
    capsuleHeaderText: sanitizeCapsuleHeaderText(r.capsuleHeaderText),
    explosionTriggerFromEnd: sanitizeExplosionFromEnd(r.explosionTriggerFromEnd),
    bioScanVideoUrl: typeof r.bioScanVideoUrl === 'string' ? r.bioScanVideoUrl.slice(0, 500) : '',
    autoPlayOpeningVideo: Boolean(r.autoPlayOpeningVideo),
    dayOneOpeningWatched: Boolean(r.dayOneOpeningWatched),
    onboardingCompleted:
      r.onboardingCompleted !== undefined
        ? Boolean(r.onboardingCompleted)
        : Boolean(r.dayOneOpeningWatched),
    onboardingProfile: sanitizeOnboardingProfile(r.onboardingProfile),
    sanctumResonanceMode: Boolean(r.sanctumResonanceMode),
    legendaryUpgradeCount: clampInt(r.legendaryUpgradeCount, 9999),
    legendaryUpgradeUnlocked: Boolean(r.legendaryUpgradeUnlocked),
    protocolStages: {
      A: sanitizeScaffoldingStage(p.A),
      B: sanitizeScaffoldingStage(p.B),
      C: sanitizeScaffoldingStage(p.C),
      D: sanitizeScaffoldingStage(p.D),
      E: sanitizeScaffoldingStage(p.E),
    },
    targetRoutineStages: sanitizeTargetRoutineStages(r.targetRoutineStages, p),
    routineMasteryStreaks: sanitizeRoutineCounterMap(r.routineMasteryStreaks, 14),
    routineMissCounters: sanitizeRoutineCounterMap(r.routineMissCounters, 10),
    transmissionUrls: {
      t00: typeof t.t00 === 'string' ? t.t00.slice(0, 500) : '',
      t01: typeof t.t01 === 'string' ? t.t01.slice(0, 500) : '',
      t02: typeof t.t02 === 'string' ? t.t02.slice(0, 500) : '',
      t03: typeof t.t03 === 'string' ? t.t03.slice(0, 500) : '',
      t04: typeof t.t04 === 'string' ? t.t04.slice(0, 500) : '',
      t05: typeof t.t05 === 'string' ? t.t05.slice(0, 500) : '',
      t06: typeof t.t06 === 'string' ? t.t06.slice(0, 500) : '',
      t07: typeof t.t07 === 'string' ? t.t07.slice(0, 500) : '',
      t08: typeof t.t08 === 'string' ? t.t08.slice(0, 500) : '',
    },
    unlockedTransmissions: Math.max(1, Math.min(9, clampInt(r.unlockedTransmissions ?? 1, 9))),
    driveImageIds: sanitizeDriveImageIds(r.driveImageIds ?? DEFAULT_DRIVE_IMAGE_IDS),
    mapHotspotOffsets: sanitizeHotspotOffsets(r.mapHotspotOffsets ?? DEFAULT_HOTSPOT_OFFSETS),
    subMapCoords: sanitizeSubMapCoords(r.subMapCoords ?? DEFAULT_SUB_MAP_COORDS),
    subterraneanHidePrintedNames: Boolean(r.subterraneanHidePrintedNames),
    showHotspotGuides: Boolean(r.showHotspotGuides),
    zonePacingMultiplier: sanitizePacingMultiplier(r.zonePacingMultiplier),
    vZeroFix1Applied: Boolean(r.vZeroFix1Applied),
    insigniaCrops: sanitizeInsigniaCrops(r.insigniaCrops ?? DEFAULT_INSIGNIA_CROPS),
    pillLoadout: sanitizePillLoadout(r.pillLoadout),
    pillRefillProgress: sanitizePillRefillProgress(r.pillRefillProgress),
    userLists: sanitizeUserListsForFirestore(r.userLists),
    goalProgress: sanitizeGoalProgressMap(r.goalProgress),
    pinnedWeeklyGoalIds: sanitizePinnedWeeklyGoalIds(r.pinnedWeeklyGoalIds),
    parentCalibrationNote:
      typeof r.parentCalibrationNote === 'string' ? r.parentCalibrationNote.slice(0, 500) : '',
    activeEvaPassage:
      typeof r.activeEvaPassage === 'string' ? r.activeEvaPassage.slice(0, 5000) : '',
  };
}

export async function recheckDirectDbSession(): Promise<{
  connected: boolean;
  error?: string;
}> {
  const res = await testAndEnsureShipDocument();
  return { connected: res.connected, error: res.error };
}

export async function testAndEnsureShipDocument(): Promise<{
  connected: boolean;
  offline: boolean;
  error?: string;
}> {
  if (isFirestoreWriteQuotaPaused()) {
    return {
      connected: false,
      offline: false,
      error: QUOTA_EXCEEDED_USER_MESSAGE,
    };
  }
  const shipRef = doc(db, 'horizons', 'explorer_scott');
  try {
    await getDocFromServer(shipRef);
    return { connected: true, offline: false };
  } catch (error) {
    if (isQuotaExceededError(error)) {
      markFirestoreWriteQuotaExhausted();
      return {
        connected: false,
        offline: false,
        error: QUOTA_EXCEEDED_USER_MESSAGE,
      };
    }
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return { connected: false, offline: true, error: error.message };
    }
    return {
      connected: false,
      offline: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

export async function recheckCloudSyncSession(): Promise<{
  ok: boolean;
  newlyAuthenticated: boolean;
  error: string | null;
}> {
  if (isFirestoreWriteQuotaPaused()) {
    return {
      ok: false,
      newlyAuthenticated: false,
      error: QUOTA_EXCEEDED_USER_MESSAGE,
    };
  }
  const res = await testAndEnsureShipDocument();
  return {
    ok: res.connected,
    newlyAuthenticated: res.connected,
    error: res.error ?? null,
  };
}

export async function checkHasAnyMissionLogs(): Promise<boolean> {
  try {
    const logsSnap = await getDocs(
      query(
        collection(db, 'horizons', 'explorer_scott', 'logs'),
        where('shipId', '==', 'explorer_scott'),
        limit(1)
      )
    );
    return !logsSnap.empty;
  } catch {
    return false;
  }
}

export function subscribeHorizonState(
  onData: (state: HorizonShipState) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const shipRef = doc(db, 'horizons', 'explorer_scott');
  return onSnapshot(
    shipRef,
    (snap) => {
      if (snap.exists()) {
        const merged = mergeWithDefaults(snap.data() as Partial<HorizonShipState>);
        saveCachedHorizonState(merged);
        onData(merged);
      }
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, SHIP_DOC_PATH);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function updateHorizonState(
  patch: Partial<HorizonShipState>
): Promise<void> {
  const shipRef = doc(db, 'horizons', 'explorer_scott');
  const sanitized: Record<string, unknown> = {};

  if (patch.selectedTitle !== undefined) {
    sanitized.selectedTitle = patch.selectedTitle.slice(0, 40);
  }
  if (patch.selectedVoice !== undefined) {
    const resolvedVoice = resolveBlueVoiceName(patch.selectedVoice);
    sanitized.selectedVoice = resolvedVoice;
    setGlobalActiveBlueVoice(resolvedVoice, { persistStorage: true });
  }
  if (patch.selectedVoiceSpeed !== undefined) {
    sanitized.selectedVoiceSpeed = sanitizeVoiceSpeed(patch.selectedVoiceSpeed);
  }
  if (patch.explorerAccessCode !== undefined && /^[0-9]{4}$/.test(patch.explorerAccessCode)) {
    sanitized.explorerAccessCode = patch.explorerAccessCode;
  }
  if (patch.streakDays !== undefined) {
    sanitized.streakDays = clampInt(patch.streakDays, 9999);
  }
  if (patch.zones !== undefined) {
    sanitized.zones = {
      glowfinLagoon: clampPct(patch.zones.glowfinLagoon),
      verdantShoals: clampPct(patch.zones.verdantShoals),
      crystalReef: clampPct(patch.zones.crystalReef),
      tidecallersSanctum: clampPct(patch.zones.tidecallersSanctum),
      shipyardSector: clampPct(patch.zones.shipyardSector),
      liminalLabyrinth: clampPct(patch.zones.liminalLabyrinth),
      abyssalFrontier: clampPct(patch.zones.abyssalFrontier),
    };
  }
  if (patch.abyssalVisible !== undefined) sanitized.abyssalVisible = Boolean(patch.abyssalVisible);
  if (patch.overnightContainmentEnabled !== undefined) {
    sanitized.overnightContainmentEnabled = Boolean(patch.overnightContainmentEnabled);
  }
  if (patch.overnightContainmentPod !== undefined) {
    sanitized.overnightContainmentPod = clampInt(patch.overnightContainmentPod, 999);
  }
  if (patch.earnedCapsules !== undefined) {
    sanitized.earnedCapsules = clampInt(patch.earnedCapsules, 9999);
  }
  if (patch.ledgerUnlocked !== undefined) sanitized.ledgerUnlocked = Boolean(patch.ledgerUnlocked);
  if (patch.ledgerCount !== undefined) sanitized.ledgerCount = clampInt(patch.ledgerCount, 9999);
  if (patch.ledgerUrl !== undefined) sanitized.ledgerUrl = patch.ledgerUrl.slice(0, 500);
  if (patch.compendiumUnlocked !== undefined) {
    sanitized.compendiumUnlocked = Boolean(patch.compendiumUnlocked);
  }
  if (patch.compendiumCount !== undefined) {
    sanitized.compendiumCount = clampInt(patch.compendiumCount, 9999);
  }
  if (patch.compendiumUrl !== undefined) sanitized.compendiumUrl = patch.compendiumUrl.slice(0, 500);
  if (patch.checklistDriveUrl !== undefined) {
    sanitized.checklistDriveUrl = patch.checklistDriveUrl.slice(0, 500);
  }
  if (patch.showFullChecklistNames !== undefined) {
    sanitized.showFullChecklistNames = Boolean(patch.showFullChecklistNames);
  }
  if (patch.prioritizeUnownedToys !== undefined) {
    sanitized.prioritizeUnownedToys = Boolean(patch.prioritizeUnownedToys);
  }
  if (patch.actScore !== undefined) {
    sanitized.actScore = clampInt(patch.actScore, 36);
  }
  if (patch.cltScore !== undefined) {
    sanitized.cltScore = clampInt(patch.cltScore, 120);
  }
  if (patch.cltTarget !== undefined) {
    sanitized.cltTarget = Math.max(1, clampInt(patch.cltTarget, 200));
  }
  if (patch.vVoiceSpeed10Applied !== undefined) {
    sanitized.vVoiceSpeed10Applied = Boolean(patch.vVoiceSpeed10Applied);
  }
  if (patch.act24Unlocked !== undefined) {
    sanitized.act24Unlocked = Boolean(patch.act24Unlocked);
  }
  if (patch.subterraneanMapUnlocked !== undefined) {
    sanitized.subterraneanMapUnlocked = Boolean(patch.subterraneanMapUnlocked);
  }
  if (patch.novaGloomUnlocked !== undefined) {
    sanitized.novaGloomUnlocked = Boolean(patch.novaGloomUnlocked);
  }
  if (patch.lucentGeodeUnlocked !== undefined) {
    sanitized.lucentGeodeUnlocked = Boolean(patch.lucentGeodeUnlocked);
  }
  if (patch.luminousVaultUnlocked !== undefined) {
    sanitized.luminousVaultUnlocked = Boolean(patch.luminousVaultUnlocked);
  }
  if (patch.relicBookUnlocked !== undefined) {
    sanitized.relicBookUnlocked = Boolean(patch.relicBookUnlocked);
  }
  if (patch.upgradesBayUnlocked !== undefined) {
    sanitized.upgradesBayUnlocked = Boolean(patch.upgradesBayUnlocked);
  }
  if (patch.earnedSuitUpgrades !== undefined) {
    sanitized.earnedSuitUpgrades = patch.earnedSuitUpgrades
      .filter((x): x is string => typeof x === 'string')
      .slice(0, 12);
  }
  if (patch.earnedShipUpgrades !== undefined) {
    sanitized.earnedShipUpgrades = patch.earnedShipUpgrades
      .filter((x): x is string => typeof x === 'string')
      .slice(0, 12);
  }
  if (patch.unlockedUpgrades !== undefined) {
    const clean = patch.unlockedUpgrades
      .filter((x): x is string => typeof x === 'string')
      .slice(0, 24);
    sanitized.unlockedUpgrades = clean;
    if (patch.unlockedUpgradeIds === undefined) sanitized.unlockedUpgradeIds = clean;
  }
  if (patch.unlockedUpgradeIds !== undefined) {
    const clean = patch.unlockedUpgradeIds
      .filter((x): x is string => typeof x === 'string')
      .slice(0, 24);
    sanitized.unlockedUpgradeIds = clean;
    if (patch.unlockedUpgrades === undefined) sanitized.unlockedUpgrades = clean;
  }
  if (patch.unlockedRelics !== undefined) {
    const clean = patch.unlockedRelics
      .filter((x): x is string => typeof x === 'string')
      .slice(0, 24);
    sanitized.unlockedRelics = clean;
    if (patch.unlockedRelicIds === undefined) sanitized.unlockedRelicIds = clean;
  }
  if (patch.unlockedRelicIds !== undefined) {
    const clean = patch.unlockedRelicIds
      .filter((x): x is string => typeof x === 'string')
      .slice(0, 24);
    sanitized.unlockedRelicIds = clean;
    if (patch.unlockedRelics === undefined) sanitized.unlockedRelics = clean;
  }
  if (patch.unlockedCreatureIds !== undefined) {
    sanitized.unlockedCreatureIds = patch.unlockedCreatureIds
      .filter((x): x is string => typeof x === 'string')
      .slice(0, 200);
  }
  if (patch.unlockedRewardIds !== undefined) {
    sanitized.unlockedRewardIds = patch.unlockedRewardIds
      .filter((x): x is string => typeof x === 'string')
      .slice(0, 200);
  }
  if (patch.briefingSeen !== undefined) {
    sanitized.briefingSeen = Boolean(patch.briefingSeen);
  }
  if (patch.usedGreetingIds !== undefined) {
    sanitized.usedGreetingIds = patch.usedGreetingIds
      .filter((x): x is string => typeof x === 'string')
      .slice(0, 95);
  }
  if (patch.programMasteryComplete !== undefined) {
    const val = Boolean(patch.programMasteryComplete);
    sanitized.finaleUnlocked = val;
    sanitized.act24GrandFinaleUnlocked = val;
  }
  if (patch.finaleUnlocked !== undefined) {
    sanitized.finaleUnlocked = Boolean(patch.finaleUnlocked);
    sanitized.act24GrandFinaleUnlocked = Boolean(patch.finaleUnlocked);
  } else if (patch.act24GrandFinaleUnlocked !== undefined && patch.programMasteryComplete === undefined) {
    sanitized.act24GrandFinaleUnlocked = Boolean(patch.act24GrandFinaleUnlocked);
  }
  if (patch.allowAiImageGeneration !== undefined) {
    sanitized.allowAiImageGeneration = Boolean(patch.allowAiImageGeneration);
  }
  if (patch.archipelagoPinPos !== undefined) {
    sanitized.archipelagoPinPos = sanitizeArchipelagoPinPos(patch.archipelagoPinPos);
  }
  if (patch.preferBuiltInCapsuleAnim !== undefined) {
    sanitized.preferBuiltInCapsuleAnim = Boolean(patch.preferBuiltInCapsuleAnim);
  }
  if (patch.lastShowerDateKey !== undefined) {
    sanitized.lastShowerDateKey = patch.lastShowerDateKey.slice(0, 20);
  }
  if (patch.openingVideoUrl !== undefined) sanitized.openingVideoUrl = patch.openingVideoUrl.slice(0, 500);
  if (patch.capsuleVideoUrl !== undefined) sanitized.capsuleVideoUrl = patch.capsuleVideoUrl.slice(0, 500);
  if (patch.capsuleClipStartSec !== undefined) {
    sanitized.capsuleClipStartSec = sanitizeClipTimeSec(
      patch.capsuleClipStartSec,
      DEFAULT_HORIZON_STATE.capsuleClipStartSec
    );
  }
  if (patch.capsuleClipEndSec !== undefined) {
    sanitized.capsuleClipEndSec = sanitizeClipTimeSec(
      patch.capsuleClipEndSec,
      DEFAULT_HORIZON_STATE.capsuleClipEndSec
    );
  }
  if (patch.capsuleMuteOriginalAudio !== undefined) {
    sanitized.capsuleMuteOriginalAudio = Boolean(patch.capsuleMuteOriginalAudio);
  }
  if (patch.capsuleExplosionTimestampSec !== undefined) {
    sanitized.capsuleExplosionTimestampSec = sanitizeClipTimeSec(
      patch.capsuleExplosionTimestampSec,
      DEFAULT_HORIZON_STATE.capsuleExplosionTimestampSec
    );
  }
  if (patch.playOriginalVideoAudio !== undefined) {
    sanitized.playOriginalVideoAudio = Boolean(patch.playOriginalVideoAudio);
  }
  if (patch.topMaskHeightPct !== undefined) {
    sanitized.topMaskHeightPct = sanitizeTopMaskHeightPct(patch.topMaskHeightPct);
  }
  if (patch.capsuleHeaderText !== undefined) {
    sanitized.capsuleHeaderText = sanitizeCapsuleHeaderText(patch.capsuleHeaderText);
  }
  if (patch.explosionTriggerFromEnd !== undefined) {
    sanitized.explosionTriggerFromEnd = sanitizeExplosionFromEnd(patch.explosionTriggerFromEnd);
  }
  if (patch.bioScanVideoUrl !== undefined) sanitized.bioScanVideoUrl = patch.bioScanVideoUrl.slice(0, 500);
  if (patch.autoPlayOpeningVideo !== undefined) {
    sanitized.autoPlayOpeningVideo = Boolean(patch.autoPlayOpeningVideo);
  }
  if (patch.dayOneOpeningWatched !== undefined) {
    sanitized.dayOneOpeningWatched = Boolean(patch.dayOneOpeningWatched);
  }
  if (patch.onboardingCompleted !== undefined) {
    sanitized.onboardingCompleted = Boolean(patch.onboardingCompleted);
  }
  if (patch.onboardingProfile !== undefined) {
    sanitized.onboardingProfile = sanitizeOnboardingProfile(patch.onboardingProfile);
  }
  if (patch.sanctumResonanceMode !== undefined) {
    sanitized.sanctumResonanceMode = Boolean(patch.sanctumResonanceMode);
  }
  if (patch.legendaryUpgradeCount !== undefined) {
    sanitized.legendaryUpgradeCount = clampInt(patch.legendaryUpgradeCount, 9999);
  }
  if (patch.legendaryUpgradeUnlocked !== undefined) {
    sanitized.legendaryUpgradeUnlocked = Boolean(patch.legendaryUpgradeUnlocked);
  }
  if (patch.protocolStages !== undefined) {
    sanitized.protocolStages = {
      A: sanitizeScaffoldingStage(patch.protocolStages.A),
      B: sanitizeScaffoldingStage(patch.protocolStages.B),
      C: sanitizeScaffoldingStage(patch.protocolStages.C),
      D: sanitizeScaffoldingStage(patch.protocolStages.D),
      E: sanitizeScaffoldingStage(patch.protocolStages.E),
    };
  }
  if (patch.targetRoutineStages !== undefined) {
    sanitized.targetRoutineStages = sanitizeTargetRoutineStages(patch.targetRoutineStages);
  }
  if (patch.routineMasteryStreaks !== undefined) {
    sanitized.routineMasteryStreaks = sanitizeRoutineCounterMap(patch.routineMasteryStreaks, 14);
  }
  if (patch.routineMissCounters !== undefined) {
    sanitized.routineMissCounters = sanitizeRoutineCounterMap(patch.routineMissCounters, 10);
  }
  if (patch.transmissionUrls !== undefined) {
    sanitized.transmissionUrls = {
      t00: (patch.transmissionUrls.t00 ?? '').slice(0, 500),
      t01: (patch.transmissionUrls.t01 ?? '').slice(0, 500),
      t02: (patch.transmissionUrls.t02 ?? '').slice(0, 500),
      t03: (patch.transmissionUrls.t03 ?? '').slice(0, 500),
      t04: (patch.transmissionUrls.t04 ?? '').slice(0, 500),
      t05: (patch.transmissionUrls.t05 ?? '').slice(0, 500),
      t06: (patch.transmissionUrls.t06 ?? '').slice(0, 500),
      t07: (patch.transmissionUrls.t07 ?? '').slice(0, 500),
      t08: (patch.transmissionUrls.t08 ?? '').slice(0, 500),
    };
  }
  if (patch.unlockedTransmissions !== undefined) {
    sanitized.unlockedTransmissions = Math.max(1, Math.min(9, clampInt(patch.unlockedTransmissions, 9)));
  }
  if (patch.driveImageIds !== undefined) {
    sanitized.driveImageIds = sanitizeDriveImageIds(patch.driveImageIds);
  }
  if (patch.mapHotspotOffsets !== undefined) {
    sanitized.mapHotspotOffsets = sanitizeHotspotOffsets(patch.mapHotspotOffsets);
  }
  if (patch.subMapCoords !== undefined) {
    sanitized.subMapCoords = sanitizeSubMapCoords(patch.subMapCoords);
  }
  if (patch.subterraneanHidePrintedNames !== undefined) {
    sanitized.subterraneanHidePrintedNames = Boolean(patch.subterraneanHidePrintedNames);
  }
  if (patch.showHotspotGuides !== undefined) {
    sanitized.showHotspotGuides = Boolean(patch.showHotspotGuides);
  }
  if (patch.zonePacingMultiplier !== undefined) {
    sanitized.zonePacingMultiplier = sanitizePacingMultiplier(patch.zonePacingMultiplier);
  }
  if (patch.vZeroFix1Applied !== undefined) {
    sanitized.vZeroFix1Applied = Boolean(patch.vZeroFix1Applied);
  }
  if (patch.insigniaCrops !== undefined) {
    sanitized.insigniaCrops = sanitizeInsigniaCrops(patch.insigniaCrops);
  }
  if (patch.pillLoadout !== undefined) {
    sanitized.pillLoadout = sanitizePillLoadout(patch.pillLoadout);
  }
  if (patch.pillRefillProgress !== undefined) {
    sanitized.pillRefillProgress = sanitizePillRefillProgress(patch.pillRefillProgress);
  }
  if (patch.userLists !== undefined) {
    const cleanLists = sanitizeUserListsForFirestore(patch.userLists);
    sanitized.userLists = cleanLists;
    saveUserListsLocal(cleanLists);
  }
  if (patch.goalProgress !== undefined) {
    sanitized.goalProgress = sanitizeGoalProgressMap(patch.goalProgress);
  }
  if (patch.pinnedWeeklyGoalIds !== undefined) {
    sanitized.pinnedWeeklyGoalIds = sanitizePinnedWeeklyGoalIds(patch.pinnedWeeklyGoalIds);
  }
  if (patch.parentCalibrationNote !== undefined) {
    sanitized.parentCalibrationNote = String(patch.parentCalibrationNote ?? '').slice(0, 500);
  }
  if (patch.activeEvaPassage !== undefined) {
    sanitized.activeEvaPassage = String(patch.activeEvaPassage ?? '').slice(0, 5000);
  }

  // Always update local cache immediately for offline/optimistic responsiveness
  const hasRealChanges = Object.keys(sanitized).length > 0;
  const currentCache = loadCachedHorizonState();
  saveCachedHorizonState(mergeWithDefaults({ ...currentCache, ...patch }));

  if (!hasRealChanges || isFirestoreWriteQuotaPaused()) return;

  sanitized.updatedAt = serverTimestamp();

  try {
    await execFirestoreWrite(() => setDoc(shipRef, sanitized, { merge: true }));
  } catch (error) {
    if (isQuotaExceededError(error)) {
      markFirestoreWriteQuotaExhausted();
      return;
    }
    handleFirestoreError(error, OperationType.UPDATE, SHIP_DOC_PATH);
  }
}

export async function addMissionLog(entry: {
  protocolId: string;
  title: string;
  authorizedTitle: string;
  summary: string;
  capsulesAwarded: number;
  durationSeconds: number;
}): Promise<void> {
  if (isFirestoreWriteQuotaPaused()) return;
  const logId = `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `${SHIP_DOC_PATH}/logs/${logId}`;
  try {
    await execFirestoreWrite(() =>
      setDoc(doc(db, 'horizons', 'explorer_scott', 'logs', logId), {
        shipId: 'explorer_scott',
        protocolId: entry.protocolId.slice(0, 20),
        title: entry.title.slice(0, 120),
        authorizedTitle: entry.authorizedTitle.slice(0, 40),
        summary: entry.summary.slice(0, 500),
        capsulesAwarded: clampInt(entry.capsulesAwarded, 10),
        durationSeconds: clampInt(entry.durationSeconds, 86400),
        createdAt: serverTimestamp(),
      })
    );
  } catch (error) {
    if (isQuotaExceededError(error)) {
      markFirestoreWriteQuotaExhausted();
      return;
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function addVaultEntry(entry: {
  kind: 'capsule' | 'upgrade' | 'transmission' | 'note';
  label: string;
  zone: string;
  status: 'contained' | 'decrypted' | 'active';
  detail: string;
}): Promise<void> {
  if (isFirestoreWriteQuotaPaused()) return;
  const vaultId = `vault_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `${SHIP_DOC_PATH}/vault/${vaultId}`;
  try {
    await execFirestoreWrite(() =>
      setDoc(doc(db, 'horizons', 'explorer_scott', 'vault', vaultId), {
        shipId: 'explorer_scott',
        kind: entry.kind,
        label: entry.label.slice(0, 120),
        zone: entry.zone.slice(0, 64),
        status: entry.status,
        detail: entry.detail.slice(0, 400),
        createdAt: serverTimestamp(),
      })
    );
  } catch (error) {
    if (isQuotaExceededError(error)) {
      markFirestoreWriteQuotaExhausted();
      return;
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeRecentLogs(
  onData: (logs: MissionLogEntry[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const logsPath = `${SHIP_DOC_PATH}/logs`;
  const q = query(
    collection(db, 'horizons', 'explorer_scott', 'logs'),
    where('shipId', '==', 'explorer_scott'),
    orderBy('createdAt', 'desc'),
    limit(20)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: MissionLogEntry[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<MissionLogEntry, 'id'>),
      }));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, logsPath);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeVaultEntries(
  onData: (entries: VaultEntry[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const vaultPath = `${SHIP_DOC_PATH}/vault`;
  const q = query(
    collection(db, 'horizons', 'explorer_scott', 'vault'),
    where('shipId', '==', 'explorer_scott'),
    orderBy('createdAt', 'desc'),
    limit(20)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: VaultEntry[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<VaultEntry, 'id'>),
      }));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, vaultPath);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function resetHorizonForDayOne(currentState: HorizonShipState): Promise<void> {
  markChiefZoneCalibrated(false);
  markVZeroFix1LocalDone();
  markCltDay1FixV1Done();
  clearExecTelemetry();

  const fresh: HorizonShipState = {
    ...DEFAULT_HORIZON_STATE,
    zones: { ...DEFAULT_HORIZON_STATE.zones },
    streakDays: 0,
    abyssalVisible: false,
    overnightContainmentPod: 0,
    ledgerUnlocked: false,
    compendiumUnlocked: false,
    legendaryUpgradeCount: 0,
    legendaryUpgradeUnlocked: false,
    act24Unlocked: false,
    subterraneanMapUnlocked: false,
    novaGloomUnlocked: false,
    lucentGeodeUnlocked: false,
    luminousVaultUnlocked: false,
    relicBookUnlocked: false,
    upgradesBayUnlocked: false,
    programMasteryComplete: false,
    finaleUnlocked: false,
    act24GrandFinaleUnlocked: false,
    earnedSuitUpgrades: [],
    earnedShipUpgrades: [],
    unlockedUpgrades: [],
    unlockedRelics: [],
    unlockedCreatureIds: [],
    unlockedRewardIds: [],
    unlockedRelicIds: [],
    unlockedUpgradeIds: [],
    actScore: 19,
    cltScore: 57,
    cltTarget: 82,
    prioritizeUnownedToys: currentState.prioritizeUnownedToys ?? true,
    briefingSeen: false,
    usedGreetingIds: currentState.usedGreetingIds ?? [],
    allowAiImageGeneration: false,
    lastShowerDateKey: '',
    vZeroFix1Applied: true,
    vVoiceSpeed10Applied: currentState.vVoiceSpeed10Applied ?? true,
    // Preserve parent-configured media links, cloud-synced Drive artwork IDs, hotspot offsets, pacing, crops, pill loadout, and voice prefs
    selectedVoice: currentState.selectedVoice,
    selectedVoiceSpeed: currentState.selectedVoiceSpeed,
    ledgerUrl: currentState.ledgerUrl,
    compendiumUrl: currentState.compendiumUrl,
    checklistDriveUrl: currentState.checklistDriveUrl,
    showFullChecklistNames: currentState.showFullChecklistNames,
    archipelagoPinPos: currentState.archipelagoPinPos ?? DEFAULT_ARCHIPELAGO_PIN_POS,
    preferBuiltInCapsuleAnim: Boolean(currentState.preferBuiltInCapsuleAnim),
    openingVideoUrl: currentState.openingVideoUrl,
    capsuleVideoUrl: currentState.capsuleVideoUrl,
    capsuleClipStartSec: sanitizeClipTimeSec(
      currentState.capsuleClipStartSec,
      DEFAULT_HORIZON_STATE.capsuleClipStartSec
    ),
    capsuleClipEndSec: sanitizeClipTimeSec(
      currentState.capsuleClipEndSec,
      DEFAULT_HORIZON_STATE.capsuleClipEndSec
    ),
    capsuleMuteOriginalAudio:
      currentState.capsuleMuteOriginalAudio !== undefined
        ? Boolean(currentState.capsuleMuteOriginalAudio)
        : DEFAULT_HORIZON_STATE.capsuleMuteOriginalAudio,
    capsuleExplosionTimestampSec: sanitizeClipTimeSec(
      currentState.capsuleExplosionTimestampSec,
      DEFAULT_HORIZON_STATE.capsuleExplosionTimestampSec
    ),
    playOriginalVideoAudio:
      currentState.playOriginalVideoAudio !== undefined
        ? Boolean(currentState.playOriginalVideoAudio)
        : DEFAULT_HORIZON_STATE.playOriginalVideoAudio,
    topMaskHeightPct: sanitizeTopMaskHeightPct(currentState.topMaskHeightPct),
    capsuleHeaderText: sanitizeCapsuleHeaderText(currentState.capsuleHeaderText),
    explosionTriggerFromEnd: sanitizeExplosionFromEnd(currentState.explosionTriggerFromEnd),
    bioScanVideoUrl: currentState.bioScanVideoUrl,
    transmissionUrls: currentState.transmissionUrls,
    autoPlayOpeningVideo: currentState.autoPlayOpeningVideo,
    onboardingCompleted: currentState.onboardingCompleted,
    onboardingProfile: currentState.onboardingProfile,
    explorerAccessCode: currentState.explorerAccessCode,
    driveImageIds: currentState.driveImageIds,
    mapHotspotOffsets: currentState.mapHotspotOffsets,
    subMapCoords: sanitizeSubMapCoords(currentState.subMapCoords),
    subterraneanHidePrintedNames: Boolean(currentState.subterraneanHidePrintedNames),
    zonePacingMultiplier: currentState.zonePacingMultiplier,
    insigniaCrops: currentState.insigniaCrops,
    pillLoadout: currentState.pillLoadout,
    pillRefillProgress: { ...DEFAULT_PILL_REFILL_PROGRESS },
    userLists: sanitizeUserListsForFirestore(currentState.userLists),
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
    goalProgress: buildDefaultGoalProgress(),
    pinnedWeeklyGoalIds: sanitizePinnedWeeklyGoalIds(currentState.pinnedWeeklyGoalIds),
    parentCalibrationNote: currentState.parentCalibrationNote ?? '',
    activeEvaPassage: currentState.activeEvaPassage ?? '',
    showHotspotGuides: false,
  };

  saveCachedHorizonState(fresh);
  await resetLocalBox2UnlockStates();

  await updateHorizonState(fresh);

  // Clear logs, vault, and Box 2 unlock flags (while keeping uploaded Box 1 & Box 2 art/stash intact!)
  if (isFirestoreWriteQuotaPaused()) return;
  try {
    const logsSnap = await getDocs(
      query(
        collection(db, 'horizons', 'explorer_scott', 'logs'),
        where('shipId', '==', 'explorer_scott')
      )
    );
    for (const d of logsSnap.docs) {
      if (isFirestoreWriteQuotaPaused()) return;
      await execFirestoreWrite(() => deleteDoc(d.ref));
    }

    const vaultSnap = await getDocs(
      query(
        collection(db, 'horizons', 'explorer_scott', 'vault'),
        where('shipId', '==', 'explorer_scott')
      )
    );
    for (const d of vaultSnap.docs) {
      if (isFirestoreWriteQuotaPaused()) return;
      await execFirestoreWrite(() => deleteDoc(d.ref));
    }

    const rewardsSnap = await getDocs(
      query(
        collection(db, 'horizons', 'explorer_scott', 'rewards'),
        where('shipId', '==', 'explorer_scott')
      )
    );
    for (const d of rewardsSnap.docs) {
      if (isFirestoreWriteQuotaPaused()) return;
      await execFirestoreWrite(() =>
        updateDoc(d.ref, {
          unlocked: false,
          unlockedAt: 0,
          queuedNextDrop: false,
          updatedAt: serverTimestamp(),
        })
      );
    }

    const pagesSnap = await getDocs(
      query(
        collection(db, 'horizons', 'explorer_scott', 'collection_pages'),
        where('shipId', '==', 'explorer_scott')
      )
    );
    for (const d of pagesSnap.docs) {
      if (isFirestoreWriteQuotaPaused()) return;
      await execFirestoreWrite(() =>
        updateDoc(d.ref, {
          unlocked: false,
          unlockedAt: 0,
          updatedAt: serverTimestamp(),
        })
      );
    }

    const creaturesSnap = await getDocs(
      query(
        collection(db, 'horizons', 'explorer_scott', 'creatures'),
        where('shipId', '==', 'explorer_scott')
      )
    );
    for (const d of creaturesSnap.docs) {
      if (isFirestoreWriteQuotaPaused()) return;
      await execFirestoreWrite(() =>
        updateDoc(d.ref, {
          unlocked: false,
          updatedAt: serverTimestamp(),
        })
      );
    }
  } catch (error) {
    if (isQuotaExceededError(error)) {
      markFirestoreWriteQuotaExhausted();
      return;
    }
    handleFirestoreError(error, OperationType.DELETE, `${SHIP_DOC_PATH}/logs`);
  }
}

export async function saveCloudVaultAsset(
  slotKey: string,
  dataUrl: string,
  fileName: string,
  options?: { dividerCleaned?: boolean }
): Promise<'cloud' | 'local_only'> {
  const canonicalKey = resolveCanonicalBox1SlotKey(slotKey);
  const safeKey = canonicalKey.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 64);
  if (!safeKey) throw new Error(`Invalid Box 1 slot key: ${slotKey}`);
  if (dataUrl.length > 960000) {
    throw new Error(
      `Compressed image for "${safeKey}" still exceeds Firestore document safety cap (${Math.round(dataUrl.length / 1024)}KB).`
    );
  }
  if (isFirestoreWriteQuotaPaused()) {
    return 'local_only';
  }
  const path = `${SHIP_DOC_PATH}/box1_assets/${safeKey}`;
  try {
    const payload: Record<string, unknown> = {
      shipId: 'explorer_scott',
      slotKey: safeKey,
      dataUrl: dataUrl.slice(0, 960000),
      fileName: fileName.slice(0, 160),
      updatedAt: serverTimestamp(),
    };
    if (options?.dividerCleaned !== undefined) {
      payload.dividerCleaned = Boolean(options.dividerCleaned);
    }
    await execFirestoreWrite(() =>
      setDoc(doc(db, 'horizons', 'explorer_scott', 'box1_assets', safeKey), payload)
    );
    return 'cloud';
  } catch (error) {
    if (isQuotaExceededError(error)) {
      markFirestoreWriteQuotaExhausted();
      return 'local_only';
    }
    handleFirestoreError(error, OperationType.WRITE, path);
    return 'local_only';
  }
}

export async function deleteCloudVaultAsset(slotKey: string): Promise<void> {
  if (isFirestoreWriteQuotaPaused()) return;
  const canonicalKey = resolveCanonicalBox1SlotKey(slotKey);
  const safeKey = canonicalKey.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 64);
  if (!safeKey) return;
  const path = `${SHIP_DOC_PATH}/box1_assets/${safeKey}`;
  try {
    await execFirestoreWrite(() =>
      deleteDoc(doc(db, 'horizons', 'explorer_scott', 'box1_assets', safeKey))
    );
    // Also remove any legacy alias copy so deleted slots don't reappear from legacy storage
    const legacyBiome = SCENE_1_TO_LEGACY_BIOME[safeKey];
    const extraDeletes = [
      deleteDoc(doc(db, 'horizons', 'explorer_scott', 'assets', safeKey)).catch(() => undefined),
    ];
    if (safeKey === 'map_day_one') {
      extraDeletes.push(
        deleteDoc(doc(db, 'horizons', 'explorer_scott', 'box1_assets', 'aurelia_blue_map')).catch(
          () => undefined
        ),
        deleteDoc(doc(db, 'horizons', 'explorer_scott', 'assets', 'aurelia_blue_map')).catch(
          () => undefined
        )
      );
    }
    if (legacyBiome) {
      extraDeletes.push(
        deleteDoc(doc(db, 'horizons', 'explorer_scott', 'box1_assets', legacyBiome)).catch(() => undefined),
        deleteDoc(doc(db, 'horizons', 'explorer_scott', 'assets', legacyBiome)).catch(() => undefined)
      );
    }
    await Promise.all(extraDeletes);
  } catch (error) {
    if (isQuotaExceededError(error)) {
      markFirestoreWriteQuotaExhausted();
      return;
    }
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function repairCloudVaultMapSlots(
  moves: Array<{ from: string; to: string; dataUrl: string; fileName: string }>
): Promise<void> {
  if (moves.length === 0 || isFirestoreWriteQuotaPaused()) return;
  const destinations = new Set(moves.map((m) => m.to));
  for (const m of moves) {
    if (isFirestoreWriteQuotaPaused()) return;
    try {
      await saveCloudVaultAsset(m.to, m.dataUrl, m.fileName);
    } catch (err) {
      if (isQuotaExceededError(err)) {
        markFirestoreWriteQuotaExhausted();
        return;
      }
    }
  }
  for (const m of moves) {
    if (isFirestoreWriteQuotaPaused()) return;
    if (!destinations.has(m.from)) {
      try {
        await deleteCloudVaultAsset(m.from);
      } catch (err) {
        if (isQuotaExceededError(err)) {
          markFirestoreWriteQuotaExhausted();
          return;
        }
      }
    }
  }
}

/** One-time background read & non-destructive migration of legacy `assets` docs into standalone `box1_assets` docs */
export async function readLegacyCloudAssetsOnce(): Promise<{
  assets: CloudAssetsMap;
  cleanedMap: Record<string, boolean>;
  fileNames: Record<string, string>;
}> {
  try {
    const q = query(
      collection(db, 'horizons', 'explorer_scott', 'assets'),
      where('shipId', '==', 'explorer_scott')
    );
    const snap = await getDocs(q);
    const next: CloudAssetsMap = {};
    const cleanedMap: Record<string, boolean> = {};
    const fileNames: Record<string, string> = {};
    snap.docs.forEach((d) => {
      const data = d.data() as {
        slotKey?: string;
        dataUrl?: string;
        fileName?: string;
        dividerCleaned?: boolean;
      };
      if (typeof data.slotKey === 'string' && typeof data.dataUrl === 'string') {
        const canonical = resolveCanonicalBox1SlotKey(data.slotKey);
        if (!next[canonical]) {
          next[canonical] = data.dataUrl;
        }
        if (typeof data.fileName === 'string' && data.fileName && !fileNames[canonical]) {
          fileNames[canonical] = data.fileName;
        }
        if (data.dividerCleaned) {
          cleanedMap[canonical] = true;
        }
      }
    });
    return { assets: next, cleanedMap, fileNames };
  } catch {
    return { assets: {}, cleanedMap: {}, fileNames: {} };
  }
}

export async function migrateLegacyAssetsToBox1Cloud(
  existingBox1Keys: Set<string>
): Promise<number> {
  if (isFirestoreWriteQuotaPaused()) return 0;
  try {
    const q = query(
      collection(db, 'horizons', 'explorer_scott', 'assets'),
      where('shipId', '==', 'explorer_scott')
    );
    const snap = await getDocs(q);
    let migrated = 0;
    for (const d of snap.docs) {
      if (isFirestoreWriteQuotaPaused()) break;
      const data = d.data() as {
        slotKey?: string;
        dataUrl?: string;
        fileName?: string;
        dividerCleaned?: boolean;
      };
      if (typeof data.slotKey !== 'string' || typeof data.dataUrl !== 'string') continue;
      const canonical = resolveCanonicalBox1SlotKey(data.slotKey);
      const safeKey = canonical.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 64);
      if (!safeKey || existingBox1Keys.has(safeKey) || data.dataUrl.length > 960000) continue;
      await setDoc(doc(db, 'horizons', 'explorer_scott', 'box1_assets', safeKey), {
        shipId: 'explorer_scott',
        slotKey: safeKey,
        dataUrl: data.dataUrl,
        fileName: (data.fileName || `${safeKey}.jpg`).slice(0, 160),
        ...(data.dividerCleaned !== undefined ? { dividerCleaned: Boolean(data.dividerCleaned) } : {}),
        updatedAt: serverTimestamp(),
      });
      existingBox1Keys.add(safeKey);
      migrated += 1;
    }
    return migrated;
  } catch (err) {
    if (isQuotaExceededError(err)) {
      markFirestoreWriteQuotaExhausted();
    }
    return 0;
  }
}

export function subscribeCloudVaultAssets(
  onData: (
    assets: CloudAssetsMap,
    cleanedDividers?: Record<string, boolean>,
    fileNames?: Record<string, string>
  ) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const box1Path = `${SHIP_DOC_PATH}/box1_assets`;
  let legacyCache: {
    assets: CloudAssetsMap;
    cleanedMap: Record<string, boolean>;
    fileNames: Record<string, string>;
  } | null = null;
  let migrationStarted = false;

  const q = query(
    collection(db, 'horizons', 'explorer_scott', 'box1_assets'),
    where('shipId', '==', 'explorer_scott')
  );
  return onSnapshot(
    q,
    (snap) => {
      void (async () => {
        if (!legacyCache) {
          legacyCache = await readLegacyCloudAssetsOnce();
        }
        const liveBox1: CloudAssetsMap = {};
        const liveCleaned: Record<string, boolean> = {};
        const liveFileNames: Record<string, string> = {};
        const presentBox1Keys = new Set<string>();

        snap.docs.forEach((d) => {
          const data = d.data() as {
            slotKey?: string;
            dataUrl?: string;
            fileName?: string;
            dividerCleaned?: boolean;
          };
          if (typeof data.slotKey === 'string' && typeof data.dataUrl === 'string') {
            const canonical = resolveCanonicalBox1SlotKey(data.slotKey);
            presentBox1Keys.add(data.slotKey);
            presentBox1Keys.add(canonical);
            liveBox1[canonical] = data.dataUrl;
            if (typeof data.fileName === 'string' && data.fileName) {
              liveFileNames[canonical] = data.fileName;
            }
            if (data.dividerCleaned) {
              liveCleaned[canonical] = true;
            }
          }
        });

        // Legacy assets are merged on read below without auto-writing migration docs on every boot.
        void migrationStarted;
        void presentBox1Keys;

        const merged = normalizeBox1VaultAssets({
          ...legacyCache.assets,
          ...liveBox1,
        });
        const mergedCleaned = {
          ...legacyCache.cleanedMap,
          ...liveCleaned,
        };
        const mergedFileNames = {
          ...legacyCache.fileNames,
          ...liveFileNames,
        };
        onData(merged, mergedCleaned, mergedFileNames);
      })();
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, box1Path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

// --- BOX 2 FIRESTORE CRUD & SUBSCRIPTIONS ---

export async function saveCloudRewardCard(card: RewardCardDoc): Promise<void> {
  if (isFirestoreWriteQuotaPaused()) return;
  const path = `${SHIP_DOC_PATH}/rewards/${card.itemId}`;
  const origName = (card.originalFileName || card.fileName).slice(0, 220);
  try {
    await execFirestoreWrite(() =>
      setDoc(doc(db, 'horizons', 'explorer_scott', 'rewards', card.itemId), {
        shipId: 'explorer_scott',
        itemId: card.itemId,
        pageNumber: Math.max(1, Math.min(99, Math.floor(card.pageNumber || 1))),
        title: card.title.slice(0, 160),
        rarity: card.rarity,
        fileName: card.fileName.slice(0, 220),
        originalFileName: origName,
        dataUrl: card.dataUrl.slice(0, 960000),
        inPhysicalStash: Boolean(card.inPhysicalStash),
        physicalCollected: Boolean(card.physicalCollected),
        queuedNextDrop: Boolean(card.queuedNextDrop),
        unlocked: Boolean(card.unlocked),
        unlockedAt: Math.max(0, Math.floor(card.unlockedAt || 0)),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    if (isQuotaExceededError(error)) {
      markFirestoreWriteQuotaExhausted();
      return;
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateCloudRewardFlags(
  itemId: string,
  patch: Partial<
    Pick<
      RewardCardDoc,
      | 'inPhysicalStash'
      | 'physicalCollected'
      | 'queuedNextDrop'
      | 'unlocked'
      | 'unlockedAt'
      | 'rarity'
      | 'pageNumber'
      | 'title'
      | 'originalFileName'
    >
  >
): Promise<void> {
  if (isFirestoreWriteQuotaPaused()) return;
  const path = `${SHIP_DOC_PATH}/rewards/${itemId}`;
  try {
    await execFirestoreWrite(() =>
      updateDoc(doc(db, 'horizons', 'explorer_scott', 'rewards', itemId), {
        ...patch,
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    if (isQuotaExceededError(error)) {
      markFirestoreWriteQuotaExhausted();
      return;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudRewardCard(itemId: string): Promise<void> {
  if (isFirestoreWriteQuotaPaused()) return;
  const path = `${SHIP_DOC_PATH}/rewards/${itemId}`;
  try {
    await execFirestoreWrite(() =>
      deleteDoc(doc(db, 'horizons', 'explorer_scott', 'rewards', itemId))
    );
  } catch (error) {
    if (isQuotaExceededError(error)) {
      markFirestoreWriteQuotaExhausted();
      return;
    }
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeCloudRewards(
  onData: (rewards: Record<string, RewardCardDoc>) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const rewardsPath = `${SHIP_DOC_PATH}/rewards`;
  const q = query(
    collection(db, 'horizons', 'explorer_scott', 'rewards'),
    where('shipId', '==', 'explorer_scott')
  );
  return onSnapshot(
    q,
    (snap) => {
      const next: Record<string, RewardCardDoc> = {};
      snap.docs.forEach((d) => {
        const data = d.data() as RewardCardDoc;
        if (data && typeof data.itemId === 'string') {
          next[data.itemId] = data;
        }
      });
      onData(next);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, rewardsPath);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function saveCloudCollectionPage(page: CollectionPageDoc): Promise<void> {
  if (isFirestoreWriteQuotaPaused()) return;
  const docId = `page_${page.pageNumber}`;
  const path = `${SHIP_DOC_PATH}/collection_pages/${docId}`;
  try {
    await execFirestoreWrite(() =>
      setDoc(doc(db, 'horizons', 'explorer_scott', 'collection_pages', docId), {
        shipId: 'explorer_scott',
        pageNumber: page.pageNumber,
        fileName: page.fileName.slice(0, 220),
        dataUrl: page.dataUrl.slice(0, 960000),
        unlocked: Boolean(page.unlocked),
        unlockedAt: Math.max(0, Math.floor(page.unlockedAt || 0)),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    if (isQuotaExceededError(error)) {
      markFirestoreWriteQuotaExhausted();
      return;
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function unlockCloudCollectionPage(pageNumber: number): Promise<void> {
  if (isFirestoreWriteQuotaPaused()) return;
  const docId = `page_${pageNumber}`;
  const path = `${SHIP_DOC_PATH}/collection_pages/${docId}`;
  try {
    await execFirestoreWrite(() =>
      updateDoc(doc(db, 'horizons', 'explorer_scott', 'collection_pages', docId), {
        unlocked: true,
        unlockedAt: Date.now(),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    if (isQuotaExceededError(error)) {
      markFirestoreWriteQuotaExhausted();
      return;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeCloudCollectionPages(
  onData: (pages: Record<number, CollectionPageDoc>) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const pagesPath = `${SHIP_DOC_PATH}/collection_pages`;
  const q = query(
    collection(db, 'horizons', 'explorer_scott', 'collection_pages'),
    where('shipId', '==', 'explorer_scott')
  );
  return onSnapshot(
    q,
    (snap) => {
      const next: Record<number, CollectionPageDoc> = {};
      snap.docs.forEach((d) => {
        const data = d.data() as CollectionPageDoc;
        if (
          data &&
          typeof data.pageNumber === 'number' &&
          data.pageNumber >= 1 &&
          data.pageNumber <= 23 &&
          d.id !== 'page_0' &&
          d.id !== 'page_000'
        ) {
          next[data.pageNumber] = data;
        }
      });
      onData(next);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, pagesPath);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function saveCloudCreatureDossier(creature: CreatureDossierDoc): Promise<void> {
  if (isFirestoreWriteQuotaPaused()) return;
  const path = `${SHIP_DOC_PATH}/creatures/${creature.slug}`;
  try {
    await execFirestoreWrite(() =>
      setDoc(doc(db, 'horizons', 'explorer_scott', 'creatures', creature.slug), {
        shipId: 'explorer_scott',
        slug: creature.slug.slice(0, 128),
        zoneKey: creature.zoneKey.slice(0, 64),
        zoneNumber: Math.max(1, Math.min(11, Math.floor(creature.zoneNumber || 1))),
        creatureName: creature.creatureName.slice(0, 120),
        fileName: creature.fileName.slice(0, 220),
        dataUrl: creature.dataUrl.slice(0, 960000),
        isSpoilerZypurium: Boolean(creature.isSpoilerZypurium),
        unlocked: Boolean(creature.unlocked),
        lockedNoRevision: Boolean(creature.lockedNoRevision),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    if (isQuotaExceededError(error)) {
      markFirestoreWriteQuotaExhausted();
      return;
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeCloudCreatures(
  onData: (creatures: Record<string, CreatureDossierDoc>) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const creaturesPath = `${SHIP_DOC_PATH}/creatures`;
  const q = query(
    collection(db, 'horizons', 'explorer_scott', 'creatures'),
    where('shipId', '==', 'explorer_scott')
  );
  return onSnapshot(
    q,
    (snap) => {
      const next: Record<string, CreatureDossierDoc> = {};
      snap.docs.forEach((d) => {
        const data = d.data() as CreatureDossierDoc;
        if (data && typeof data.slug === 'string') {
          next[data.slug] = data;
        }
      });
      onData(next);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, creaturesPath);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function saveCloudBookPage(page: BookPageDoc): Promise<void> {
  if (isFirestoreWriteQuotaPaused()) return;
  const path = `${SHIP_DOC_PATH}/book_pages/${page.slotKey}`;
  try {
    await execFirestoreWrite(() =>
      setDoc(doc(db, 'horizons', 'explorer_scott', 'book_pages', page.slotKey), {
        shipId: 'explorer_scott',
        slotKey: page.slotKey,
        fileName: page.fileName.slice(0, 220),
        mimeType: page.mimeType.slice(0, 80),
        dataUrl: page.dataUrl.slice(0, 960000),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    if (isQuotaExceededError(error)) {
      markFirestoreWriteQuotaExhausted();
      return;
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCloudBookPage(slotKey: BookPageSlotKey): Promise<void> {
  if (isFirestoreWriteQuotaPaused()) return;
  const path = `${SHIP_DOC_PATH}/book_pages/${slotKey}`;
  try {
    await execFirestoreWrite(() =>
      deleteDoc(doc(db, 'horizons', 'explorer_scott', 'book_pages', slotKey))
    );
  } catch (error) {
    if (isQuotaExceededError(error)) {
      markFirestoreWriteQuotaExhausted();
      return;
    }
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeCloudBookPages(
  onData: (bookPages: Partial<Record<BookPageSlotKey, BookPageDoc>>) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = `${SHIP_DOC_PATH}/book_pages`;
  const q = query(
    collection(db, 'horizons', 'explorer_scott', 'book_pages'),
    where('shipId', '==', 'explorer_scott')
  );
  return onSnapshot(
    q,
    (snap) => {
      const next: Partial<Record<BookPageSlotKey, BookPageDoc>> = {};
      snap.docs.forEach((d) => {
        const data = d.data() as BookPageDoc;
        if (data && typeof data.slotKey === 'string') {
          next[data.slotKey] = data;
        }
      });
      onData(next);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function deleteCloudCreatureDossier(slug: string): Promise<void> {
  if (isFirestoreWriteQuotaPaused()) return;
  const path = `${SHIP_DOC_PATH}/creatures/${slug}`;
  try {
    await execFirestoreWrite(() =>
      deleteDoc(doc(db, 'horizons', 'explorer_scott', 'creatures', slug))
    );
  } catch (error) {
    if (isQuotaExceededError(error)) {
      markFirestoreWriteQuotaExhausted();
      return;
    }
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteCloudCollectionPage(pageDocId: string): Promise<void> {
  if (isFirestoreWriteQuotaPaused()) return;
  const path = `${SHIP_DOC_PATH}/collection_pages/${pageDocId}`;
  try {
    await execFirestoreWrite(() =>
      deleteDoc(doc(db, 'horizons', 'explorer_scott', 'collection_pages', pageDocId))
    );
  } catch (error) {
    if (isQuotaExceededError(error)) {
      markFirestoreWriteQuotaExhausted();
      return;
    }
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function cleanupMisplacedBox2Vault(
  localCreatures?: Record<string, CreatureDossierDoc>,
  options?: { localOnly?: boolean }
): Promise<{
  removedCreatureSlugs: string[];
  removedPageDocIds: string[];
}> {
  const removedCreatureSlugs: string[] = [];
  const removedPageDocIds: string[] = [];

  // 1. Clean known local/state creatures
  if (localCreatures) {
    for (const [slug, creature] of Object.entries(localCreatures)) {
      if (!isValidCreatureEntry(creature)) {
        await deleteLocalBox2Creature(slug);
        removedCreatureSlugs.push(slug);
      }
    }
  }
  await deleteLocalBox2CollectionPage('page_0');
  await deleteLocalBox2CollectionPage('page_000');

  // 2. Scan and clean Firestore creatures & collection_pages (skipped on boot when localOnly is true)
  if (!options?.localOnly && !isFirestoreWriteQuotaPaused()) {
    try {
      const creaturesSnap = await getDocs(
        query(
          collection(db, 'horizons', 'explorer_scott', 'creatures'),
          where('shipId', '==', 'explorer_scott')
        )
      );
      for (const d of creaturesSnap.docs) {
        if (isFirestoreWriteQuotaPaused()) break;
        const data = d.data() as CreatureDossierDoc;
        if (!isValidCreatureEntry(data)) {
          await deleteDoc(d.ref);
          await deleteLocalBox2Creature(d.id);
          if (!removedCreatureSlugs.includes(d.id)) {
            removedCreatureSlugs.push(d.id);
          }
        }
      }

      const pagesSnap = await getDocs(
        query(
          collection(db, 'horizons', 'explorer_scott', 'collection_pages'),
          where('shipId', '==', 'explorer_scott')
        )
      );
      for (const d of pagesSnap.docs) {
        if (isFirestoreWriteQuotaPaused()) break;
        const data = d.data() as CollectionPageDoc;
        if (
          d.id === 'page_0' ||
          d.id === 'page_000' ||
          !/^page_([1-9]|1[0-9]|2[0-3])$/.test(d.id) ||
          typeof data.pageNumber !== 'number' ||
          data.pageNumber < 1 ||
          data.pageNumber > 23
        ) {
          await deleteDoc(d.ref);
          await deleteLocalBox2CollectionPage(d.id);
          removedPageDocIds.push(d.id);
        }
      }
    } catch (err) {
      if (isQuotaExceededError(err)) {
        markFirestoreWriteQuotaExhausted();
      }
      // Best-effort cleanup if offline
    }
  }

  return { removedCreatureSlugs, removedPageDocIds };
}

