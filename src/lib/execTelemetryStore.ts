export const EXEC_TELEMETRY_STORAGE_KEY = 'horizon_exec_telemetry_v1';
export const EXEC_TELEMETRY_UPDATED_EVENT = 'ss-horizon-exec-telemetry-updated';

export type DeskProstheticType =
  | 'Graph Paper'
  | 'Paper Line Blinder'
  | '3-Keyword Outline'
  | 'Speech-to-Text';

export type ActCltTrapTag = 'Thruster Rush' | 'Visual Fog' | 'Clear Navigation';

export interface ChronometerCalibrationEntry {
  id: string;
  sector: 'shipyardSector' | 'crystalReef' | 'guidedMission';
  task: string;
  estimatedMin: number;
  actualMin: number;
  actualSeconds: number;
  prosthetic?: DeskProstheticType;
  date: string;
  timestamp: number;
}

export interface ProstheticSelectionEntry {
  id: string;
  missionType: 'FLVS Spanish' | 'ACT/CLT Prep';
  prosthetic: DeskProstheticType;
  date: string;
  timestamp: number;
}

export interface ActCltTrapEntry {
  id: string;
  trap: ActCltTrapTag;
  prosthetic?: DeskProstheticType;
  date: string;
  timestamp: number;
}

export interface ExecTelemetryLog {
  calibrations: ChronometerCalibrationEntry[];
  prosthetics: ProstheticSelectionEntry[];
  traps: ActCltTrapEntry[];
}

const EMPTY_LOG: ExecTelemetryLog = {
  calibrations: [],
  prosthetics: [],
  traps: [],
};

function getLocalDateKey(now = new Date()): string {
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function makeEntryId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function loadExecTelemetry(): ExecTelemetryLog {
  if (typeof window === 'undefined') return EMPTY_LOG;
  try {
    const raw = window.localStorage.getItem(EXEC_TELEMETRY_STORAGE_KEY);
    if (!raw) return EMPTY_LOG;
    const parsed = JSON.parse(raw) as Partial<ExecTelemetryLog>;
    return {
      calibrations: Array.isArray(parsed?.calibrations) ? parsed.calibrations : [],
      prosthetics: Array.isArray(parsed?.prosthetics) ? parsed.prosthetics : [],
      traps: Array.isArray(parsed?.traps) ? parsed.traps : [],
    };
  } catch {
    return EMPTY_LOG;
  }
}

function saveExecTelemetry(log: ExecTelemetryLog): void {
  if (typeof window === 'undefined') return;
  try {
    const trimmed: ExecTelemetryLog = {
      calibrations: log.calibrations.slice(0, 120),
      prosthetics: log.prosthetics.slice(0, 120),
      traps: log.traps.slice(0, 120),
    };
    window.localStorage.setItem(EXEC_TELEMETRY_STORAGE_KEY, JSON.stringify(trimmed));
    window.dispatchEvent(new CustomEvent(EXEC_TELEMETRY_UPDATED_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function logChronometerCalibration(
  input: Omit<ChronometerCalibrationEntry, 'id' | 'date' | 'timestamp'>
): ChronometerCalibrationEntry {
  const entry: ChronometerCalibrationEntry = {
    ...input,
    id: makeEntryId('cal'),
    date: getLocalDateKey(),
    timestamp: Date.now(),
  };
  const current = loadExecTelemetry();
  saveExecTelemetry({
    ...current,
    calibrations: [entry, ...current.calibrations],
  });
  return entry;
}

export function logProstheticSelection(
  input: Omit<ProstheticSelectionEntry, 'id' | 'date' | 'timestamp'>
): ProstheticSelectionEntry {
  const entry: ProstheticSelectionEntry = {
    ...input,
    id: makeEntryId('gear'),
    date: getLocalDateKey(),
    timestamp: Date.now(),
  };
  const current = loadExecTelemetry();
  saveExecTelemetry({
    ...current,
    prosthetics: [entry, ...current.prosthetics],
  });
  return entry;
}

export function logActCltTrap(
  input: Omit<ActCltTrapEntry, 'id' | 'date' | 'timestamp'>
): ActCltTrapEntry {
  const entry: ActCltTrapEntry = {
    ...input,
    id: makeEntryId('trap'),
    date: getLocalDateKey(),
    timestamp: Date.now(),
  };
  const current = loadExecTelemetry();
  saveExecTelemetry({
    ...current,
    traps: [entry, ...current.traps],
  });
  return entry;
}

export function clearExecTelemetry(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(EXEC_TELEMETRY_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(EXEC_TELEMETRY_UPDATED_EVENT));
  } catch {
    // Ignore storage errors
  }
}
