import { incrementGoalProgressMap } from '../lib/curriculumGoals';
import {
  TARGET_ROUTINE_IDS,
  type AuthorizedTitle,
  type HorizonShipState,
  type ProtocolId,
  type ProtocolStagesMap,
  type RoutineMasteryMap,
  type RoutineMissCounterMap,
  type ScaffoldingStage,
  type TargetRoutineId,
  type TargetRoutineStagesMap,
} from '../types/horizon';

export const DAILY_SYNC_CONTEXT_KEY = 'horizon_daily_sync_context_v1';
export const LIVE_BANLIST_KEY = 'horizon_live_banlist_v1';
export const SUNDAY_BRIEFING_STORAGE_KEY = 'horizon_sunday_briefing_v1';
export const MAX_LIVE_BANLIST = 50;

export interface DailySyncContext {
  dateKey: string;
  designation: AuthorizedTitle | string;
  dateLabel: string;
  timeLabel: string;
  weather: string;
  schedule: string;
  syncedAtMs: number;
}

export interface SundayBriefingState {
  lastCompletedDateKey: string;
  lastDismissedDateKey: string;
  completedWeeks: number;
}

export function getLocalDateKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function loadDailySyncContext(): DailySyncContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DAILY_SYNC_CONTEXT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DailySyncContext>;
    if (!parsed || typeof parsed.dateKey !== 'string') return null;
    if (parsed.dateKey !== getLocalDateKey()) return null;
    return {
      dateKey: parsed.dateKey,
      designation: parsed.designation || 'Explorer Scott',
      dateLabel: parsed.dateLabel || '',
      timeLabel: parsed.timeLabel || '',
      weather: parsed.weather || '',
      schedule: parsed.schedule || '',
      syncedAtMs: typeof parsed.syncedAtMs === 'number' ? parsed.syncedAtMs : Date.now(),
    };
  } catch {
    return null;
  }
}

export function saveDailySyncContext(
  partial: Partial<Omit<DailySyncContext, 'dateKey' | 'syncedAtMs'>>
): DailySyncContext | null {
  if (typeof window === 'undefined') return null;
  const todayKey = getLocalDateKey();
  const existing = loadDailySyncContext();
  const merged: DailySyncContext = {
    dateKey: todayKey,
    designation: partial.designation || existing?.designation || 'Explorer Scott',
    dateLabel: partial.dateLabel || existing?.dateLabel || '',
    timeLabel: partial.timeLabel || existing?.timeLabel || '',
    weather:
      partial.weather !== undefined ? partial.weather : existing?.weather ?? '',
    schedule:
      partial.schedule !== undefined ? partial.schedule : existing?.schedule ?? '',
    syncedAtMs: Date.now(),
  };
  try {
    window.localStorage.setItem(DAILY_SYNC_CONTEXT_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage quota errors
  }
  return merged;
}

export function clearDailySyncContextForDayOne(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(DAILY_SYNC_CONTEXT_KEY);
    window.localStorage.removeItem(SUNDAY_BRIEFING_STORAGE_KEY);
    window.localStorage.removeItem('ss_horizon_morning_sync_date_v1');
  } catch {
    // Ignore storage errors
  }
}

export function loadLiveBanlist(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LIVE_BANLIST_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
      .slice(-MAX_LIVE_BANLIST);
  } catch {
    return [];
  }
}

export function recordLiveBanlistItems(entries: string[]): string[] {
  if (typeof window === 'undefined') return [];
  const current = loadLiveBanlist();
  const deduped = [...current];
  for (const raw of entries) {
    const clean = raw.replace(/\s+/g, ' ').trim().slice(0, 140);
    if (!clean) continue;
    const existingIdx = deduped.indexOf(clean);
    if (existingIdx !== -1) {
      deduped.splice(existingIdx, 1);
    }
    deduped.push(clean);
  }
  const capped = deduped.slice(-MAX_LIVE_BANLIST);
  try {
    window.localStorage.setItem(LIVE_BANLIST_KEY, JSON.stringify(capped));
  } catch {
    // Ignore storage errors
  }
  return capped;
}

export function clearLiveBanlist(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LIVE_BANLIST_KEY);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Module 9 Auto-Scaffolding Calibration Curve:
 * - Days 1–14: Stage 1 (Strict Micro-Scaffolding)
 * - Days 15–35: Stage 2 (Tactical Clusters & Self-Cue)
 * - Days 36–60: Stage 3 (Guided Milestone Checkpoints)
 * - Days 61–89: Stage 4 (Independent Launch & Self-Monitor)
 * - Days 90+: Stage 5 (Autonomous Mastery)
 */
export function resolveStageFromActiveDays(activeDays: number): ScaffoldingStage {
  if (activeDays >= 90) return 5;
  if (activeDays >= 61) return 4;
  if (activeDays >= 36) return 3;
  if (activeDays >= 15) return 2;
  return 1;
}

/**
 * Silently enforced biological minimum durations (in seconds) for rush detection.
 * Displayed ONLY via calm clock/target windows—never nagging on-screen timers.
 */
export const SILENT_RUSH_MIN_SECONDS: Record<string, number> = {
  shampoo_scalp: 110,
  brush_teeth: 90,
  body_wash_soap: 60,
  cerave_face_ears: 45,
  dry_in_shower: 40,
};

export function getRushGateKeyForStep(stepId: string): keyof typeof SILENT_RUSH_MIN_SECONDS | null {
  switch (stepId) {
    case 'C5':
      return 'shampoo_scalp';
    case 'A6':
    case 'E1':
    case 'am_brush':
      return 'brush_teeth';
    case 'C7':
    case 'C8':
      return 'body_wash_soap';
    case 'A7':
    case 'C3':
      return 'cerave_face_ears';
    case 'C11':
    case 'D1':
      return 'dry_in_shower';
    default:
      return null;
  }
}

export function formatCalmClockTime(ms: number): string {
  return new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export function formatCalmWindowSummary(startedAtMs: number, windowMinutes: number): {
  currentClock: string;
  targetWindowClock: string;
} {
  return {
    currentClock: formatCalmClockTime(Date.now()),
    targetWindowClock: formatCalmClockTime(startedAtMs + Math.max(1, windowMinutes) * 60 * 1000),
  };
}

export function resolveTargetRoutineForProtocol(pid: ProtocolId): TargetRoutineId | null {
  if (pid === 'C') return 'shower';
  if (pid === 'D') return 'pmHygiene';
  if (pid === 'A') return 'amHygiene';
  return null;
}

export function normalizeTargetRoutineStages(
  raw?: Partial<TargetRoutineStagesMap>,
  protocolStages?: ProtocolStagesMap
): TargetRoutineStagesMap {
  return {
    shower: raw?.shower ?? protocolStages?.C ?? 1,
    amHygiene: raw?.amHygiene ?? protocolStages?.A ?? 1,
    pmHygiene: raw?.pmHygiene ?? protocolStages?.D ?? 1,
    bedroom: raw?.bedroom ?? 1,
    laundry: raw?.laundry ?? 1,
    studying: raw?.studying ?? 1,
  };
}

export function normalizeRoutineMasteryStreaks(
  raw?: Partial<RoutineMasteryMap>
): RoutineMasteryMap {
  const clamp14 = (v: unknown) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(14, Math.floor(v))) : 0;
  return {
    shower: clamp14(raw?.shower),
    amHygiene: clamp14(raw?.amHygiene),
    pmHygiene: clamp14(raw?.pmHygiene),
    bedroom: clamp14(raw?.bedroom),
    laundry: clamp14(raw?.laundry),
    studying: clamp14(raw?.studying),
  };
}

export function normalizeRoutineMissCounters(
  raw?: Partial<RoutineMissCounterMap>
): RoutineMissCounterMap {
  const clamp10 = (v: unknown) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(10, Math.floor(v))) : 0;
  return {
    shower: clamp10(raw?.shower),
    amHygiene: clamp10(raw?.amHygiene),
    pmHygiene: clamp10(raw?.pmHygiene),
    bedroom: clamp10(raw?.bedroom),
    laundry: clamp10(raw?.laundry),
    studying: clamp10(raw?.studying),
  };
}

/**
 * 2-Counter Ladder: Clean Quality Pass
 * Increments ONLY the routine's Routine Mastery Counter (0..14) and resets its miss counter to 0.
 * Never penalizes System Honesty Streak (`streakDays`).
 */
export function recordRoutineQualityPass(
  shipState: Pick<
    HorizonShipState,
    'protocolStages' | 'targetRoutineStages' | 'routineMasteryStreaks' | 'routineMissCounters'
  >,
  routineId: TargetRoutineId
): {
  nextTargetStages: TargetRoutineStagesMap;
  nextProtocolStages: ProtocolStagesMap;
  nextMastery: RoutineMasteryMap;
  nextMiss: RoutineMissCounterMap;
  didPromote: boolean;
  newStage: ScaffoldingStage;
} {
  const targetStages = normalizeTargetRoutineStages(
    shipState.targetRoutineStages,
    shipState.protocolStages
  );
  const mastery = normalizeRoutineMasteryStreaks(shipState.routineMasteryStreaks);
  const miss = normalizeRoutineMissCounters(shipState.routineMissCounters);

  const curStage = targetStages[routineId];
  const nextCount = mastery[routineId] + 1;
  let newStage = curStage;
  let didPromote = false;

  if (nextCount >= 14 && curStage < 5) {
    newStage = (curStage + 1) as ScaffoldingStage;
    didPromote = true;
    mastery[routineId] = 0;
  } else {
    mastery[routineId] = Math.min(14, nextCount);
  }
  miss[routineId] = 0;
  targetStages[routineId] = newStage;

  const nextProtocolStages: ProtocolStagesMap = { ...shipState.protocolStages };
  if (routineId === 'shower') nextProtocolStages.C = newStage;
  if (routineId === 'pmHygiene') nextProtocolStages.D = newStage;

  return {
    nextTargetStages: targetStages,
    nextProtocolStages,
    nextMastery: mastery,
    nextMiss: miss,
    didPromote,
    newStage,
  };
}

/**
 * 2-Counter Ladder: Quality Miss Handler
 * Preserves System Honesty Streak (`streakDays`) completely untouched!
 * Tracks consecutive quality misses on `routineId`; after 3 consecutive misses, resets THAT
 * routine's Routine Mastery Counter to 0/14 and downshifts 1 scaffolding stage cleanly (floor 0).
 */
export function recordRoutineQualityMiss(
  shipState: Pick<
    HorizonShipState,
    'protocolStages' | 'targetRoutineStages' | 'routineMasteryStreaks' | 'routineMissCounters'
  >,
  routineId: TargetRoutineId
): {
  nextTargetStages: TargetRoutineStagesMap;
  nextProtocolStages: ProtocolStagesMap;
  nextMastery: RoutineMasteryMap;
  nextMiss: RoutineMissCounterMap;
  didResetCounter: boolean;
  didDownshift: boolean;
  newStage: ScaffoldingStage;
  missCount: number;
} {
  const targetStages = normalizeTargetRoutineStages(
    shipState.targetRoutineStages,
    shipState.protocolStages
  );
  const mastery = normalizeRoutineMasteryStreaks(shipState.routineMasteryStreaks);
  const miss = normalizeRoutineMissCounters(shipState.routineMissCounters);

  const curStage = targetStages[routineId];
  const incrementedMiss = miss[routineId] + 1;
  let didResetCounter = false;
  let didDownshift = false;
  let newStage = curStage;

  if (incrementedMiss >= 3) {
    didResetCounter = true;
    mastery[routineId] = 0;
    miss[routineId] = 0;
    if (curStage > 0) {
      newStage = (curStage - 1) as ScaffoldingStage;
      targetStages[routineId] = newStage;
      didDownshift = true;
    }
  } else {
    miss[routineId] = incrementedMiss;
  }

  const nextProtocolStages: ProtocolStagesMap = { ...shipState.protocolStages };
  if (routineId === 'shower') nextProtocolStages.C = newStage;
  if (routineId === 'pmHygiene') nextProtocolStages.D = newStage;

  return {
    nextTargetStages: targetStages,
    nextProtocolStages,
    nextMastery: mastery,
    nextMiss: miss,
    didResetCounter,
    didDownshift,
    newStage,
    missCount: miss[routineId],
  };
}

/**
 * Self-Advocacy / Proactive Co-Pilot Activation: Zero Streak or Miss Penalty!
 * Shifts the active routine directly into Stage 0 Full Body-Doubling Co-Pilot.
 */
export function shiftRoutineToStage0Patch(
  shipState: Pick<HorizonShipState, 'protocolStages' | 'targetRoutineStages'>,
  routineId: TargetRoutineId
): {
  nextTargetStages: TargetRoutineStagesMap;
  nextProtocolStages: ProtocolStagesMap;
  didShift: boolean;
} {
  const targetStages = normalizeTargetRoutineStages(
    shipState.targetRoutineStages,
    shipState.protocolStages
  );
  const nextProtocolStages: ProtocolStagesMap = { ...shipState.protocolStages };
  const prevTarget = targetStages[routineId];
  let didShift = prevTarget !== 0;

  targetStages[routineId] = 0;
  if (routineId === 'shower') {
    didShift = didShift || nextProtocolStages.C !== 0;
    nextProtocolStages.C = 0;
  } else if (routineId === 'pmHygiene') {
    didShift = didShift || nextProtocolStages.D !== 0;
    nextProtocolStages.D = 0;
  } else if (routineId === 'amHygiene') {
    didShift = didShift || nextProtocolStages.A !== 0;
    nextProtocolStages.A = 0;
  }

  return {
    nextTargetStages: targetStages,
    nextProtocolStages,
    didShift,
  };
}

export function buildAllRoutinesStagePatch(stage: ScaffoldingStage): {
  targetRoutineStages: TargetRoutineStagesMap;
} {
  const out = {} as TargetRoutineStagesMap;
  for (const id of TARGET_ROUTINE_IDS) {
    out[id] = stage;
  }
  return { targetRoutineStages: out };
}

/**
 * Automatically promotes any goals/protocols that meet active consistency milestones,
 * while NEVER overriding a lower manual calibration unless consistency organically clears it.
 */
export function evaluateStageAutoAdvancement(
  shipState: HorizonShipState,
  goalIdsJustPracticed: string[]
): {
  nextGoalProgress: HorizonShipState['goalProgress'];
  promotedGoals: string[];
} {
  const recommended = resolveStageFromActiveDays(shipState.streakDays);
  const nextGoalProgress = incrementGoalProgressMap(
    shipState.goalProgress,
    goalIdsJustPracticed
  );
  const promotedGoals: string[] = [];

  for (const gid of goalIdsJustPracticed) {
    const entry = nextGoalProgress[gid];
    if (!entry) continue;
    // Require both streak window AND consistent repetitions before graduating above Stage 1
    const repStage: ScaffoldingStage =
      entry.practiceCount >= 45
        ? 5
        : entry.practiceCount >= 28
          ? 4
          : entry.practiceCount >= 16
            ? 3
            : entry.practiceCount >= 7
              ? 2
              : 1;
    const earnedStage = Math.min(recommended, repStage) as ScaffoldingStage;
    if (earnedStage > entry.stage) {
      nextGoalProgress[gid] = {
        ...entry,
        stage: earnedStage,
      };
      promotedGoals.push(gid);
    }
  }

  return { nextGoalProgress, promotedGoals };
}

/**
 * Module 9 Non-Shaming Honest Report Protocol:
 * Preserves Scott's active consistency streak whenever he honestly reports a missed step/stall
 * (streaks ONLY reset via explicit Chief Engineer "Sensor Desync" button), and shifts the
 * active protocol back to Stage 0/1 guided support cleanly.
 */
export function buildHonestMissDownshiftPatch(
  currentStages: ProtocolStagesMap,
  protocolId: ProtocolId,
  targetStage: ScaffoldingStage = 1
): {
  nextStages: ProtocolStagesMap;
  didDownshift: boolean;
} {
  const current = currentStages[protocolId] ?? 1;
  if (current <= targetStage) {
    return { nextStages: currentStages, didDownshift: false };
  }
  return {
    nextStages: {
      ...currentStages,
      [protocolId]: targetStage,
    },
    didDownshift: true,
  };
}

export function loadSundayBriefingState(): SundayBriefingState {
  if (typeof window === 'undefined') {
    return { lastCompletedDateKey: '', lastDismissedDateKey: '', completedWeeks: 0 };
  }
  try {
    const raw = window.localStorage.getItem(SUNDAY_BRIEFING_STORAGE_KEY);
    if (!raw) return { lastCompletedDateKey: '', lastDismissedDateKey: '', completedWeeks: 0 };
    const parsed = JSON.parse(raw) as Partial<SundayBriefingState>;
    return {
      lastCompletedDateKey: parsed.lastCompletedDateKey || '',
      lastDismissedDateKey: parsed.lastDismissedDateKey || '',
      completedWeeks: typeof parsed.completedWeeks === 'number' ? parsed.completedWeeks : 0,
    };
  } catch {
    return { lastCompletedDateKey: '', lastDismissedDateKey: '', completedWeeks: 0 };
  }
}

export function isSundayTacticalBriefingDue(now = new Date()): boolean {
  if (now.getDay() !== 0) return false;
  const todayKey = getLocalDateKey(now);
  const st = loadSundayBriefingState();
  return st.lastCompletedDateKey !== todayKey && st.lastDismissedDateKey !== todayKey;
}

export function markSundayTacticalBriefingDoneToday(now = new Date()): void {
  if (typeof window === 'undefined') return;
  const todayKey = getLocalDateKey(now);
  const st = loadSundayBriefingState();
  const next: SundayBriefingState = {
    lastCompletedDateKey: todayKey,
    lastDismissedDateKey: todayKey,
    completedWeeks: st.lastCompletedDateKey === todayKey ? st.completedWeeks : st.completedWeeks + 1,
  };
  try {
    window.localStorage.setItem(SUNDAY_BRIEFING_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
}

export function dismissSundayTacticalBriefingToday(now = new Date()): void {
  if (typeof window === 'undefined') return;
  const todayKey = getLocalDateKey(now);
  const st = loadSundayBriefingState();
  const next: SundayBriefingState = {
    ...st,
    lastDismissedDateKey: todayKey,
  };
  try {
    window.localStorage.setItem(SUNDAY_BRIEFING_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
}

// ---------------------------------------------------------------------------
// 100% SECRET SELF-ADVOCACY COUNTER & RUBBER DUCKY ("BUOYANCY BEACON") VAULT
// Strictly hidden from Explorer Scott's UI until a surprise duck is earned!
// ---------------------------------------------------------------------------

export const SELF_ADVOCACY_SECRET_KEY = 'horizon_self_advocacy_v1';
export const SELF_ADVOCACY_UPDATED_EVENT = 'horizon-self-advocacy-updated';
export const IN_APP_ADVOCACY_COOLDOWN_MS = 3 * 60 * 60 * 1000; // 3 hours

const RUBBER_DUCK_DB_NAME = 'horizon_rubber_ducky_photos_v1';
const RUBBER_DUCK_STORE_NAME = 'ducks';

export type AdvocacySourceType =
  | 'in_app_help'
  | 'in_app_vocab'
  | 'in_app_sanctum'
  | 'real_world'
  | 'parent_manual';

export interface AdvocacyHistoryEntry {
  id: string;
  timestamp: number;
  dateLabel: string;
  source: AdvocacySourceType;
  pointsAwarded: number;
  detail: string;
  reasonSnippet?: string;
}

export interface RubberDuckyVaultItem {
  id: string;
  name: string;
  fileName?: string;
  hasPhoto: boolean;
  revealed: boolean;
  revealedAt?: number;
  unlockedReason?: string;
  createdAt: number;
}

export interface PendingOvernightDuckDrop {
  duckId: string | null;
  duckName: string;
  hasPhoto: boolean;
  reason: string;
  source: AdvocacySourceType;
  triggeredAt: number;
  unlockedNumber: number;
  beaconNumber?: number;
  fileName?: string;
}

export interface SelfAdvocacySecretState {
  secretPoints: number;
  targetThreshold: number;
  totalDucksEarned: number;
  lastInAppHelpCreditAt: number;
  advocacyHistory: AdvocacyHistoryEntry[];
  ducks: RubberDuckyVaultItem[];
  pendingOvernightDuckDrop: PendingOvernightDuckDrop | null;
  canvaBuoyancyArchiveUrl?: string;
}

export const DEFAULT_SELF_ADVOCACY_STATE: SelfAdvocacySecretState = {
  secretPoints: 0,
  targetThreshold: 5,
  totalDucksEarned: 0,
  lastInAppHelpCreditAt: 0,
  advocacyHistory: [],
  ducks: [],
  pendingOvernightDuckDrop: null,
  canvaBuoyancyArchiveUrl: '',
};

export function rollNextVariableRatioThreshold(): number {
  return 6 + Math.floor(Math.random() * 3); // 6, 7, or 8
}

export function loadSelfAdvocacyState(): SelfAdvocacySecretState {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_SELF_ADVOCACY_STATE };
  }
  try {
    const raw = window.localStorage.getItem(SELF_ADVOCACY_SECRET_KEY);
    if (!raw) return { ...DEFAULT_SELF_ADVOCACY_STATE };
    const parsed = JSON.parse(raw) as Partial<SelfAdvocacySecretState>;
    const secretPoints =
      typeof parsed.secretPoints === 'number' && Number.isFinite(parsed.secretPoints)
        ? Math.max(0, Math.floor(parsed.secretPoints))
        : 0;
    const targetThreshold =
      typeof parsed.targetThreshold === 'number' && Number.isFinite(parsed.targetThreshold)
        ? Math.max(1, Math.min(25, Math.floor(parsed.targetThreshold)))
        : 5;
    const totalDucksEarned =
      typeof parsed.totalDucksEarned === 'number' && Number.isFinite(parsed.totalDucksEarned)
        ? Math.max(0, Math.floor(parsed.totalDucksEarned))
        : 0;
    const lastInAppHelpCreditAt =
      typeof parsed.lastInAppHelpCreditAt === 'number' && Number.isFinite(parsed.lastInAppHelpCreditAt)
        ? Math.max(0, parsed.lastInAppHelpCreditAt)
        : 0;
    const advocacyHistory = Array.isArray(parsed.advocacyHistory)
      ? parsed.advocacyHistory.filter(
          (entry): entry is AdvocacyHistoryEntry =>
            Boolean(entry) && typeof entry.id === 'string' && typeof entry.detail === 'string'
        )
      : [];
    const ducks = Array.isArray(parsed.ducks)
      ? parsed.ducks.filter(
          (d): d is RubberDuckyVaultItem =>
            Boolean(d) && typeof d.id === 'string' && typeof d.name === 'string'
        )
      : [];
    const pendingOvernightDuckDrop =
      parsed.pendingOvernightDuckDrop &&
      typeof parsed.pendingOvernightDuckDrop === 'object' &&
      typeof parsed.pendingOvernightDuckDrop.duckName === 'string'
        ? parsed.pendingOvernightDuckDrop
        : null;

    const canvaBuoyancyArchiveUrl =
      typeof parsed.canvaBuoyancyArchiveUrl === 'string' ? parsed.canvaBuoyancyArchiveUrl : '';

    return {
      secretPoints,
      targetThreshold,
      totalDucksEarned,
      lastInAppHelpCreditAt,
      advocacyHistory,
      ducks,
      pendingOvernightDuckDrop,
      canvaBuoyancyArchiveUrl,
    };
  } catch {
    return { ...DEFAULT_SELF_ADVOCACY_STATE };
  }
}

export function saveSelfAdvocacyState(next: SelfAdvocacySecretState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SELF_ADVOCACY_SECRET_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(SELF_ADVOCACY_UPDATED_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

const BUOYANCY_ARCHIVE_STORE_NAME = 'archive_pages';
export const BUOYANCY_ARCHIVE_UPDATED_EVENT = 'horizon-buoyancy-archive-updated';

function openRubberDuckPhotoDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(RUBBER_DUCK_DB_NAME, 2);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(RUBBER_DUCK_STORE_NAME)) {
        db.createObjectStore(RUBBER_DUCK_STORE_NAME, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(BUOYANCY_ARCHIVE_STORE_NAME)) {
        db.createObjectStore(BUOYANCY_ARCHIVE_STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveRubberDuckPhoto(id: string, dataUrl: string): Promise<void> {
  if (typeof window === 'undefined' || !window.indexedDB) return;
  const db = await openRubberDuckPhotoDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(RUBBER_DUCK_STORE_NAME, 'readwrite');
    tx.objectStore(RUBBER_DUCK_STORE_NAME).put({ id, dataUrl });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getRubberDuckPhoto(id: string | null | undefined): Promise<string | null> {
  if (!id || typeof window === 'undefined' || !window.indexedDB) return null;
  try {
    const db = await openRubberDuckPhotoDb();
    return await new Promise<string | null>((resolve) => {
      const tx = db.transaction(RUBBER_DUCK_STORE_NAME, 'readonly');
      const req = tx.objectStore(RUBBER_DUCK_STORE_NAME).get(id);
      req.onsuccess = () => {
        const res = req.result as { id: string; dataUrl?: string } | undefined;
        resolve(typeof res?.dataUrl === 'string' ? res.dataUrl : null);
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function getAllRubberDuckPhotos(): Promise<Record<string, string>> {
  if (typeof window === 'undefined' || !window.indexedDB) return {};
  try {
    const db = await openRubberDuckPhotoDb();
    return await new Promise<Record<string, string>>((resolve) => {
      const tx = db.transaction(RUBBER_DUCK_STORE_NAME, 'readonly');
      const req = tx.objectStore(RUBBER_DUCK_STORE_NAME).getAll();
      req.onsuccess = () => {
        const rows = (req.result as Array<{ id: string; dataUrl?: string }> | undefined) ?? [];
        const out: Record<string, string> = {};
        for (const r of rows) {
          if (r && typeof r.id === 'string' && typeof r.dataUrl === 'string') {
            out[r.id] = r.dataUrl;
          }
        }
        resolve(out);
      };
      req.onerror = () => resolve({});
    });
  } catch {
    return {};
  }
}

export async function deleteRubberDuckPhoto(id: string): Promise<void> {
  if (typeof window === 'undefined' || !window.indexedDB) return;
  try {
    const db = await openRubberDuckPhotoDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(RUBBER_DUCK_STORE_NAME, 'readwrite');
      tx.objectStore(RUBBER_DUCK_STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore storage cleanup errors
  }
}

export function cleanRubberDuckNameFromFilename(fileName: string): string {
  const base = fileName
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!base) return 'Mystery Rubber Duck';
  return base.replace(/\b[a-z]/g, (ch) => ch.toUpperCase()).slice(0, 80);
}

export async function compressRubberDuckImage(file: File): Promise<string> {
  const rawUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error || new Error('Failed reading image'));
    reader.readAsDataURL(file);
  });

  if (!rawUrl || typeof Image === 'undefined') return rawUrl;

  return await new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 720;
      const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      try {
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      } catch {
        resolve(rawUrl);
      }
    };
    img.onerror = () => resolve(rawUrl);
    img.src = rawUrl;
  });
}

export async function addRubberDuckToVault(
  name: string,
  file?: File | null
): Promise<SelfAdvocacySecretState> {
  const state = loadSelfAdvocacyState();
  const id = `duck_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const resolvedName =
    name.trim() || (file ? cleanRubberDuckNameFromFilename(file.name) : `Buoyancy Duck #${state.ducks.length + 1}`);
  let hasPhoto = false;
  if (file) {
    const dataUrl = await compressRubberDuckImage(file);
    await saveRubberDuckPhoto(id, dataUrl);
    hasPhoto = true;
  }
  const item: RubberDuckyVaultItem = {
    id,
    name: resolvedName.slice(0, 80),
    fileName: file?.name,
    hasPhoto,
    revealed: false,
    createdAt: Date.now(),
  };
  const next: SelfAdvocacySecretState = {
    ...state,
    ducks: [...state.ducks, item],
  };
  saveSelfAdvocacyState(next);
  return next;
}

export function updateRubberDuckInVault(
  id: string,
  patch: Partial<Pick<RubberDuckyVaultItem, 'name' | 'revealed'>>
): SelfAdvocacySecretState {
  const state = loadSelfAdvocacyState();
  const next: SelfAdvocacySecretState = {
    ...state,
    ducks: state.ducks.map((d) =>
      d.id === id
        ? {
            ...d,
            ...(typeof patch.name === 'string' && patch.name.trim()
              ? { name: patch.name.trim().slice(0, 80) }
              : {}),
            ...(typeof patch.revealed === 'boolean'
              ? { revealed: patch.revealed, ...(patch.revealed ? {} : { revealedAt: undefined, unlockedReason: undefined }) }
              : {}),
          }
        : d
    ),
  };
  saveSelfAdvocacyState(next);
  return next;
}

export async function removeRubberDuckFromVault(id: string): Promise<SelfAdvocacySecretState> {
  const state = loadSelfAdvocacyState();
  await deleteRubberDuckPhoto(id);
  const next: SelfAdvocacySecretState = {
    ...state,
    ducks: state.ducks.filter((d) => d.id !== id),
  };
  saveSelfAdvocacyState(next);
  return next;
}

export function setSelfAdvocacyThreshold(threshold: number): SelfAdvocacySecretState {
  const state = loadSelfAdvocacyState();
  const clamped = Math.max(1, Math.min(25, Math.floor(threshold) || 5));
  const next: SelfAdvocacySecretState = {
    ...state,
    targetThreshold: clamped,
  };
  saveSelfAdvocacyState(next);
  return next;
}

export function setCanvaBuoyancyArchiveUrl(url: string): SelfAdvocacySecretState {
  const state = loadSelfAdvocacyState();
  const next: SelfAdvocacySecretState = {
    ...state,
    canvaBuoyancyArchiveUrl: url.trim(),
  };
  saveSelfAdvocacyState(next);
  return next;
}

/**
 * Resets secretPoints to 0 and targetThreshold back to 5 on Fresh Day One Launch,
 * while keeping all uploaded Rubber Ducky photos, Canva URL, and Archive pages intact!
 */
export function resetSelfAdvocacyForDayOne(): SelfAdvocacySecretState {
  const current = loadSelfAdvocacyState();
  const next: SelfAdvocacySecretState = {
    ...current,
    secretPoints: 0,
    targetThreshold: 5,
    totalDucksEarned: 0,
    lastInAppHelpCreditAt: 0,
    advocacyHistory: [],
    ducks: current.ducks.map((d) => ({
      ...d,
      revealed: false,
      revealedAt: undefined,
      unlockedReason: undefined,
    })),
    pendingOvernightDuckDrop: null,
  };
  saveSelfAdvocacyState(next);
  return next;
}

export function recordSecretAdvocacyCredit(opts: {
  source: AdvocacySourceType;
  detail: string;
  reasonSnippet?: string;
  isBedtimeWindow?: boolean;
  bypassCooldown?: boolean;
}): {
  awardedPoints: number;
  cooldownBlocked: boolean;
  triggeredDrop: PendingOvernightDuckDrop | null;
  heldOvernight: boolean;
  state: SelfAdvocacySecretState;
} {
  const now = Date.now();
  const state = loadSelfAdvocacyState();
  const isInAppSource =
    opts.source === 'in_app_help' ||
    opts.source === 'in_app_vocab' ||
    opts.source === 'in_app_sanctum';

  if (
    isInAppSource &&
    !opts.bypassCooldown &&
    state.lastInAppHelpCreditAt > 0 &&
    now - state.lastInAppHelpCreditAt <= IN_APP_ADVOCACY_COOLDOWN_MS
  ) {
    return {
      awardedPoints: 0,
      cooldownBlocked: true,
      triggeredDrop: null,
      heldOvernight: false,
      state,
    };
  }

  const pointsToAdd =
    opts.source === 'real_world' || opts.source === 'parent_manual' ? 2 : 1;
  const nextPointsRaw = state.secretPoints + pointsToAdd;
  const dateLabel = new Date(now).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  const logEntry: AdvocacyHistoryEntry = {
    id: `adv_${now}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: now,
    dateLabel,
    source: opts.source,
    pointsAwarded: pointsToAdd,
    detail: opts.detail.slice(0, 180),
    reasonSnippet: opts.reasonSnippet?.slice(0, 180),
  };

  const nextHistory = [logEntry, ...state.advocacyHistory].slice(0, 100);
  const nextLastInApp = isInAppSource ? now : state.lastInAppHelpCreditAt;

  if (nextPointsRaw >= state.targetThreshold) {
    const unrevealedDuck = state.ducks.find((d) => !d.revealed) ?? null;
    const nextTotalDucks = state.totalDucksEarned + 1;
    const unlockReason =
      opts.reasonSnippet ||
      opts.detail ||
      'Speaking up and advocating for himself like a true Mission Commander';
    const nextDucks = unrevealedDuck
      ? state.ducks.map((d) =>
          d.id === unrevealedDuck.id
            ? {
                ...d,
                revealed: true,
                revealedAt: now,
                unlockedReason: unlockReason,
              }
            : d
        )
      : state.ducks;

    const paddedNum = String(nextTotalDucks).padStart(3, '0');
    const dropPayload: PendingOvernightDuckDrop = {
      duckId: unrevealedDuck?.id ?? `beacon_${paddedNum}`,
      duckName: unrevealedDuck?.name ?? `Buoyancy Beacon #${paddedNum}`,
      hasPhoto: Boolean(unrevealedDuck?.hasPhoto),
      reason: unlockReason,
      source: opts.source,
      triggeredAt: now,
      unlockedNumber: nextTotalDucks,
      beaconNumber: nextTotalDucks,
      fileName: `Beacon_${paddedNum}.jpg`,
    };

    const nextState: SelfAdvocacySecretState = {
      ...state,
      secretPoints: 0,
      targetThreshold: rollNextVariableRatioThreshold(),
      totalDucksEarned: nextTotalDucks,
      lastInAppHelpCreditAt: nextLastInApp,
      advocacyHistory: nextHistory,
      ducks: nextDucks,
      pendingOvernightDuckDrop: opts.isBedtimeWindow ? dropPayload : state.pendingOvernightDuckDrop,
    };
    saveSelfAdvocacyState(nextState);

    return {
      awardedPoints: pointsToAdd,
      cooldownBlocked: false,
      triggeredDrop: opts.isBedtimeWindow ? null : dropPayload,
      heldOvernight: Boolean(opts.isBedtimeWindow),
      state: nextState,
    };
  }

  const nextState: SelfAdvocacySecretState = {
    ...state,
    secretPoints: nextPointsRaw,
    lastInAppHelpCreditAt: nextLastInApp,
    advocacyHistory: nextHistory,
  };
  saveSelfAdvocacyState(nextState);

  return {
    awardedPoints: pointsToAdd,
    cooldownBlocked: false,
    triggeredDrop: null,
    heldOvernight: false,
    state: nextState,
  };
}

export function popPendingOvernightDuckDrop(): PendingOvernightDuckDrop | null {
  const state = loadSelfAdvocacyState();
  if (!state.pendingOvernightDuckDrop) return null;
  const pending = state.pendingOvernightDuckDrop;
  saveSelfAdvocacyState({
    ...state,
    pendingOvernightDuckDrop: null,
  });
  return pending;
}

// ---------------------------------------------------------------------------
// 16:9 WIDESCREEN BUOYANCY BEACON ARCHIVE FLIPBOOK (IndexedDB Persistence)
// ---------------------------------------------------------------------------

export type BuoyancyArchiveSlotKind =
  | 'duck_book_front'
  | 'duck_book_intro'
  | 'duck_book_back'
  | 'duck_beacon';

export interface BuoyancyArchivePageDoc {
  id: string; // 'duck_book_front' | 'duck_book_intro' | 'duck_book_back' | 'beacon_001' ...
  kind: BuoyancyArchiveSlotKind;
  beaconNumber?: number;
  title: string;
  fileName: string;
  dataUrl: string;
  updatedAt: number;
}

export interface BuoyancyArchiveState {
  duck_book_front: BuoyancyArchivePageDoc | null;
  duck_book_intro: BuoyancyArchivePageDoc | null;
  duck_book_back: BuoyancyArchivePageDoc | null;
  duck_beacons: BuoyancyArchivePageDoc[];
}

export const EMPTY_BUOYANCY_ARCHIVE_STATE: BuoyancyArchiveState = {
  duck_book_front: null,
  duck_book_intro: null,
  duck_book_back: null,
  duck_beacons: [],
};

export function matchBuoyancyArchiveFilename(
  fileName: string
):
  | { kind: 'duck_book_front'; id: 'duck_book_front'; title: string }
  | { kind: 'duck_book_intro'; id: 'duck_book_intro'; title: string }
  | { kind: 'duck_book_back'; id: 'duck_book_back'; title: string }
  | { kind: 'duck_beacon'; id: string; beaconNumber: number; title: string }
  | null {
  const lower = fileName.toLowerCase();

  if (
    (lower.includes('front cover') && lower.includes('buoyancy')) ||
    /000[\s_-]*buoyancy/.test(lower)
  ) {
    return {
      kind: 'duck_book_front',
      id: 'duck_book_front',
      title: 'Buoyancy Beacon Archive — Front Cover',
    };
  }

  if (
    (lower.includes('intro') && lower.includes('buoyancy')) ||
    /001[\s_-]*buoyancy/.test(lower)
  ) {
    return {
      kind: 'duck_book_intro',
      id: 'duck_book_intro',
      title: 'Buoyancy Beacon Archive — Introductory Lore',
    };
  }

  if (
    ((lower.includes('back cover') || lower.includes('back page')) &&
      lower.includes('buoyancy')) ||
    /999[\s_-]*buoyancy/.test(lower)
  ) {
    return {
      kind: 'duck_book_back',
      id: 'duck_book_back',
      title: 'Buoyancy Beacon Archive — Back Cover',
    };
  }

  const beaconMatch = fileName.match(/beacon[\s_-]*0*(\d+)/i);
  if (beaconMatch) {
    const num = Math.max(1, parseInt(beaconMatch[1], 10));
    const padded = String(num).padStart(3, '0');
    const cleanedTitle = fileName
      .replace(/\.[^.]+$/, '')
      .replace(/[_-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return {
      kind: 'duck_beacon',
      id: `beacon_${padded}`,
      beaconNumber: num,
      title: cleanedTitle || `Buoyancy Beacon ${padded}`,
    };
  }

  return null;
}

export async function compressBuoyancyArchivePageImage(file: File): Promise<string> {
  const rawUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error || new Error('Failed reading image'));
    reader.readAsDataURL(file);
  });

  if (!rawUrl || typeof Image === 'undefined') return rawUrl;

  return await new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxWidth = 1600;
      const scale = Math.min(1, maxWidth / Math.max(img.width || 1, 1));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      try {
        resolve(canvas.toDataURL('image/jpeg', 0.88));
      } catch {
        resolve(rawUrl);
      }
    };
    img.onerror = () => resolve(rawUrl);
    img.src = rawUrl;
  });
}

export async function loadBuoyancyArchiveState(): Promise<BuoyancyArchiveState> {
  if (typeof window === 'undefined' || !window.indexedDB) {
    return { ...EMPTY_BUOYANCY_ARCHIVE_STATE };
  }
  try {
    const db = await openRubberDuckPhotoDb();
    return await new Promise<BuoyancyArchiveState>((resolve) => {
      const tx = db.transaction(BUOYANCY_ARCHIVE_STORE_NAME, 'readonly');
      const req = tx.objectStore(BUOYANCY_ARCHIVE_STORE_NAME).getAll();
      req.onsuccess = () => {
        const rows = (req.result as BuoyancyArchivePageDoc[] | undefined) ?? [];
        let front: BuoyancyArchivePageDoc | null = null;
        let intro: BuoyancyArchivePageDoc | null = null;
        let back: BuoyancyArchivePageDoc | null = null;
        const beacons: BuoyancyArchivePageDoc[] = [];

        for (const r of rows) {
          if (!r || typeof r.id !== 'string' || typeof r.dataUrl !== 'string') continue;
          if (r.kind === 'duck_book_front' || r.id === 'duck_book_front') front = r;
          else if (r.kind === 'duck_book_intro' || r.id === 'duck_book_intro') intro = r;
          else if (r.kind === 'duck_book_back' || r.id === 'duck_book_back') back = r;
          else if (r.kind === 'duck_beacon' || r.id.startsWith('beacon_')) beacons.push(r);
        }

        beacons.sort((a, b) => {
          const na = a.beaconNumber ?? 9999;
          const nb = b.beaconNumber ?? 9999;
          if (na !== nb) return na - nb;
          return a.id.localeCompare(b.id);
        });

        resolve({
          duck_book_front: front,
          duck_book_intro: intro,
          duck_book_back: back,
          duck_beacons: beacons,
        });
      };
      req.onerror = () => resolve({ ...EMPTY_BUOYANCY_ARCHIVE_STATE });
    });
  } catch {
    return { ...EMPTY_BUOYANCY_ARCHIVE_STATE };
  }
}

export async function saveBuoyancyArchivePage(
  page: BuoyancyArchivePageDoc
): Promise<BuoyancyArchiveState> {
  if (typeof window !== 'undefined' && window.indexedDB) {
    const db = await openRubberDuckPhotoDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(BUOYANCY_ARCHIVE_STORE_NAME, 'readwrite');
      tx.objectStore(BUOYANCY_ARCHIVE_STORE_NAME).put(page);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    window.dispatchEvent(new CustomEvent(BUOYANCY_ARCHIVE_UPDATED_EVENT));
  }
  return await loadBuoyancyArchiveState();
}

export async function deleteBuoyancyArchivePage(id: string): Promise<BuoyancyArchiveState> {
  if (typeof window !== 'undefined' && window.indexedDB) {
    const db = await openRubberDuckPhotoDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(BUOYANCY_ARCHIVE_STORE_NAME, 'readwrite');
      tx.objectStore(BUOYANCY_ARCHIVE_STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    window.dispatchEvent(new CustomEvent(BUOYANCY_ARCHIVE_UPDATED_EVENT));
  }
  return await loadBuoyancyArchiveState();
}

export async function getBuoyancyBeaconCardForDrop(
  unlockedNumber: number
): Promise<BuoyancyArchivePageDoc | null> {
  const archive = await loadBuoyancyArchiveState();
  const padded = String(Math.max(1, unlockedNumber)).padStart(3, '0');
  return (
    archive.duck_beacons.find((b) => b.beaconNumber === unlockedNumber) ??
    archive.duck_beacons.find((b) => b.id === `beacon_${padded}`) ??
    archive.duck_beacons[unlockedNumber - 1] ??
    null
  );
}

