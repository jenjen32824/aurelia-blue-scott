import {
  DEFAULT_ARCHIPELAGO_PIN_POS,
  DEFAULT_SUB_MAP_COORDS,
  type ArchipelagoPinPos,
  type MapHotspotOffsetsMap,
  type MapPinCoord,
  type SectorId,
  type SubMapCoordsMap,
} from '../types/horizon';

export const SURFACE_MAP_COORDS_STORAGE_KEY = 'horizon_surface_map_coords_v4';
export const SURFACE_HITBOXES_STORAGE_KEY = 'horizon_surface_hitboxes_v1';
export const CLEAN_NAME_HOVER_MIGRATION_V3_KEY = 'horizon_clean_name_hover_v3';
export const ARCHIPELAGO_UNCROPPED_V4_KEY = 'horizon_archipelago_uncropped_v4';
export const SUB_MAP_COORDS_STORAGE_KEY = 'horizon_sub_map_coords_v3';
export const SUB_HITBOXES_STORAGE_KEY = 'horizon_sub_hitboxes_v5';
export const SUB_TEXT_LINKS_MIGRATION_V7_KEY = 'horizon_sub_text_links_v7';
export const MAP_COORDS_UPDATED_EVENT = 'horizon-map-coords-updated';

export interface MapHitboxRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type SurfacePinKey = SectorId | 'archipelago';
export type SurfaceMapCoordsMap = Record<SurfacePinKey, MapPinCoord>;
export type SurfaceHitboxesMap = Record<SurfacePinKey, MapHitboxRect>;
export type SubHitboxKey = keyof SubMapCoordsMap;
export type SubterraneanHitboxesMap = Record<SubHitboxKey, MapHitboxRect>;

export const DEFAULT_SURFACE_HITBOXES: SurfaceHitboxesMap = {
  horizon: { x: 37.5, y: 21.5, w: 9.5, h: 7.5 },
  glowfinLagoon: { x: 43.2, y: 29.0, w: 9.5, h: 6.5 },
  verdantShoals: { x: 59.3, y: 34.0, w: 9.5, h: 6.5 },
  crystalReef: { x: 56.5, y: 44.5, w: 9.0, h: 6.5 },
  tidecallersSanctum: { x: 53.6, y: 55.2, w: 12.0, h: 6.5 },
  shipyardSector: { x: 49.6, y: 74.8, w: 9.5, h: 6.5 },
  liminalLabyrinth: { x: 60.2, y: 86.2, w: 10.5, h: 6.5 },
  abyssalFrontier: { x: 41.6, y: 57.8, w: 10.5, h: 6.5 },
  archipelago: { x: 68.6, y: 9.2, w: 10.8, h: 6.5 },
};

export const SURFACE_HITBOX_SIZES: Record<SectorId, { w: number; h: number }> = {
  horizon: { w: 9.5, h: 7.5 },
  glowfinLagoon: { w: 9.5, h: 6.5 },
  verdantShoals: { w: 9.5, h: 6.5 },
  crystalReef: { w: 9.0, h: 6.5 },
  tidecallersSanctum: { w: 12.0, h: 6.5 },
  abyssalFrontier: { w: 10.5, h: 6.5 },
  shipyardSector: { w: 9.5, h: 6.5 },
  liminalLabyrinth: { w: 10.5, h: 6.5 },
};

export const DEFAULT_SURFACE_MAP_COORDS: SurfaceMapCoordsMap = {
  horizon: { x: 37.5, y: 21.5 },
  glowfinLagoon: { x: 43.2, y: 29.0 },
  verdantShoals: { x: 59.3, y: 34.0 },
  crystalReef: { x: 56.5, y: 44.5 },
  tidecallersSanctum: { x: 53.6, y: 55.2 },
  shipyardSector: { x: 49.6, y: 74.8 },
  liminalLabyrinth: { x: 60.2, y: 86.2 },
  abyssalFrontier: { x: 41.6, y: 57.8 },
  archipelago: { x: 68.6, y: 9.2 },
};

export const DEFAULT_SUBTERRANEAN_HITBOXES: SubterraneanHitboxesMap = {
  nova_gloom: { x: 43.2, y: 28.0, w: 9.0, h: 7.5 },
  lucent_geode: { x: 60.4, y: 53.5, w: 12.5, h: 7.5 },
  luminous_vault: { x: 59.2, y: 87.1, w: 10.5, h: 7.5 },
};

function clampMapPct(val: unknown, fallback: number): number {
  const n = typeof val === 'number' && Number.isFinite(val) ? val : fallback;
  return Math.max(2, Math.min(98, Math.round(n * 10) / 10));
}

export function clampHitboxSize(val: unknown, fallback: number): number {
  const n = typeof val === 'number' && Number.isFinite(val) ? val : fallback;
  return Math.max(3, Math.min(40, Math.round(n * 10) / 10));
}

function cloneSurfaceDefaults(): SurfaceMapCoordsMap {
  return {
    horizon: { ...DEFAULT_SURFACE_MAP_COORDS.horizon },
    glowfinLagoon: { ...DEFAULT_SURFACE_MAP_COORDS.glowfinLagoon },
    verdantShoals: { ...DEFAULT_SURFACE_MAP_COORDS.verdantShoals },
    crystalReef: { ...DEFAULT_SURFACE_MAP_COORDS.crystalReef },
    tidecallersSanctum: { ...DEFAULT_SURFACE_MAP_COORDS.tidecallersSanctum },
    shipyardSector: { ...DEFAULT_SURFACE_MAP_COORDS.shipyardSector },
    liminalLabyrinth: { ...DEFAULT_SURFACE_MAP_COORDS.liminalLabyrinth },
    abyssalFrontier: { ...DEFAULT_SURFACE_MAP_COORDS.abyssalFrontier },
    archipelago: { ...DEFAULT_SURFACE_MAP_COORDS.archipelago },
  };
}

function cloneSurfaceHitboxDefaults(): SurfaceHitboxesMap {
  return {
    horizon: { ...DEFAULT_SURFACE_HITBOXES.horizon },
    glowfinLagoon: { ...DEFAULT_SURFACE_HITBOXES.glowfinLagoon },
    verdantShoals: { ...DEFAULT_SURFACE_HITBOXES.verdantShoals },
    crystalReef: { ...DEFAULT_SURFACE_HITBOXES.crystalReef },
    tidecallersSanctum: { ...DEFAULT_SURFACE_HITBOXES.tidecallersSanctum },
    shipyardSector: { ...DEFAULT_SURFACE_HITBOXES.shipyardSector },
    liminalLabyrinth: { ...DEFAULT_SURFACE_HITBOXES.liminalLabyrinth },
    abyssalFrontier: { ...DEFAULT_SURFACE_HITBOXES.abyssalFrontier },
    archipelago: { ...DEFAULT_SURFACE_HITBOXES.archipelago },
  };
}

function cloneSubDefaults(): SubMapCoordsMap {
  return {
    nova_gloom: { ...DEFAULT_SUB_MAP_COORDS.nova_gloom },
    lucent_geode: { ...DEFAULT_SUB_MAP_COORDS.lucent_geode },
    luminous_vault: { ...DEFAULT_SUB_MAP_COORDS.luminous_vault },
  };
}

function cloneSubHitboxDefaults(): SubterraneanHitboxesMap {
  return {
    nova_gloom: { ...DEFAULT_SUBTERRANEAN_HITBOXES.nova_gloom },
    lucent_geode: { ...DEFAULT_SUBTERRANEAN_HITBOXES.lucent_geode },
    luminous_vault: { ...DEFAULT_SUBTERRANEAN_HITBOXES.luminous_vault },
  };
}

function emitMapCoordsUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(MAP_COORDS_UPDATED_EVENT));
  }
}

function ensureCleanNameHoverV3Migration(): void {
  if (typeof window === 'undefined') return;
  try {
    if (window.localStorage.getItem(CLEAN_NAME_HOVER_MIGRATION_V3_KEY) === 'done') {
      return;
    }
    window.localStorage.removeItem('horizon_surface_map_coords_v3');
    window.localStorage.removeItem('horizon_surface_map_coords_v2');
    window.localStorage.removeItem('horizon_surface_map_coords_v1');
    const defaults = cloneSurfaceDefaults();
    const hitboxDefaults = cloneSurfaceHitboxDefaults();
    window.localStorage.setItem(SURFACE_MAP_COORDS_STORAGE_KEY, JSON.stringify(defaults));
    window.localStorage.setItem(SURFACE_HITBOXES_STORAGE_KEY, JSON.stringify(hitboxDefaults));
    window.localStorage.setItem(CLEAN_NAME_HOVER_MIGRATION_V3_KEY, 'done');
  } catch {
    // Ignore storage errors
  }
}

function ensureArchipelagoUncroppedV4Migration(): void {
  if (typeof window === 'undefined') return;
  try {
    if (window.localStorage.getItem(ARCHIPELAGO_UNCROPPED_V4_KEY) === 'done') {
      return;
    }
    const rawCoords = window.localStorage.getItem(SURFACE_MAP_COORDS_STORAGE_KEY);
    if (rawCoords) {
      const parsed = JSON.parse(rawCoords) as Partial<Record<SurfacePinKey, Partial<MapPinCoord>>>;
      const arch = parsed?.archipelago;
      if (
        !arch ||
        (typeof arch.x === 'number' &&
          typeof arch.y === 'number' &&
          Math.abs(arch.x - 60.8) < 0.5 &&
          Math.abs(arch.y - 9.5) < 0.5)
      ) {
        parsed.archipelago = { ...DEFAULT_SURFACE_MAP_COORDS.archipelago };
        window.localStorage.setItem(SURFACE_MAP_COORDS_STORAGE_KEY, JSON.stringify(parsed));
      }
    }
    const rawHitboxes = window.localStorage.getItem(SURFACE_HITBOXES_STORAGE_KEY);
    if (rawHitboxes) {
      const parsedHb = JSON.parse(rawHitboxes) as Partial<
        Record<SurfacePinKey, Partial<MapHitboxRect>>
      >;
      const archHb = parsedHb?.archipelago;
      if (
        !archHb ||
        (typeof archHb.x === 'number' &&
          typeof archHb.y === 'number' &&
          Math.abs(archHb.x - 60.8) < 0.5 &&
          Math.abs(archHb.y - 9.5) < 0.5)
      ) {
        parsedHb.archipelago = { ...DEFAULT_SURFACE_HITBOXES.archipelago };
        window.localStorage.setItem(SURFACE_HITBOXES_STORAGE_KEY, JSON.stringify(parsedHb));
      }
    }
    window.localStorage.setItem(ARCHIPELAGO_UNCROPPED_V4_KEY, 'done');
  } catch {
    // Ignore storage errors
  }
}

export function loadSurfaceMapCoords(
  fallbackOffsets?: Partial<MapHotspotOffsetsMap>,
  fallbackArchipelago?: Partial<ArchipelagoPinPos>
): SurfaceMapCoordsMap {
  ensureCleanNameHoverV3Migration();
  ensureArchipelagoUncroppedV4Migration();
  const base = cloneSurfaceDefaults();

  if (fallbackOffsets) {
    (
      [
        'horizon',
        'glowfinLagoon',
        'verdantShoals',
        'crystalReef',
        'tidecallersSanctum',
        'shipyardSector',
        'liminalLabyrinth',
        'abyssalFrontier',
      ] as SectorId[]
    ).forEach((id) => {
      const off = fallbackOffsets[id];
      if (off && (off.dx || off.dy)) {
        base[id] = {
          x: clampMapPct(base[id].x + (off.dx ?? 0), base[id].x),
          y: clampMapPct(base[id].y + (off.dy ?? 0), base[id].y),
        };
      }
    });
  }

  if (
    fallbackArchipelago &&
    typeof fallbackArchipelago.xPct === 'number' &&
    typeof fallbackArchipelago.yPct === 'number' &&
    (fallbackArchipelago.xPct !== DEFAULT_ARCHIPELAGO_PIN_POS.xPct ||
      fallbackArchipelago.yPct !== DEFAULT_ARCHIPELAGO_PIN_POS.yPct)
  ) {
    base.archipelago = {
      x: clampMapPct(fallbackArchipelago.xPct, DEFAULT_SURFACE_MAP_COORDS.archipelago.x),
      y: clampMapPct(fallbackArchipelago.yPct, DEFAULT_SURFACE_MAP_COORDS.archipelago.y),
    };
  }

  if (typeof window === 'undefined') return base;
  try {
    const raw = window.localStorage.getItem(SURFACE_MAP_COORDS_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<Record<SurfacePinKey, Partial<MapPinCoord>>>;
    (Object.keys(DEFAULT_SURFACE_MAP_COORDS) as SurfacePinKey[]).forEach((k) => {
      const item = parsed?.[k];
      if (item && typeof item.x === 'number' && typeof item.y === 'number') {
        base[k] = {
          x: clampMapPct(item.x, DEFAULT_SURFACE_MAP_COORDS[k].x),
          y: clampMapPct(item.y, DEFAULT_SURFACE_MAP_COORDS[k].y),
        };
      }
    });
  } catch {
    // Ignore storage read error
  }
  return base;
}

export function loadSurfaceHitboxes(
  fallbackOffsets?: Partial<MapHotspotOffsetsMap>,
  fallbackArchipelago?: Partial<ArchipelagoPinPos>
): SurfaceHitboxesMap {
  const coords = loadSurfaceMapCoords(fallbackOffsets, fallbackArchipelago);
  const base = cloneSurfaceHitboxDefaults();
  (Object.keys(DEFAULT_SURFACE_HITBOXES) as SurfacePinKey[]).forEach((k) => {
    base[k] = {
      ...base[k],
      x: coords[k].x,
      y: coords[k].y,
    };
  });

  if (typeof window === 'undefined') return base;
  try {
    const raw = window.localStorage.getItem(SURFACE_HITBOXES_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<Record<SurfacePinKey, Partial<MapHitboxRect>>>;
    (Object.keys(DEFAULT_SURFACE_HITBOXES) as SurfacePinKey[]).forEach((k) => {
      const item = parsed?.[k];
      if (item) {
        base[k] = {
          x: clampMapPct(item.x, base[k].x),
          y: clampMapPct(item.y, base[k].y),
          w: clampHitboxSize(item.w, DEFAULT_SURFACE_HITBOXES[k].w),
          h: clampHitboxSize(item.h, DEFAULT_SURFACE_HITBOXES[k].h),
        };
      }
    });
  } catch {
    // Ignore storage read error
  }
  return base;
}

export function saveSurfaceMapCoords(coords: SurfaceMapCoordsMap): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CLEAN_NAME_HOVER_MIGRATION_V3_KEY, 'done');
    window.localStorage.setItem(SURFACE_MAP_COORDS_STORAGE_KEY, JSON.stringify(coords));
    const currentHitboxes = loadSurfaceHitboxes();
    (Object.keys(DEFAULT_SURFACE_HITBOXES) as SurfacePinKey[]).forEach((k) => {
      currentHitboxes[k] = {
        ...currentHitboxes[k],
        x: clampMapPct(coords[k].x, DEFAULT_SURFACE_HITBOXES[k].x),
        y: clampMapPct(coords[k].y, DEFAULT_SURFACE_HITBOXES[k].y),
      };
    });
    window.localStorage.setItem(SURFACE_HITBOXES_STORAGE_KEY, JSON.stringify(currentHitboxes));
    emitMapCoordsUpdated();
  } catch {
    // Ignore storage write error
  }
}

export function saveSurfaceHitboxes(hitboxes: SurfaceHitboxesMap): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CLEAN_NAME_HOVER_MIGRATION_V3_KEY, 'done');
    window.localStorage.setItem(SURFACE_HITBOXES_STORAGE_KEY, JSON.stringify(hitboxes));
    const coords = cloneSurfaceDefaults();
    (Object.keys(DEFAULT_SURFACE_MAP_COORDS) as SurfacePinKey[]).forEach((k) => {
      coords[k] = {
        x: clampMapPct(hitboxes[k].x, DEFAULT_SURFACE_MAP_COORDS[k].x),
        y: clampMapPct(hitboxes[k].y, DEFAULT_SURFACE_MAP_COORDS[k].y),
      };
    });
    window.localStorage.setItem(SURFACE_MAP_COORDS_STORAGE_KEY, JSON.stringify(coords));
    emitMapCoordsUpdated();
  } catch {
    // Ignore storage write error
  }
}

export function resetSurfaceMapCoords(): SurfaceMapCoordsMap {
  const defaults = cloneSurfaceDefaults();
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        SURFACE_HITBOXES_STORAGE_KEY,
        JSON.stringify(cloneSurfaceHitboxDefaults())
      );
    } catch {
      // Ignore
    }
  }
  saveSurfaceMapCoords(defaults);
  return defaults;
}

export function resetSurfaceHitboxes(): SurfaceHitboxesMap {
  const defaults = cloneSurfaceHitboxDefaults();
  saveSurfaceHitboxes(defaults);
  return defaults;
}

export function ensureSubTextLinksV7Migration(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.localStorage.getItem(SUB_TEXT_LINKS_MIGRATION_V7_KEY) === 'done') {
      return false;
    }
    window.localStorage.removeItem('horizon_sub_map_coords_v2');
    window.localStorage.removeItem('horizon_sub_map_coords_v1');
    window.localStorage.removeItem('horizon_sub_hitboxes_v4');
    window.localStorage.removeItem('horizon_sub_hitboxes_v3');
    window.localStorage.removeItem('horizon_sub_hitboxes_v2');
    window.localStorage.removeItem('horizon_sub_hitboxes_v1');
    const defaults = cloneSubDefaults();
    const hitboxDefaults = cloneSubHitboxDefaults();
    window.localStorage.setItem(SUB_MAP_COORDS_STORAGE_KEY, JSON.stringify(defaults));
    window.localStorage.setItem(SUB_HITBOXES_STORAGE_KEY, JSON.stringify(hitboxDefaults));
    window.localStorage.setItem(SUB_TEXT_LINKS_MIGRATION_V7_KEY, 'done');
    return true;
  } catch {
    return false;
  }
}

export function loadSubMapCoords(fallbackSub?: Partial<SubMapCoordsMap>): SubMapCoordsMap {
  ensureSubTextLinksV7Migration();
  const base = cloneSubDefaults();
  if (fallbackSub) {
    (['nova_gloom', 'lucent_geode', 'luminous_vault'] as Array<keyof SubMapCoordsMap>).forEach(
      (k) => {
        const item = fallbackSub[k];
        if (item && typeof item.x === 'number' && typeof item.y === 'number') {
          base[k] = {
            x: clampMapPct(item.x, DEFAULT_SUB_MAP_COORDS[k].x),
            y: clampMapPct(item.y, DEFAULT_SUB_MAP_COORDS[k].y),
          };
        }
      }
    );
  }

  if (typeof window === 'undefined') return base;
  try {
    const raw = window.localStorage.getItem(SUB_MAP_COORDS_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<SubMapCoordsMap>;
    (['nova_gloom', 'lucent_geode', 'luminous_vault'] as Array<keyof SubMapCoordsMap>).forEach(
      (k) => {
        const item = parsed?.[k];
        if (item && typeof item.x === 'number' && typeof item.y === 'number') {
          base[k] = {
            x: clampMapPct(item.x, DEFAULT_SUB_MAP_COORDS[k].x),
            y: clampMapPct(item.y, DEFAULT_SUB_MAP_COORDS[k].y),
          };
        }
      }
    );
  } catch {
    // Ignore storage read error
  }
  return base;
}

export function loadSubterraneanHitboxes(
  _fallbackSub?: Partial<SubMapCoordsMap>
): SubterraneanHitboxesMap {
  ensureSubTextLinksV7Migration();
  const base = cloneSubHitboxDefaults();

  if (typeof window === 'undefined') return base;
  try {
    const raw = window.localStorage.getItem(SUB_HITBOXES_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(SUB_HITBOXES_STORAGE_KEY, JSON.stringify(base));
      return base;
    }
    const parsed = JSON.parse(raw) as Partial<Record<SubHitboxKey, Partial<MapHitboxRect>>>;
    (['nova_gloom', 'lucent_geode', 'luminous_vault'] as SubHitboxKey[]).forEach((k) => {
      const item = parsed?.[k];
      if (item) {
        base[k] = {
          x: clampMapPct(item.x, DEFAULT_SUBTERRANEAN_HITBOXES[k].x),
          y: clampMapPct(item.y, DEFAULT_SUBTERRANEAN_HITBOXES[k].y),
          w: clampHitboxSize(item.w, DEFAULT_SUBTERRANEAN_HITBOXES[k].w),
          h: clampHitboxSize(item.h, DEFAULT_SUBTERRANEAN_HITBOXES[k].h),
        };
      }
    });
  } catch {
    // Ignore storage read error
  }
  return base;
}

export function saveSubMapCoords(coords: SubMapCoordsMap): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SUB_TEXT_LINKS_MIGRATION_V7_KEY, 'done');
    window.localStorage.setItem(SUB_MAP_COORDS_STORAGE_KEY, JSON.stringify(coords));
    const currentHitboxes = loadSubterraneanHitboxes();
    (['nova_gloom', 'lucent_geode', 'luminous_vault'] as SubHitboxKey[]).forEach((k) => {
      currentHitboxes[k] = {
        ...currentHitboxes[k],
        x: clampMapPct(coords[k].x, DEFAULT_SUBTERRANEAN_HITBOXES[k].x),
        y: clampMapPct(coords[k].y, DEFAULT_SUBTERRANEAN_HITBOXES[k].y),
      };
    });
    window.localStorage.setItem(SUB_HITBOXES_STORAGE_KEY, JSON.stringify(currentHitboxes));
    emitMapCoordsUpdated();
  } catch {
    // Ignore storage write error
  }
}

export function saveSubterraneanHitboxes(hitboxes: SubterraneanHitboxesMap): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SUB_TEXT_LINKS_MIGRATION_V7_KEY, 'done');
    window.localStorage.setItem(SUB_HITBOXES_STORAGE_KEY, JSON.stringify(hitboxes));
    const coords = cloneSubDefaults();
    (['nova_gloom', 'lucent_geode', 'luminous_vault'] as SubHitboxKey[]).forEach((k) => {
      coords[k] = {
        x: clampMapPct(hitboxes[k].x, DEFAULT_SUB_MAP_COORDS[k].x),
        y: clampMapPct(hitboxes[k].y, DEFAULT_SUB_MAP_COORDS[k].y),
      };
    });
    window.localStorage.setItem(SUB_MAP_COORDS_STORAGE_KEY, JSON.stringify(coords));
    emitMapCoordsUpdated();
  } catch {
    // Ignore storage write error
  }
}

export function resetSubMapCoords(): SubMapCoordsMap {
  const defaults = cloneSubDefaults();
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        SUB_HITBOXES_STORAGE_KEY,
        JSON.stringify(cloneSubHitboxDefaults())
      );
    } catch {
      // Ignore
    }
  }
  saveSubMapCoords(defaults);
  return defaults;
}

export function resetSubterraneanHitboxes(): SubterraneanHitboxesMap {
  const defaults = cloneSubHitboxDefaults();
  saveSubterraneanHitboxes(defaults);
  return defaults;
}
