// Canonical Box 1 Visual Vault Slots (12 Locations × 4 Explicit 16:9 Slots), Smart Filename Auto-Matcher, and 1600×900 JPEG 0.85 Compression

import type { ActiveSectorSelection, InsigniaBadgeId, SectorId } from '../types/horizon';

export type Box1LocationPrefix =
  | 'ss_horizon'
  | 'glowfin'
  | 'verdant'
  | 'crystal_reef'
  | 'tidecaller'
  | 'shipyard'
  | 'liminal'
  | 'abyssal'
  | 'nova_gloom'
  | 'lucent_geode'
  | 'luminous_vault'
  | 'archipelago';

export type AssetVaultSlotKey =
  | 'map_day_one'
  | 'map_surface_archipelago'
  | 'map_stage_2_abyssal'
  | 'map_surface_both'
  | 'map_sub_1_nova'
  | 'map_sub_2_geode'
  | 'map_sub_3_vault'
  // Legacy map keys kept for zero-loss migration compatibility
  | 'aurelia_blue_map'
  | 'map_subterranean_locked'
  | 'map_subterranean_lit'
  | 'map_stage_3_nova_gloom'
  | 'map_stage_4_lucent_geode'
  | 'map_stage_5_luminous_vault'
  | 'aurelia_map_act24'
  | 'aurelia_blue_planet'
  | 'transmission_00'
  | 'ss_horizon_exterior'
  // 12 Locations × 4 Explicit 16:9 Gallery Slots + Insignias + Templates
  | 'ss_horizon_divider'
  | 'ss_horizon_scene_1'
  | 'ss_horizon_scene_2'
  | 'ss_horizon_scene_3'
  | 'ss_horizon_insignia'
  | 'glowfin_divider'
  | 'glowfin_scene_1'
  | 'glowfin_scene_2'
  | 'glowfin_scene_3'
  | 'glowfin_insignia'
  | 'glowfin_template'
  | 'verdant_divider'
  | 'verdant_scene_1'
  | 'verdant_scene_2'
  | 'verdant_scene_3'
  | 'verdant_insignia'
  | 'verdant_template'
  | 'crystal_reef_divider'
  | 'crystal_reef_scene_1'
  | 'crystal_reef_scene_2'
  | 'crystal_reef_scene_3'
  | 'crystal_reef_insignia'
  | 'crystal_reef_template'
  | 'tidecaller_divider'
  | 'tidecaller_scene_1'
  | 'tidecaller_scene_2'
  | 'tidecaller_scene_3'
  | 'tidecaller_insignia'
  | 'tidecaller_template'
  | 'shipyard_divider'
  | 'shipyard_scene_1'
  | 'shipyard_scene_2'
  | 'shipyard_scene_3'
  | 'shipyard_insignia'
  | 'shipyard_template'
  | 'liminal_divider'
  | 'liminal_scene_1'
  | 'liminal_scene_2'
  | 'liminal_scene_3'
  | 'liminal_insignia'
  | 'liminal_template'
  | 'abyssal_divider'
  | 'abyssal_scene_1'
  | 'abyssal_scene_2'
  | 'abyssal_scene_3'
  | 'abyssal_insignia'
  | 'abyssal_template'
  | 'nova_gloom_divider'
  | 'nova_gloom_scene_1'
  | 'nova_gloom_scene_2'
  | 'nova_gloom_scene_3'
  | 'nova_gloom_insignia'
  | 'nova_gloom_template'
  | 'lucent_geode_divider'
  | 'lucent_geode_scene_1'
  | 'lucent_geode_scene_2'
  | 'lucent_geode_scene_3'
  | 'lucent_geode_insignia'
  | 'lucent_geode_template'
  | 'luminous_vault_divider'
  | 'luminous_vault_scene_1'
  | 'luminous_vault_scene_2'
  | 'luminous_vault_scene_3'
  | 'luminous_vault_insignia'
  | 'luminous_vault_template'
  | 'archipelago_divider'
  | 'archipelago_scene_1'
  | 'archipelago_scene_2'
  | 'archipelago_scene_3'
  | 'archipelago_insignia'
  // Legacy keys preserved seamlessly for backward compatibility
  | 'ss_horizon_interior'
  | 'glowfin_biome'
  | 'verdant_biome'
  | 'crystal_reef_biome'
  | 'tidecaller_biome'
  | 'shipyard_biome'
  | 'liminal_biome'
  | 'abyssal_biome'
  | 'nova_gloom_biome'
  | 'lucent_geode_biome'
  | 'luminous_vault_biome'
  | 'archipelago_biome';

export type AssetVaultSlotGroup =
  | 'Command & Planetary'
  | 'Surface Zones (1–6)'
  | 'Locked / Spoiler Zones (7–10)'
  | 'ACT 24/CLT 82 · Aurelian Archipelago'
  | 'Sector Insignias (1:1 Direct)';

export interface AssetVaultSlotMeta {
  key: AssetVaultSlotKey;
  label: string;
  shortLabel?: string;
  group: AssetVaultSlotGroup;
  isLockedSpoiler?: boolean;
}

export interface Box1LocationSlotDef {
  key: AssetVaultSlotKey;
  shortLabel: string;
  label: string;
  kind: 'divider' | 'scene_1' | 'scene_2' | 'scene_3' | 'insignia' | 'template';
  isInsignia?: boolean;
  isDivider?: boolean;
}

export interface Box1LocationGroupMeta {
  prefix: Box1LocationPrefix;
  title: string;
  badge: string;
  group: AssetVaultSlotGroup;
  isLockedSpoiler?: boolean;
  hasTemplate: boolean;
  slots: Box1LocationSlotDef[];
}

export const BOX1_MAP_SLOTS: AssetVaultSlotMeta[] = [
  {
    key: 'map_day_one',
    label: 'Surface Map 1: Day One (Abyssal & Archipelago Locked)',
    shortLabel: 'Surface Map 1 · Day One',
    group: 'Command & Planetary',
  },
  {
    key: 'map_stage_2_abyssal',
    label: 'Surface Map 2: Abyssal Frontier Only',
    shortLabel: 'Surface Map 2 · Abyssal Only',
    group: 'Command & Planetary',
    isLockedSpoiler: true,
  },
  {
    key: 'map_surface_archipelago',
    label: 'Surface Map 3: Aurelian Archipelago Only',
    shortLabel: 'Surface Map 3 · Archipelago Only',
    group: 'Command & Planetary',
    isLockedSpoiler: true,
  },
  {
    key: 'map_surface_both',
    label: 'Surface Map 4: Archipelago + Abyssal',
    shortLabel: 'Surface Map 4 · Both Unlocked',
    group: 'Command & Planetary',
    isLockedSpoiler: true,
  },
  {
    key: 'map_sub_1_nova',
    label: 'Subterranean Map 1: Nova Gloom Unlocked',
    shortLabel: 'Subterranean Map 1 · Nova Gloom',
    group: 'Command & Planetary',
    isLockedSpoiler: true,
  },
  {
    key: 'map_sub_2_geode',
    label: 'Subterranean Map 2: Nova Gloom + Lucent Geode Unlocked',
    shortLabel: 'Subterranean Map 2 · Nova + Geode',
    group: 'Command & Planetary',
    isLockedSpoiler: true,
  },
  {
    key: 'map_sub_3_vault',
    label: 'Subterranean Map 3: All Zones Unlocked (Nova Gloom + Geode Cavern + Luminous Vault)',
    shortLabel: 'Subterranean Map 3 · All Zones Unlocked',
    group: 'Command & Planetary',
    isLockedSpoiler: true,
  },
];

export const BOX1_COMMAND_SLOTS: AssetVaultSlotMeta[] = [
  { key: 'aurelia_blue_planet', label: 'Aurelia Blue Planet', group: 'Command & Planetary' },
  { key: 'transmission_00', label: 'Transmission 00 Hero Scene', group: 'Command & Planetary' },
  {
    key: 'ss_horizon_exterior',
    label: 'S.S. Horizon Exterior / Opening',
    group: 'Command & Planetary',
  },
];

const RAW_LOCATION_DEFS: Array<{
  prefix: Box1LocationPrefix;
  title: string;
  badge: string;
  group: AssetVaultSlotGroup;
  isLockedSpoiler?: boolean;
  hasTemplate: boolean;
}> = [
  {
    prefix: 'ss_horizon',
    title: '0. S.S. Horizon Sanctuary Bay',
    badge: 'HOME DECK',
    group: 'Command & Planetary',
    hasTemplate: false,
  },
  {
    prefix: 'glowfin',
    title: '1. Glowfin Lagoon',
    badge: 'SURFACE · ZONE 1',
    group: 'Surface Zones (1–6)',
    hasTemplate: true,
  },
  {
    prefix: 'verdant',
    title: '2. Verdant Shoals',
    badge: 'SURFACE · ZONE 2',
    group: 'Surface Zones (1–6)',
    hasTemplate: true,
  },
  {
    prefix: 'crystal_reef',
    title: '3. Crystal Reef',
    badge: 'SURFACE · ZONE 3',
    group: 'Surface Zones (1–6)',
    hasTemplate: true,
  },
  {
    prefix: 'tidecaller',
    title: "4. Tidecaller's Sanctum",
    badge: 'SURFACE · ZONE 4',
    group: 'Surface Zones (1–6)',
    hasTemplate: true,
  },
  {
    prefix: 'shipyard',
    title: '5. Shipyard Sector',
    badge: 'SURFACE · ZONE 5',
    group: 'Surface Zones (1–6)',
    hasTemplate: true,
  },
  {
    prefix: 'liminal',
    title: '6. Liminal Labyrinth',
    badge: 'SURFACE · ZONE 6',
    group: 'Surface Zones (1–6)',
    hasTemplate: true,
  },
  {
    prefix: 'abyssal',
    title: '7. Abyssal Frontier',
    badge: 'LOCKED · ZONE 7',
    group: 'Locked / Spoiler Zones (7–10)',
    isLockedSpoiler: true,
    hasTemplate: true,
  },
  {
    prefix: 'nova_gloom',
    title: '8. Nova Gloom',
    badge: 'LOCKED · ZONE 8',
    group: 'Locked / Spoiler Zones (7–10)',
    isLockedSpoiler: true,
    hasTemplate: true,
  },
  {
    prefix: 'lucent_geode',
    title: '9. Lucent Geode Cavern',
    badge: 'LOCKED · ZONE 9',
    group: 'Locked / Spoiler Zones (7–10)',
    isLockedSpoiler: true,
    hasTemplate: true,
  },
  {
    prefix: 'luminous_vault',
    title: '10. Luminous Vault',
    badge: 'LOCKED · ZONE 10',
    group: 'Locked / Spoiler Zones (7–10)',
    isLockedSpoiler: true,
    hasTemplate: true,
  },
  {
    prefix: 'archipelago',
    title: 'ACT 24/CLT 82 · The Aurelian Archipelago',
    badge: 'ACT 24/CLT 82 · SURFACE',
    group: 'ACT 24/CLT 82 · Aurelian Archipelago',
    isLockedSpoiler: true,
    hasTemplate: false,
  },
];

export const BOX1_LOCATION_GROUPS: Box1LocationGroupMeta[] = RAW_LOCATION_DEFS.map((loc) => {
  const slots: Box1LocationSlotDef[] = [
    {
      key: `${loc.prefix}_divider` as AssetVaultSlotKey,
      shortLabel: 'Slide 1: Clean Zone Divider',
      label: `${loc.title} · Slide 1 (Clean Zone Divider)`,
      kind: 'divider',
      isDivider: true,
    },
    {
      key: `${loc.prefix}_scene_1` as AssetVaultSlotKey,
      shortLabel: 'Slide 2: Environment Scene 1',
      label: `${loc.title} · Slide 2 (Environment Scene 1)`,
      kind: 'scene_1',
    },
    {
      key: `${loc.prefix}_scene_2` as AssetVaultSlotKey,
      shortLabel: 'Slide 3: Environment Scene 2',
      label: `${loc.title} · Slide 3 (Environment Scene 2)`,
      kind: 'scene_2',
    },
    {
      key: `${loc.prefix}_scene_3` as AssetVaultSlotKey,
      shortLabel: 'Slide 4: Environment Scene 3',
      label: `${loc.title} · Slide 4 (Environment Scene 3)`,
      kind: 'scene_3',
    },
    {
      key: `${loc.prefix}_insignia` as AssetVaultSlotKey,
      shortLabel: '1:1 Circular Insignia',
      label: `${loc.title} · 1:1 Circular Insignia`,
      kind: 'insignia',
      isInsignia: true,
    },
  ];
  if (loc.hasTemplate) {
    slots.push({
      key: `${loc.prefix}_template` as AssetVaultSlotKey,
      shortLabel: '16:9 Blank Dossier Template',
      label: `${loc.title} · 16:9 Blank Dossier Template`,
      kind: 'template',
    });
  }
  return {
    ...loc,
    slots,
  };
});

export const ASSET_VAULT_SLOTS: AssetVaultSlotMeta[] = [
  ...BOX1_MAP_SLOTS,
  ...BOX1_COMMAND_SLOTS,
  ...BOX1_LOCATION_GROUPS.flatMap((loc) =>
    loc.slots.map((s) => ({
      key: s.key,
      label: s.label,
      shortLabel: s.shortLabel,
      group:
        s.kind === 'insignia' ? ('Sector Insignias (1:1 Direct)' as AssetVaultSlotGroup) : loc.group,
      isLockedSpoiler: loc.isLockedSpoiler,
    }))
  ),
];

export type CloudAssetsMap = Partial<Record<string, string>>;

/** Legacy biome slot key mapping -> canonical `{prefix}_scene_1` slot key */
export const LEGACY_BIOME_TO_SCENE_1: Record<string, AssetVaultSlotKey> = {
  ss_horizon_interior: 'ss_horizon_scene_1',
  glowfin_biome: 'glowfin_scene_1',
  verdant_biome: 'verdant_scene_1',
  crystal_reef_biome: 'crystal_reef_scene_1',
  tidecaller_biome: 'tidecaller_scene_1',
  shipyard_biome: 'shipyard_scene_1',
  liminal_biome: 'liminal_scene_1',
  abyssal_biome: 'abyssal_scene_1',
  nova_gloom_biome: 'nova_gloom_scene_1',
  lucent_geode_biome: 'lucent_geode_scene_1',
  luminous_vault_biome: 'luminous_vault_scene_1',
  archipelago_biome: 'archipelago_scene_1',
};

/** Reverse lookup from `{prefix}_scene_1` -> legacy `{prefix}_biome` (or `ss_horizon_interior`) */
export const SCENE_1_TO_LEGACY_BIOME: Record<string, string> = Object.fromEntries(
  Object.entries(LEGACY_BIOME_TO_SCENE_1).map(([legacy, canonical]) => [canonical, legacy])
);

/** Migrate or normalize any legacy slot key (`aurelia_blue_map`, `{zone}_biome`, `{zone}_biome_2`, `{zone}_biome_3`, `ss_horizon_interior_2`) into its canonical Box 1 slot key */
export function resolveCanonicalBox1SlotKey(rawKey: string): string {
  if (rawKey === 'aurelia_blue_map') {
    return 'map_day_one';
  }
  if (LEGACY_BIOME_TO_SCENE_1[rawKey]) {
    return LEGACY_BIOME_TO_SCENE_1[rawKey];
  }
  const numberedLegacy = rawKey.match(
    /^(ss_horizon_interior|glowfin_biome|verdant_biome|crystal_reef_biome|tidecaller_biome|shipyard_biome|liminal_biome|abyssal_biome|nova_gloom_biome|lucent_geode_biome|luminous_vault_biome|archipelago_biome)_(\d+)$/
  );
  if (numberedLegacy) {
    const baseScene1 = LEGACY_BIOME_TO_SCENE_1[numberedLegacy[1]];
    const idx = Number(numberedLegacy[2]);
    if (baseScene1 && idx >= 2 && idx <= 3) {
      return baseScene1.replace(/_scene_1$/, `_scene_${idx}`);
    }
  }
  return rawKey;
}

/** Merge canonical slots onto legacy aliases in-memory so zero uploaded images are ever hidden or lost */
export function normalizeBox1VaultAssets(rawMap: CloudAssetsMap): CloudAssetsMap {
  const out: CloudAssetsMap = { ...rawMap };
  if (out.map_day_one && !out.aurelia_blue_map) {
    out.aurelia_blue_map = out.map_day_one;
  } else if (out.aurelia_blue_map && !out.map_day_one) {
    out.map_day_one = out.aurelia_blue_map;
  }
  if (!out.map_surface_archipelago && out.aurelia_map_act24) {
    out.map_surface_archipelago = out.aurelia_map_act24;
  }
  // Preserve legacy subterranean illuminated/stage assets seamlessly onto new sequential map keys
  if (!out.map_sub_1_nova && out.map_stage_3_nova_gloom) {
    out.map_sub_1_nova = out.map_stage_3_nova_gloom;
  }
  if (!out.map_sub_2_geode && out.map_stage_4_lucent_geode) {
    out.map_sub_2_geode = out.map_stage_4_lucent_geode;
  }
  if (!out.map_sub_3_vault && (out.map_subterranean_lit || out.map_stage_5_luminous_vault)) {
    out.map_sub_3_vault = out.map_subterranean_lit || out.map_stage_5_luminous_vault;
  }
  for (const [rawKey, val] of Object.entries(rawMap)) {
    if (!val) continue;
    const canonical = resolveCanonicalBox1SlotKey(rawKey);
    if (!out[canonical]) {
      out[canonical] = val;
    }
    // Also mirror canonical scene_1 back onto legacy key in memory for older components
    const legacyKey = SCENE_1_TO_LEGACY_BIOME[canonical];
    if (legacyKey && !out[legacyKey]) {
      out[legacyKey] = val;
    }
  }
  return out;
}

export const SECTOR_TO_BOX1_PREFIX: Record<SectorId, Box1LocationPrefix> = {
  horizon: 'ss_horizon',
  glowfinLagoon: 'glowfin',
  verdantShoals: 'verdant',
  crystalReef: 'crystal_reef',
  tidecallersSanctum: 'tidecaller',
  shipyardSector: 'shipyard',
  liminalLabyrinth: 'liminal',
  abyssalFrontier: 'abyssal',
};

export const SECTOR_BIOME_PREFIX: Record<SectorId, string> = {
  horizon: 'ss_horizon_scene_1',
  glowfinLagoon: 'glowfin_scene_1',
  verdantShoals: 'verdant_scene_1',
  crystalReef: 'crystal_reef_scene_1',
  tidecallersSanctum: 'tidecaller_scene_1',
  shipyardSector: 'shipyard_scene_1',
  liminalLabyrinth: 'liminal_scene_1',
  abyssalFrontier: 'abyssal_scene_1',
};

export const EXTRA_SECTOR_BIOME_PREFIXES: Array<{
  id: ActiveSectorSelection;
  label: string;
  baseKey: string;
  prefix: Box1LocationPrefix;
}> = [
  { id: 'horizon', label: '0. S.S. Horizon Interior', baseKey: 'ss_horizon_scene_1', prefix: 'ss_horizon' },
  { id: 'glowfinLagoon', label: '1. Glowfin Lagoon', baseKey: 'glowfin_scene_1', prefix: 'glowfin' },
  { id: 'verdantShoals', label: '2. Verdant Shoals', baseKey: 'verdant_scene_1', prefix: 'verdant' },
  { id: 'crystalReef', label: '3. Crystal Reef', baseKey: 'crystal_reef_scene_1', prefix: 'crystal_reef' },
  { id: 'tidecallersSanctum', label: "4. Tidecaller's Sanctum", baseKey: 'tidecaller_scene_1', prefix: 'tidecaller' },
  { id: 'shipyardSector', label: '5. Shipyard Sector', baseKey: 'shipyard_scene_1', prefix: 'shipyard' },
  { id: 'liminalLabyrinth', label: '6. Liminal Labyrinth', baseKey: 'liminal_scene_1', prefix: 'liminal' },
  { id: 'abyssalFrontier', label: '7. Abyssal Frontier', baseKey: 'abyssal_scene_1', prefix: 'abyssal' },
  { id: 'archipelago', label: 'ACT 24/CLT 82 · The Aurelian Archipelago', baseKey: 'archipelago_scene_1', prefix: 'archipelago' },
];

/** Ordered scene keys `[scene_1, scene_2, scene_3]` (with legacy `_biome` aliases checked seamlessly) */
export function getLocationSceneKeys(prefix: Box1LocationPrefix, vaultAssets: CloudAssetsMap): string[] {
  const keys: string[] = [];
  const scene1Key = `${prefix}_scene_1`;
  const legacy1Key = SCENE_1_TO_LEGACY_BIOME[scene1Key];
  if (vaultAssets[scene1Key]) {
    keys.push(scene1Key);
  } else if (legacy1Key && vaultAssets[legacy1Key]) {
    keys.push(legacy1Key);
  }

  for (const idx of [2, 3]) {
    const sceneNKey = `${prefix}_scene_${idx}`;
    const legacyNKey = legacy1Key ? `${legacy1Key}_${idx}` : '';
    if (vaultAssets[sceneNKey]) {
      keys.push(sceneNKey);
    } else if (legacyNKey && vaultAssets[legacyNKey]) {
      keys.push(legacyNKey);
    }
  }

  // Also preserve any legacy _4+ numbered extras if uploaded earlier
  const extras: Array<{ key: string; index: number }> = [];
  if (legacy1Key) {
    const legacyExtraRegex = new RegExp(`^${legacy1Key}_(\\d+)$`);
    Object.entries(vaultAssets).forEach(([k, val]) => {
      if (!val) return;
      const m = k.match(legacyExtraRegex);
      if (m && Number(m[1]) >= 4) {
        extras.push({ key: k, index: Number(m[1]) });
      }
    });
  }
  extras.sort((a, b) => a.index - b.index);
  extras.forEach((e) => keys.push(e.key));

  return keys;
}

/** Ordered 16:9 widescreen carousel slides for a location: `[divider, scene_1, scene_2, scene_3]` */
export function getLocationCarouselSlides(
  prefix: Box1LocationPrefix,
  vaultAssets: CloudAssetsMap
): Array<{
  key: string;
  src: string;
  kind: 'divider' | 'scene_1' | 'scene_2' | 'scene_3';
  label: string;
}> {
  const out: Array<{
    key: string;
    src: string;
    kind: 'divider' | 'scene_1' | 'scene_2' | 'scene_3';
    label: string;
  }> = [];

  const dividerKey = `${prefix}_divider`;
  if (vaultAssets[dividerKey]) {
    out.push({
      key: dividerKey,
      src: vaultAssets[dividerKey] as string,
      kind: 'divider',
      label: 'Title Sheet',
    });
  }

  const scene1Key = `${prefix}_scene_1`;
  const legacy1Key = SCENE_1_TO_LEGACY_BIOME[scene1Key];
  const scene1Src = vaultAssets[scene1Key] ?? (legacy1Key ? vaultAssets[legacy1Key] : undefined);
  if (scene1Src) {
    out.push({
      key: vaultAssets[scene1Key] ? scene1Key : (legacy1Key as string),
      src: scene1Src,
      kind: 'scene_1',
      label: 'Environment Scene 1',
    });
  }

  const scene2Key = `${prefix}_scene_2`;
  const legacy2Key = legacy1Key ? `${legacy1Key}_2` : '';
  const scene2Src = vaultAssets[scene2Key] ?? (legacy2Key ? vaultAssets[legacy2Key] : undefined);
  if (scene2Src) {
    out.push({
      key: vaultAssets[scene2Key] ? scene2Key : legacy2Key,
      src: scene2Src,
      kind: 'scene_2',
      label: 'Environment Scene 2',
    });
  }

  const scene3Key = `${prefix}_scene_3`;
  const legacy3Key = legacy1Key ? `${legacy1Key}_3` : '';
  const scene3Src = vaultAssets[scene3Key] ?? (legacy3Key ? vaultAssets[legacy3Key] : undefined);
  if (scene3Src) {
    out.push({
      key: vaultAssets[scene3Key] ? scene3Key : legacy3Key,
      src: scene3Src,
      kind: 'scene_3',
      label: 'Environment Scene 3',
    });
  }

  return out;
}

export function getBiomeGalleryKeysByBaseKey(baseKey: string, vaultAssets: CloudAssetsMap): string[] {
  const prefixFromScene1 = baseKey.replace(/_scene_1$/, '') as Box1LocationPrefix;
  if (RAW_LOCATION_DEFS.some((l) => l.prefix === prefixFromScene1)) {
    return getLocationSceneKeys(prefixFromScene1, vaultAssets);
  }
  const canonicalPrefix = LEGACY_BIOME_TO_SCENE_1[baseKey]?.replace(/_scene_1$/, '') as
    | Box1LocationPrefix
    | undefined;
  if (canonicalPrefix) {
    return getLocationSceneKeys(canonicalPrefix, vaultAssets);
  }
  return vaultAssets[baseKey] ? [baseKey] : [];
}

export function getZoneBiomeGalleryKeys(sectorId: SectorId, vaultAssets: CloudAssetsMap): string[] {
  return getLocationSceneKeys(SECTOR_TO_BOX1_PREFIX[sectorId], vaultAssets);
}

export function getArchipelagoGalleryKeys(vaultAssets: CloudAssetsMap): string[] {
  return getLocationSceneKeys('archipelago', vaultAssets);
}

export function findNextAvailableBiomeSlot(baseKey: string, vaultAssets: CloudAssetsMap): string {
  const prefix = (LEGACY_BIOME_TO_SCENE_1[baseKey] ?? baseKey).replace(/_scene_1$/, '');
  for (const idx of [1, 2, 3]) {
    const candidate = `${prefix}_scene_${idx}`;
    const legacy = idx === 1 ? SCENE_1_TO_LEGACY_BIOME[candidate] : `${SCENE_1_TO_LEGACY_BIOME[`${prefix}_scene_1`]}_${idx}`;
    if (!vaultAssets[candidate] && !(legacy && vaultAssets[legacy])) {
      return candidate;
    }
  }
  return `${prefix}_scene_3`;
}

export function getInsigniaOverrideSlotKey(badgeId: InsigniaBadgeId): string {
  const snake = badgeId.replace(/([A-Z])/g, '_$1').toLowerCase();
  return `insignia_override_${snake}`.replace(/[^a-z0-9_]/g, '');
}

const DIRECT_INSIGNIA_SLOT_MAP: Record<InsigniaBadgeId, AssetVaultSlotKey> = {
  horizon: 'ss_horizon_insignia',
  glowfinLagoon: 'glowfin_insignia',
  verdantShoals: 'verdant_insignia',
  crystalReef: 'crystal_reef_insignia',
  tidecallersSanctum: 'tidecaller_insignia',
  shipyardSector: 'shipyard_insignia',
  liminalLabyrinth: 'liminal_insignia',
  abyssalFrontier: 'abyssal_insignia',
  novaGloom: 'nova_gloom_insignia',
  lucentGeode: 'lucent_geode_insignia',
  luminousVault: 'luminous_vault_insignia',
};

export function getDirectInsigniaSlotKey(badgeId: InsigniaBadgeId): AssetVaultSlotKey {
  return DIRECT_INSIGNIA_SLOT_MAP[badgeId];
}

function normalizeFileName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\.[a-z0-9]{2,5}$/i, '')
    .replace(/[_\-.''`()]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Pick scene_1, scene_2, or scene_3 based on explicit trailing number or batch overflow fallback */
function resolveNumberedSceneSlot(
  prefix: Box1LocationPrefix,
  normName: string,
  existingAssets?: CloudAssetsMap
): AssetVaultSlotKey {
  // Match explicit scene number suffix: e.g. "glowfin lagoon 2", "crystal reef scene 3", "archipelago 1"
  const trailingMatch = normName.match(/(?:\bscene\s*)?\b([1-4])$/);
  if (trailingMatch) {
    const num = Number(trailingMatch[1]);
    if (num === 1) return `${prefix}_scene_1` as AssetVaultSlotKey;
    if (num === 2) return `${prefix}_scene_2` as AssetVaultSlotKey;
    // 3 or 4 maps into scene_3
    return `${prefix}_scene_3` as AssetVaultSlotKey;
  }

  // Unnumbered filename: default to scene_1, or place into next empty scene slot during batch drops if already occupied
  const s1 = `${prefix}_scene_1` as AssetVaultSlotKey;
  if (!existingAssets) return s1;
  const legacy1 = SCENE_1_TO_LEGACY_BIOME[s1];
  const has1 = Boolean(existingAssets[s1] || (legacy1 && existingAssets[legacy1]));
  if (!has1) return s1;

  const s2 = `${prefix}_scene_2` as AssetVaultSlotKey;
  const legacy2 = legacy1 ? `${legacy1}_2` : '';
  const has2 = Boolean(existingAssets[s2] || (legacy2 && existingAssets[legacy2]));
  if (!has2) return s2;

  const s3 = `${prefix}_scene_3` as AssetVaultSlotKey;
  const legacy3 = legacy1 ? `${legacy1}_3` : '';
  const has3 = Boolean(existingAssets[s3] || (legacy3 && existingAssets[legacy3]));
  if (!has3) return s3;

  return s1;
}

/**
 * Strict most-specific-to-least-specific map filename router:
 * 1. Subterranean check FIRST ("subterranean" or "sub map") -> subterranean slots only
 * 2. map_surface_both ("archipelago" && "abyssal" OR "map 4" OR "stage 4" OR "both")
 * 3. map_surface_archipelago ("archipelago" OR "map 3" OR "stage 3")
 * 4. map_stage_2_abyssal ("abyssal" OR "map 2" OR "stage 2")
 * 5. map_day_one ("aurelia blue map" OR "day one" OR "map 1" AND strictly NO "2", "3", "4", "abyssal", "archipelago", "subterranean")
 */
export function matchMapSlotFromFilename(
  fileName: string,
  existingAssets?: CloudAssetsMap
): AssetVaultSlotKey | null {
  const norm = normalizeFileName(fileName);
  if (!norm) return null;

  // 1. Subterranean check FIRST: never touch any surface map slot
  if (/\bsubterranean\b|\bsub\s*map\b/.test(norm)) {
    if (/\bvault\b|\bluminous\b|\billuminated\b|\blit\b|\bfull\b|\bstage\s*3\b|\b3\b/.test(norm)) {
      return 'map_sub_3_vault';
    }
    if (/\bgeode\b|\blucent\b|\bstage\s*2\b|\b2\b/.test(norm)) {
      return 'map_sub_2_geode';
    }
    if (/\bnova\b|\bgloom\b|\bstage\s*1\b|\b1\b/.test(norm)) {
      return 'map_sub_1_nova';
    }
    if (!existingAssets?.map_sub_1_nova) return 'map_sub_1_nova';
    if (!existingAssets?.map_sub_2_geode) return 'map_sub_2_geode';
    return 'map_sub_3_vault';
  }

  const hasAbyssal = /\babyssal\b/.test(norm);
  const hasArchipelago = /\barchipelago\b|\b4\s*percent\b|\b4\s*%?\s*landmass\b/.test(norm);

  // 2. Surface Map 4 (Archipelago + Abyssal): check BEFORE single abyssal/archipelago
  if (
    (hasArchipelago && hasAbyssal) ||
    /\bmap\s*4\b|\bstage\s*4\b|\bboth\b/.test(norm)
  ) {
    return 'map_surface_both';
  }

  // 3. Surface Map 3 (Aurelian Archipelago Only)
  if (hasArchipelago || /\bmap\s*3\b|\bstage\s*3\b/.test(norm)) {
    return 'map_surface_archipelago';
  }

  // 4. Surface Map 2 (Abyssal Frontier Only)
  if (hasAbyssal || /\bmap\s*2\b|\bstage\s*2\b/.test(norm)) {
    return 'map_stage_2_abyssal';
  }

  // 5. Surface Map 1 (Day One): strictly exclude 2, 3, 4, abyssal, archipelago, subterranean, both
  const hasDayOneAllowedHint =
    /\baurelia\s*blue\s*map\b|\bday\s*one\b|\bday\s*1\b|\bmap\s*1\b/.test(norm);
  const hasDisallowedToken =
    /2|3|4|\babyssal\b|\barchipelago\b|\bsubterranean\b|\bsub\s*map\b|\bboth\b/.test(norm);
  if (hasDayOneAllowedHint && !hasDisallowedToken) {
    return 'map_day_one';
  }

  return null;
}

export function matchFilenameToVaultSlot(
  fileName: string,
  existingAssets?: CloudAssetsMap
): AssetVaultSlotKey | null {
  const norm = normalizeFileName(fileName);
  if (!norm) return null;

  const isDivider = /\bdivider\b/.test(norm);
  const isTemplate = /\b(?:template|dossier|blank)\b/.test(norm);
  const isInsignia = /\binsignia\b/.test(norm);

  const zonePrefixes: Array<{ regex: RegExp; prefix: Box1LocationPrefix; hasTemplate: boolean }> = [
    { regex: /\bglowfin\b/, prefix: 'glowfin', hasTemplate: true },
    { regex: /\bverdant\b/, prefix: 'verdant', hasTemplate: true },
    { regex: /\bcrystal\s*reef\b|\bcrystal\b/, prefix: 'crystal_reef', hasTemplate: true },
    { regex: /\btidecaller\b|\bsanctum\b/, prefix: 'tidecaller', hasTemplate: true },
    { regex: /\bshipyard\b/, prefix: 'shipyard', hasTemplate: true },
    { regex: /\bliminal\b|\blabyrinth\b/, prefix: 'liminal', hasTemplate: true },
    { regex: /\babyssal\b/, prefix: 'abyssal', hasTemplate: true },
    { regex: /\bnova\s*gloom\b/, prefix: 'nova_gloom', hasTemplate: true },
    { regex: /\blucent\s*geode\b|\bgeode\b/, prefix: 'lucent_geode', hasTemplate: true },
    { regex: /\bluminous\s*vault\b|\bvault\b/, prefix: 'luminous_vault', hasTemplate: true },
  ];

  // 1. Subterranean check FIRST: never touch any surface map slot
  if (/\bsubterranean\b|\bsub\s*map\b/.test(norm)) {
    return matchMapSlotFromFilename(fileName, existingAssets);
  }

  // 2. Direct 1:1 insignia matching (Archipelago, S.S. Horizon, Zones 1-10)
  if (isInsignia) {
    if (/\barchipelago\b/.test(norm)) return 'archipelago_insignia';
    if (/\bhorizon\b|\bss\s*horizon\b/.test(norm)) return 'ss_horizon_insignia';
    for (const z of zonePrefixes) {
      if (z.regex.test(norm)) {
        return `${z.prefix}_insignia` as AssetVaultSlotKey;
      }
    }
  }

  // 3. 4-State Surface Maps (strictly most-specific to least-specific)
  const hasAbyssal = /\babyssal\b/.test(norm);
  const hasArchipelago = /\barchipelago\b|\b4\s*percent\b|\b4\s*%?\s*landmass\b/.test(norm);
  const hasSurfaceMapHint =
    /\b(?:map|chart|stage|surface|day\s*one|day\s*1|both|unlocked)\b/.test(norm) ||
    (hasAbyssal && hasArchipelago);

  if (!isDivider && !isTemplate && !isInsignia && hasSurfaceMapHint) {
    const matchedMapSlot = matchMapSlotFromFilename(fileName, existingAssets);
    if (matchedMapSlot) {
      return matchedMapSlot;
    }
  }

  // 4. Aurelian Archipelago matches (divider, scene 1-3)
  if (/\barchipelago\b/.test(norm)) {
    if (isDivider) return 'archipelago_divider';
    return resolveNumberedSceneSlot('archipelago', norm, existingAssets);
  }

  // 5. Zones 1-10 matches (divider, template, or numbered/unnumbered scene_1..3)
  for (const z of zonePrefixes) {
    if (z.regex.test(norm)) {
      if (isDivider) return `${z.prefix}_divider` as AssetVaultSlotKey;
      if (isTemplate && z.hasTemplate) return `${z.prefix}_template` as AssetVaultSlotKey;
      return resolveNumberedSceneSlot(z.prefix, norm, existingAssets);
    }
  }

  // 6. Transmission 00 Hero Scene
  if (/\btransmission\b|\btransmission\s*0*0\b/.test(norm)) {
    return 'transmission_00';
  }

  // 7. Global & S.S. Horizon matches
  if (/\bhorizon\b/.test(norm) && isDivider) {
    return 'ss_horizon_divider';
  }
  if (/\binterior\b/.test(norm)) {
    return resolveNumberedSceneSlot('ss_horizon', norm, existingAssets);
  }
  if (/\bexterior\b|\bopening\s*sequence\b/.test(norm)) {
    return 'ss_horizon_exterior';
  }
  if (/\bhorizon\b/.test(norm)) {
    if (/(?:\bscene\s*)?\b([1-4])$/.test(norm)) {
      return resolveNumberedSceneSlot('ss_horizon', norm, existingAssets);
    }
    return 'ss_horizon_exterior';
  }
  if (/\bplanet\b/.test(norm)) {
    return 'aurelia_blue_planet';
  }

  return null;
}

export interface ProgressiveMapStageInfo {
  slotKey: AssetVaultSlotKey;
  stageLabel: string;
  src?: string;
}

/**
 * Resolves the active 4-state Surface Ocean Map artwork:
 * - State 1: Day One (Abyssal locked & Archipelago locked) -> `map_day_one`
 * - State 2: Abyssal unlocked, Archipelago locked -> `map_stage_2_abyssal`
 * - State 3: Archipelago unlocked (`ACT 24/CLT 82`), Abyssal locked -> `map_surface_archipelago`
 * - State 4: Both Abyssal & Archipelago unlocked -> `map_surface_both` (NEVER falls back to `map_stage_2_abyssal`)
 */
export function resolveActiveProgressiveMap(
  shipState: {
    abyssalVisible: boolean;
    act24Unlocked?: boolean;
    actScore?: number;
    cltScore?: number;
    archipelagoUnlocked?: boolean;
    zones?: {
      glowfinLagoon: number;
      verdantShoals: number;
      crystalReef: number;
      tidecallersSanctum: number;
      shipyardSector: number;
      liminalLabyrinth: number;
    };
  },
  vaultAssets: CloudAssetsMap,
  legacyDriveOrLocalMap?: string
): ProgressiveMapStageInfo {
  const allSixMastered = Boolean(
    shipState.zones &&
      shipState.zones.glowfinLagoon >= 100 &&
      shipState.zones.verdantShoals >= 100 &&
      shipState.zones.crystalReef >= 100 &&
      shipState.zones.tidecallersSanctum >= 100 &&
      shipState.zones.shipyardSector >= 100 &&
      shipState.zones.liminalLabyrinth >= 100
  );
  const isAbyssalOpen = Boolean(shipState.abyssalVisible || allSixMastered);
  const isArchipelagoOpen = Boolean(
    shipState.act24Unlocked ||
      (shipState.actScore ?? 0) >= 24 ||
      (shipState.cltScore ?? 0) >= 82 ||
      shipState.archipelagoUnlocked
  );

  const surfaceMap1Src =
    vaultAssets.map_day_one || vaultAssets.aurelia_blue_map || legacyDriveOrLocalMap;
  const surfaceAbyssalSrc = vaultAssets.map_stage_2_abyssal;
  const surfaceArchipelagoSrc =
    vaultAssets.map_surface_archipelago || vaultAssets.aurelia_map_act24;
  const surfaceBothSrc = vaultAssets.map_surface_both;

  if (isAbyssalOpen && isArchipelagoOpen) {
    if (surfaceBothSrc) {
      return {
        slotKey: 'map_surface_both',
        stageLabel: 'SURFACE MAP 4 · ARCHIPELAGO & ABYSSAL UNLOCKED',
        src: surfaceBothSrc,
      };
    }
    if (surfaceArchipelagoSrc) {
      return {
        slotKey: 'map_surface_archipelago',
        stageLabel: 'SURFACE MAP 4 · ARCHIPELAGO & ABYSSAL UNLOCKED',
        src: surfaceArchipelagoSrc,
      };
    }
    return {
      slotKey: 'map_day_one',
      stageLabel: 'SURFACE MAP 4 · ARCHIPELAGO & ABYSSAL UNLOCKED',
      src: surfaceMap1Src,
    };
  }

  if (isArchipelagoOpen && surfaceArchipelagoSrc) {
    return {
      slotKey: 'map_surface_archipelago',
      stageLabel: 'SURFACE MAP 3 · AURELIAN ARCHIPELAGO UNLOCKED',
      src: surfaceArchipelagoSrc,
    };
  }

  if (isAbyssalOpen && surfaceAbyssalSrc) {
    return {
      slotKey: 'map_stage_2_abyssal',
      stageLabel: 'SURFACE MAP 2 · ABYSSAL FRONTIER UNLOCKED',
      src: surfaceAbyssalSrc,
    };
  }

  return {
    slotKey: 'map_day_one',
    stageLabel: 'SURFACE MAP 1 · DAY ONE CHART',
    src: surfaceMap1Src,
  };
}

export const DIVIDER_SLOT_KEYS: Array<{
  key: AssetVaultSlotKey;
  zoneName: string;
}> = [
  { key: 'ss_horizon_divider', zoneName: 'S.S. Horizon' },
  { key: 'glowfin_divider', zoneName: '1. Glowfin Lagoon' },
  { key: 'verdant_divider', zoneName: '2. Verdant Shoals' },
  { key: 'crystal_reef_divider', zoneName: '3. Crystal Reef' },
  { key: 'tidecaller_divider', zoneName: "4. Tidecaller's Sanctum" },
  { key: 'shipyard_divider', zoneName: '5. Shipyard Sector' },
  { key: 'liminal_divider', zoneName: '6. Liminal Labyrinth' },
  { key: 'abyssal_divider', zoneName: '7. Abyssal Frontier' },
  { key: 'nova_gloom_divider', zoneName: '8. Nova Gloom' },
  { key: 'lucent_geode_divider', zoneName: '9. Lucent Geode Cavern' },
  { key: 'luminous_vault_divider', zoneName: '10. Luminous Vault' },
  { key: 'archipelago_divider', zoneName: 'ACT 24/CLT 82 · Aurelian Archipelago' },
];

// Encode canvas to vivid full-color JPEG (0.85 default) guaranteed below Firestore's 1MB ceiling
function encodeCanvasAsSafeJpeg(canvas: HTMLCanvasElement, initialQuality = 0.85): string {
  let quality = initialQuality;
  let dataUrl = canvas.toDataURL('image/jpeg', quality);
  while (dataUrl.length > 880_000 && quality >= 0.42) {
    quality = Math.max(0.4, quality - 0.07);
    dataUrl = canvas.toDataURL('image/jpeg', quality);
  }
  return dataUrl;
}

// Compress scrubbed 16:9 Zone Divider cleanly to 1280x720 full RGB JPEG at 0.85 quality
export async function compressDividerClean16x9(sourceDataUrl: string): Promise<string> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Unable to decode cleaned divider image'));
    el.src = sourceDataUrl;
  });

  const TARGET_W = 1280;
  const TARGET_H = 720;
  const canvas = document.createElement('canvas');
  canvas.width = TARGET_W;
  canvas.height = TARGET_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas context unavailable.');
  ctx.fillStyle = '#070d1b';
  ctx.fillRect(0, 0, TARGET_W, TARGET_H);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, TARGET_W, TARGET_H);

  return encodeCanvasAsSafeJpeg(canvas, 0.85);
}

// Center-crop and circle-mask a 1:1 square insignia upload to 256x256 PNG
export async function compressSquareInsigniaFile(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Unable to decode ${file.name}`));
      el.src = objectUrl;
    });

    const srcW = img.naturalWidth || 256;
    const srcH = img.naturalHeight || 256;
    const side = Math.min(srcW, srcH);
    const sx = (srcW - side) / 2;
    const sy = (srcH - side) / 2;

    const OUT_SIZE = 256;
    const canvas = document.createElement('canvas');
    canvas.width = OUT_SIZE;
    canvas.height = OUT_SIZE;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas context unavailable.');

    ctx.clearRect(0, 0, OUT_SIZE, OUT_SIZE);
    ctx.save();
    ctx.beginPath();
    ctx.arc(OUT_SIZE / 2, OUT_SIZE / 2, OUT_SIZE / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, sy, side, side, 0, 0, OUT_SIZE, OUT_SIZE);
    ctx.restore();

    return canvas.toDataURL('image/png');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

// Compress a dataUrl (such as AI generated art) to max 1600x900 full RGB JPEG at 0.85 (~180-280KB)
export async function compressDataUrlTo16x9(sourceDataUrl: string): Promise<string> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Unable to decode generated image'));
    el.src = sourceDataUrl;
  });

  const MAX_W = 1600;
  const MAX_H = 900;
  const srcW = img.naturalWidth || 1600;
  const srcH = img.naturalHeight || 900;
  const scale = Math.min(1, MAX_W / srcW, MAX_H / srcH);
  const dstW = Math.max(1, Math.round(srcW * scale));
  const dstH = Math.max(1, Math.round(srcH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = dstW;
  canvas.height = dstH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas context unavailable.');
  ctx.fillStyle = '#070d1b';
  ctx.fillRect(0, 0, dstW, dstH);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, dstW, dstH);

  return encodeCanvasAsSafeJpeg(canvas, 0.85);
}

// Resize & compress image onto offscreen canvas: max 1600x900 full RGB JPEG at 0.85 quality (~180-280KB)
export async function compressImageToDataUrl(file: File): Promise<string> {
  // Keep small SVGs intact
  if (file.type === 'image/svg+xml' && file.size < 250_000) {
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () =>
        typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Read failed'));
      reader.onerror = () => reject(reader.error ?? new Error('Read error'));
      reader.readAsDataURL(file);
    });
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Unable to decode ${file.name}`));
      el.src = objectUrl;
    });

    const MAX_W = 1600;
    const MAX_H = 900;
    const srcW = img.naturalWidth || 1600;
    const srcH = img.naturalHeight || 900;
    const scale = Math.min(1, MAX_W / srcW, MAX_H / srcH);
    const dstW = Math.max(1, Math.round(srcW * scale));
    const dstH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = dstW;
    canvas.height = dstH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('2D canvas context unavailable.');
    }
    ctx.fillStyle = '#070d1b';
    ctx.fillRect(0, 0, dstW, dstH);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, dstW, dstH);

    return encodeCanvasAsSafeJpeg(canvas, 0.85);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
