// Single centralized Blue TTS voice service for 100% of speech synthesis, caching, and playback.
// Calls the server-side /api/blue/tts endpoint (zero browser-side @google/genai calls or API keys)
// and owns ONE single shared AudioContext unlocked synchronously on user gesture.
import {
  ACTIVE_BLUE_VOICE_STORAGE_KEY,
  getActiveBlueVoiceLabel,
  publishTtsStatus,
} from '../lib/activeBlueVoiceStore';
import { soundEngine } from '../lib/soundEngine';
import {
  getVoiceDisplayLabel,
  resolveBlueVoiceName,
  type BlueVoiceLabel,
  type GeminiVoiceName,
} from '../types/horizon';

const SHARED_BLUE_SAMPLE_RATE = 24000;
const DEFAULT_SERVER_TTS_MODEL = 'gemini-3.8-flash-lite-tts';

export const BLUE_VOICE_TO_GEMINI_MAP: Record<string, GeminiVoiceName> = {
  'Blue 1': 'Orus',
  Orus: 'Orus',
  'Blue 2': 'Charon',
  Charon: 'Charon',
  'Blue 3': 'Puck',
  Puck: 'Puck',
  'Blue 4': 'Fenrir',
  Fenrir: 'Fenrir',
  'Blue 5': 'Enceladus',
  Enceladus: 'Enceladus',
  'Blue 6': 'Iapetus',
  Iapetus: 'Iapetus',
  'Blue 7': 'Alnilam',
  Alnilam: 'Alnilam',
  'Blue 8': 'Schedar',
  Schedar: 'Schedar',
  'Blue 9': 'Achird',
  Achird: 'Achird',
  'Blue 10': 'Algieba',
  Algieba: 'Algieba',
  'Blue 11': 'Umbriel',
  Umbriel: 'Umbriel',
  'Blue 12': 'Zubenelgenubi',
  Zubenelgenubi: 'Zubenelgenubi',
};

const PURE_VOICE_DB_NAME = 'horizon_tts_cache_v4';
const PURE_VOICE_STORE_NAME = 'pure_v8_cache';
const LEGACY_VOICE_DB_NAMES = [
  'ss_horizon_voice_cache_v1',
  'ss_horizon_pure_voice_v7',
  'ss_horizon_pure_voice_v8',
];
const PURE_V8_PURGE_FLAG = 'horizon_tts_v4_purged_v1';

interface PureV8CacheEntry {
  key: string;
  data: string;
  mimeType: string;
  modelUsed: string;
  voiceUsed: GeminiVoiceName;
  voiceLabel: BlueVoiceLabel;
  cachedAt: number;
}

interface PureClipFetchResult {
  audioBase64?: string;
  mimeType?: string;
  modelUsed?: string;
  voiceUsed: GeminiVoiceName;
  voiceLabel: BlueVoiceLabel;
  fromCache?: boolean;
  error?: string;
  isQuota?: boolean;
  cancelled?: boolean;
}

export interface SpeakAsBlueResult {
  ok: boolean;
  fromCache?: boolean;
  modelUsed?: string;
  voiceUsed: GeminiVoiceName;
  voiceLabel: BlueVoiceLabel;
  error?: string;
  isQuota?: boolean;
}

export interface SpeakAsBlueOptions {
  delaySeconds?: number;
  onLoaded?: (info: {
    fromCache: boolean;
    modelUsed: string;
    voiceUsed: GeminiVoiceName;
    voiceLabel: BlueVoiceLabel;
  }) => void;
  onPlaybackStart?: (durationSeconds: number) => void;
  onCalibrating?: () => void;
  isCancelled?: () => boolean;
  duckTransmissionSfx?: boolean;
  splitLongText?: boolean;
  onError?: (errorMessage: string, isQuota?: boolean) => void;
}

const TTS_NETWORK_MIN_SPACING_MS = 350;
const QUOTA_RETRY_DELAY_MS = 2000;
const QUOTA_MAX_RETRIES = 1;

const memoryClipCache = new Map<string, PureV8CacheEntry>();
const inflightClipRequests = new Map<
  string,
  {
    promise: Promise<PureClipFetchResult>;
    activeChecks: Set<() => boolean>;
    calibratingListeners: Set<() => void>;
  }
>();
let ttsNetworkQueueTail: Promise<void> = Promise.resolve();
let lastTtsNetworkStartedAt = 0;
const pendingSlotWakeups = new Set<() => void>();

// ONE single shared AudioContext for Blue speech across the entire app lifecycle
let sharedBlueAudioContext: AudioContext | null = null;
let activeBlueSourceNode: AudioBufferSourceNode | null = null;
let activeBlueGainNode: GainNode | null = null;
let activeAudioElement: HTMLAudioElement | null = null;
let activeAudioDone: (() => void) | null = null;
let activeVoiceSessionToken = 0;

export function getSharedBlueAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedBlueAudioContext || sharedBlueAudioContext.state === 'closed') {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      sharedBlueAudioContext = new AudioCtx({ sampleRate: SHARED_BLUE_SAMPLE_RATE });
    } catch {
      sharedBlueAudioContext = new AudioCtx();
    }
  }
  return sharedBlueAudioContext;
}

/**
 * Must be called synchronously inside user tap handlers (such as "INITIALIZE S.S. HORIZON COMMS")
 * BEFORE any async work or countdown so iPad Safari & desktop browsers keep the single AudioContext unlocked.
 */
export function unlockBlueAudioContextSync(): AudioContext | null {
  const ctx = getSharedBlueAudioContext();
  if (!ctx) return null;
  if (ctx.state === 'suspended') {
    try {
      void ctx.resume();
    } catch {
      // Ignore resume rejection if called outside gesture
    }
  }
  try {
    const silentBuffer = ctx.createBuffer(1, 1, SHARED_BLUE_SAMPLE_RATE);
    const silentSource = ctx.createBufferSource();
    silentSource.buffer = silentBuffer;
    silentSource.connect(ctx.destination);
    silentSource.start(0);
  } catch {
    // Ignore silent buffer pulse failure
  }
  return ctx;
}

function stopActiveAudioElementOnly(): void {
  soundEngine.setVoiceSpeakingDucking(false);
  soundEngine.stopActiveVoiceBuffer();

  if (activeBlueSourceNode) {
    const src = activeBlueSourceNode;
    activeBlueSourceNode = null;
    try {
      src.onended = null;
      src.stop();
    } catch {
      // Ignore stop errors
    }
    try {
      src.disconnect();
    } catch {
      // Ignore disconnect errors
    }
  }

  if (activeBlueGainNode) {
    const gain = activeBlueGainNode;
    activeBlueGainNode = null;
    try {
      gain.disconnect();
    } catch {
      // Ignore disconnect errors
    }
  }

  if (activeAudioElement) {
    const audio = activeAudioElement;
    activeAudioElement = null;
    try {
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio.currentTime = 0;
      audio.src = '';
    } catch {
      // Ignore cleanup errors
    }
  }

  if (activeAudioDone) {
    const done = activeAudioDone;
    activeAudioDone = null;
    done();
  }

  if (pendingSlotWakeups.size > 0) {
    Array.from(pendingSlotWakeups).forEach((wake) => {
      try {
        wake();
      } catch {
        // Ignore wakeup errors
      }
    });
  }
}

export function stopBlueVoice(): void {
  activeVoiceSessionToken += 1;
  stopActiveAudioElementOnly();
}

// Coordinate top-bar mute button with blueVoice playback without putting speech inside soundEngine.ts
soundEngine.registerVoiceStopHandler(stopBlueVoice);

export function mapBlueVoiceToGeminiVoiceName(input?: string | null): GeminiVoiceName {
  const key = typeof input === 'string' ? input.trim() : '';
  return BLUE_VOICE_TO_GEMINI_MAP[key] ?? resolveBlueVoiceName(key || 'Blue 1');
}

function readActiveBlueVoiceLabelFresh(): BlueVoiceLabel {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(ACTIVE_BLUE_VOICE_STORAGE_KEY);
      if (raw && raw.trim()) {
        return getVoiceDisplayLabel(raw.trim());
      }
    } catch {
      // Ignore storage read error
    }
  }
  return getActiveBlueVoiceLabel() || 'Blue 1';
}

export function sanitizeBlueSpeechText(rawText: string): string {
  return rawText
    .replace(/^\s*Say(?:\s+[a-z-]+){0,4}:\s*/i, '')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\*[^*]*\*/g, ' ')
    .replace(/[*#`]/g, '')
    .replace(/^\s*[-•]\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitLongSpeechIntoSentences(clean: string): string[] {
  const DOT_TOKEN = '\u0000';
  const protectedText = clean.replace(
    /\b(S\.S\.|U\.S\.|A\.M\.|P\.M\.|Mr\.|Mrs\.|Ms\.|Dr\.|St\.|pg\.)/gi,
    (match) => match.replace(/\./g, DOT_TOKEN)
  );
  const parts = protectedText.split(/([.!?]+)\s+/);
  const sentences: string[] = [];
  for (let i = 0; i < parts.length; i += 2) {
    const body = (parts[i] ?? '').replace(/\u0000/g, '.').trim();
    const punct = (parts[i + 1] ?? '').trim();
    const combined = `${body}${punct}`.trim();
    if (combined) {
      sentences.push(combined);
    }
  }
  return sentences.length > 0 ? sentences : [clean];
}

function getPureV8CacheKey(mappedVoiceName: GeminiVoiceName, cleanText: string): string {
  return `pure_v8_${mappedVoiceName}_${cleanText}`;
}

function openPureVoiceDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(PURE_VOICE_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const dbRef = req.result;
      if (!dbRef.objectStoreNames.contains(PURE_VOICE_STORE_NAME)) {
        dbRef.createObjectStore(PURE_VOICE_STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

let purgeStarted = false;

/**
 * Clears legacy v1–v7 IndexedDB voice stores once so stale clips never replay,
 * while keeping pure_v8_* entries cached permanently.
 */
export async function purgeOldTtsCaches(): Promise<void> {
  if (typeof window === 'undefined') return;
  if (purgeStarted) return;
  purgeStarted = true;

  try {
    if (window.localStorage.getItem(PURE_V8_PURGE_FLAG) === '1') {
      return;
    }

    for (const key of Array.from(memoryClipCache.keys())) {
      if (!key.startsWith('pure_v8_')) {
        memoryClipCache.delete(key);
      }
    }

    if (window.indexedDB) {
      await Promise.all(
        LEGACY_VOICE_DB_NAMES.map(
          (legacyDb) =>
            new Promise<void>((resolve) => {
              try {
                const delReq = window.indexedDB.deleteDatabase(legacyDb);
                delReq.onsuccess = () => resolve();
                delReq.onerror = () => resolve();
                delReq.onblocked = () => resolve();
              } catch {
                resolve();
              }
            })
        )
      );

      const idb = await openPureVoiceDb();
      await new Promise<void>((resolve) => {
        const tx = idb.transaction(PURE_VOICE_STORE_NAME, 'readwrite');
        const store = tx.objectStore(PURE_VOICE_STORE_NAME);
        const cursorReq = store.openCursor();
        cursorReq.onsuccess = () => {
          const cursor = cursorReq.result;
          if (!cursor) return;
          if (!String(cursor.key).startsWith('pure_v8_')) {
            cursor.delete();
          }
          cursor.continue();
        };
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    }

    window.localStorage.setItem(PURE_V8_PURGE_FLAG, '1');
  } catch {
    // Ignore cleanup errors
  }
}

export const purgeLegacyTtsCaches = purgeOldTtsCaches;

export async function clearMismatchedVoiceCaches(
  _expectedVoice?: GeminiVoiceName | BlueVoiceLabel
): Promise<void> {
  void _expectedVoice;
  await purgeOldTtsCaches();
}

async function getCachedPureV8Clip(key: string): Promise<PureV8CacheEntry | null> {
  const mem = memoryClipCache.get(key);
  if (mem && mem.data) return mem;
  if (typeof window === 'undefined' || !window.indexedDB) return null;

  try {
    const idb = await openPureVoiceDb();
    const record = await new Promise<PureV8CacheEntry | null>((resolve) => {
      const tx = idb.transaction(PURE_VOICE_STORE_NAME, 'readonly');
      const req = tx.objectStore(PURE_VOICE_STORE_NAME).get(key);
      req.onsuccess = () => {
        const val = req.result as Partial<PureV8CacheEntry> | undefined;
        if (val && typeof val.data === 'string' && val.data.length > 0) {
          resolve({
            key,
            data: val.data,
            mimeType: val.mimeType || 'audio/wav',
            modelUsed: val.modelUsed || DEFAULT_SERVER_TTS_MODEL,
            voiceUsed: val.voiceUsed || 'Orus',
            voiceLabel: val.voiceLabel || 'Blue 1',
            cachedAt: val.cachedAt ?? Date.now(),
          });
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    });
    if (record) {
      memoryClipCache.set(key, record);
    }
    return record;
  } catch {
    return null;
  }
}

async function setCachedPureV8Clip(entry: PureV8CacheEntry): Promise<void> {
  memoryClipCache.set(entry.key, entry);
  if (typeof window === 'undefined' || !window.indexedDB) return;

  try {
    const idb = await openPureVoiceDb();
    await new Promise<void>((resolve, reject) => {
      const tx = idb.transaction(PURE_VOICE_STORE_NAME, 'readwrite');
      tx.objectStore(PURE_VOICE_STORE_NAME).put(entry, entry.key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore write errors
  }
}

export async function getCachedVoicePreviewNames(): Promise<GeminiVoiceName[]> {
  if (typeof window === 'undefined' || !window.indexedDB) return [];
  try {
    const idb = await openPureVoiceDb();
    return await new Promise<GeminiVoiceName[]>((resolve) => {
      const tx = idb.transaction(PURE_VOICE_STORE_NAME, 'readonly');
      const req = tx.objectStore(PURE_VOICE_STORE_NAME).getAllKeys();
      req.onsuccess = () => {
        const keys = (req.result as string[]) || [];
        const found = new Set<GeminiVoiceName>();
        for (const k of keys) {
          if (typeof k === 'string' && k.startsWith('pure_v8_')) {
            const voiceSegment = k.slice('pure_v8_'.length).split('_')[0];
            if (voiceSegment) {
              found.add(mapBlueVoiceToGeminiVoiceName(voiceSegment));
            }
          }
        }
        resolve(Array.from(found));
      };
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

function decodeBase64ToUint8Array(base64Audio: string): Uint8Array {
  const cleanB64 = base64Audio.replace(/^data:[^;]+;base64,/, '').trim();
  const binary = window.atob(cleanB64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function uint8HasRiffHeader(bytes: Uint8Array): boolean {
  return (
    bytes.byteLength > 12 &&
    bytes[0] === 0x52 && // R
    bytes[1] === 0x49 && // I
    bytes[2] === 0x46 && // F
    bytes[3] === 0x46 // F
  );
}

/**
 * Wraps raw 24kHz PCM bytes without a RIFF container in a 44-byte WAV header
 * when HTMLAudio fallback is needed.
 */
function wrapRawPcmAsWavBase64(base64Audio: string, mimeType?: string): string {
  const cleanB64 = base64Audio.replace(/^data:[^;]+;base64,/, '').trim();
  const binary = window.atob(cleanB64);
  if (
    binary.length > 12 &&
    binary.charCodeAt(0) === 0x52 &&
    binary.charCodeAt(1) === 0x49 &&
    binary.charCodeAt(2) === 0x46 &&
    binary.charCodeAt(3) === 0x46
  ) {
    return cleanB64;
  }

  const rateMatch = mimeType?.match(/rate=(\d+)/i);
  const sampleRate = rateMatch
    ? Number(rateMatch[1]) || SHARED_BLUE_SAMPLE_RATE
    : SHARED_BLUE_SAMPLE_RATE;
  const pcmLength = binary.length;
  const wavBytes = new Uint8Array(44 + pcmLength);
  const view = new DataView(wavBytes.buffer);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) {
      wavBytes[offset + i] = s.charCodeAt(i);
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + pcmLength, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, pcmLength, true);

  for (let i = 0; i < pcmLength; i++) {
    wavBytes[44 + i] = binary.charCodeAt(i);
  }

  return uint8ToBase64(wavBytes);
}

function uint8ToBase64(bytes: Uint8Array): string {
  let outBinary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    outBinary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return window.btoa(outBinary);
}


function estimateSpeechDurationSeconds(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1.2, words / 2.65);
}

function playAudioBufferViaContext(
  ctx: AudioContext,
  audioBuffer: AudioBuffer,
  duckSfx: boolean,
  sessionToken: number,
  startDelaySeconds = 0,
  onActualStart?: (durationSeconds: number) => void
): Promise<{ played: boolean; error?: string }> {
  return new Promise<{ played: boolean; error?: string }>((resolve) => {
    let settled = false;
    let uiStartTimer: number | null = null;
    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.playbackRate.value = 1.0;

    const gain = ctx.createGain();
    const vol = Math.max(0.1, Math.min(1, soundEngine.getVolume() || 1));
    gain.gain.setValueAtTime(vol, ctx.currentTime);

    source.connect(gain);
    gain.connect(ctx.destination);

    const cleanup = (played: boolean, err?: string) => {
      if (settled) return;
      settled = true;
      if (uiStartTimer !== null) {
        window.clearTimeout(uiStartTimer);
        uiStartTimer = null;
      }
      source.onended = null;
      if (activeBlueSourceNode === source) activeBlueSourceNode = null;
      if (activeBlueGainNode === gain) activeBlueGainNode = null;
      if (activeAudioDone === onInterrupted) activeAudioDone = null;
      try {
        source.disconnect();
        gain.disconnect();
      } catch {
        // Ignore disconnect errors
      }
      if (duckSfx) {
        soundEngine.setVoiceSpeakingDucking(false);
      }
      resolve({ played, error: err });
    };

    const onInterrupted = () => cleanup(true);

    if (activeVoiceSessionToken !== sessionToken) {
      cleanup(true);
      return;
    }

    activeBlueSourceNode = source;
    activeBlueGainNode = gain;
    activeAudioDone = onInterrupted;
    source.onended = () => cleanup(true);

    if (duckSfx) {
      soundEngine.setVoiceSpeakingDucking(true);
    }

    const clampedDelay = Math.max(0, startDelaySeconds);
    const startAt = ctx.currentTime + clampedDelay;

    try {
      source.start(startAt);
      const bufferDuration = audioBuffer.duration;
      if (clampedDelay > 0.05) {
        uiStartTimer = window.setTimeout(() => {
          uiStartTimer = null;
          if (!settled && activeVoiceSessionToken === sessionToken) {
            onActualStart?.(bufferDuration);
          }
        }, Math.round(clampedDelay * 1000));
      } else {
        onActualStart?.(bufferDuration);
      }
    } catch (err) {
      cleanup(false, err instanceof Error ? err.message : 'Unable to start shared AudioContext buffer.');
    }
  });
}

function buildManualPcmBufferFromWavOrRaw(
  ctx: AudioContext,
  bytes: Uint8Array,
  mimeType?: string
): AudioBuffer | null {
  let numChannels = 1;
  let sampleRate = SHARED_BLUE_SAMPLE_RATE;
  let bitsPerSample = 16;
  let dataOffset = 0;
  let dataLength = bytes.byteLength;

  if (uint8HasRiffHeader(bytes)) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let pos = 12;
    while (pos + 8 <= bytes.byteLength) {
      const chunkId = String.fromCharCode(
        bytes[pos],
        bytes[pos + 1],
        bytes[pos + 2],
        bytes[pos + 3]
      );
      const chunkSize = view.getUint32(pos + 4, true);
      if (chunkId === 'fmt ' && pos + 24 <= bytes.byteLength) {
        numChannels = Math.max(1, Math.min(2, view.getUint16(pos + 10, true) || 1));
        sampleRate = view.getUint32(pos + 12, true) || SHARED_BLUE_SAMPLE_RATE;
        bitsPerSample = view.getUint16(pos + 22, true) || 16;
      } else if (chunkId === 'data') {
        dataOffset = pos + 8;
        dataLength = Math.min(chunkSize, bytes.byteLength - dataOffset);
        break;
      }
      pos += 8 + chunkSize + (chunkSize % 2);
    }
  } else {
    const rateMatch = mimeType?.match(/rate=(\d+)/i);
    if (rateMatch) {
      sampleRate = Number(rateMatch[1]) || SHARED_BLUE_SAMPLE_RATE;
    }
  }

  if (bitsPerSample !== 16 || dataLength < 2) {
    return null;
  }

  const bytesPerFrame = numChannels * 2;
  const frameCount = Math.floor(dataLength / bytesPerFrame);
  if (frameCount <= 0) return null;

  const audioBuffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  if (numChannels === 1) {
    const alignedByteLen = frameCount * 2;
    const pcm16 = new Int16Array(
      bytes.buffer.slice(bytes.byteOffset + dataOffset, bytes.byteOffset + dataOffset + alignedByteLen)
    );
    const channelData = audioBuffer.getChannelData(0);
    for (let i = 0; i < pcm16.length; i++) {
      channelData[i] = pcm16[i] / 32768;
    }
  } else {
    const dataView = new DataView(bytes.buffer, bytes.byteOffset + dataOffset, dataLength);
    for (let ch = 0; ch < numChannels; ch++) {
      const channelData = audioBuffer.getChannelData(ch);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataView.getInt16(i * bytesPerFrame + ch * 2, true) / 32768;
      }
    }
  }
  return audioBuffer;
}

async function playAudioBase64Universal(
  base64Audio: string,
  mimeType: string | undefined,
  duckSfx: boolean,
  sessionToken: number,
  startDelaySeconds = 0,
  onActualStart?: (durationSeconds: number) => void,
  estimatedSecFallback = 3.0
): Promise<{ ok: boolean; error?: string }> {
  if (typeof window === 'undefined') return { ok: false, error: 'Window unavailable' };
  if (activeVoiceSessionToken !== sessionToken) return { ok: true };

  stopActiveAudioElementOnly();

  let sharedAudioError: string | undefined;
  let bytes: Uint8Array;
  try {
    bytes = decodeBase64ToUint8Array(base64Audio);
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Invalid base64 audio payload.',
    };
  }

  const isRiffWav = uint8HasRiffHeader(bytes) || Boolean(mimeType?.toLowerCase().includes('wav'));
  const ctx = unlockBlueAudioContextSync();

  if (ctx) {
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Check state below
      }
    }

    if (activeVoiceSessionToken !== sessionToken) {
      return { ok: true };
    }

    if (ctx.state !== 'suspended') {
      // Path 1: Gemini 3.8 TTS returns RIFF WAV -> decodeAudioData cleanly on shared AudioContext
      if (isRiffWav && uint8HasRiffHeader(bytes)) {
        try {
          const wavCopy = new Uint8Array(bytes.byteLength);
          wavCopy.set(bytes);
          const decodedBuffer = await ctx.decodeAudioData(wavCopy.buffer);
          const ctxRes = await playAudioBufferViaContext(
            ctx,
            decodedBuffer,
            duckSfx,
            sessionToken,
            startDelaySeconds,
            onActualStart
          );
          if (ctxRes.played) return { ok: true };
          sharedAudioError = ctxRes.error;
        } catch (decodeErr) {
          sharedAudioError = decodeErr instanceof Error ? decodeErr.message : String(decodeErr);
        }
      }

      // Path 2: Raw 24kHz PCM OR manual RIFF PCM unwrap fallback
      try {
        const manualBuffer = buildManualPcmBufferFromWavOrRaw(ctx, bytes, mimeType);
        if (manualBuffer) {
          const ctxRes = await playAudioBufferViaContext(
            ctx,
            manualBuffer,
            duckSfx,
            sessionToken,
            startDelaySeconds,
            onActualStart
          );
          if (ctxRes.played) return { ok: true };
          sharedAudioError = ctxRes.error;
        }
      } catch (pcmErr) {
        sharedAudioError = pcmErr instanceof Error ? pcmErr.message : String(pcmErr);
      }
    } else {
      sharedAudioError = 'AudioContext suspended by browser autoplay policy.';
    }
  } else {
    sharedAudioError = 'Web Audio API unavailable in this browser.';
  }

  // Fallback: standard HTMLAudioElement if decodeAudioData/AudioContext was blocked or unsupported
  if (typeof Audio === 'undefined') {
    return { ok: false, error: sharedAudioError || 'Audio playback unavailable.' };
  }
  if (activeVoiceSessionToken !== sessionToken) return { ok: true };

  if (startDelaySeconds > 0.05) {
    await new Promise<void>((resolve) =>
      window.setTimeout(resolve, Math.round(startDelaySeconds * 1000))
    );
    if (activeVoiceSessionToken !== sessionToken) return { ok: true };
  }

  const wavB64 = wrapRawPcmAsWavBase64(base64Audio, mimeType);
  return new Promise<{ ok: boolean; error?: string }>((resolve) => {
    let settled = false;
    const audio = new Audio(`data:audio/wav;base64,${wavB64}`);
    audio.volume = Math.max(0.1, Math.min(1, soundEngine.getVolume() || 1));
    audio.playbackRate = 1.0;

    const finish = (played: boolean, err?: string) => {
      if (settled) return;
      settled = true;
      audio.onended = null;
      audio.onerror = null;
      if (activeAudioElement === audio) {
        activeAudioElement = null;
      }
      if (activeAudioDone === onInterrupted) {
        activeAudioDone = null;
      }
      if (duckSfx) {
        soundEngine.setVoiceSpeakingDucking(false);
      }
      resolve({ ok: played, error: err });
    };

    const onInterrupted = () => finish(true);

    audio.onended = () => finish(true);
    audio.onerror = () => finish(false, sharedAudioError || 'HTMLAudio playback blocked or failed.');

    if (activeVoiceSessionToken !== sessionToken) {
      finish(true);
      return;
    }

    activeAudioElement = audio;
    activeAudioDone = onInterrupted;
    if (duckSfx) {
      soundEngine.setVoiceSpeakingDucking(true);
    }

    const byteDurationEstimate =
      bytes.byteLength > 44
        ? Math.max(0.8, (bytes.byteLength - 44) / (SHARED_BLUE_SAMPLE_RATE * 2))
        : estimatedSecFallback;
    const htmlAudioDuration =
      Number.isFinite(audio.duration) && audio.duration > 0
        ? audio.duration
        : byteDurationEstimate || estimatedSecFallback;
    onActualStart?.(htmlAudioDuration);
    audio.play().catch((err) => {
      const msg = err instanceof Error ? err.message : String(err);
      finish(false, sharedAudioError ? `${sharedAudioError} (${msg})` : msg);
    });
  });
}

async function waitForTtsRequestSlot(isActive?: () => boolean): Promise<boolean> {
  const prior = ttsNetworkQueueTail;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  ttsNetworkQueueTail = prior.then(
    () => gate,
    () => gate
  );

  await prior;
  try {
    if (isActive && !isActive()) {
      return false;
    }

    const elapsed = Date.now() - lastTtsNetworkStartedAt;
    const remaining = TTS_NETWORK_MIN_SPACING_MS - elapsed;
    if (remaining > 0) {
      await new Promise<void>((resolve) => {
        let done = false;
        let timerId: number | null = null;
        const finish = () => {
          if (done) return;
          done = true;
          pendingSlotWakeups.delete(onWake);
          if (timerId !== null) {
            window.clearTimeout(timerId);
            timerId = null;
          }
          resolve();
        };
        const onWake = () => {
          if (!isActive || !isActive()) {
            finish();
          }
        };
        pendingSlotWakeups.add(onWake);
        timerId = window.setTimeout(finish, remaining);
      });
    }

    if (isActive && !isActive()) {
      return false;
    }

    lastTtsNetworkStartedAt = Date.now();
    return true;
  } finally {
    release();
  }
}

async function waitInterruptibly(
  delayMs: number,
  isActive?: () => boolean
): Promise<boolean> {
  if (delayMs <= 0) return !isActive || isActive();
  return new Promise<boolean>((resolve) => {
    let done = false;
    let timerId: number | null = null;
    const finish = (ok: boolean) => {
      if (done) return;
      done = true;
      pendingSlotWakeups.delete(onWake);
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
      resolve(ok);
    };
    const onWake = () => {
      if (isActive && !isActive()) {
        finish(false);
      }
    };
    pendingSlotWakeups.add(onWake);
    timerId = window.setTimeout(() => {
      finish(!isActive || isActive());
    }, delayMs);
  });
}

async function synthesizeViaServerEndpoint(
  cleanText: string,
  mappedVoiceName: GeminiVoiceName
): Promise<{
  audioBase64?: string;
  mimeType?: string;
  modelUsed?: string;
  error?: string;
  isQuota?: boolean;
  isDailyQuota?: boolean;
}> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch('/api/blue/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: cleanText, voiceName: mappedVoiceName }),
      signal: controller.signal,
    });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return {
        error: `HTTP ${res.status}: Voice synthesis endpoint returned an unexpected response.`,
      };
    }
    const payload = (await res.json()) as {
      audioBase64?: string;
      mimeType?: string;
      modelUsed?: string;
      error?: string;
      code?: string;
      quotaType?: string;
    };
    if (!res.ok || !payload.audioBase64) {
      const msg = payload.error || `HTTP ${res.status}: TTS uplink failed.`;
      const isQuota =
        res.status === 429 ||
        payload.code === 'QUOTA_EXCEEDED' ||
        /\b429\b|quota|RESOURCE_EXHAUSTED/i.test(msg);
      const isDailyQuota =
        payload.quotaType === 'daily' ||
        /GenerateRequestsPerDay|PerDay|retry in \d+h/i.test(msg);
      return { error: msg, isQuota, isDailyQuota };
    }
    return {
      audioBase64: payload.audioBase64,
      mimeType: payload.mimeType || 'audio/wav',
      modelUsed: payload.modelUsed || DEFAULT_SERVER_TTS_MODEL,
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : String(err),
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

async function fetchOrGetPureVoiceClip(
  cleanText: string,
  voiceInput: GeminiVoiceName | BlueVoiceLabel,
  suppressSuccessStatusPublish = false,
  isCallerActive?: () => boolean,
  onCalibrating?: () => void
): Promise<PureClipFetchResult> {
  // Non-blocking cleanup so IndexedDB state never stalls live speech
  void purgeOldTtsCaches();

  const mappedVoiceName = mapBlueVoiceToGeminiVoiceName(voiceInput);
  const voiceLabel = getVoiceDisplayLabel(mappedVoiceName);
  const cacheKey = getPureV8CacheKey(mappedVoiceName, cleanText);

  try {
    const cached = await getCachedPureV8Clip(cacheKey);
    if (cached) {
      if (!suppressSuccessStatusPublish) {
        publishTtsStatus({
          ok: true,
          label: `✓ Speaking via ${cached.modelUsed} (${mappedVoiceName})`,
          updatedAt: new Date().toLocaleTimeString(),
          modelUsed: cached.modelUsed,
          voiceLabel,
          voiceName: mappedVoiceName,
        });
      }
      return {
        audioBase64: cached.data,
        mimeType: cached.mimeType,
        modelUsed: cached.modelUsed,
        voiceUsed: mappedVoiceName,
        voiceLabel,
        fromCache: true,
      };
    }
  } catch {
    // Cache read failure must never block speech
  }

  const callerCheck = isCallerActive ?? (() => true);
  const inflight = inflightClipRequests.get(cacheKey);
  if (inflight) {
    inflight.activeChecks.add(callerCheck);
    if (onCalibrating) {
      inflight.calibratingListeners.add(onCalibrating);
    }
    return inflight.promise;
  }

  const activeChecks = new Set<() => boolean>([callerCheck]);
  const calibratingListeners = new Set<() => void>();
  if (onCalibrating) {
    calibratingListeners.add(onCalibrating);
  }
  const isAnyCallerActive = () => {
    for (const check of activeChecks) {
      if (check()) return true;
    }
    return false;
  };

  const job = (async (): Promise<PureClipFetchResult> => {
    try {
      let lastServerRes: {
        audioBase64?: string;
        mimeType?: string;
        modelUsed?: string;
        error?: string;
        isQuota?: boolean;
        isDailyQuota?: boolean;
      } = {};

      for (let attempt = 0; attempt <= QUOTA_MAX_RETRIES; attempt += 1) {
        const slotGranted = await waitForTtsRequestSlot(isAnyCallerActive);
        if (!slotGranted) {
          return {
            voiceUsed: mappedVoiceName,
            voiceLabel,
            cancelled: true,
            error: 'Cancelled',
          };
        }

        lastServerRes = await synthesizeViaServerEndpoint(cleanText, mappedVoiceName);
        if (lastServerRes.audioBase64) {
          const modelUsed = lastServerRes.modelUsed || DEFAULT_SERVER_TTS_MODEL;
          const mimeType = lastServerRes.mimeType || 'audio/wav';
          void setCachedPureV8Clip({
            key: cacheKey,
            data: lastServerRes.audioBase64,
            mimeType,
            modelUsed,
            voiceUsed: mappedVoiceName,
            voiceLabel,
            cachedAt: Date.now(),
          });
          if (!suppressSuccessStatusPublish && isAnyCallerActive()) {
            publishTtsStatus({
              ok: true,
              label: `✓ Speaking via ${modelUsed} (${mappedVoiceName})`,
              updatedAt: new Date().toLocaleTimeString(),
              modelUsed,
              voiceLabel,
              voiceName: mappedVoiceName,
            });
          }
          return {
            audioBase64: lastServerRes.audioBase64,
            mimeType,
            modelUsed,
            voiceUsed: mappedVoiceName,
            voiceLabel,
            fromCache: false,
          };
        }

        if (lastServerRes.isQuota && !lastServerRes.isDailyQuota && attempt < QUOTA_MAX_RETRIES) {
          if (isAnyCallerActive()) {
            publishTtsStatus({
              ok: true,
              label: "🔊 Calibrating Blue's Voice...",
              updatedAt: new Date().toLocaleTimeString(),
              voiceLabel,
              voiceName: mappedVoiceName,
            });
            calibratingListeners.forEach((cb) => {
              try {
                cb();
              } catch {
                // Ignore listener error
              }
            });
          }
          const stillActive = await waitInterruptibly(QUOTA_RETRY_DELAY_MS, isAnyCallerActive);
          if (!stillActive) {
            return {
              voiceUsed: mappedVoiceName,
              voiceLabel,
              cancelled: true,
              error: 'Cancelled',
            };
          }
          continue;
        }

        break;
      }

      const errText = lastServerRes.error || 'Gemini TTS request failed';
      const formatted = errText.startsWith('❌') ? errText : `❌ ${errText}`;
      if (isAnyCallerActive()) {
        publishTtsStatus({
          ok: false,
          label: formatted,
          updatedAt: new Date().toLocaleTimeString(),
          voiceLabel,
          voiceName: mappedVoiceName,
          error: formatted,
        });
      }
      return {
        voiceUsed: mappedVoiceName,
        voiceLabel,
        error: formatted,
        isQuota: Boolean(lastServerRes.isQuota),
      };
    } finally {
      inflightClipRequests.delete(cacheKey);
    }
  })();

  inflightClipRequests.set(cacheKey, { promise: job, activeChecks, calibratingListeners });
  return job;
}

async function speakWithTargetVoice(
  text: string,
  targetVoiceInput: GeminiVoiceName | BlueVoiceLabel,
  opts?: SpeakAsBlueOptions
): Promise<SpeakAsBlueResult> {
  const mappedVoiceName = mapBlueVoiceToGeminiVoiceName(targetVoiceInput);
  const voiceLabel = getVoiceDisplayLabel(mappedVoiceName);
  const cleanText = sanitizeBlueSpeechText(text);

  if (!cleanText) {
    return {
      ok: false,
      voiceUsed: mappedVoiceName,
      voiceLabel,
      error: 'Empty script',
    };
  }

  // Ensure shared AudioContext exists and attempts resume synchronously inside current gesture
  const ctx = unlockBlueAudioContextSync();
  if (ctx && ctx.state === 'suspended') {
    try {
      void ctx.resume();
    } catch {
      // Ignore resume error
    }
  }

  const sessionToken = ++activeVoiceSessionToken;
  stopActiveAudioElementOnly();

  const requestedDelaySeconds = Math.max(0, opts?.delaySeconds ?? 0);
  const fetchStartMs = performance.now();

  if (requestedDelaySeconds > 0) {
    publishTtsStatus({
      ok: true,
      label: `Stabilizing bridge systems (${Math.round(requestedDelaySeconds)}s)...`,
      updatedAt: new Date().toLocaleTimeString(),
      voiceLabel,
      voiceName: mappedVoiceName,
    });
  } else {
    publishTtsStatus({
      ok: true,
      label: `Synthesizing Gemini TTS (${mappedVoiceName})...`,
      updatedAt: new Date().toLocaleTimeString(),
      voiceLabel,
      voiceName: mappedVoiceName,
    });
  }

  const chunks =
    opts?.splitLongText && requestedDelaySeconds === 0 && cleanText.length > 320
      ? splitLongSpeechIntoSentences(cleanText)
      : [cleanText];

  const isCallerActive = () =>
    !opts?.isCancelled?.() && activeVoiceSessionToken === sessionToken;

  const suppressFetchStatus = requestedDelaySeconds > 0;
  const pendingClips = chunks.map((chunk) =>
    fetchOrGetPureVoiceClip(
      chunk,
      mappedVoiceName,
      suppressFetchStatus,
      isCallerActive,
      opts?.onCalibrating
    )
  );
  const firstClip = await pendingClips[0];

  if (!isCallerActive() || firstClip?.cancelled) {
    return { ok: false, voiceUsed: mappedVoiceName, voiceLabel, error: 'Cancelled' };
  }

  const duckSfx = opts?.duckTransmissionSfx ?? true;

  if (!firstClip?.audioBase64) {
    const errMsg = firstClip?.error || '❌ Voice uplink unavailable';
    publishTtsStatus({
      ok: false,
      label: errMsg,
      updatedAt: new Date().toLocaleTimeString(),
      voiceLabel,
      voiceName: mappedVoiceName,
      error: errMsg,
    });
    opts?.onError?.(errMsg, firstClip?.isQuota);
    return {
      ok: false,
      voiceUsed: mappedVoiceName,
      voiceLabel,
      error: errMsg,
      isQuota: firstClip?.isQuota,
    };
  }

  const firstModelUsed = firstClip.modelUsed || DEFAULT_SERVER_TTS_MODEL;
  opts?.onLoaded?.({
    fromCache: Boolean(firstClip.fromCache),
    modelUsed: firstModelUsed,
    voiceUsed: firstClip.voiceUsed,
    voiceLabel: firstClip.voiceLabel,
  });

  let allCached = Boolean(firstClip.fromCache);

  for (let i = 0; i < chunks.length; i++) {
    if (!isCallerActive()) {
      return { ok: false, voiceUsed: mappedVoiceName, voiceLabel, error: 'Cancelled' };
    }
    const clip = i === 0 ? firstClip : await pendingClips[i];
    if (!isCallerActive() || clip?.cancelled) {
      return { ok: false, voiceUsed: mappedVoiceName, voiceLabel, error: 'Cancelled' };
    }

    if (!clip?.audioBase64) {
      const errMsg = clip?.error || '❌ Voice uplink unavailable';
      publishTtsStatus({
        ok: false,
        label: errMsg,
        updatedAt: new Date().toLocaleTimeString(),
        voiceLabel,
        voiceName: mappedVoiceName,
        error: errMsg,
      });
      opts?.onError?.(errMsg, clip?.isQuota);
      return {
        ok: false,
        voiceUsed: mappedVoiceName,
        voiceLabel,
        error: errMsg,
        isQuota: clip?.isQuota,
      };
    }

    const elapsedFetchSeconds = (performance.now() - fetchStartMs) / 1000;
    const waitSeconds = i === 0 ? Math.max(0, requestedDelaySeconds - elapsedFetchSeconds) : 0;

    allCached = allCached && Boolean(clip.fromCache);
    const playback = await playAudioBase64Universal(
      clip.audioBase64,
      clip.mimeType,
      duckSfx,
      sessionToken,
      waitSeconds,
      (durationSeconds) => {
        if (activeVoiceSessionToken === sessionToken) {
          publishTtsStatus({
            ok: true,
            label: `✓ Speaking via ${firstModelUsed} (${firstClip.voiceUsed})`,
            updatedAt: new Date().toLocaleTimeString(),
            modelUsed: firstModelUsed,
            voiceLabel: firstClip.voiceLabel,
            voiceName: firstClip.voiceUsed,
          });
          if (i === 0) {
            opts?.onPlaybackStart?.(durationSeconds);
          }
        }
      },
      estimateSpeechDurationSeconds(chunks[i] ?? cleanText)
    );

    if (!playback.ok) {
      const errMsg = playback.error || 'Audio playback blocked by browser.';
      publishTtsStatus({
        ok: false,
        label: errMsg,
        updatedAt: new Date().toLocaleTimeString(),
        voiceLabel,
        voiceName: mappedVoiceName,
        error: errMsg,
      });
      opts?.onError?.(errMsg, false);
      return {
        ok: false,
        fromCache: allCached,
        modelUsed: firstModelUsed,
        voiceUsed: mappedVoiceName,
        voiceLabel,
        error: errMsg,
      };
    }

    if (
      i < chunks.length - 1 &&
      !opts?.isCancelled?.() &&
      activeVoiceSessionToken === sessionToken
    ) {
      await new Promise<void>((resolve) => window.setTimeout(resolve, 320));
    }
  }

  return {
    ok: true,
    fromCache: allCached,
    modelUsed: firstModelUsed,
    voiceUsed: mappedVoiceName,
    voiceLabel,
  };
}

/**
 * Single centralized speech entrypoint used across 100% of the app.
 * Dynamically reads `horizon_active_blue_voice` on every call, synthesizes speech
 * via `/api/blue/tts` on the Node server, caches cleanly under `pure_v8_${mappedVoiceName}_${cleanText}`,
 * and plays both RIFF WAV and raw 24kHz PCM seamlessly through the single shared `AudioContext`.
 * Supports optional hardware-scheduled delaySeconds via Web Audio `source.start(ctx.currentTime + waitSeconds)`.
 */
export async function speakAsBlue(
  text: string,
  delayOrOpts: number | SpeakAsBlueOptions = 0,
  maybeOpts?: SpeakAsBlueOptions
): Promise<SpeakAsBlueResult> {
  const opts: SpeakAsBlueOptions =
    typeof delayOrOpts === 'number'
      ? { ...(maybeOpts ?? {}), delaySeconds: delayOrOpts }
      : { ...delayOrOpts };
  const activeVoiceLabel = readActiveBlueVoiceLabelFresh();
  return speakWithTargetVoice(text, activeVoiceLabel, opts);
}

/**
 * Voice audition helper strictly for the `Blue's Voice` / `VOCAL SYNTH` and Chief Engineer `2027`
 * preview buttons so each Blue 1–12 option can be auditioned with identical pipeline & cache.
 */
export async function previewBlueVoiceOption(
  voiceOption: GeminiVoiceName | BlueVoiceLabel,
  sampleText: string,
  opts?: SpeakAsBlueOptions
): Promise<SpeakAsBlueResult> {
  return speakWithTargetVoice(sampleText, voiceOption, opts);
}

/**
 * Silently fetches a voice line into the local IndexedDB / memory cache in the
 * background without playing it out loud so subsequent Briefing beats start instantly.
 */
export async function prefetchBlueVoiceLine(text: string): Promise<void> {
  try {
    const cleanText = sanitizeBlueSpeechText(text);
    if (!cleanText) return;
    const activeVoiceLabel = readActiveBlueVoiceLabelFresh();
    const mappedVoiceName = mapBlueVoiceToGeminiVoiceName(activeVoiceLabel);
    await fetchOrGetPureVoiceClip(cleanText, mappedVoiceName, true);
  } catch {
    // Background prefetch failures never surface to the UI
  }
}


