// IndexedDB store for large local Video Blobs (100MB+ MP4/WebM) for offline playback
// Supports 3 canonical slots: opening cinematic, capsule spin/open, and creature bio-scan reveal.

import { useCallback, useEffect, useRef, useState } from 'react';

export type VideoSlot =
  | 'opening'
  | 'capsule'
  | 'capsule_opening_video_clip'
  | 'capsule_dream_chime_audio'
  | 'bioscan'
  | 't01'
  | 't02'
  | 't03'
  | 't04'
  | 't05'
  | 't06'
  | 't07'
  | 't08'
  | 't09'
  | 'tx_video_00'
  | 'tx_video_01'
  | 'tx_video_02'
  | 'tx_video_03'
  | 'tx_video_04'
  | 'tx_video_05'
  | 'tx_video_06'
  | 'tx_video_07'
  | 'tx_video_08'
  | 'tx_video_09';

export const VIDEO_SLOT_ALIASES: Partial<Record<VideoSlot, VideoSlot>> = {
  opening: 'tx_video_00',
  tx_video_00: 'opening',
  t01: 'tx_video_01',
  tx_video_01: 't01',
  t02: 'tx_video_02',
  tx_video_02: 't02',
  t03: 'tx_video_03',
  tx_video_03: 't03',
  t04: 'tx_video_04',
  tx_video_04: 't04',
  t05: 'tx_video_05',
  tx_video_05: 't05',
  t06: 'tx_video_06',
  tx_video_06: 't06',
  t07: 'tx_video_07',
  tx_video_07: 't07',
  t08: 'tx_video_08',
  tx_video_08: 't08',
  t09: 'tx_video_09',
  tx_video_09: 't09',
};

export interface VideoMeta {
  slot: VideoSlot;
  name: string;
  type: string;
  size: number;
  updatedAt: number;
}

export interface StoredVideoRecord extends VideoMeta {
  blob: Blob;
}

const DB_NAME = 'ss_horizon_videos_v1';
const STORE_NAME = 'videos';
const VIDEO_EVENT = 'ss-horizon-videos-updated';
const CLOUD_VIDEO_URLS_STORAGE_KEY = 'horizon_cloud_video_urls_v1';

export interface CloudStorageVideoEntry {
  url: string;
  fileName?: string;
  mimeType?: string;
  size?: number;
  updatedAt?: number;
}

function readPersistedCloudVideoMap(): Partial<Record<string, CloudStorageVideoEntry>> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(CLOUD_VIDEO_URLS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object'
      ? (parsed as Partial<Record<string, CloudStorageVideoEntry>>)
      : {};
  } catch {
    return {};
  }
}

let cloudVideoUrlMap: Partial<Record<string, CloudStorageVideoEntry>> = readPersistedCloudVideoMap();

export function registerCloudStorageVideoUrls(
  incoming: Partial<Record<string, CloudStorageVideoEntry>>
): void {
  const next: Partial<Record<string, CloudStorageVideoEntry>> = { ...cloudVideoUrlMap };
  let changed = false;
  Object.entries(incoming).forEach(([slot, entry]) => {
    if (!entry || typeof entry.url !== 'string' || !entry.url.trim()) return;
    const prev = next[slot];
    if (!prev || prev.url !== entry.url || prev.updatedAt !== entry.updatedAt) {
      next[slot] = entry;
      changed = true;
    }
    const alias = VIDEO_SLOT_ALIASES[slot as VideoSlot];
    if (alias) {
      const prevAlias = next[alias];
      if (!prevAlias || prevAlias.url !== entry.url || prevAlias.updatedAt !== entry.updatedAt) {
        next[alias] = entry;
        changed = true;
      }
    }
  });
  if (!changed) return;
  cloudVideoUrlMap = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CLOUD_VIDEO_URLS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage write error
    }
    window.dispatchEvent(new Event(VIDEO_EVENT));
  }
}

export function getCloudStorageVideoEntry(slot: VideoSlot): CloudStorageVideoEntry | null {
  const direct = cloudVideoUrlMap[slot];
  if (direct?.url) return direct;
  const alias = VIDEO_SLOT_ALIASES[slot];
  if (alias && cloudVideoUrlMap[alias]?.url) {
    return cloudVideoUrlMap[alias] ?? null;
  }
  return null;
}

export const ALL_VIDEO_SLOTS: VideoSlot[] = [
  'opening',
  'capsule',
  'capsule_opening_video_clip',
  'capsule_dream_chime_audio',
  'bioscan',
  't01',
  't02',
  't03',
  't04',
  't05',
  't06',
  't07',
  't08',
  't09',
  'tx_video_00',
  'tx_video_01',
  'tx_video_02',
  'tx_video_03',
  'tx_video_04',
  'tx_video_05',
  'tx_video_06',
  'tx_video_07',
  'tx_video_08',
  'tx_video_09',
];

function createEmptySlotRecord<T>(): Record<VideoSlot, T | null> {
  return {
    opening: null,
    capsule: null,
    capsule_opening_video_clip: null,
    capsule_dream_chime_audio: null,
    bioscan: null,
    t01: null,
    t02: null,
    t03: null,
    t04: null,
    t05: null,
    t06: null,
    t07: null,
    t08: null,
    t09: null,
    tx_video_00: null,
    tx_video_01: null,
    tx_video_02: null,
    tx_video_03: null,
    tx_video_04: null,
    tx_video_05: null,
    tx_video_06: null,
    tx_video_07: null,
    tx_video_08: null,
    tx_video_09: null,
  };
}

function openVideoDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveLocalVideoBlob(slot: VideoSlot, file: File): Promise<VideoMeta> {
  const db = await openVideoDb();
  const record: StoredVideoRecord = {
    slot,
    blob: file,
    name: file.name.slice(0, 200),
    type: file.type || (slot.endsWith('_audio') ? 'audio/mpeg' : 'video/mp4'),
    size: file.size,
    updatedAt: Date.now(),
  };
  const alias = VIDEO_SLOT_ALIASES[slot];
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(record, slot);
    if (alias) {
      store.put({ ...record, slot: alias }, alias);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  window.dispatchEvent(new Event(VIDEO_EVENT));
  return {
    slot: record.slot,
    name: record.name,
    type: record.type,
    size: record.size,
    updatedAt: record.updatedAt,
  };
}

export async function saveLocalVideoRecordFromCloud(
  slot: VideoSlot,
  blob: Blob,
  meta: { name: string; type: string; updatedAt?: number }
): Promise<VideoMeta> {
  const db = await openVideoDb();
  const record: StoredVideoRecord = {
    slot,
    blob,
    name: meta.name.slice(0, 200),
    type: meta.type || (slot.endsWith('_audio') ? 'audio/mpeg' : 'video/mp4'),
    size: blob.size,
    updatedAt: meta.updatedAt ?? Date.now(),
  };
  const alias = VIDEO_SLOT_ALIASES[slot];
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(record, slot);
    if (alias) {
      store.put({ ...record, slot: alias }, alias);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  window.dispatchEvent(new Event(VIDEO_EVENT));
  return {
    slot: record.slot,
    name: record.name,
    type: record.type,
    size: record.size,
    updatedAt: record.updatedAt,
  };
}

async function readSingleVideoRecord(db: IDBDatabase, key: VideoSlot): Promise<StoredVideoRecord | null> {
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(key);
    req.onsuccess = () => {
      const res = req.result as StoredVideoRecord | undefined;
      if (res && res.blob instanceof Blob) {
        resolve(res);
      } else {
        resolve(null);
      }
    };
    req.onerror = () => resolve(null);
  });
}

export async function getLocalVideoRecord(slot: VideoSlot): Promise<StoredVideoRecord | null> {
  if (typeof window === 'undefined' || !window.indexedDB) return null;
  try {
    const db = await openVideoDb();
    const direct = await readSingleVideoRecord(db, slot);
    if (direct) return direct;
    const alias = VIDEO_SLOT_ALIASES[slot];
    if (alias) {
      return await readSingleVideoRecord(db, alias);
    }
    return null;
  } catch {
    return null;
  }
}

export async function getLocalVideoRecordWithCloudFallback(
  slot: VideoSlot
): Promise<StoredVideoRecord | null> {
  const local = await getLocalVideoRecord(slot);
  if (local) return local;
  try {
    const { ensureCloudVideoSlotHydrated } = await import('../services/cloudAssetVault');
    const canonical =
      slot.startsWith('tx_video_') && VIDEO_SLOT_ALIASES[slot]
        ? (VIDEO_SLOT_ALIASES[slot] as VideoSlot)
        : slot;
    const ok = await ensureCloudVideoSlotHydrated(canonical);
    if (ok) {
      return await getLocalVideoRecord(slot);
    }
  } catch {
    // Non-fatal cloud fallback error
  }
  return null;
}

export async function deleteLocalVideoBlob(slot: VideoSlot): Promise<void> {
  if (typeof window === 'undefined' || !window.indexedDB) return;
  try {
    const db = await openVideoDb();
    const alias = VIDEO_SLOT_ALIASES[slot];
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(slot);
      if (alias) {
        store.delete(alias);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    window.dispatchEvent(new Event(VIDEO_EVENT));
  } catch {
    // Ignore delete failure
  }
}

export async function listLocalVideoRecords(): Promise<Record<VideoSlot, StoredVideoRecord | null>> {
  const entries = await Promise.all(
    ALL_VIDEO_SLOTS.map(async (slot) => [slot, await getLocalVideoRecord(slot)] as const)
  );
  const out = createEmptySlotRecord<StoredVideoRecord>();
  entries.forEach(([slot, rec]) => {
    out[slot] = rec;
  });
  return out;
}

export function formatVideoSize(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 MB';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function useStoredVideos() {
  const [urls, setUrls] = useState<Record<VideoSlot, string | null>>(() =>
    createEmptySlotRecord<string>()
  );
  const [meta, setMeta] = useState<Record<VideoSlot, VideoMeta | null>>(() =>
    createEmptySlotRecord<VideoMeta>()
  );

  const activeUrlsRef = useRef<Record<VideoSlot, string | null>>(createEmptySlotRecord<string>());

  const refresh = useCallback(async () => {
    const records = await listLocalVideoRecords();
    const nextUrls = createEmptySlotRecord<string>();
    const nextMeta = createEmptySlotRecord<VideoMeta>();

    ALL_VIDEO_SLOTS.forEach((slot) => {
      const prevUrl = activeUrlsRef.current[slot];
      if (prevUrl && prevUrl.startsWith('blob:')) {
        URL.revokeObjectURL(prevUrl);
      }
      const rec = records[slot];
      if (rec) {
        nextUrls[slot] = URL.createObjectURL(rec.blob);
        nextMeta[slot] = {
          slot: rec.slot,
          name: rec.name,
          type: rec.type,
          size: rec.size,
          updatedAt: rec.updatedAt,
        };
      } else {
        const cloudEntry = getCloudStorageVideoEntry(slot);
        if (cloudEntry?.url) {
          nextUrls[slot] = cloudEntry.url;
          nextMeta[slot] = {
            slot,
            name: cloudEntry.fileName || `${slot}.mp4`,
            type:
              cloudEntry.mimeType ||
              (slot.endsWith('_audio') ? 'audio/mpeg' : 'video/mp4'),
            size: cloudEntry.size ?? 0,
            updatedAt: cloudEntry.updatedAt ?? Date.now(),
          };
        }
      }
    });

    activeUrlsRef.current = nextUrls;
    setUrls(nextUrls);
    setMeta(nextMeta);
  }, []);

  useEffect(() => {
    void refresh();
    const handler = () => {
      void refresh();
    };
    window.addEventListener(VIDEO_EVENT, handler);
    return () => {
      window.removeEventListener(VIDEO_EVENT, handler);
      ALL_VIDEO_SLOTS.forEach((slot) => {
        const u = activeUrlsRef.current[slot];
        if (u && u.startsWith('blob:')) URL.revokeObjectURL(u);
      });
    };
  }, [refresh]);

  return { urls, meta, refresh };
}
