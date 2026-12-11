import {
  BLUE_VOICE_LABELS,
  GEMINI_VOICE_NAMES,
  getVoiceDisplayLabel,
  resolveBlueVoiceName,
  type BlueVoiceLabel,
  type GeminiVoiceName,
} from '../types/horizon';

export const ACTIVE_BLUE_VOICE_STORAGE_KEY = 'horizon_active_blue_voice';
const LEGACY_BLUE_VOICE_LABEL_KEY = 'ss_horizon_selected_blue_label_v1';
const LEGACY_STATE_CACHE_KEY = 'ss_horizon_state_cache_v1';

function isValidVoiceInput(raw: string | null | undefined): raw is string {
  if (!raw || typeof raw !== 'string') return false;
  return (
    BLUE_VOICE_LABELS.includes(raw as BlueVoiceLabel) ||
    GEMINI_VOICE_NAMES.includes(raw as GeminiVoiceName)
  );
}

function readInitialBlueVoiceLabel(): BlueVoiceLabel {
  if (typeof window === 'undefined') return 'Blue 1';
  try {
    const primary = window.localStorage.getItem(ACTIVE_BLUE_VOICE_STORAGE_KEY);
    if (isValidVoiceInput(primary)) {
      return getVoiceDisplayLabel(primary);
    }

    const legacyLabel = window.localStorage.getItem(LEGACY_BLUE_VOICE_LABEL_KEY);
    if (isValidVoiceInput(legacyLabel)) {
      const normalized = getVoiceDisplayLabel(legacyLabel);
      window.localStorage.setItem(ACTIVE_BLUE_VOICE_STORAGE_KEY, normalized);
      return normalized;
    }

    const cachedRaw = window.localStorage.getItem(LEGACY_STATE_CACHE_KEY);
    if (cachedRaw) {
      const parsed = JSON.parse(cachedRaw) as { selectedVoice?: string };
      if (isValidVoiceInput(parsed?.selectedVoice)) {
        const normalized = getVoiceDisplayLabel(parsed.selectedVoice);
        window.localStorage.setItem(ACTIVE_BLUE_VOICE_STORAGE_KEY, normalized);
        return normalized;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return 'Blue 1';
}

let currentBlueVoiceLabel: BlueVoiceLabel = readInitialBlueVoiceLabel();
const listeners = new Set<(label: BlueVoiceLabel) => void>();

export function getActiveBlueVoiceLabel(): BlueVoiceLabel {
  // Always ensure we honor the latest value in localStorage if present
  if (typeof window !== 'undefined') {
    try {
      const stored = window.localStorage.getItem(ACTIVE_BLUE_VOICE_STORAGE_KEY);
      if (isValidVoiceInput(stored)) {
        const normalized = getVoiceDisplayLabel(stored);
        if (normalized !== currentBlueVoiceLabel) {
          currentBlueVoiceLabel = normalized;
        }
      }
    } catch {
      // Ignore storage errors
    }
  }
  return currentBlueVoiceLabel;
}

export function getActiveGeminiVoiceName(): GeminiVoiceName {
  return resolveBlueVoiceName(getActiveBlueVoiceLabel());
}

export function setGlobalActiveBlueVoice(
  next: string | null | undefined,
  options?: { persistStorage?: boolean }
): BlueVoiceLabel {
  const normalized = getVoiceDisplayLabel(next);
  const changed = normalized !== currentBlueVoiceLabel;
  currentBlueVoiceLabel = normalized;

  if (options?.persistStorage !== false && typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(ACTIVE_BLUE_VOICE_STORAGE_KEY, normalized);
      window.localStorage.setItem(LEGACY_BLUE_VOICE_LABEL_KEY, normalized);
    } catch {
      // Ignore storage write errors
    }
  }

  if (changed) {
    listeners.forEach((fn) => fn(normalized));
  }
  return normalized;
}

export function subscribeGlobalActiveBlueVoice(
  listener: (label: BlueVoiceLabel) => void
): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export interface LiveTtsStatusInfo {
  ok: boolean;
  label: string;
  updatedAt: string;
  modelUsed?: string;
  voiceLabel?: BlueVoiceLabel;
  voiceName?: GeminiVoiceName;
  usedFallback?: boolean;
  error?: string;
}

let latestTtsStatus: LiveTtsStatusInfo | null = null;
const ttsStatusListeners = new Set<(status: LiveTtsStatusInfo | null) => void>();

export function getLatestTtsStatus(): LiveTtsStatusInfo | null {
  return latestTtsStatus;
}

export function publishTtsStatus(status: LiveTtsStatusInfo): void {
  latestTtsStatus = status;
  ttsStatusListeners.forEach((fn) => fn(status));
}

export function subscribeLatestTtsStatus(
  listener: (status: LiveTtsStatusInfo | null) => void
): () => void {
  ttsStatusListeners.add(listener);
  return () => {
    ttsStatusListeners.delete(listener);
  };
}
