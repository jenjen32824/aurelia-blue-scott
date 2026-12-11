// IndexedDB store for Box 1 Visual Canon Assets (dedicated `box1_assets` store + lossless legacy `assets` migration)

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  matchMapSlotFromFilename,
  normalizeBox1VaultAssets,
  resolveCanonicalBox1SlotKey,
  SCENE_1_TO_LEGACY_BIOME,
  type AssetVaultSlotKey,
  type CloudAssetsMap,
} from './assetVaultSlots';

export type VisualAssetKey =
  | 'aureliaMap'
  | 'horizonInsignia'
  | 'horizonInterior'
  | 'glowfinLagoon'
  | 'verdantShoals'
  | 'crystalReef'
  | 'tidecallersSanctum'
  | 'shipyardSector'
  | 'liminalLabyrinth';

export type AnyStoredAssetKey = VisualAssetKey | AssetVaultSlotKey | string;
export type VisualAssetsMap = Partial<Record<VisualAssetKey, string>>;

export const LEGACY_TO_VAULT_KEY: Record<VisualAssetKey, AssetVaultSlotKey> = {
  aureliaMap: 'map_day_one',
  horizonInsignia: 'ss_horizon_insignia',
  horizonInterior: 'ss_horizon_scene_1',
  glowfinLagoon: 'glowfin_scene_1',
  verdantShoals: 'verdant_scene_1',
  crystalReef: 'crystal_reef_scene_1',
  tidecallersSanctum: 'tidecaller_scene_1',
  shipyardSector: 'shipyard_scene_1',
  liminalLabyrinth: 'liminal_scene_1',
};

const DB_NAME = 'ss_horizon_visual_canon_v1';
const DB_VERSION = 2;
const LEGACY_STORE_NAME = 'assets';
const BOX1_STORE_NAME = 'box1_assets';
const ASSET_EVENT = 'ss-horizon-assets-updated';

function openAssetsDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(LEGACY_STORE_NAME)) {
        db.createObjectStore(LEGACY_STORE_NAME);
      }
      if (!db.objectStoreNames.contains(BOX1_STORE_NAME)) {
        db.createObjectStore(BOX1_STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function readAllFromStore(db: IDBDatabase, storeName: string): Promise<Record<string, string>> {
  if (!db.objectStoreNames.contains(storeName)) return Promise.resolve({});
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const result: Record<string, string> = {};
    const cursorReq = store.openCursor();
    cursorReq.onsuccess = () => {
      const cursor = cursorReq.result;
      if (cursor) {
        if (typeof cursor.value === 'string') {
          result[String(cursor.key)] = cursor.value;
        }
        cursor.continue();
      } else {
        resolve(result);
      }
    };
    cursorReq.onerror = () => reject(cursorReq.error);
  });
}

export async function getAllRawAssets(): Promise<Record<string, string>> {
  if (typeof window === 'undefined' || !window.indexedDB) return {};
  try {
    const db = await openAssetsDb();
    const [legacyRaw, box1Raw] = await Promise.all([
      readAllFromStore(db, LEGACY_STORE_NAME),
      readAllFromStore(db, BOX1_STORE_NAME),
    ]);
    // Merge legacy assets underneath standalone `box1_assets` records so nothing is ever lost
    return { ...legacyRaw, ...box1Raw };
  } catch {
    return {};
  }
}

export async function getAllBox1StoredAssets(): Promise<Record<string, string>> {
  if (typeof window === 'undefined' || !window.indexedDB) return {};
  try {
    const db = await openAssetsDb();
    return await readAllFromStore(db, BOX1_STORE_NAME);
  } catch {
    return {};
  }
}

export async function getAllVisualAssets(): Promise<VisualAssetsMap> {
  const raw = await getAllRawAssets();
  return extractLegacyMap(raw);
}

export function extractLegacyMap(raw: Record<string, string | undefined>): VisualAssetsMap {
  const normalized = normalizeBox1VaultAssets(raw);
  const out: VisualAssetsMap = {};
  (Object.keys(LEGACY_TO_VAULT_KEY) as VisualAssetKey[]).forEach((legacyKey) => {
    const vaultKey = LEGACY_TO_VAULT_KEY[legacyKey];
    const oldBiomeKey = SCENE_1_TO_LEGACY_BIOME[vaultKey];
    const val =
      normalized[vaultKey] ??
      (oldBiomeKey ? normalized[oldBiomeKey] : undefined) ??
      raw[legacyKey];
    if (val) out[legacyKey] = val;
  });
  return out;
}

export function extractVaultMap(raw: Record<string, string | undefined>): CloudAssetsMap {
  const out: CloudAssetsMap = {};
  (Object.entries(LEGACY_TO_VAULT_KEY) as Array<[VisualAssetKey, AssetVaultSlotKey]>).forEach(
    ([legacyKey, vaultKey]) => {
      if (raw[vaultKey]) out[vaultKey] = raw[vaultKey];
      else if (raw[legacyKey]) out[vaultKey] = raw[legacyKey];
    }
  );
  Object.entries(raw).forEach(([k, v]) => {
    if (k.startsWith('backup:') || k.startsWith('meta:')) return;
    if (
      v &&
      (k.includes('_') ||
        k.startsWith('aurelia') ||
        k.startsWith('ss_') ||
        k.startsWith('insignia_') ||
        k.toLowerCase().includes('capsule'))
    ) {
      out[k] = v;
    }
  });
  return normalizeBox1VaultAssets(out);
}

export async function saveVisualAsset(
  key: AnyStoredAssetKey,
  dataUrl: string,
  options?: { silent?: boolean; fileName?: string }
): Promise<void> {
  const canonicalKey = resolveCanonicalBox1SlotKey(String(key));
  const db = await openAssetsDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([BOX1_STORE_NAME, LEGACY_STORE_NAME], 'readwrite');
    tx.objectStore(BOX1_STORE_NAME).put(dataUrl, canonicalKey);
    if (options?.fileName) {
      tx.objectStore(LEGACY_STORE_NAME).put(options.fileName, `meta:filename:${canonicalKey}`);
    }
    // Keep legacy key synced in background store too if applicable so older readers stay consistent
    if (canonicalKey !== key) {
      tx.objectStore(LEGACY_STORE_NAME).put(dataUrl, key);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  if (!options?.silent) {
    window.dispatchEvent(new Event(ASSET_EVENT));
  }
}

export async function saveVaultAssetFilename(
  key: AnyStoredAssetKey,
  fileName: string,
  options?: { silent?: boolean }
): Promise<void> {
  if (!fileName) return;
  const canonicalKey = resolveCanonicalBox1SlotKey(String(key));
  const db = await openAssetsDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(LEGACY_STORE_NAME, 'readwrite');
    tx.objectStore(LEGACY_STORE_NAME).put(fileName, `meta:filename:${canonicalKey}`);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  if (!options?.silent) {
    window.dispatchEvent(new Event(ASSET_EVENT));
  }
}

export async function getAllVaultFilenames(): Promise<Record<string, string>> {
  const raw = await getAllRawAssets();
  const names: Record<string, string> = {};
  Object.entries(raw).forEach(([k, v]) => {
    if (k.startsWith('meta:filename:') && v) {
      const slot = resolveCanonicalBox1SlotKey(k.slice('meta:filename:'.length));
      names[slot] = v;
    }
  });
  return names;
}

export interface MapSlotRepairMove {
  from: string;
  to: AssetVaultSlotKey;
  dataUrl: string;
  fileName: string;
}

const REPAIRABLE_MAP_KEYS: string[] = [
  'map_day_one',
  'aurelia_blue_map',
  'aureliaMap',
  'map_stage_2_abyssal',
  'map_surface_archipelago',
  'aurelia_map_act24',
  'map_surface_both',
  'map_sub_1_nova',
  'map_sub_2_geode',
  'map_sub_3_vault',
  'map_subterranean_locked',
  'map_subterranean_lit',
];

/**
 * Startup repair: checks stored IndexedDB & Cloud map files' original filenames
 * against the strict routing order and reassigns any misrouted Surface/Sub map
 * to its proper slot key without losing swaps.
 */
export async function repairStoredMapSlotsInIndexedDb(
  cloudFileNames?: Record<string, string>
): Promise<MapSlotRepairMove[]> {
  if (typeof window === 'undefined' || !window.indexedDB) return [];
  const raw = await getAllRawAssets();
  const localNames: Record<string, string> = {};
  Object.entries(raw).forEach(([k, v]) => {
    if (k.startsWith('meta:filename:') && v) {
      localNames[k.slice('meta:filename:'.length)] = v;
    }
  });

  const mergedNames: Record<string, string> = {
    ...localNames,
    ...(cloudFileNames ?? {}),
  };

  const moves: MapSlotRepairMove[] = [];
  const seenSources = new Set<string>();

  for (const rawKey of REPAIRABLE_MAP_KEYS) {
    const dataUrl = raw[rawKey];
    if (!dataUrl) continue;
    const canonicalFrom =
      rawKey === 'aureliaMap' ? 'map_day_one' : resolveCanonicalBox1SlotKey(rawKey);
    if (seenSources.has(canonicalFrom)) continue;
    seenSources.add(canonicalFrom);

    const fileName =
      mergedNames[rawKey] || mergedNames[canonicalFrom] || '';
    if (!fileName) continue;

    const targetSlot = matchMapSlotFromFilename(fileName);
    if (!targetSlot || targetSlot === canonicalFrom) continue;

    moves.push({
      from: canonicalFrom,
      to: targetSlot,
      dataUrl,
      fileName,
    });
  }

  if (moves.length === 0) return [];

  const db = await openAssetsDb();
  const destinationKeys = new Set<string>(moves.map((m) => m.to));

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([BOX1_STORE_NAME, LEGACY_STORE_NAME], 'readwrite');
    const box1Store = tx.objectStore(BOX1_STORE_NAME);
    const legacyStore = tx.objectStore(LEGACY_STORE_NAME);

    for (const m of moves) {
      box1Store.put(m.dataUrl, m.to);
      legacyStore.put(m.fileName, `meta:filename:${m.to}`);
    }

    for (const m of moves) {
      if (!destinationKeys.has(m.from)) {
        box1Store.delete(m.from);
        legacyStore.delete(m.from);
        legacyStore.delete(`meta:filename:${m.from}`);
        if (m.from === 'map_day_one') {
          box1Store.delete('aurelia_blue_map');
          legacyStore.delete('aurelia_blue_map');
          legacyStore.delete('aureliaMap');
          legacyStore.delete('meta:filename:aurelia_blue_map');
        }
      }
    }

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  window.dispatchEvent(new Event(ASSET_EVENT));
  return moves;
}

export async function deleteVisualAsset(key: AnyStoredAssetKey): Promise<void> {
  const canonicalKey = resolveCanonicalBox1SlotKey(String(key));
  const legacyBiome = SCENE_1_TO_LEGACY_BIOME[canonicalKey];
  const db = await openAssetsDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([BOX1_STORE_NAME, LEGACY_STORE_NAME], 'readwrite');
    const box1Store = tx.objectStore(BOX1_STORE_NAME);
    const legacyStore = tx.objectStore(LEGACY_STORE_NAME);
    box1Store.delete(canonicalKey);
    box1Store.delete(key);
    legacyStore.delete(canonicalKey);
    legacyStore.delete(key);
    legacyStore.delete(`meta:filename:${canonicalKey}`);
    legacyStore.delete(`meta:filename:${key}`);
    if (canonicalKey === 'map_day_one') {
      box1Store.delete('aurelia_blue_map');
      legacyStore.delete('aurelia_blue_map');
      legacyStore.delete('aureliaMap');
      legacyStore.delete('meta:filename:aurelia_blue_map');
    }
    if (legacyBiome) {
      box1Store.delete(legacyBiome);
      legacyStore.delete(legacyBiome);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  window.dispatchEvent(new Event(ASSET_EVENT));
}

export async function saveDividerBackup(slotKey: string, dataUrl: string): Promise<void> {
  const db = await openAssetsDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(LEGACY_STORE_NAME, 'readwrite');
    tx.objectStore(LEGACY_STORE_NAME).put(dataUrl, `backup:${slotKey}`);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteDividerBackup(slotKey: string): Promise<void> {
  const db = await openAssetsDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(LEGACY_STORE_NAME, 'readwrite');
    tx.objectStore(LEGACY_STORE_NAME).delete(`backup:${slotKey}`);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAllDividerBackups(): Promise<Record<string, string>> {
  const raw = await getAllRawAssets();
  const backups: Record<string, string> = {};
  Object.entries(raw).forEach(([k, v]) => {
    if (k.startsWith('backup:') && v) {
      backups[k.slice('backup:'.length)] = v;
    }
  });
  return backups;
}

export async function saveDividerCleanedFlag(slotKey: string, cleaned: boolean): Promise<void> {
  const db = await openAssetsDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(LEGACY_STORE_NAME, 'readwrite');
    const store = tx.objectStore(LEGACY_STORE_NAME);
    if (cleaned) {
      store.put('1', `meta:cleaned:${slotKey}`);
    } else {
      store.delete(`meta:cleaned:${slotKey}`);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAllDividerCleanedFlags(): Promise<Record<string, boolean>> {
  const raw = await getAllRawAssets();
  const flags: Record<string, boolean> = {};
  Object.entries(raw).forEach(([k, v]) => {
    if (k.startsWith('meta:cleaned:') && v === '1') {
      flags[k.slice('meta:cleaned:'.length)] = true;
    }
  });
  return flags;
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Failed to read image file.'));
    };
    reader.onerror = () => reject(reader.error ?? new Error('File read error.'));
    reader.readAsDataURL(file);
  });
}

function shallowEqualRecord(
  a: Record<string, string | undefined>,
  b: Record<string, string | undefined>
): boolean {
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  for (const k of keysA) {
    if (a[k] !== b[k]) return false;
  }
  return true;
}

export function useVisualAssets(cloudAssets?: CloudAssetsMap) {
  const [localRaw, setLocalRaw] = useState<Record<string, string>>({});

  const refresh = useCallback(async () => {
    const all = await getAllRawAssets();
    setLocalRaw((prev) => (shallowEqualRecord(prev, all) ? prev : all));
  }, []);

  useEffect(() => {
    void refresh();
    const handler = () => {
      void refresh();
    };
    window.addEventListener(ASSET_EVENT, handler);
    return () => window.removeEventListener(ASSET_EVENT, handler);
  }, [refresh]);

  const { assets, vaultAssets, vaultFileNames } = useMemo(() => {
    const mergedRaw: Record<string, string | undefined> = {
      ...localRaw,
      ...(cloudAssets ?? {}),
    };
    const fileNames: Record<string, string> = {};
    Object.entries(localRaw).forEach(([k, v]) => {
      if (k.startsWith('meta:filename:') && v) {
        const slot = resolveCanonicalBox1SlotKey(k.slice('meta:filename:'.length));
        fileNames[slot] = v;
      }
    });
    return {
      assets: extractLegacyMap(mergedRaw),
      vaultAssets: extractVaultMap(mergedRaw),
      vaultFileNames: fileNames,
    };
  }, [localRaw, cloudAssets]);

  return useMemo(
    () => ({
      assets,
      vaultAssets,
      vaultFileNames,
      refresh,
    }),
    [assets, vaultAssets, vaultFileNames, refresh]
  );
}
