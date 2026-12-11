// Self-contained Cloud Media Vault backed by Firestore `cloud_vault/{safeDocId}/chunks/{chunkId}`
// Uses deterministic sanitized doc IDs (`toSafeDocId`), stores `originalKey` on metadata docs,
// streams 380 KB binary chunks via `Bytes.fromUint8Array` (2 chunks concurrently, 3 retries),
// supports Smart Resume (skipping all assets already complete in Firestore), and never aborts
// the upload queue on individual item failures.

import {
  Bytes,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  getAllBox1StoredAssets,
  getAllDividerCleanedFlags,
  getAllRawAssets,
  getAllVaultFilenames,
  saveDividerCleanedFlag,
  saveVisualAsset,
} from '../lib/assetStore';
import { resolveCanonicalBox1SlotKey } from '../lib/assetVaultSlots';
import {
  loadAllLocalBox2,
  saveLocalBox2BookPage,
  saveLocalBox2CollectionPage,
  saveLocalBox2Creature,
  saveLocalBox2Reward,
} from '../lib/box2Vault';
import {
  getCloudComedyClipEntry,
  listComedyClips,
  registerCloudComedyClipEntries,
  upsertCloudHydratedComedyClip,
  type CloudComedyClipEntry,
  type ComedyClipMeta,
  type ComedyClipRecord,
} from '../lib/comedyClipsStore';
import {
  db,
  execFirestoreWrite,
  FirestoreQuotaPauseError,
  isFirestoreWriteQuotaPaused,
  isQuotaExceededError,
  markFirestoreWriteQuotaExhausted,
  QUOTA_EXCEEDED_USER_MESSAGE,
  storage,
} from '../lib/firebase';
import {
  getCloudStorageVideoEntry,
  getLocalVideoRecord,
  registerCloudStorageVideoUrls,
  saveLocalVideoRecordFromCloud,
  type CloudStorageVideoEntry,
  type VideoSlot,
} from '../lib/videoStore';
import type {
  BookPageDoc,
  CollectionPageDoc,
  CreatureDossierDoc,
  RewardCardDoc,
} from '../types/horizon';
import {
  BUOYANCY_ARCHIVE_UPDATED_EVENT,
  getAllRubberDuckPhotos,
  loadBuoyancyArchiveState,
  loadSelfAdvocacyState,
  saveBuoyancyArchivePage,
  saveRubberDuckPhoto,
  saveSelfAdvocacyState,
  type BuoyancyArchivePageDoc,
  type RubberDuckyVaultItem,
} from './aureliaCanonEngine';

export type CloudVaultCategory =
  | 'mapsAndZones'
  | 'insignias'
  | 'rewardsAndBooks'
  | 'comedyMp3s'
  | 'videosMp4';

export type CloudVaultSourceStore =
  | 'box1'
  | 'box2_reward'
  | 'box2_collection'
  | 'box2_creature'
  | 'box2_book'
  | 'buoyancy_archive'
  | 'buoyancy_duck'
  | 'buoyancy_meta'
  | 'comedy_mp3'
  | 'video_mp4';

export interface CloudVaultAssetManifest {
  shipId: string;
  docId: string;
  assetKey: string;
  originalKey: string;
  category: CloudVaultCategory;
  sourceStore: CloudVaultSourceStore;
  slotOrId: string;
  fileName: string;
  mimeType: string;
  totalBytes: number;
  chunkCount: number;
  complete?: boolean;
  metaJson?: string;
}

export interface CategoryProgressState {
  category: CloudVaultCategory;
  label: string;
  total: number;
  completed: number;
  skipped: number;
  failed: number;
  done: boolean;
}

export interface CloudPublishProgress {
  running: boolean;
  finished: boolean;
  totalItems: number;
  completedItems: number;
  skippedItems: number;
  uploadedItems: number;
  failedItems: number;
  currentLabel: string;
  categories: Record<CloudVaultCategory, CategoryProgressState>;
  errors: string[];
}

export interface PublishCloudOptions {
  forceReupload?: boolean;
}

const CHUNK_SIZE = 380 * 1024; // 389,120 bytes per Firestore Bytes chunk (< 400 KB doc safety)
const CHUNK_CONCURRENCY = 1; // Upload chunks sequentially so WriteStream never queues concurrent retries on quota
const RETRY_BACKOFFS_MS = [500, 1500, 3000];
const HYDRATE_CONCURRENCY = 4;
const SHIP_ID = 'explorer_scott';
const STORAGE_URLS_DOC_REF = () => doc(db, 'horizons', SHIP_ID, 'cloud_media', 'storage_urls');

export const CLOUD_VAULT_CATEGORY_LABELS: Record<CloudVaultCategory, string> = {
  mapsAndZones: 'Maps & Zones',
  insignias: '12 Insignias',
  rewardsAndBooks: 'Rewards & Books',
  comedyMp3s: 'Comedy .mp3s',
  videosMp4: 'Videos .mp4',
};

const CANONICAL_VIDEO_SLOTS: VideoSlot[] = [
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
];

const INSIGNIA_SLOT_SET = new Set<string>([
  'ss_horizon_insignia',
  'glowfin_insignia',
  'verdant_insignia',
  'crystal_reef_insignia',
  'tidecaller_insignia',
  'shipyard_insignia',
  'liminal_insignia',
  'abyssal_insignia',
  'nova_gloom_insignia',
  'lucent_geode_insignia',
  'luminous_vault_insignia',
  'archipelago_insignia',
]);

function isInsigniaSlotKey(slotKey: string): boolean {
  return (
    INSIGNIA_SLOT_SET.has(slotKey) ||
    slotKey.startsWith('insignia_override_') ||
    slotKey === 'horizonInsignia'
  );
}

function simpleHash(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

/**
 * Deterministic safe Firestore document ID (never contains `/`, `..`, spaces, `:`, or `#`).
 */
export function toSafeDocId(rawKey: string): string {
  const sanitized = rawKey.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 90);
  return `${sanitized || 'asset'}_${simpleHash(rawKey)}`;
}

/**
 * Legacy doc ID helper kept for backwards compatibility when reading pre-existing Cloud Vault docs.
 */
export function makeSafeAssetKey(prefix: string, rawKey: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '_');
  const cleanRaw = rawKey.replace(/[^a-zA-Z0-9_-]/g, '_').replace(/_+/g, '_');
  const direct = `${cleanPrefix}__${cleanRaw}`;
  if (cleanRaw === rawKey && direct.length <= 128 && /^[a-zA-Z0-9_-]+$/.test(direct)) {
    return direct;
  }
  const suffix = `_${simpleHash(rawKey)}`;
  const maxBase = Math.max(1, 128 - cleanPrefix.length - 2 - suffix.length);
  const trimmed = cleanRaw.slice(0, maxBase) || 'item';
  return `${cleanPrefix}__${trimmed}${suffix}`.slice(0, 128);
}

function isTemporaryTtsOrIgnoredKey(keyOrName: string): boolean {
  const lower = keyOrName.toLowerCase();
  if (!lower) return true;
  if (lower.startsWith('meta:') || lower.startsWith('backup:')) return true;
  if (lower.includes('pure_v7_')) return true;
  if (lower.includes('tts_cache') || lower.includes('voice_cache')) return true;
  if (
    lower.endsWith('.wav') &&
    (lower.includes('orus') ||
      lower.includes('blue_') ||
      lower.includes('tts_') ||
      lower.includes('_tts'))
  ) {
    return true;
  }
  return false;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

async function withRetries<T>(fn: () => Promise<T>): Promise<T> {
  if (isFirestoreWriteQuotaPaused()) {
    throw new FirestoreQuotaPauseError();
  }
  let lastErr: unknown;
  for (let attempt = 0; attempt <= RETRY_BACKOFFS_MS.length; attempt++) {
    if (isFirestoreWriteQuotaPaused()) {
      throw new FirestoreQuotaPauseError();
    }
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (isQuotaExceededError(err) || err instanceof FirestoreQuotaPauseError) {
        markFirestoreWriteQuotaExhausted();
        break;
      }
      if (attempt < RETRY_BACKOFFS_MS.length) {
        await sleep(RETRY_BACKOFFS_MS[attempt]);
      }
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}

async function dataUrlToBytes(
  dataUrl: string
): Promise<{ bytes: Uint8Array; mimeType: string }> {
  if (!dataUrl) {
    return { bytes: new Uint8Array(0), mimeType: 'application/octet-stream' };
  }
  if (dataUrl.startsWith('data:')) {
    const commaIdx = dataUrl.indexOf(',');
    const header = commaIdx > -1 ? dataUrl.slice(5, commaIdx) : '';
    const mimeType = (header.split(';')[0] || 'application/octet-stream').slice(0, 100);
    if (header.includes(';base64')) {
      const b64 = dataUrl.slice(commaIdx + 1);
      if (!b64) return { bytes: new Uint8Array(0), mimeType };
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) {
        bytes[i] = bin.charCodeAt(i);
      }
      return { bytes, mimeType };
    }
    const decoded = decodeURIComponent(commaIdx > -1 ? dataUrl.slice(commaIdx + 1) : '');
    return { bytes: new TextEncoder().encode(decoded), mimeType };
  }
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  const buf = await blob.arrayBuffer();
  return {
    bytes: new Uint8Array(buf),
    mimeType: (blob.type || 'application/octet-stream').slice(0, 100),
  };
}

function bytesToDataUrl(bytes: Uint8Array, mimeType: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const blob = new Blob([bytes as unknown as BlobPart], {
      type: mimeType || 'application/octet-stream',
    });
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () =>
      reject(reader.error ?? new Error('Failed converting cloud bytes to DataURL'));
    reader.readAsDataURL(blob);
  });
}

function extractUint8ArrayFromFirestoreField(raw: unknown): Uint8Array | null {
  if (!raw) return null;
  if (raw instanceof Uint8Array) return raw;
  if (typeof (raw as { toUint8Array?: () => Uint8Array }).toUint8Array === 'function') {
    return (raw as { toUint8Array: () => Uint8Array }).toUint8Array();
  }
  if (Array.isArray(raw)) {
    return new Uint8Array(raw as number[]);
  }
  return null;
}

type UploadBinarySource =
  | { kind: 'blob'; blob: Blob; mimeType: string }
  | { kind: 'bytes'; bytes: Uint8Array; mimeType: string };

interface PendingCloudUploadItem {
  originalKey: string;
  safeDocId: string;
  legacyAssetKey: string;
  category: CloudVaultCategory;
  sourceStore: CloudVaultSourceStore;
  slotOrId: string;
  fileName: string;
  mimeTypeFallback: string;
  metaJson?: string;
  getSource: () => Promise<UploadBinarySource | null>;
}

async function runWithConcurrency<T>(
  items: T[],
  concurrency: number,
  worker: (item: T) => Promise<void>
): Promise<void> {
  if (items.length === 0) return;
  let nextIdx = 0;
  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (nextIdx < items.length) {
      const idx = nextIdx;
      nextIdx += 1;
      await worker(items[idx]);
    }
  });
  await Promise.all(runners);
}

async function uploadSingleCloudVaultItem(
  item: PendingCloudUploadItem
): Promise<'uploaded' | 'skipped'> {
  const src = await item.getSource();
  if (!src) return 'skipped';

  const totalBytes = src.kind === 'blob' ? src.blob.size : src.bytes.byteLength;
  if (!totalBytes || totalBytes <= 0) {
    return 'skipped';
  }

  const safeFileName = (item.fileName || item.slotOrId || 'asset.bin').slice(0, 240);
  const safeMime = (src.mimeType || item.mimeTypeFallback || 'application/octet-stream').slice(
    0,
    100
  );

  // Try streaming .mp4 videos to Firebase Cloud Storage first; on storage/unknown or any error,
  // immediately fall back to the Firestore cloud_vault 380 KB chunk pipeline below.
  // Note: comedy_mp3 always uploads directly to Firestore cloud_vault chunks.
  if (item.sourceStore === 'video_mp4') {
    try {
      const storagePath = `horizons/${SHIP_ID}/videos/${item.slotOrId}.mp4`;
      const storageRef = ref(storage, storagePath);
      const payload: Blob | Uint8Array = src.kind === 'blob' ? src.blob : src.bytes;

      await uploadBytes(storageRef, payload, { contentType: safeMime });
      const url = await getDownloadURL(storageRef);

      const videoEntry: CloudStorageVideoEntry = {
        url,
        fileName: safeFileName,
        mimeType: safeMime,
        size: totalBytes,
        updatedAt: Date.now(),
      };
      await withRetries(async () => {
        await execFirestoreWrite(
          () =>
            setDoc(
              STORAGE_URLS_DOC_REF(),
              {
                videos: { [item.slotOrId]: videoEntry },
                updatedAt: serverTimestamp(),
              },
              { merge: true }
            ),
          20000
        );
      });
      registerCloudStorageVideoUrls({ [item.slotOrId]: videoEntry });
      return 'uploaded';
    } catch {
      // Storage disabled/unavailable (e.g. storage/unknown, storage/bucket-not-found, storage/unauthorized)
      // — fall through directly to Firestore cloud_vault 380 KB Bytes chunk upload.
    }
  }

  if (isFirestoreWriteQuotaPaused()) {
    throw new FirestoreQuotaPauseError();
  }

  const chunkCount = Math.ceil(totalBytes / CHUNK_SIZE);
  const safeMetaJson =
    item.metaJson && item.metaJson.length <= 32000 ? item.metaJson : undefined;
  const docId = item.safeDocId;

  const chunkIndices = Array.from({ length: chunkCount }, (_, i) => i);

  // Stream ONE 380 KB chunk at a time with quota-guarded timeout & retries
  await runWithConcurrency(chunkIndices, CHUNK_CONCURRENCY, async (chunkIdx) => {
    if (isFirestoreWriteQuotaPaused()) {
      throw new FirestoreQuotaPauseError();
    }
    const start = chunkIdx * CHUNK_SIZE;
    const end = Math.min(totalBytes, start + CHUNK_SIZE);
    let slice: Uint8Array;
    if (src.kind === 'blob') {
      const buf = await src.blob.slice(start, end).arrayBuffer();
      slice = new Uint8Array(buf);
    } else {
      slice = src.bytes.subarray(start, end);
    }
    if (slice.byteLength <= 0) return;

    const chunkId = `chunk_${chunkIdx}`;
    await withRetries(async () => {
      await execFirestoreWrite(
        () =>
          setDoc(
            doc(db, 'horizons', SHIP_ID, 'cloud_vault', docId, 'chunks', chunkId),
            {
              shipId: SHIP_ID,
              docId,
              assetKey: docId,
              originalKey: item.originalKey,
              chunkIndex: chunkIdx,
              data: Bytes.fromUint8Array(slice),
              updatedAt: serverTimestamp(),
            }
          ),
        20000
      );
    });
  });

  // Write parent metadata document with complete: true ONLY after every chunk succeeds
  const manifestPayload: Record<string, unknown> = {
    shipId: SHIP_ID,
    docId,
    assetKey: docId,
    originalKey: item.originalKey,
    category: item.category,
    sourceStore: item.sourceStore,
    slotOrId: item.slotOrId.slice(0, 160),
    fileName: safeFileName,
    mimeType: safeMime,
    totalBytes,
    chunkCount,
    complete: true,
    updatedAt: serverTimestamp(),
  };
  if (safeMetaJson) {
    manifestPayload.metaJson = safeMetaJson;
  }

  await withRetries(async () => {
    await execFirestoreWrite(
      () => setDoc(doc(db, 'horizons', SHIP_ID, 'cloud_vault', docId), manifestPayload),
      20000
    );
  });

  return 'uploaded';
}

async function downloadCloudVaultBytes(manifest: CloudVaultAssetManifest): Promise<Uint8Array | null> {
  const docId = manifest.docId || manifest.assetKey;
  if (!docId) return null;
  const count = Math.max(1, Math.floor(manifest.chunkCount || 1));
  const parts: Uint8Array[] = [];

  if (count <= 6) {
    const docs = await Promise.all(
      Array.from({ length: count }, (_, idx) =>
        getDoc(doc(db, 'horizons', SHIP_ID, 'cloud_vault', docId, 'chunks', `chunk_${idx}`))
      )
    );
    for (const d of docs) {
      if (!d.exists()) return null;
      const chunkBytes = extractUint8ArrayFromFirestoreField(d.data()?.data);
      if (!chunkBytes) return null;
      parts.push(chunkBytes);
    }
  } else {
    const q = query(
      collection(db, 'horizons', SHIP_ID, 'cloud_vault', docId, 'chunks'),
      where('shipId', '==', SHIP_ID)
    );
    const snap = await getDocs(q);
    const byIdx = new Map<number, Uint8Array>();
    snap.docs.forEach((d) => {
      const data = d.data();
      const idx = typeof data.chunkIndex === 'number' ? data.chunkIndex : -1;
      const arr = extractUint8ArrayFromFirestoreField(data.data);
      if (idx >= 0 && arr) {
        byIdx.set(idx, arr);
      }
    });
    for (let i = 0; i < count; i++) {
      const part = byIdx.get(i);
      if (!part) return null;
      parts.push(part);
    }
  }

  const totalLen = parts.reduce((sum, p) => sum + p.byteLength, 0);
  if (totalLen <= 0) return null;
  const combined = new Uint8Array(totalLen);
  let offset = 0;
  for (const p of parts) {
    combined.set(p, offset);
    offset += p.byteLength;
  }
  return combined;
}

function makeInitialCategories(): Record<CloudVaultCategory, CategoryProgressState> {
  return {
    mapsAndZones: {
      category: 'mapsAndZones',
      label: CLOUD_VAULT_CATEGORY_LABELS.mapsAndZones,
      total: 0,
      completed: 0,
      skipped: 0,
      failed: 0,
      done: false,
    },
    insignias: {
      category: 'insignias',
      label: CLOUD_VAULT_CATEGORY_LABELS.insignias,
      total: 0,
      completed: 0,
      skipped: 0,
      failed: 0,
      done: false,
    },
    rewardsAndBooks: {
      category: 'rewardsAndBooks',
      label: CLOUD_VAULT_CATEGORY_LABELS.rewardsAndBooks,
      total: 0,
      completed: 0,
      skipped: 0,
      failed: 0,
      done: false,
    },
    comedyMp3s: {
      category: 'comedyMp3s',
      label: CLOUD_VAULT_CATEGORY_LABELS.comedyMp3s,
      total: 0,
      completed: 0,
      skipped: 0,
      failed: 0,
      done: false,
    },
    videosMp4: {
      category: 'videosMp4',
      label: CLOUD_VAULT_CATEGORY_LABELS.videosMp4,
      total: 0,
      completed: 0,
      skipped: 0,
      failed: 0,
      done: false,
    },
  };
}

function buildItemEntry(params: {
  sourceStore: CloudVaultSourceStore;
  slotOrId: string;
  legacyPrefix: string;
  category: CloudVaultCategory;
  fileName: string;
  mimeTypeFallback: string;
  metaJson?: string;
  getSource: () => Promise<UploadBinarySource | null>;
}): PendingCloudUploadItem {
  const originalKey = `${params.sourceStore}:${params.slotOrId}`;
  return {
    originalKey,
    safeDocId: toSafeDocId(originalKey),
    legacyAssetKey: makeSafeAssetKey(params.legacyPrefix, params.slotOrId),
    category: params.category,
    sourceStore: params.sourceStore,
    slotOrId: params.slotOrId,
    fileName: params.fileName,
    mimeTypeFallback: params.mimeTypeFallback,
    metaJson: params.metaJson,
    getSource: params.getSource,
  };
}

async function collectAllLocalUploadItems(): Promise<PendingCloudUploadItem[]> {
  const items: PendingCloudUploadItem[] = [];

  const [rawBox1, vaultFileNames, cleanedFlags, box2, archiveState, duckPhotos, advocacy, comedyClips] =
    await Promise.all([
      getAllRawAssets(),
      getAllVaultFilenames(),
      getAllDividerCleanedFlags(),
      loadAllLocalBox2(),
      loadBuoyancyArchiveState(),
      getAllRubberDuckPhotos(),
      Promise.resolve(loadSelfAdvocacyState()),
      listComedyClips(),
    ]);

  // 1. Box 1 Maps, Zones, Dividers, Scenes & 12 Insignias (skip any temporary pure_v7_ / TTS wav caches)
  const box1Canonical = new Map<string, string>();
  Object.entries(rawBox1).forEach(([rawKey, val]) => {
    if (!val || isTemporaryTtsOrIgnoredKey(rawKey)) return;
    const canonical = resolveCanonicalBox1SlotKey(rawKey);
    if (!canonical || isTemporaryTtsOrIgnoredKey(canonical)) return;
    if (!box1Canonical.has(canonical) || rawKey === canonical) {
      box1Canonical.set(canonical, val);
    }
  });

  box1Canonical.forEach((dataUrl, slotKey) => {
    const fileName = vaultFileNames[slotKey] || `${slotKey}.jpg`;
    if (isTemporaryTtsOrIgnoredKey(fileName)) return;
    const isInsignia = isInsigniaSlotKey(slotKey);
    const dividerCleaned = Boolean(cleanedFlags[slotKey]);
    items.push(
      buildItemEntry({
        sourceStore: 'box1',
        slotOrId: slotKey,
        legacyPrefix: 'box1',
        category: isInsignia ? 'insignias' : 'mapsAndZones',
        fileName,
        mimeTypeFallback: isInsignia ? 'image/png' : 'image/jpeg',
        metaJson: JSON.stringify({ fileName, dividerCleaned }),
        getSource: async () => {
          const { bytes, mimeType } = await dataUrlToBytes(dataUrl);
          return bytes.byteLength > 0 ? { kind: 'bytes', bytes, mimeType } : null;
        },
      })
    );
  });

  // 2. Box 2 Rewards, Collection Pages, Creatures, Book Pages (incl. Checklist PDF)
  Object.values(box2.rewards).forEach((card) => {
    if (!card?.dataUrl || !card.itemId) return;
    items.push(
      buildItemEntry({
        sourceStore: 'box2_reward',
        slotOrId: card.itemId,
        legacyPrefix: 'box2_reward',
        category: 'rewardsAndBooks',
        fileName: card.originalFileName || card.fileName || `reward_${card.itemId}.jpg`,
        mimeTypeFallback: 'image/jpeg',
        metaJson: JSON.stringify({
          itemId: card.itemId,
          pageNumber: card.pageNumber,
          title: card.title,
          rarity: card.rarity,
          fileName: card.fileName,
          originalFileName: card.originalFileName,
          inPhysicalStash: card.inPhysicalStash,
          physicalCollected: card.physicalCollected,
          queuedNextDrop: card.queuedNextDrop,
          unlocked: card.unlocked,
          unlockedAt: card.unlockedAt,
        }),
        getSource: async () => {
          const { bytes, mimeType } = await dataUrlToBytes(card.dataUrl);
          return bytes.byteLength > 0 ? { kind: 'bytes', bytes, mimeType } : null;
        },
      })
    );
  });

  Object.values(box2.collectionPages).forEach((page) => {
    if (!page?.dataUrl) return;
    const slotId = `page_${page.pageNumber}`;
    items.push(
      buildItemEntry({
        sourceStore: 'box2_collection',
        slotOrId: slotId,
        legacyPrefix: 'box2_collection',
        category: 'rewardsAndBooks',
        fileName: page.fileName || `collection_page_${page.pageNumber}.jpg`,
        mimeTypeFallback: 'image/jpeg',
        metaJson: JSON.stringify({
          pageNumber: page.pageNumber,
          fileName: page.fileName,
          unlocked: page.unlocked,
          unlockedAt: page.unlockedAt,
        }),
        getSource: async () => {
          const { bytes, mimeType } = await dataUrlToBytes(page.dataUrl);
          return bytes.byteLength > 0 ? { kind: 'bytes', bytes, mimeType } : null;
        },
      })
    );
  });

  Object.values(box2.creatures).forEach((creature) => {
    if (!creature?.dataUrl || !creature.slug) return;
    items.push(
      buildItemEntry({
        sourceStore: 'box2_creature',
        slotOrId: creature.slug,
        legacyPrefix: 'box2_creature',
        category: 'rewardsAndBooks',
        fileName: creature.fileName || `${creature.slug}.jpg`,
        mimeTypeFallback: 'image/jpeg',
        metaJson: JSON.stringify({
          slug: creature.slug,
          zoneKey: creature.zoneKey,
          zoneNumber: creature.zoneNumber,
          creatureName: creature.creatureName,
          fileName: creature.fileName,
          isSpoilerZypurium: creature.isSpoilerZypurium,
          unlocked: creature.unlocked,
          lockedNoRevision: creature.lockedNoRevision,
        }),
        getSource: async () => {
          const { bytes, mimeType } = await dataUrlToBytes(creature.dataUrl);
          return bytes.byteLength > 0 ? { kind: 'bytes', bytes, mimeType } : null;
        },
      })
    );
  });

  Object.values(box2.bookPages).forEach((bp) => {
    if (!bp?.dataUrl || !bp.slotKey) return;
    items.push(
      buildItemEntry({
        sourceStore: 'box2_book',
        slotOrId: bp.slotKey,
        legacyPrefix: 'box2_book',
        category: 'rewardsAndBooks',
        fileName: bp.fileName || `${bp.slotKey}.jpg`,
        mimeTypeFallback: bp.mimeType || 'image/jpeg',
        metaJson: JSON.stringify({
          slotKey: bp.slotKey,
          fileName: bp.fileName,
          mimeType: bp.mimeType,
        }),
        getSource: async () => {
          const { bytes, mimeType } = await dataUrlToBytes(bp.dataUrl);
          return bytes.byteLength > 0 ? { kind: 'bytes', bytes, mimeType } : null;
        },
      })
    );
  });

  // 3. Buoyancy Archive flipbook pages + rubber ducky photos & metadata
  const archiveDocs: BuoyancyArchivePageDoc[] = [
    ...(archiveState.duck_book_front ? [archiveState.duck_book_front] : []),
    ...(archiveState.duck_book_intro ? [archiveState.duck_book_intro] : []),
    ...(archiveState.duck_book_back ? [archiveState.duck_book_back] : []),
    ...archiveState.duck_beacons,
  ];
  archiveDocs.forEach((docItem) => {
    if (!docItem?.dataUrl || !docItem.id) return;
    items.push(
      buildItemEntry({
        sourceStore: 'buoyancy_archive',
        slotOrId: docItem.id,
        legacyPrefix: 'buoyancy_archive',
        category: 'rewardsAndBooks',
        fileName: docItem.fileName || `${docItem.id}.jpg`,
        mimeTypeFallback: 'image/jpeg',
        metaJson: JSON.stringify({
          id: docItem.id,
          kind: docItem.kind,
          beaconNumber: docItem.beaconNumber,
          title: docItem.title,
          fileName: docItem.fileName,
          updatedAt: docItem.updatedAt,
        }),
        getSource: async () => {
          const { bytes, mimeType } = await dataUrlToBytes(docItem.dataUrl);
          return bytes.byteLength > 0 ? { kind: 'bytes', bytes, mimeType } : null;
        },
      })
    );
  });

  Object.entries(duckPhotos).forEach(([duckId, dataUrl]) => {
    if (!dataUrl || !duckId) return;
    const duckMeta = advocacy.ducks.find((d) => d.id === duckId);
    items.push(
      buildItemEntry({
        sourceStore: 'buoyancy_duck',
        slotOrId: duckId,
        legacyPrefix: 'buoyancy_duck',
        category: 'rewardsAndBooks',
        fileName: duckMeta?.fileName || `${duckId}.jpg`,
        mimeTypeFallback: 'image/jpeg',
        metaJson: JSON.stringify({ id: duckId, name: duckMeta?.name || duckId }),
        getSource: async () => {
          const { bytes, mimeType } = await dataUrlToBytes(dataUrl);
          return bytes.byteLength > 0 ? { kind: 'bytes', bytes, mimeType } : null;
        },
      })
    );
  });

  if (advocacy.canvaBuoyancyArchiveUrl || advocacy.ducks.length > 0) {
    const buoyancyMetaJson = JSON.stringify({
      canvaBuoyancyArchiveUrl: advocacy.canvaBuoyancyArchiveUrl ?? '',
      ducks: advocacy.ducks.map((d) => ({
        id: d.id,
        name: d.name,
        fileName: d.fileName,
        hasPhoto: d.hasPhoto,
        createdAt: d.createdAt,
      })),
    });
    items.push(
      buildItemEntry({
        sourceStore: 'buoyancy_meta',
        slotOrId: 'config',
        legacyPrefix: 'buoyancy_meta',
        category: 'rewardsAndBooks',
        fileName: 'buoyancy_meta.json',
        mimeTypeFallback: 'application/json',
        getSource: async () => {
          const bytes = new TextEncoder().encode(buoyancyMetaJson);
          return bytes.byteLength > 0
            ? { kind: 'bytes', bytes, mimeType: 'application/json' }
            : null;
        },
      })
    );
  }

  // 4. Comedy Soundboard .mp3 clips (skip any temporary pure_v7_ / TTS wav caches)
  comedyClips.forEach((clip) => {
    if (!(clip.blob instanceof Blob) || clip.blob.size <= 0) return;
    const fname = clip.originalFilename || clip.fileName || `${clip.id}.mp3`;
    if (isTemporaryTtsOrIgnoredKey(clip.id) || isTemporaryTtsOrIgnoredKey(fname)) return;
    const clipMeta: ComedyClipMeta = {
      id: clip.id,
      title: clip.title,
      originalFilename: clip.originalFilename,
      fileName: clip.fileName,
      mimeType: clip.mimeType || 'audio/mpeg',
      sourceTitle: clip.sourceTitle,
      performer: clip.performer,
      exactQuoteOrSound: clip.exactQuoteOrSound,
      categories: clip.categories,
      sizeBytes: clip.sizeBytes || clip.blob.size,
      createdAt: clip.createdAt,
    };
    items.push(
      buildItemEntry({
        sourceStore: 'comedy_mp3',
        slotOrId: clip.id,
        legacyPrefix: 'comedy_mp3',
        category: 'comedyMp3s',
        fileName: fname,
        mimeTypeFallback: clip.mimeType || 'audio/mpeg',
        metaJson: JSON.stringify(clipMeta),
        getSource: async () =>
          clip.blob.size > 0
            ? {
                kind: 'blob',
                blob: clip.blob,
                mimeType: clip.mimeType || clip.blob.type || 'audio/mpeg',
              }
            : null,
      })
    );
  });

  // 5. Large .mp4 / audio clips in Video Vault (streamed via Blob.slice, 380 KB chunks)
  for (const slot of CANONICAL_VIDEO_SLOTS) {
    const rec = await getLocalVideoRecord(slot);
    if (!rec || !(rec.blob instanceof Blob) || rec.blob.size <= 0) continue;
    items.push(
      buildItemEntry({
        sourceStore: 'video_mp4',
        slotOrId: slot,
        legacyPrefix: 'video_mp4',
        category: 'videosMp4',
        fileName: rec.name || `${slot}.mp4`,
        mimeTypeFallback: rec.type || (slot.endsWith('_audio') ? 'audio/mpeg' : 'video/mp4'),
        metaJson: JSON.stringify({
          slot,
          name: rec.name,
          type: rec.type,
          size: rec.size,
          updatedAt: rec.updatedAt,
        }),
        getSource: async () =>
          rec.blob.size > 0
            ? {
                kind: 'blob',
                blob: rec.blob,
                mimeType:
                  rec.type ||
                  rec.blob.type ||
                  (slot.endsWith('_audio') ? 'audio/mpeg' : 'video/mp4'),
              }
            : null,
      })
    );
  }

  return items;
}

const CATEGORY_UPLOAD_PRIORITY: Record<CloudVaultCategory, number> = {
  insignias: 0,
  mapsAndZones: 1,
  rewardsAndBooks: 2,
  comedyMp3s: 3,
  videosMp4: 4,
};

/**
 * Fetches all completed Cloud Vault manifest keys directly from Firestore so Smart Resume
 * can skip all 438+ already-uploaded items immediately.
 */
async function fetchCompletedCloudVaultKeys(): Promise<Set<string>> {
  const completedKeys = new Set<string>();
  try {
    const [snap, storageSnap] = await Promise.all([
      getDocs(collection(db, 'horizons', SHIP_ID, 'cloud_vault')),
      getDoc(STORAGE_URLS_DOC_REF()).catch(() => null),
    ]);
    snap.docs.forEach((d) => {
      const data = d.data() as Partial<CloudVaultAssetManifest> & { complete?: boolean };
      const chunkCount = typeof data.chunkCount === 'number' ? data.chunkCount : 0;
      const totalBytes = typeof data.totalBytes === 'number' ? data.totalBytes : 0;
      // Treat explicit complete: true OR pre-existing manifests (complete === undefined) with chunks as completed;
      // anything marked complete: false is incomplete and will be re-uploaded.
      const isComplete =
        (data.complete === true || data.complete === undefined) &&
        chunkCount > 0 &&
        totalBytes > 0;
      if (!isComplete) return;

      completedKeys.add(d.id);
      if (typeof data.docId === 'string' && data.docId) completedKeys.add(data.docId);
      if (typeof data.assetKey === 'string' && data.assetKey) completedKeys.add(data.assetKey);
      if (typeof data.originalKey === 'string' && data.originalKey) {
        completedKeys.add(data.originalKey);
        completedKeys.add(toSafeDocId(data.originalKey));
      }
      if (typeof data.sourceStore === 'string' && typeof data.slotOrId === 'string') {
        const canonicalOriginal = `${data.sourceStore}:${data.slotOrId}`;
        completedKeys.add(canonicalOriginal);
        completedKeys.add(toSafeDocId(canonicalOriginal));
        completedKeys.add(makeSafeAssetKey(data.sourceStore, data.slotOrId));
      }
    });

    if (storageSnap && storageSnap.exists()) {
      const storageData = storageSnap.data() as {
        videos?: Record<string, CloudStorageVideoEntry>;
        comedy?: Record<string, CloudComedyClipEntry>;
      };
      if (storageData.videos) {
        Object.entries(storageData.videos).forEach(([slot, entry]) => {
          if (!entry?.url) return;
          const original = `video_mp4:${slot}`;
          completedKeys.add(original);
          completedKeys.add(toSafeDocId(original));
          completedKeys.add(makeSafeAssetKey('video_mp4', slot));
        });
      }
      if (storageData.comedy) {
        Object.entries(storageData.comedy).forEach(([id, entry]) => {
          if (!entry?.url) return;
          const original = `comedy_mp3:${id}`;
          completedKeys.add(original);
          completedKeys.add(toSafeDocId(original));
          completedKeys.add(makeSafeAssetKey('comedy_mp3', id));
        });
      }
    }
  } catch {
    // If initial manifest query fails, proceed with local upload queue
  }
  return completedKeys;
}

export async function publishAllLoadedMediaToCloud(
  onProgress?: (snapshot: CloudPublishProgress) => void,
  options?: PublishCloudOptions
): Promise<CloudPublishProgress> {
  const forceReupload = Boolean(options?.forceReupload);
  const categories = makeInitialCategories();

  const items = await collectAllLocalUploadItems();
  items.sort(
    (a, b) => CATEGORY_UPLOAD_PRIORITY[a.category] - CATEGORY_UPLOAD_PRIORITY[b.category]
  );
  items.forEach((item) => {
    categories[item.category].total += 1;
  });
  (Object.keys(categories) as CloudVaultCategory[]).forEach((cat) => {
    if (categories[cat].total === 0) {
      categories[cat].done = true;
    }
  });

  if (isFirestoreWriteQuotaPaused()) {
    const pausedSnap: CloudPublishProgress = {
      running: false,
      finished: true,
      totalItems: items.length,
      completedItems: 0,
      skippedItems: 0,
      uploadedItems: 0,
      failedItems: 0,
      currentLabel: QUOTA_EXCEEDED_USER_MESSAGE,
      categories,
      errors: [QUOTA_EXCEEDED_USER_MESSAGE],
    };
    onProgress?.(pausedSnap);
    return pausedSnap;
  }

  const progress: CloudPublishProgress = {
    running: true,
    finished: false,
    totalItems: items.length,
    completedItems: 0,
    skippedItems: 0,
    uploadedItems: 0,
    failedItems: 0,
    currentLabel:
      items.length > 0
        ? forceReupload
          ? 'Force Re-Upload enabled — preparing all media...'
          : 'Smart Resume: checking completed Cloud Vault items...'
        : 'No local media found to publish.',
    categories,
    errors: [],
  };
  onProgress?.({ ...progress, categories: structuredCloneCategories(categories) });

  const completedKeys = forceReupload || items.length === 0 ? new Set<string>() : await fetchCompletedCloudVaultKeys();
  let stoppedForQuota = false;

  for (const item of items) {
    if (isFirestoreWriteQuotaPaused()) {
      stoppedForQuota = true;
      break;
    }

    const alreadyInCloud =
      !forceReupload &&
      (completedKeys.has(item.originalKey) ||
        completedKeys.has(item.safeDocId) ||
        completedKeys.has(item.legacyAssetKey));

    if (alreadyInCloud) {
      progress.skippedItems += 1;
      progress.completedItems += 1;
      categories[item.category].skipped += 1;
      categories[item.category].completed += 1;
      const cat = categories[item.category];
      if (cat.completed + cat.failed >= cat.total) {
        cat.done = true;
      }
      progress.currentLabel = `✓ Already in Cloud: ${item.fileName} (${progress.skippedItems} skipped)`;
      onProgress?.({ ...progress, categories: structuredCloneCategories(categories) });
      continue;
    }

    progress.currentLabel = `${CLOUD_VAULT_CATEGORY_LABELS[item.category]}: ${item.fileName}`;
    onProgress?.({ ...progress, categories: structuredCloneCategories(categories) });

    // Isolated per-item try/catch — aborts immediately ONLY on Firestore daily quota exhaustion
    try {
      const outcome = await uploadSingleCloudVaultItem(item);
      if (outcome === 'skipped') {
        progress.skippedItems += 1;
        categories[item.category].skipped += 1;
      } else {
        progress.uploadedItems += 1;
      }
      progress.completedItems += 1;
      categories[item.category].completed += 1;
    } catch (err) {
      progress.failedItems += 1;
      categories[item.category].failed += 1;
      const hitQuota = isQuotaExceededError(err) || isFirestoreWriteQuotaPaused();
      const msg = hitQuota
        ? QUOTA_EXCEEDED_USER_MESSAGE
        : err instanceof Error
          ? err.message
          : String(err);
      if (progress.errors.length < 30 && !progress.errors.includes(msg)) {
        progress.errors.push(hitQuota ? msg : `${item.originalKey} (${item.fileName}): ${msg}`);
      }
      if (hitQuota) {
        markFirestoreWriteQuotaExhausted();
        stoppedForQuota = true;
        break;
      }
    } finally {
      const cat = categories[item.category];
      if (cat.completed + cat.failed >= cat.total) {
        cat.done = true;
      }
      onProgress?.({ ...progress, categories: structuredCloneCategories(categories) });
    }
  }

  if (progress.uploadedItems > 0) {
    cachedManifestsPromise = null;
  }

  progress.running = false;
  progress.finished = true;
  progress.currentLabel = stoppedForQuota
    ? `${QUOTA_EXCEEDED_USER_MESSAGE} (${progress.uploadedItems} uploaded, ${progress.skippedItems} already in Cloud)`
    : progress.failedItems === 0
      ? `Cloud Sync Complete: ${progress.uploadedItems} uploaded, ${progress.skippedItems} already in Cloud`
      : `Finished: ${progress.uploadedItems} uploaded, ${progress.skippedItems} skipped, ${progress.failedItems} failed`;
  const finalSnap = {
    ...progress,
    categories: structuredCloneCategories(categories),
  };
  onProgress?.(finalSnap);
  return finalSnap;
}

function structuredCloneCategories(
  src: Record<CloudVaultCategory, CategoryProgressState>
): Record<CloudVaultCategory, CategoryProgressState> {
  return {
    mapsAndZones: { ...src.mapsAndZones },
    insignias: { ...src.insignias },
    rewardsAndBooks: { ...src.rewardsAndBooks },
    comedyMp3s: { ...src.comedyMp3s },
    videosMp4: { ...src.videosMp4 },
  };
}

let cachedManifestsPromise: Promise<CloudVaultAssetManifest[]> | null = null;

export async function listCloudVaultManifests(
  forceRefresh = false
): Promise<CloudVaultAssetManifest[]> {
  if (!forceRefresh && cachedManifestsPromise) {
    return cachedManifestsPromise;
  }
  const run = async (): Promise<CloudVaultAssetManifest[]> => {
    try {
      const snap = await getDocs(collection(db, 'horizons', SHIP_ID, 'cloud_vault'));
      const out: CloudVaultAssetManifest[] = [];
      snap.docs.forEach((d) => {
        const data = d.data() as Partial<CloudVaultAssetManifest> & { complete?: boolean };
        if (
          data &&
          typeof data.sourceStore === 'string' &&
          typeof data.slotOrId === 'string' &&
          data.complete !== false
        ) {
          const originalKey =
            typeof data.originalKey === 'string' && data.originalKey
              ? data.originalKey
              : `${data.sourceStore}:${data.slotOrId}`;
          out.push({
            shipId: data.shipId || SHIP_ID,
            docId: d.id,
            assetKey: typeof data.assetKey === 'string' && data.assetKey ? data.assetKey : d.id,
            originalKey,
            category: (data.category as CloudVaultCategory) || 'mapsAndZones',
            sourceStore: data.sourceStore as CloudVaultSourceStore,
            slotOrId: data.slotOrId,
            fileName: data.fileName || data.slotOrId,
            mimeType: data.mimeType || 'application/octet-stream',
            totalBytes: typeof data.totalBytes === 'number' ? data.totalBytes : 0,
            chunkCount: typeof data.chunkCount === 'number' ? data.chunkCount : 1,
            complete: data.complete ?? true,
            metaJson: typeof data.metaJson === 'string' ? data.metaJson : undefined,
          });
        }
      });
      return out;
    } catch {
      return [];
    }
  };
  cachedManifestsPromise = run();
  return cachedManifestsPromise;
}

function parseMetaJson<T>(metaJson?: string): Partial<T> {
  if (!metaJson) return {};
  try {
    return JSON.parse(metaJson) as Partial<T>;
  } catch {
    return {};
  }
}

async function applyManifestToLocalStore(
  manifest: CloudVaultAssetManifest,
  bytes: Uint8Array,
  options?: { silentBox1?: boolean }
): Promise<void> {
  if (manifest.sourceStore === 'box1') {
    const meta = parseMetaJson<{ fileName?: string; dividerCleaned?: boolean }>(manifest.metaJson);
    const dataUrl = await bytesToDataUrl(bytes, manifest.mimeType || 'image/jpeg');
    await saveVisualAsset(manifest.slotOrId, dataUrl, {
      silent: options?.silentBox1 ?? true,
      fileName: meta.fileName || manifest.fileName,
    });
    if (meta.dividerCleaned) {
      await saveDividerCleanedFlag(resolveCanonicalBox1SlotKey(manifest.slotOrId), true);
    }
    return;
  }

  if (manifest.sourceStore === 'box2_reward') {
    const meta = parseMetaJson<RewardCardDoc>(manifest.metaJson);
    const dataUrl = await bytesToDataUrl(bytes, manifest.mimeType || 'image/jpeg');
    await saveLocalBox2Reward({
      shipId: SHIP_ID,
      itemId: meta.itemId || manifest.slotOrId,
      pageNumber: meta.pageNumber ?? 1,
      title: meta.title || manifest.fileName,
      rarity: meta.rarity || 'Common',
      fileName: meta.fileName || manifest.fileName,
      originalFileName: meta.originalFileName || meta.fileName || manifest.fileName,
      dataUrl,
      inPhysicalStash: Boolean(meta.inPhysicalStash),
      physicalCollected: Boolean(meta.physicalCollected),
      queuedNextDrop: Boolean(meta.queuedNextDrop),
      unlocked: Boolean(meta.unlocked),
      unlockedAt: meta.unlockedAt ?? 0,
    });
    return;
  }

  if (manifest.sourceStore === 'box2_collection') {
    const meta = parseMetaJson<CollectionPageDoc>(manifest.metaJson);
    const dataUrl = await bytesToDataUrl(bytes, manifest.mimeType || 'image/jpeg');
    const pageNumber = meta.pageNumber ?? (Number(manifest.slotOrId.replace(/\D/g, '')) || 1);
    if (pageNumber >= 1 && pageNumber <= 23) {
      await saveLocalBox2CollectionPage({
        shipId: SHIP_ID,
        pageNumber,
        fileName: meta.fileName || manifest.fileName,
        dataUrl,
        unlocked: Boolean(meta.unlocked),
        unlockedAt: meta.unlockedAt ?? 0,
      });
    }
    return;
  }

  if (manifest.sourceStore === 'box2_creature') {
    const meta = parseMetaJson<CreatureDossierDoc>(manifest.metaJson);
    const dataUrl = await bytesToDataUrl(bytes, manifest.mimeType || 'image/jpeg');
    await saveLocalBox2Creature({
      shipId: SHIP_ID,
      slug: meta.slug || manifest.slotOrId,
      zoneKey: meta.zoneKey || 'glowfinLagoon',
      zoneNumber: meta.zoneNumber ?? 1,
      creatureName: meta.creatureName || manifest.slotOrId,
      fileName: meta.fileName || manifest.fileName,
      dataUrl,
      isSpoilerZypurium: Boolean(meta.isSpoilerZypurium),
      unlocked: Boolean(meta.unlocked),
      ...(meta.lockedNoRevision ? { lockedNoRevision: true } : {}),
    });
    return;
  }

  if (manifest.sourceStore === 'box2_book') {
    const meta = parseMetaJson<BookPageDoc>(manifest.metaJson);
    const dataUrl = await bytesToDataUrl(bytes, manifest.mimeType || 'application/octet-stream');
    await saveLocalBox2BookPage({
      shipId: SHIP_ID,
      slotKey: (meta.slotKey || manifest.slotOrId) as BookPageDoc['slotKey'],
      fileName: meta.fileName || manifest.fileName,
      mimeType: meta.mimeType || manifest.mimeType,
      dataUrl,
    });
    return;
  }

  if (manifest.sourceStore === 'buoyancy_archive') {
    const meta = parseMetaJson<BuoyancyArchivePageDoc>(manifest.metaJson);
    const dataUrl = await bytesToDataUrl(bytes, manifest.mimeType || 'image/jpeg');
    await saveBuoyancyArchivePage({
      id: meta.id || manifest.slotOrId,
      kind: meta.kind || 'duck_beacon',
      beaconNumber: meta.beaconNumber,
      title: meta.title || manifest.fileName,
      fileName: meta.fileName || manifest.fileName,
      dataUrl,
      updatedAt: meta.updatedAt ?? Date.now(),
    });
    return;
  }

  if (manifest.sourceStore === 'buoyancy_duck') {
    const dataUrl = await bytesToDataUrl(bytes, manifest.mimeType || 'image/jpeg');
    await saveRubberDuckPhoto(manifest.slotOrId, dataUrl);
    return;
  }

  if (manifest.sourceStore === 'buoyancy_meta') {
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as {
      canvaBuoyancyArchiveUrl?: string;
      ducks?: RubberDuckyVaultItem[];
    };
    const current = loadSelfAdvocacyState();
    const existingIds = new Set(current.ducks.map((d) => d.id));
    const mergedDucks = [...current.ducks];
    (parsed.ducks ?? []).forEach((cloudDuck) => {
      if (cloudDuck && cloudDuck.id && !existingIds.has(cloudDuck.id)) {
        mergedDucks.push({
          ...cloudDuck,
          revealed: false,
          revealedAt: undefined,
          unlockedReason: undefined,
        });
      }
    });
    saveSelfAdvocacyState({
      ...current,
      canvaBuoyancyArchiveUrl:
        current.canvaBuoyancyArchiveUrl || parsed.canvaBuoyancyArchiveUrl || '',
      ducks: mergedDucks,
    });
    window.dispatchEvent(new CustomEvent(BUOYANCY_ARCHIVE_UPDATED_EVENT));
    return;
  }

  if (manifest.sourceStore === 'comedy_mp3') {
    const meta = parseMetaJson<ComedyClipMeta>(manifest.metaJson);
    const blob = new Blob([bytes as unknown as BlobPart], {
      type: meta.mimeType || manifest.mimeType || 'audio/mpeg',
    });
    const record: ComedyClipRecord = {
      id: meta.id || manifest.slotOrId,
      title: meta.title || manifest.fileName,
      originalFilename: meta.originalFilename || manifest.fileName,
      fileName: meta.fileName || manifest.fileName,
      mimeType: meta.mimeType || manifest.mimeType || 'audio/mpeg',
      sourceTitle: meta.sourceTitle || meta.title || 'Soundboard Clip',
      performer: meta.performer || '',
      exactQuoteOrSound: meta.exactQuoteOrSound || meta.title || '',
      categories:
        Array.isArray(meta.categories) && meta.categories.length > 0
          ? meta.categories
          : ['General Humor'],
      sizeBytes: blob.size,
      createdAt: meta.createdAt ?? Date.now(),
      blob,
    };
    await upsertCloudHydratedComedyClip(record);
    return;
  }

  if (manifest.sourceStore === 'video_mp4') {
    const meta = parseMetaJson<{ slot?: VideoSlot; name?: string; type?: string; updatedAt?: number }>(
      manifest.metaJson
    );
    const slot = (meta.slot || manifest.slotOrId) as VideoSlot;
    const blob = new Blob([bytes as unknown as BlobPart], {
      type: meta.type || manifest.mimeType || 'video/mp4',
    });
    await saveLocalVideoRecordFromCloud(slot, blob, {
      name: meta.name || manifest.fileName,
      type: meta.type || manifest.mimeType || 'video/mp4',
      updatedAt: meta.updatedAt,
    });
  }
}

let bootHydrationDone = false;
let remainingHydrationStarted = false;

/**
 * Syncs direct Firebase Storage URLs for .mp4 videos and comedy .mp3 clips on every device
 * so they stream instantaneously without downloading chunk documents.
 */
export async function syncCloudStorageMediaUrls(): Promise<void> {
  try {
    const snap = await getDoc(STORAGE_URLS_DOC_REF());
    if (!snap.exists()) return;
    const data = snap.data() as {
      videos?: Record<string, CloudStorageVideoEntry>;
      comedy?: Record<string, CloudComedyClipEntry>;
    };
    if (data.videos) {
      registerCloudStorageVideoUrls(data.videos);
    }
    if (data.comedy) {
      registerCloudComedyClipEntries(data.comedy);
    }
  } catch {
    // Non-fatal storage URL sync
  }
}

/**
 * Step 1 on startup: Hydrate Map Day One, S.S. Horizon scene 1, all 12 Square Insignias
 * (plus divider/template fallbacks), and direct Cloud Storage video/audio URLs BEFORE rendering emblems.
 */
export async function hydrateCriticalCloudAssetsOnBoot(): Promise<void> {
  if (bootHydrationDone) return;
  try {
    const [manifests, localBox1] = await Promise.all([
      listCloudVaultManifests(true),
      getAllBox1StoredAssets(),
      syncCloudStorageMediaUrls(),
    ]);

    const criticalManifests = manifests.filter((m) => {
      if (m.sourceStore !== 'box1') return false;
      const canonical = resolveCanonicalBox1SlotKey(m.slotOrId);
      if (localBox1[canonical]) return false;
      if (isInsigniaSlotKey(canonical)) return true;
      if (
        canonical === 'map_day_one' ||
        canonical === 'ss_horizon_scene_1' ||
        canonical === 'ss_horizon_divider' ||
        canonical.endsWith('_divider') ||
        canonical.endsWith('_template')
      ) {
        return true;
      }
      return false;
    });

    if (criticalManifests.length > 0) {
      await runWithConcurrency(criticalManifests, HYDRATE_CONCURRENCY, async (manifest) => {
        const bytes = await downloadCloudVaultBytes(manifest);
        if (bytes) {
          await applyManifestToLocalStore(manifest, bytes, { silentBox1: true });
        }
      });
    }
    window.dispatchEvent(new Event('ss-horizon-assets-updated'));
    bootHydrationDone = true;
  } catch {
    bootHydrationDone = true;
  }
}

/**
 * Step 2 silently in background after boot: hydrates remaining Box 1 maps/scenes,
 * Box 2 rewards/pages/creatures/books (incl. checklist PDF) & Buoyancy Archive,
 * plus any legacy chunked Comedy .mp3 clips and .mp4 videos not yet in Firebase Storage.
 */
export async function hydrateRemainingCloudVaultAssets(
  onBox2Updated?: () => void
): Promise<void> {
  if (remainingHydrationStarted) return;
  remainingHydrationStarted = true;

  try {
    const [manifests, localBox1, localBox2, localArchive, localDuckPhotos, localComedy] =
      await Promise.all([
        listCloudVaultManifests(false),
        getAllBox1StoredAssets(),
        loadAllLocalBox2(),
        loadBuoyancyArchiveState(),
        getAllRubberDuckPhotos(),
        listComedyClips(),
      ]);

    const existingArchiveIds = new Set<string>([
      ...(localArchive.duck_book_front ? [localArchive.duck_book_front.id] : []),
      ...(localArchive.duck_book_intro ? [localArchive.duck_book_intro.id] : []),
      ...(localArchive.duck_book_back ? [localArchive.duck_book_back.id] : []),
      ...localArchive.duck_beacons.map((b) => b.id),
    ]);
    const existingComedyIds = new Set(localComedy.map((c) => c.id));

    const pending: CloudVaultAssetManifest[] = [];
    for (const m of manifests) {
      if (m.sourceStore === 'box1') {
        const canonical = resolveCanonicalBox1SlotKey(m.slotOrId);
        if (!localBox1[canonical]) pending.push(m);
      } else if (m.sourceStore === 'box2_reward') {
        if (!localBox2.rewards[m.slotOrId]?.dataUrl) pending.push(m);
      } else if (m.sourceStore === 'box2_collection') {
        const pageNum = Number(m.slotOrId.replace(/\D/g, '')) || 0;
        if (pageNum >= 1 && !localBox2.collectionPages[pageNum]?.dataUrl) pending.push(m);
      } else if (m.sourceStore === 'box2_creature') {
        if (!localBox2.creatures[m.slotOrId]?.dataUrl) pending.push(m);
      } else if (m.sourceStore === 'box2_book') {
        const bp = localBox2.bookPages[m.slotOrId as BookPageDoc['slotKey']];
        if (!bp?.dataUrl) pending.push(m);
      } else if (m.sourceStore === 'buoyancy_archive') {
        if (!existingArchiveIds.has(m.slotOrId)) pending.push(m);
      } else if (m.sourceStore === 'buoyancy_duck') {
        if (!localDuckPhotos[m.slotOrId]) pending.push(m);
      } else if (m.sourceStore === 'buoyancy_meta') {
        pending.push(m);
      } else if (m.sourceStore === 'comedy_mp3') {
        if (!existingComedyIds.has(m.slotOrId) && !getCloudComedyClipEntry(m.slotOrId)?.url) {
          pending.push(m);
        }
      } else if (m.sourceStore === 'video_mp4') {
        if (!getCloudStorageVideoEntry(m.slotOrId as VideoSlot)?.url) {
          const rec = await getLocalVideoRecord(m.slotOrId as VideoSlot);
          if (!rec) pending.push(m);
        }
      }
    }

    if (pending.length === 0) return;

    const priorityScore = (c: CloudVaultCategory): number => {
      if (c === 'insignias') return 0;
      if (c === 'mapsAndZones') return 1;
      if (c === 'rewardsAndBooks') return 2;
      if (c === 'comedyMp3s') return 3;
      return 4;
    };
    pending.sort((a, b) => priorityScore(a.category) - priorityScore(b.category));

    let box1Touched = false;
    let box1HydratedCount = 0;
    let box2Touched = false;

    await runWithConcurrency(pending, HYDRATE_CONCURRENCY, async (m) => {
      try {
        const bytes = await downloadCloudVaultBytes(m);
        if (!bytes) return;
        await applyManifestToLocalStore(m, bytes, { silentBox1: true });
        if (m.sourceStore === 'box1') {
          box1Touched = true;
          box1HydratedCount += 1;
          if (box1HydratedCount % 15 === 0) {
            window.dispatchEvent(new Event('ss-horizon-assets-updated'));
          }
        }
        if (m.sourceStore.startsWith('box2_')) box2Touched = true;
      } catch {
        // Non-fatal individual hydrate error
      }
    });

    if (box1Touched) {
      window.dispatchEvent(new Event('ss-horizon-assets-updated'));
    }
    if (box2Touched) {
      onBox2Updated?.();
    }
  } catch {
    // Non-fatal background hydrate failure
  }
}

export async function loadCloudVaultOnBoot(onBox2Updated?: () => void): Promise<void> {
  await hydrateCriticalCloudAssetsOnBoot();
  await hydrateRemainingCloudVaultAssets(onBox2Updated);
}

async function resolveManifestByOriginalKey(
  sourceStore: CloudVaultSourceStore,
  slotOrId: string,
  legacyPrefix: string
): Promise<CloudVaultAssetManifest | null> {
  const originalKey = `${sourceStore}:${slotOrId}`;
  const safeDocId = toSafeDocId(originalKey);
  const legacyKey = makeSafeAssetKey(legacyPrefix, slotOrId);

  const manifests = await listCloudVaultManifests(false);
  const cachedMatch = manifests.find(
    (m) =>
      m.originalKey === originalKey ||
      m.docId === safeDocId ||
      m.docId === legacyKey ||
      m.assetKey === safeDocId ||
      m.assetKey === legacyKey ||
      (m.sourceStore === sourceStore && m.slotOrId === slotOrId)
  );
  if (cachedMatch) return cachedMatch;

  // Direct lookup fallback on safeDocId then legacyKey
  for (const candidateDocId of [safeDocId, legacyKey]) {
    const snap = await getDoc(doc(db, 'horizons', SHIP_ID, 'cloud_vault', candidateDocId));
    if (snap.exists()) {
      const data = snap.data() as Partial<CloudVaultAssetManifest> & { complete?: boolean };
      if (data.complete === false) continue;
      return {
        shipId: data.shipId || SHIP_ID,
        docId: snap.id,
        assetKey: data.assetKey || snap.id,
        originalKey: data.originalKey || originalKey,
        category: (data.category as CloudVaultCategory) || 'mapsAndZones',
        sourceStore: (data.sourceStore as CloudVaultSourceStore) || sourceStore,
        slotOrId: data.slotOrId || slotOrId,
        fileName: data.fileName || slotOrId,
        mimeType: data.mimeType || 'application/octet-stream',
        totalBytes: typeof data.totalBytes === 'number' ? data.totalBytes : 0,
        chunkCount: typeof data.chunkCount === 'number' ? data.chunkCount : 1,
        complete: data.complete ?? true,
        metaJson: typeof data.metaJson === 'string' ? data.metaJson : undefined,
      };
    }
  }

  return null;
}

export async function ensureCloudComedyClipHydrated(
  clipId: string
): Promise<ComedyClipRecord | null> {
  try {
    const manifest = await resolveManifestByOriginalKey('comedy_mp3', clipId, 'comedy_mp3');
    if (!manifest) return null;
    const bytes = await downloadCloudVaultBytes(manifest);
    if (!bytes) return null;
    await applyManifestToLocalStore(manifest, bytes);
    const all = await listComedyClips();
    return all.find((c) => c.id === clipId) ?? null;
  } catch {
    return null;
  }
}

export async function ensureCloudVideoSlotHydrated(slot: VideoSlot): Promise<boolean> {
  try {
    const manifest = await resolveManifestByOriginalKey('video_mp4', slot, 'video_mp4');
    if (!manifest) return false;
    const bytes = await downloadCloudVaultBytes(manifest);
    if (!bytes) return false;
    await applyManifestToLocalStore(manifest, bytes);
    return true;
  } catch {
    return false;
  }
}
