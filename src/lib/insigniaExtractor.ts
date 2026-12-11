// Client-side Canvas Insignia Extractor: crops real circular PNG badges out of uploaded 16:9 Vault images
// and caches cropped circular PNGs in IndexedDB + React state.

import { useEffect, useMemo, useState } from 'react';
import {
  getDirectInsigniaSlotKey,
  getInsigniaOverrideSlotKey,
  type AssetVaultSlotKey,
  type CloudAssetsMap,
} from './assetVaultSlots';
import {
  DEFAULT_DIVIDER_CROP,
  DEFAULT_HORIZON_DIVIDER_CROP,
  DEFAULT_INSIGNIA_CROPS,
  DEFAULT_TEMPLATE_CROP,
  type InsigniaBadgeId,
  type InsigniaCropConfig,
  type InsigniaCropSource,
  type InsigniaCropsMap,
} from '../types/horizon';

export interface InsigniaBadgeSpec {
  id: InsigniaBadgeId;
  label: string;
  dividerSlot: AssetVaultSlotKey;
  templateSlot?: AssetVaultSlotKey;
  hasTemplate: boolean;
  isLockedZone?: boolean;
}

export const INSIGNIA_BADGE_SPECS: InsigniaBadgeSpec[] = [
  {
    id: 'horizon',
    label: 'S.S. Horizon',
    dividerSlot: 'ss_horizon_divider',
    templateSlot: 'ss_horizon_exterior',
    hasTemplate: false,
  },
  {
    id: 'glowfinLagoon',
    label: '1. Glowfin Lagoon',
    dividerSlot: 'glowfin_divider',
    templateSlot: 'glowfin_template',
    hasTemplate: true,
  },
  {
    id: 'verdantShoals',
    label: '2. Verdant Shoals',
    dividerSlot: 'verdant_divider',
    templateSlot: 'verdant_template',
    hasTemplate: true,
  },
  {
    id: 'crystalReef',
    label: '3. Crystal Reef',
    dividerSlot: 'crystal_reef_divider',
    templateSlot: 'crystal_reef_template',
    hasTemplate: true,
  },
  {
    id: 'tidecallersSanctum',
    label: "4. Tidecaller's Sanctum",
    dividerSlot: 'tidecaller_divider',
    templateSlot: 'tidecaller_template',
    hasTemplate: true,
  },
  {
    id: 'shipyardSector',
    label: '5. Shipyard Sector',
    dividerSlot: 'shipyard_divider',
    templateSlot: 'shipyard_template',
    hasTemplate: true,
  },
  {
    id: 'liminalLabyrinth',
    label: '6. Liminal Labyrinth',
    dividerSlot: 'liminal_divider',
    templateSlot: 'liminal_template',
    hasTemplate: true,
  },
  {
    id: 'abyssalFrontier',
    label: '7. Abyssal Frontier',
    dividerSlot: 'abyssal_divider',
    templateSlot: 'abyssal_template',
    hasTemplate: true,
    isLockedZone: true,
  },
  {
    id: 'novaGloom',
    label: '8. Nova Gloom',
    dividerSlot: 'nova_gloom_divider',
    hasTemplate: false,
    isLockedZone: true,
  },
  {
    id: 'lucentGeode',
    label: '9. Lucent Geode',
    dividerSlot: 'lucent_geode_divider',
    hasTemplate: false,
    isLockedZone: true,
  },
  {
    id: 'luminousVault',
    label: '10. Luminous Vault',
    dividerSlot: 'luminous_vault_divider',
    hasTemplate: false,
    isLockedZone: true,
  },
];

export type ExtractedInsigniasMap = Partial<Record<InsigniaBadgeId, string>>;

const DB_NAME = 'ss_horizon_insignia_cache_v1';
const STORE_NAME = 'insignias';

function openInsigniaDb(): Promise<IDBDatabase> {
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

async function getCachedCrop(cacheKey: string): Promise<string | null> {
  if (typeof window === 'undefined' || !window.indexedDB) return null;
  try {
    const db = await openInsigniaDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(cacheKey);
      req.onsuccess = () => resolve(typeof req.result === 'string' ? req.result : null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function setCachedCrop(cacheKey: string, pngDataUrl: string): Promise<void> {
  if (typeof window === 'undefined' || !window.indexedDB) return;
  try {
    const db = await openInsigniaDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(pngDataUrl, cacheKey);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore storage issues
  }
}

function fastStringHash(str: string): string {
  let hash = 5381;
  const step = Math.max(1, Math.floor(str.length / 256));
  for (let i = 0; i < str.length; i += step) {
    hash = ((hash << 5) + hash + str.charCodeAt(i)) | 0;
  }
  return `${str.length}_${(hash >>> 0).toString(36)}`;
}

export function getDefaultCropForBadge(
  badgeId: InsigniaBadgeId,
  source: InsigniaCropSource
): InsigniaCropConfig {
  if (badgeId === 'horizon') {
    return source === 'divider'
      ? { ...DEFAULT_HORIZON_DIVIDER_CROP }
      : { ...DEFAULT_TEMPLATE_CROP };
  }
  return source === 'template' ? { ...DEFAULT_TEMPLATE_CROP } : { ...DEFAULT_DIVIDER_CROP };
}

function resolveBadgeSourceImage(
  spec: InsigniaBadgeSpec,
  crop: InsigniaCropConfig,
  vaultAssets: CloudAssetsMap
): { slotKey: AssetVaultSlotKey; dataUrl: string; effectiveCrop: InsigniaCropConfig } | null {
  if (crop.source === 'template' && spec.templateSlot) {
    const tmpl = vaultAssets[spec.templateSlot];
    if (tmpl) {
      return { slotKey: spec.templateSlot, dataUrl: tmpl, effectiveCrop: crop };
    }
    const div = vaultAssets[spec.dividerSlot];
    if (div) {
      return {
        slotKey: spec.dividerSlot,
        dataUrl: div,
        effectiveCrop: getDefaultCropForBadge(spec.id, 'divider'),
      };
    }
    return null;
  }

  const div = vaultAssets[spec.dividerSlot];
  if (div) {
    return { slotKey: spec.dividerSlot, dataUrl: div, effectiveCrop: crop };
  }

  if (spec.templateSlot && vaultAssets[spec.templateSlot]) {
    return {
      slotKey: spec.templateSlot,
      dataUrl: vaultAssets[spec.templateSlot]!,
      effectiveCrop: getDefaultCropForBadge(spec.id, 'template'),
    };
  }

  return null;
}

export async function cropCircularInsignia(
  sourceDataUrl: string,
  crop: InsigniaCropConfig
): Promise<string> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Unable to decode source image for insignia crop'));
    el.src = sourceDataUrl;
  });

  const srcW = img.naturalWidth || 1600;
  const srcH = img.naturalHeight || 900;
  const cx = (crop.xPct / 100) * srcW;
  const cy = (crop.yPct / 100) * srcH;
  const r = Math.max(8, (crop.radiusPct / 100) * srcH);

  const OUT_SIZE = 256;
  const canvas = document.createElement('canvas');
  canvas.width = OUT_SIZE;
  canvas.height = OUT_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas context unavailable');
  }

  ctx.clearRect(0, 0, OUT_SIZE, OUT_SIZE);
  ctx.save();
  ctx.beginPath();
  ctx.arc(OUT_SIZE / 2, OUT_SIZE / 2, OUT_SIZE / 2, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, cx - r, cy - r, r * 2, r * 2, 0, 0, OUT_SIZE, OUT_SIZE);
  ctx.restore();

  return canvas.toDataURL('image/png');
}

function shallowEqualInsigniaMap(
  a: ExtractedInsigniasMap,
  b: ExtractedInsigniasMap
): boolean {
  const keysA = Object.keys(a) as InsigniaBadgeId[];
  const keysB = Object.keys(b) as InsigniaBadgeId[];
  if (keysA.length !== keysB.length) return false;
  for (const k of keysA) {
    if (a[k] !== b[k]) return false;
  }
  return true;
}

export function useExtractedInsignias(
  vaultAssets: CloudAssetsMap,
  insigniaCrops?: InsigniaCropsMap
): ExtractedInsigniasMap {
  const [croppedMap, setCroppedMap] = useState<ExtractedInsigniasMap>({});

  const cropsSignature = useMemo(
    () => JSON.stringify(insigniaCrops ?? DEFAULT_INSIGNIA_CROPS),
    [insigniaCrops]
  );

  useEffect(() => {
    let cancelled = false;
    const crops = insigniaCrops ?? DEFAULT_INSIGNIA_CROPS;

    const run = async () => {
      const next: ExtractedInsigniasMap = {};
      await Promise.all(
        INSIGNIA_BADGE_SPECS.map(async (spec) => {
          const directUrl = vaultAssets[getDirectInsigniaSlotKey(spec.id)];
          if (directUrl) {
            next[spec.id] = directUrl;
            return;
          }

          const overrideUrl = vaultAssets[getInsigniaOverrideSlotKey(spec.id)];
          if (overrideUrl) {
            next[spec.id] = overrideUrl;
            return;
          }

          const cfg = crops[spec.id] ?? DEFAULT_INSIGNIA_CROPS[spec.id];
          const resolved = resolveBadgeSourceImage(spec, cfg, vaultAssets);
          if (!resolved) return;

          const { slotKey, dataUrl, effectiveCrop } = resolved;
          const cacheKey = `${spec.id}|${slotKey}|${effectiveCrop.source}|${effectiveCrop.xPct.toFixed(2)}|${effectiveCrop.yPct.toFixed(2)}|${effectiveCrop.radiusPct.toFixed(2)}|${fastStringHash(dataUrl)}`;

          const cached = await getCachedCrop(cacheKey);
          if (cached) {
            next[spec.id] = cached;
            return;
          }

          try {
            const png = await cropCircularInsignia(dataUrl, effectiveCrop);
            await setCachedCrop(cacheKey, png);
            next[spec.id] = png;
          } catch {
            // Skip undecodable image
          }
        })
      );

      if (!cancelled) {
        setCroppedMap((prev) => (shallowEqualInsigniaMap(prev, next) ? prev : next));
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vaultAssets, cropsSignature]);

  return croppedMap;
}

export function useArchipelagoInsignia(vaultAssets: CloudAssetsMap): string | undefined {
  const [src, setSrc] = useState<string | undefined>(undefined);
  const direct = vaultAssets.archipelago_insignia;
  const div = vaultAssets.archipelago_divider;

  useEffect(() => {
    let cancelled = false;
    if (direct) {
      setSrc((prev) => (prev === direct ? prev : direct));
      return;
    }

    if (!div) {
      setSrc((prev) => (prev === undefined ? prev : undefined));
      return;
    }

    const run = async () => {
      const cacheKey = `archipelago|archipelago_divider|${fastStringHash(div)}`;
      const cached = await getCachedCrop(cacheKey);
      if (cached) {
        if (!cancelled) setSrc((prev) => (prev === cached ? prev : cached));
        return;
      }
      try {
        const png = await cropCircularInsignia(div, DEFAULT_DIVIDER_CROP);
        await setCachedCrop(cacheKey, png);
        if (!cancelled) setSrc((prev) => (prev === png ? prev : png));
      } catch {
        if (!cancelled) setSrc((prev) => (prev === undefined ? prev : undefined));
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [direct, div]);

  return src;
}
