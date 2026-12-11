// Box 2: Resonance Capsule, Foodie Mini Brands Rewards (001-119), Collection Pages (1-23),
// Book Covers/Checklist PDF & Creature Archive Vault — Parser, Compression, IndexedDB Cache & Reward Roller

import { SUBTERRANEAN_RELICS } from './subterraneanRelics';
import {
  REWARD_RARITIES,
  type BookPageDoc,
  type BookPageSlotKey,
  type Box2VaultState,
  type CollectionPageDoc,
  type CreatureDossierDoc,
  type RewardCardDoc,
  type RewardRarity,
} from '../types/horizon';

const BOX2_DB_NAME = 'ss_horizon_box2_vault_v1';
const STORE_REWARDS = 'rewards';
const STORE_COLLECTION_PAGES = 'collection_pages';
const STORE_CREATURES = 'creatures';
const STORE_BOOK_PAGES = 'book_pages';
const BOX2_EVENT = 'ss-horizon-box2-updated';

export const BOOK_COVER_SLOTS: Array<{ key: BookPageSlotKey; label: string }> = [
  { key: 'ledger_front', label: 'Ledger Front Page' },
  { key: 'ledger_intro', label: 'Ledger Intro / Description Page' },
  { key: 'ledger_back', label: 'Ledger Back Page' },
  { key: 'capsule_pod', label: 'Resonance Capsule Pod Image' },
  { key: 'compendium_front', label: 'Compendium Front Cover' },
  { key: 'compendium_intro', label: 'Compendium Introductory Page' },
  { key: 'compendium_back', label: 'Compendium Back Cover' },
];

export const BOOK_8_CARDS: Array<{
  key: BookPageSlotKey;
  label: string;
  hint: string;
  acceptPdf?: boolean;
}> = [
  {
    key: 'ledger_front',
    label: 'Ledger Front Page',
    hint: '000 Resonance Capsule Ledger Front Page...',
  },
  {
    key: 'ledger_intro',
    label: 'Ledger Intro / Description Page',
    hint: '001 Aurelia Blue Resonance Capsule Reward Inventory Description...',
  },
  {
    key: 'ledger_back',
    label: 'Ledger Back Page',
    hint: 'Resonance Capsule Ledger Back Page...',
  },
  {
    key: 'checklist_pdf',
    label: 'Foodie S2 Checklist (PDF/Image)',
    hint: 'Foodie_S2_Checklist.pdf or Checklist Image',
    acceptPdf: true,
  },
  {
    key: 'capsule_pod',
    label: 'Resonance Capsule Pod Image',
    hint: 'Resonance Capsule Pod graphic',
  },
  {
    key: 'compendium_front',
    label: 'Compendium Front Cover',
    hint: 'Aurelia Blue Field Compendium Front Cover',
  },
  {
    key: 'compendium_intro',
    label: 'Compendium Introductory Page',
    hint: 'Field Compendium Intro Page',
  },
  {
    key: 'compendium_back',
    label: 'Compendium Back Cover',
    hint: 'Field Compendium Back Cover',
  },
];

export const RELIC_BOOK_COVER_SLOTS: Array<{
  key: BookPageSlotKey;
  legacyFallbackKey?: BookPageSlotKey;
  label: string;
  hint: string;
}> = [
  {
    key: 'vault_cover',
    legacyFallbackKey: 'relic_vault_front',
    label: 'Relic Vault Front Cover',
    hint: 'Subterranean Relic Vault Front Cover (vault_cover)',
  },
  {
    key: 'vault_intro',
    legacyFallbackKey: 'relic_vault_intro',
    label: 'Relic Vault Intro Page',
    hint: 'Subterranean Relic Vault Intro Page (vault_intro)',
  },
  {
    key: 'vault_back_cover',
    label: 'Relic Vault Back Cover',
    hint: 'Subterranean Relic Vault Back Cover (vault_back_cover)',
  },
];

export const UPGRADE_VISUAL_SLOTS: Array<{
  slotKey: BookPageSlotKey;
  upgradeId: string;
  category: 'exo' | 'ship';
  code: string;
  name: string;
  hint: string;
}> = [
  { slotKey: 'suit_1', upgradeId: 'exo_hydro_thermal_gloves', category: 'exo', code: 'EXO-01', name: 'Hydro-Thermal Gloves', hint: 'Matches "suit 1", "exo 01", or "hydro-thermal gloves"' },
  { slotKey: 'suit_2', upgradeId: 'exo_sonar_pulse_visor', category: 'exo', code: 'EXO-02', name: 'Sonar Pulse Visor', hint: 'Matches "suit 2", "exo 02", or "sonar pulse visor"' },
  { slotKey: 'suit_3', upgradeId: 'exo_rebreather_mk2', category: 'exo', code: 'EXO-03', name: 'Rebreather Mk II', hint: 'Matches "suit 3", "exo 03", or "rebreather"' },
  { slotKey: 'suit_4', upgradeId: 'exo_mag_grip_boots', category: 'exo', code: 'EXO-04', name: 'Mag-Grip Dive Boots', hint: 'Matches "suit 4", "exo 04", or "mag-grip boots"' },
  { slotKey: 'suit_5', upgradeId: 'exo_biolum_beacon_rig', category: 'exo', code: 'EXO-05', name: 'Bioluminescent Beacon Rig', hint: 'Matches "suit 5", "exo 05", or "beacon rig"' },
  { slotKey: 'suit_6', upgradeId: 'exo_abyssal_pressure_frame', category: 'exo', code: 'EXO-06', name: 'Abyssal Pressure Exo-Frame', hint: 'Matches "suit 6", "exo 06", or "pressure exo-frame"' },
  { slotKey: 'ship_1', upgradeId: 'ship_titanium_hull_patch', category: 'ship', code: 'SHIP-01', name: 'Titanium Hull Patch', hint: 'Matches "ship 1", "ship-01", or "hull patch"' },
  { slotKey: 'ship_2', upgradeId: 'ship_bio_reactor_tuning', category: 'ship', code: 'SHIP-02', name: 'Bio-Reactor Core Tuning', hint: 'Matches "ship 2", "ship-02", or "bio-reactor"' },
  { slotKey: 'ship_3', upgradeId: 'ship_long_range_scanner', category: 'ship', code: 'SHIP-03', name: 'Long-Range Biome Scanner', hint: 'Matches "ship 3", "ship-03", or "biome scanner"' },
  { slotKey: 'ship_4', upgradeId: 'ship_silent_drive_thrusters', category: 'ship', code: 'SHIP-04', name: 'Silent Drive Thrusters', hint: 'Matches "ship 4", "ship-04", or "silent drive"' },
  { slotKey: 'ship_5', upgradeId: 'ship_autonomous_drone_bay', category: 'ship', code: 'SHIP-05', name: 'Automated Ballast Stabilizers', hint: 'Matches "ship 5", "ship-05", "ballast", or "drone bay"' },
  { slotKey: 'ship_6', upgradeId: 'ship_deep_trench_cyclops_shield', category: 'ship', code: 'SHIP-06', name: 'Deep-Trench Cyclops Shield', hint: 'Matches "ship 6", "ship-06", or "cyclops shield"' },
];

export function getUpgradeBookSlotKey(upgradeId: string): BookPageSlotKey | undefined {
  return UPGRADE_VISUAL_SLOTS.find((u) => u.upgradeId === upgradeId)?.slotKey;
}

export function isHiddenUnfilledSlot(
  itemId: string,
  rewardsMap: Record<string, RewardCardDoc>,
  hideFlag = true
): boolean {
  if (!hideFlag) return false;
  return (itemId === '078' || itemId === '083') && !rewardsMap[itemId]?.dataUrl;
}

export function resolveVaultBookPage(
  bookPages: Partial<Record<BookPageSlotKey, BookPageDoc>>,
  key: BookPageSlotKey
): BookPageDoc | undefined {
  if (key === 'vault_cover' || key === 'relic_vault_front') {
    return bookPages.vault_cover ?? bookPages.relic_vault_front;
  }
  if (key === 'vault_intro' || key === 'relic_vault_intro') {
    return bookPages.vault_intro ?? bookPages.relic_vault_intro;
  }
  return bookPages[key];
}

export function parseBox2UpgradeFilename(
  fileName: string
): { slotKey: BookPageSlotKey; label: string } | null {
  const base = normalizeBox2BaseName(fileName);
  const lower = base
    .normalize('NFKC')
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .toLowerCase()
    .trim();
  if (!lower) return null;

  // Match EXO-01..06, EX0-01..06, Suit-1..6, EXO 5, Suit5, 05_EXO, etc.
  const suitForward = lower.match(
    /(?:^|[^a-z0-9])(?:suit|ex[o0])(?:[\s_-]*upgrade)?[\s_-]*0*([1-6])(?=$|[^0-9])/i
  );
  const suitReverse = lower.match(
    /(?:^|[^0-9])0*([1-6])[\s_-]*(?:suit|ex[o0])(?:[\s_-]*upgrade)?(?=$|[^a-z0-9])/i
  );
  const suitDigit = suitForward?.[1] ?? suitReverse?.[1];
  if (suitDigit) {
    const slotKey = `suit_${suitDigit}` as BookPageSlotKey;
    const item = UPGRADE_VISUAL_SLOTS.find((u) => u.slotKey === slotKey);
    if (item) return { slotKey, label: `${item.code} · ${item.name}` };
  }

  // Match Ship-01..06, SHIP-01..06, Ship 1..6, Ship1..6, 01_Ship, etc.
  const shipForward = lower.match(
    /(?:^|[^a-z0-9])ship(?:[\s_-]*upgrade)?[\s_-]*0*([1-6])(?=$|[^0-9])/i
  );
  const shipReverse = lower.match(
    /(?:^|[^0-9])0*([1-6])[\s_-]*ship(?:[\s_-]*upgrade)?(?=$|[^a-z0-9])/i
  );
  const shipDigit = shipForward?.[1] ?? shipReverse?.[1];
  if (shipDigit) {
    const slotKey = `ship_${shipDigit}` as BookPageSlotKey;
    const item = UPGRADE_VISUAL_SLOTS.find((u) => u.slotKey === slotKey);
    if (item) return { slotKey, label: `${item.code} · ${item.name}` };
  }

  for (const item of UPGRADE_VISUAL_SLOTS) {
    const words = item.name
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 4);
    if (words.length >= 2 && words.every((w) => lower.includes(w))) {
      return { slotKey: item.slotKey, label: `${item.code} · ${item.name}` };
    }
  }
  if (lower.includes('drone') && lower.includes('bay')) {
    return { slotKey: 'ship_5', label: 'SHIP-05 · Automated Ballast Stabilizers' };
  }
  return null;
}

export const CREATURE_ZONES_10: Array<{
  zoneKey: string;
  zoneNumber: number;
  label: string;
  isEndgameLocked: boolean;
}> = [
  { zoneKey: 'glowfinLagoon', zoneNumber: 1, label: 'Zone 01 · Glowfin Lagoon', isEndgameLocked: false },
  { zoneKey: 'verdantShoals', zoneNumber: 2, label: 'Zone 02 · Verdant Shoals', isEndgameLocked: false },
  { zoneKey: 'crystalReef', zoneNumber: 3, label: 'Zone 03 · Crystal Reef', isEndgameLocked: false },
  { zoneKey: 'tidecallersSanctum', zoneNumber: 4, label: "Zone 04 · Tidecaller's Sanctum", isEndgameLocked: false },
  { zoneKey: 'shipyardSector', zoneNumber: 5, label: 'Zone 05 · Shipyard Sector', isEndgameLocked: false },
  { zoneKey: 'liminalLabyrinth', zoneNumber: 6, label: 'Zone 06 · Liminal Labyrinth', isEndgameLocked: false },
  { zoneKey: 'abyssalFrontier', zoneNumber: 7, label: 'Zone 07 · Abyssal Frontier', isEndgameLocked: false },
  { zoneKey: 'novaGloom', zoneNumber: 8, label: 'Zone 08 · Nova Gloom', isEndgameLocked: true },
  { zoneKey: 'lucentGeode', zoneNumber: 9, label: 'Zone 09 · Lucent Geode Cavern', isEndgameLocked: true },
  { zoneKey: 'luminousVault', zoneNumber: 10, label: 'Zone 10 · The Luminous Vault', isEndgameLocked: true },
];

export const ZYPURIUM_SLOTS: Array<{
  slug: 'zypurium_initial' | 'zypurium_final';
  label: string;
  defaultName: string;
  hint: string;
}> = [
  {
    slug: 'zypurium_initial',
    label: 'Zypurium Slot 21 · Initial / Fragment Page',
    defaultName: 'Zypurium (Initial Fragment)',
    hint: 'Matches "zypurium" + initial / fragment / sketch / incomplete',
  },
  {
    slug: 'zypurium_final',
    label: 'Zypurium Slot 22 · Final / S.S. Horizon Page',
    defaultName: 'Zypurium (Final S.S. Horizon)',
    hint: 'Matches "zypurium" + final / complete / SS Horizon',
  },
];

export type ParsedBox2Match =
  | {
      kind: 'book_page';
      slotKey: BookPageSlotKey;
      label: string;
    }
  | {
      kind: 'collection_page';
      pageNumber: number;
      docId: string;
      label: string;
    }
  | {
      kind: 'reward';
      itemId: string;
      pageNumber: number;
      title: string;
      rarity: RewardRarity;
      label: string;
    }
  | {
      kind: 'creature';
      slug: string;
      zoneKey: string;
      zoneNumber: number;
      creatureName: string;
      isSpoilerZypurium: boolean;
      label: string;
    };

const STRICT_CREATURE_ZONES: Array<{ regex: RegExp; zoneKey: string; zoneNumber: number }> = [
  { regex: /\bglowfin\b/i, zoneKey: 'glowfinLagoon', zoneNumber: 1 },
  { regex: /\bverdant\b/i, zoneKey: 'verdantShoals', zoneNumber: 2 },
  { regex: /\bcrystal[\s_-]*reef\b/i, zoneKey: 'crystalReef', zoneNumber: 3 },
  { regex: /\btidecaller\b/i, zoneKey: 'tidecallersSanctum', zoneNumber: 4 },
  { regex: /\bshipyard\b/i, zoneKey: 'shipyardSector', zoneNumber: 5 },
  { regex: /\bliminal\b/i, zoneKey: 'liminalLabyrinth', zoneNumber: 6 },
  { regex: /\babyssal\b/i, zoneKey: 'abyssalFrontier', zoneNumber: 7 },
  { regex: /\bnova[\s_-]*gloom\b/i, zoneKey: 'novaGloom', zoneNumber: 8 },
  { regex: /\blucent[\s_-]*geode\b/i, zoneKey: 'lucentGeode', zoneNumber: 9 },
  { regex: /\bluminous[\s_-]*vault\b/i, zoneKey: 'luminousVault', zoneNumber: 10 },
  { regex: /\bzypurium\b/i, zoneKey: 'grandFinale', zoneNumber: 11 },
];

const CREATURE_FORBIDDEN_WORDS = [
  'divider',
  'template',
  'collection',
  'ledger',
  'common',
  'rare',
  'mini',
  'exclusive',
  'luxury',
  'iconic',
  'legendary',
];

export function normalizeBox2BaseName(fileName: string): string {
  let base = fileName.trim();
  while (/\.(?:png|jpe?g|webp|gif|svg|pdf|bmp|avif|heic|heif|tiff?)$/i.test(base)) {
    base = base.replace(/\.[a-z0-9]{2,5}$/i, '').trim();
  }
  return base;
}

export function isValidCreatureFilename(fileName: string): {
  valid: boolean;
  zone?: { regex: RegExp; zoneKey: string; zoneNumber: number };
  isZypurium: boolean;
} {
  const lower = normalizeBox2BaseName(fileName).toLowerCase();
  if (!lower) return { valid: false, isZypurium: false };
  if (CREATURE_FORBIDDEN_WORDS.some((w) => lower.includes(w))) {
    return { valid: false, isZypurium: false };
  }
  const zone = STRICT_CREATURE_ZONES.find((z) => z.regex.test(lower));
  if (!zone) {
    return { valid: false, isZypurium: false };
  }
  return {
    valid: true,
    zone,
    isZypurium: /\bzypurium\b/i.test(lower),
  };
}

export function isValidCreatureEntry(
  creature: Pick<CreatureDossierDoc, 'slug' | 'fileName' | 'creatureName' | 'zoneKey'> & {
    lockedNoRevision?: boolean;
  }
): boolean {
  if (
    creature.lockedNoRevision ||
    creature.slug === 'zypurium_initial' ||
    creature.slug === 'zypurium_final'
  ) {
    return true;
  }
  const source = creature.fileName || creature.creatureName || '';
  return isValidCreatureFilename(source).valid;
}

function extractRarity(name: string): RewardRarity {
  const lower = name.toLowerCase();
  for (const r of REWARD_RARITIES) {
    if (r === 'Rare') {
      if (/\brare\b/i.test(lower) && !/\b(?:super|ultra)\s+rare\b/i.test(lower)) {
        return 'Rare';
      }
    } else if (lower.includes(r.toLowerCase())) {
      return r;
    }
  }
  return 'Common';
}

function extractCreatureSlug(raw: string): string {
  const slug = raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 120);
  return slug || `creature_${Date.now()}`;
}

function resolveZypuriumSlug(
  lower: string
): { slug: 'zypurium_initial' | 'zypurium_final'; label: string } {
  if (/\b(?:initial|fragment|sketch|incomplete)\b/i.test(lower)) {
    return { slug: 'zypurium_initial', label: 'Zypurium (Initial Fragment)' };
  }
  if (/\b(?:final|complete)\b/i.test(lower) || (/s\.?s\.?\s*horizon/i.test(lower) && !/initial/i.test(lower))) {
    return { slug: 'zypurium_final', label: 'Zypurium (Final S.S. Horizon)' };
  }
  return { slug: 'zypurium_initial', label: 'Zypurium (Initial Fragment)' };
}

export function extractExplicitCollectionPage(fileName: string): number | null {
  const base = normalizeBox2BaseName(fileName);
  if (!base) return null;
  const prefixBeforeDash = base.split(/\s*[-–—]\s*/)[0] ?? base;
  const explicitMatch =
    prefixBeforeDash.match(/(?:pg\.?|p\.?|page)\s*(\d{1,2})\b/i) ??
    base.match(/(?:^|\s)(?:pg\.?|p\.?|page)\s*(\d{1,2})\b/i);
  const pageNum = explicitMatch ? Number(explicitMatch[1]) : NaN;
  return Number.isInteger(pageNum) && pageNum >= 1 && pageNum <= 23 ? pageNum : null;
}

export function sortRewardsNaturally(a: RewardCardDoc, b: RewardCardDoc): number {
  const aNum = Number(a.itemId);
  const bNum = Number(b.itemId);
  const aIsNum = /^\d+$/.test(a.itemId) && Number.isFinite(aNum);
  const bIsNum = /^\d+$/.test(b.itemId) && Number.isFinite(bNum);
  if (aIsNum && bIsNum && aNum !== bNum) return aNum - bNum;
  if (aIsNum !== bIsNum) return aIsNum ? -1 : 1;
  return (a.originalFileName || a.fileName).localeCompare(
    b.originalFileName || b.fileName,
    undefined,
    { numeric: true, sensitivity: 'base' }
  );
}

// Box 2A Dedicated Parser: ALWAYS parses ANY dropped image file as a Reward Card (#001-#999 or unnumbered slug) — NEVER rejects!
export function parseBox2ARewardFilename(fileName: string): {
  itemId: string;
  pageNumber: number;
  title: string;
  rarity: RewardRarity;
} {
  const rawBase = normalizeBox2BaseName(fileName);
  const base = rawBase || `reward_card_${Date.now()}`;

  const leadPgMatch = base.match(/^\s*(?:pg\.?|p\.?|page)\s*(\d{1,2})\b/i);
  const anyPgMatch = leadPgMatch ?? base.match(/\b(?:pg\.?|p\.?|page)\s*(\d{1,2})\b/i);
  const leadPageRaw = anyPgMatch ? Number(anyPgMatch[1]) : NaN;

  // Strip page tokens ("pg. 14", "p.7", "page 12") & "series 2" from anywhere so #078/#083 never lose to trailing page/series numbers
  const strippedForItem = base
    .replace(/\b(?:pg\.?|p\.?|page)\s*\d{1,2}\b/gi, ' ')
    .replace(/\bseries\s*\d{1,2}\b/gi, ' ')
    .trim();

  // Priority 1: Explicit 3-digit Foodie Mini Brands number #001-#119 (guaranteed safe for #078 & #083)
  const hashCanonical = Array.from(strippedForItem.matchAll(/#\s*(0\d{2}|10\d|11\d)\b/g))
    .map((m) => Number(m[1]))
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= 119);
  const bareCanonical = Array.from(strippedForItem.matchAll(/(?<!\d)(0\d{2}|10\d|11\d)(?!\d)/g))
    .map((m) => Number(m[1]))
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= 119);
  // Priority 2: Other 3-digit numbers (120-999)
  const otherThreeDigit = Array.from(strippedForItem.matchAll(/(?<!\d)(\d{3})(?!\d)/g))
    .map((m) => Number(m[1]))
    .filter((n) => Number.isInteger(n) && n >= 120 && n <= 999);
  // Priority 3: Fallback 1-2 digit numbers if no 3-digit item number found
  const fallbackShort = Array.from(strippedForItem.matchAll(/(?<!\d)(\d{1,2})(?!\d)/g))
    .map((m) => Number(m[1]))
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= 99);

  const chosenItemNum =
    hashCanonical[hashCanonical.length - 1] ??
    bareCanonical[bareCanonical.length - 1] ??
    otherThreeDigit[otherThreeDigit.length - 1] ??
    fallbackShort[fallbackShort.length - 1] ??
    NaN;

  const rarity = extractRarity(base);

  let cleanTitle = strippedForItem
    .replace(/^\s*[-.:]+\s*/, '')
    .replace(/\s*(?:\(\s*#?\d{1,3}\s*\)|#\s*\d{1,3}|\b\d{1,3}\b)\s*$/i, '')
    .replace(
      /\s*[-–—]\s*(?:Mini\s+Minis|Super\s+Rare|Ultra\s+Rare|Exclusive|Legendary|Luxury|Iconic|Rare|Common)(?:\s*(?:\(\s*#?\d{1,3}\s*\)|#?\d{1,3}))?\s*$/i,
      ''
    )
    .replace(
      /\s*(?:\(\s*(?:Mini\s+Minis|Super\s+Rare|Ultra\s+Rare|Exclusive|Legendary|Luxury|Iconic|Rare|Common)\s*\)|\b(?:Mini\s+Minis|Super\s+Rare|Ultra\s+Rare|Exclusive|Legendary|Luxury|Iconic|Rare|Common)\b)\s*$/i,
      ''
    )
    .replace(/\s*[-–—]\s*$/, '')
    .trim();

  if (!Number.isInteger(chosenItemNum)) {
    const cleanSlug = base
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 64);
    const itemId = cleanSlug ? `card_${cleanSlug}` : `card_${Date.now()}`;
    const pageNumber =
      Number.isInteger(leadPageRaw) && leadPageRaw >= 1 && leadPageRaw <= 23 ? leadPageRaw : 1;
    return {
      itemId,
      pageNumber,
      title: (cleanTitle || base).slice(0, 160),
      rarity,
    };
  }

  const itemNum = chosenItemNum;
  const itemId = String(itemNum).padStart(3, '0');
  const pageNumber =
    Number.isInteger(leadPageRaw) && leadPageRaw >= 1 && leadPageRaw <= 23
      ? leadPageRaw
      : Math.min(23, Math.max(1, Math.ceil(itemNum / 6)));

  if (!cleanTitle) {
    cleanTitle = `Foodie Mini #${itemId}`;
  }

  return {
    itemId,
    pageNumber,
    title: cleanTitle.slice(0, 160),
    rarity,
  };
}

// Box 2B Dedicated Mapper: ALWAYS treats dropped files as Collection Pages (1-23).
// 1. Explicit prefix (`pg. 1..6`, `p.7..23`, `Page 1..23`) takes precedence.
// 2. Remaining files without `pg`/`p.`/`page` sort naturally (`localeCompare` numeric) into open slots 1..23.
export function assignBox2BCollectionFiles(files: File[]): Array<{
  file: File;
  pageNumber: number;
}> {
  const assigned: Array<{ file: File; pageNumber: number }> = [];
  const usedPages = new Set<number>();
  const unprefixed: File[] = [];

  for (const file of files) {
    const base = normalizeBox2BaseName(file.name);
    const prefixBeforeDash = base.split(/\s*[-–—]\s*/)[0] ?? base;
    const explicitMatch =
      prefixBeforeDash.match(/(?:pg\.?|p\.?|page)\s*(\d{1,2})\b/i) ??
      base.match(/(?:^|\s)(?:pg\.?|p\.?|page)\s*(\d{1,2})\b/i);
    const pageNum = explicitMatch ? Number(explicitMatch[1]) : NaN;

    if (
      Number.isInteger(pageNum) &&
      pageNum >= 1 &&
      pageNum <= 23 &&
      !usedPages.has(pageNum)
    ) {
      usedPages.add(pageNum);
      assigned.push({ file, pageNumber: pageNum });
    } else {
      unprefixed.push(file);
    }
  }

  unprefixed.sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' })
  );

  let nextSlot = 1;
  for (const file of unprefixed) {
    while (nextSlot <= 23 && usedPages.has(nextSlot)) {
      nextSlot++;
    }
    if (nextSlot > 23) break;
    usedPages.add(nextSlot);
    assigned.push({ file, pageNumber: nextSlot });
    nextSlot++;
  }

  return assigned.sort((a, b) => a.pageNumber - b.pageNumber);
}

// Box 2C Dedicated Parser: Book Covers, Intro Pages, Checklist & Capsule Pod
export function parseBox2CBookFilename(
  fileName: string,
  mimeType = ''
): { slotKey: BookPageSlotKey; label: string } | null {
  const trimmed = fileName.trim();
  const base = normalizeBox2BaseName(trimmed);
  const lower = base.toLowerCase();
  const isPdf = mimeType === 'application/pdf' || /\.pdf$/i.test(trimmed);

  if (lower.includes('ledger') && (lower.includes('front') || /^000\b/.test(lower))) {
    return { slotKey: 'ledger_front', label: 'Ledger Front Page' };
  }
  if (
    lower.includes('inventory description') ||
    lower.includes('quartermaster') ||
    (lower.includes('ledger') &&
      (lower.includes('intro') || lower.includes('description') || /^001\b/.test(lower)))
  ) {
    return { slotKey: 'ledger_intro', label: 'Ledger Intro / Description Page' };
  }
  if (
    lower.includes('ledger') &&
    (lower.includes('back') || lower.includes('z999') || lower.includes('999'))
  ) {
    return { slotKey: 'ledger_back', label: 'Ledger Back Page' };
  }
  if (isPdf) {
    return { slotKey: 'checklist_pdf', label: 'Foodie S2 Checklist PDF' };
  }
  if (lower.includes('checklist')) {
    return { slotKey: 'ledger_checklist', label: 'Foodie S2 Checklist Page' };
  }
  if (
    lower.includes('compendium') &&
    (lower.includes('front') ||
      /\b00a\b/.test(lower) ||
      (lower.includes('cover') && !lower.includes('back')))
  ) {
    return { slotKey: 'compendium_front', label: 'Compendium Front Cover' };
  }
  if (lower.includes('compendium') && (lower.includes('intro') || /\b00b\b/.test(lower))) {
    return { slotKey: 'compendium_intro', label: 'Compendium Introductory Page' };
  }
  if (
    lower.includes('compendium') &&
    (lower.includes('back') || /\b99\b/.test(lower) || /\b000d\b/.test(lower))
  ) {
    return { slotKey: 'compendium_back', label: 'Compendium Back Cover' };
  }
  if (
    lower.includes('capsule') &&
    !lower.includes('ledger') &&
    !lower.includes('collection') &&
    !/\bpg\.?/i.test(lower) &&
    !/\bp\./i.test(lower)
  ) {
    return { slotKey: 'capsule_pod', label: 'Resonance Capsule Pod Image' };
  }
  return null;
}

// Box 2D Dedicated Parser: ALWAYS parses dropped file as a Creature Dossier (20 Zone Fauna + 2 Zypurium)
export function parseBox2DCreatureFilename(fileName: string): {
  slug: string;
  zoneKey: string;
  zoneNumber: number;
  creatureName: string;
  isSpoilerZypurium: boolean;
  label: string;
} | null {
  const base = normalizeBox2BaseName(fileName);
  const lower = base.toLowerCase();
  if (!lower) return null;

  if (/\bzypurium\b/i.test(lower)) {
    const zyp = resolveZypuriumSlug(lower);
    return {
      slug: zyp.slug,
      zoneKey: 'grandFinale',
      zoneNumber: 11,
      creatureName: zyp.label,
      isSpoilerZypurium: true,
      label: zyp.label,
    };
  }

  const zInfo = STRICT_CREATURE_ZONES.find((z) => z.zoneNumber <= 10 && z.regex.test(lower));
  if (!zInfo) return null;

  const segments = base
    .split(/\s*[-–—]\s*/)
    .map((s) => s.trim())
    .filter(Boolean);

  const filteredSegments = segments.filter((seg, idx) => {
    if (idx === 0 && /^\d{1,2}$/.test(seg)) return false;
    if (STRICT_CREATURE_ZONES.some((z) => z.regex.test(seg.toLowerCase()))) return false;
    return true;
  });

  let creatureName = filteredSegments.join(' - ').trim();
  if (!creatureName) {
    creatureName = base
      .replace(/^\s*\d{1,2}\s*[-–—]?\s*/i, '')
      .replace(zInfo.regex, '')
      .replace(/^\s*[-–—]\s*/, '')
      .trim();
  }
  if (!creatureName) creatureName = base;

  const slug = extractCreatureSlug(`${zInfo.zoneKey}_${creatureName}`);
  return {
    slug,
    zoneKey: zInfo.zoneKey,
    zoneNumber: zInfo.zoneNumber,
    creatureName: creatureName.slice(0, 120),
    isSpoilerZypurium: false,
    label: `Zone ${zInfo.zoneNumber} Creature · ${creatureName}`,
  };
}

// Box 2E Dedicated Parser: Subterranean Relic Vault Covers & 18 Deep-Crust Relics (#S01-#S18)
export function parseBox2RelicFilename(
  fileName: string
): { slotKey: BookPageSlotKey; label: string } | null {
  const base = normalizeBox2BaseName(fileName);
  const lower = base.toLowerCase();
  if (!lower) return null;

  if (
    (lower.includes('relic') || lower.includes('vault') || lower.includes('artifact')) &&
    lower.includes('back')
  ) {
    return { slotKey: 'vault_back_cover', label: 'Relic Vault Back Cover' };
  }
  if (
    (lower.includes('relic') || lower.includes('vault') || lower.includes('artifact')) &&
    (lower.includes('front') || (lower.includes('cover') && !lower.includes('back')))
  ) {
    return { slotKey: 'vault_cover', label: 'Relic Vault Front Cover' };
  }
  if (
    (lower.includes('relic') || lower.includes('vault') || lower.includes('artifact')) &&
    (lower.includes('intro') || lower.includes('briefing'))
  ) {
    return { slotKey: 'vault_intro', label: 'Relic Vault Intro Page' };
  }

  const numMatch =
    lower.match(/(?:^|[^a-z0-9])#?s(0[1-9]|1[0-8])(?=$|[^a-z0-9]|_)/i) ??
    lower.match(/(?:^|[^a-z0-9])#s([1-9])(?=$|[^a-z0-9]|_)/i) ??
    (!lower.includes('foodie') && !lower.includes('checklist') && !lower.includes('series')
      ? lower.match(/(?:^|[^a-z0-9])s([1-9])(?=$|[^a-z0-9]|_)/i)
      : null);
  if (numMatch) {
    const idx = Number(numMatch[1]);
    const padded = String(idx).padStart(2, '0');
    const slotKey = `relic_s${padded}` as BookPageSlotKey;
    const matchRelic = SUBTERRANEAN_RELICS.find((r) => r.bookSlotKey === slotKey);
    return {
      slotKey,
      label: matchRelic ? `${matchRelic.code} ${matchRelic.name}` : `Relic #S${padded}`,
    };
  }

  // Fuzzy match by relic name keywords
  const matchedByName = SUBTERRANEAN_RELICS.find((r) => {
    const tokens = r.name
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length >= 4);
    return tokens.length >= 2 && tokens.filter((t) => lower.includes(t)).length >= 2;
  });
  if (matchedByName) {
    return {
      slotKey: matchedByName.bookSlotKey,
      label: `${matchedByName.code} ${matchedByName.name}`,
    };
  }

  return null;
}

export function parseBox2Filename(fileName: string, mimeType = ''): ParsedBox2Match | null {
  const upgradeMatch = parseBox2UpgradeFilename(fileName);
  if (upgradeMatch) {
    return { kind: 'book_page', ...upgradeMatch };
  }

  const relicMatch = parseBox2RelicFilename(fileName);
  if (relicMatch) {
    return { kind: 'book_page', ...relicMatch };
  }

  const bookMatch = parseBox2CBookFilename(fileName, mimeType);
  if (bookMatch) {
    return { kind: 'book_page', ...bookMatch };
  }

  const trimmed = fileName.trim();
  const base = normalizeBox2BaseName(trimmed);
  const lower = base.toLowerCase();

  // RULE B — 23 COLLECTION CARD SUMMARY PAGES
  if (lower.includes('collection card') || lower.includes('overview')) {
    const prefixBeforeDash = base.split(/\s*[-–—]\s*/)[0] ?? base;
    const pgMatch =
      prefixBeforeDash.match(/(?:pg\.?|p\.?|page)\s*(\d{1,2})/i) ??
      base.match(/(?:pg\.?|p\.?|page)\s*(\d{1,2})/i);
    const pageNum = pgMatch ? Number(pgMatch[1]) : NaN;
    if (Number.isInteger(pageNum) && pageNum >= 1 && pageNum <= 23) {
      return {
        kind: 'collection_page',
        pageNumber: pageNum,
        docId: `page_${pageNum}`,
        label: `Collection Card Page ${pageNum}`,
      };
    }
    return null;
  }

  // RULE C — 22 CREATURE DOSSIERS (STRICT ZONE WHITELIST ONLY)
  const creatureCheck = isValidCreatureFilename(base);
  if (creatureCheck.valid && creatureCheck.zone) {
    const creatureParsed = parseBox2DCreatureFilename(trimmed);
    if (creatureParsed) {
      return { kind: 'creature', ...creatureParsed };
    }
  }

  // RULE D — INDIVIDUAL REWARD CARDS (#001-#999)
  const leadPgMatch = base.match(/(?:pg\.?|p\.?|page)\s*(\d{1,2})\b/i);
  const stripped = base
    .replace(/\b(?:pg\.?|p\.?|page)\s*\d{1,2}\b/gi, ' ')
    .replace(/\bseries\s*\d{1,2}\b/gi, ' ');
  const candidateNums = Array.from(stripped.matchAll(/(?<!\d)(\d{1,3})(?!\d)/g))
    .map((m) => Number(m[1]))
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= 999);

  if (leadPgMatch || candidateNums.length > 0) {
    const rewardParsed = parseBox2ARewardFilename(trimmed);
    return {
      kind: 'reward',
      ...rewardParsed,
      label: `#${rewardParsed.itemId} ${rewardParsed.title} (Pg ${rewardParsed.pageNumber} · ${rewardParsed.rarity})`,
    };
  }

  return null;
}

// Compress Box 2 image on an offscreen canvas (max 1280x720 WebP/JPEG at 0.80 quality)
export async function compressBox2Image(file: File): Promise<string> {
  if (file.type === 'image/svg+xml' && file.size < 250_000) {
    return await fileToRawDataUrl(file);
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Unable to decode ${file.name}`));
      el.src = objectUrl;
    });

    const MAX_W = 1280;
    const MAX_H = 720;
    const srcW = img.naturalWidth || MAX_W;
    const srcH = img.naturalHeight || MAX_H;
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
    ctx.drawImage(img, 0, 0, dstW, dstH);

    let dataUrl = canvas.toDataURL('image/webp', 0.8);
    if (!dataUrl.startsWith('data:image/webp')) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.8);
    }

    let quality = 0.72;
    while (dataUrl.length > 880_000 && quality >= 0.4) {
      dataUrl = canvas.toDataURL('image/jpeg', quality);
      quality -= 0.1;
    }

    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function fileToRawDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === 'string'
        ? resolve(reader.result)
        : reject(new Error(`Failed to read ${file.name}`));
    reader.onerror = () => reject(reader.error ?? new Error(`Read error on ${file.name}`));
    reader.readAsDataURL(file);
  });
}

// IndexedDB persistence for instant offline/iPad loading of Box 2 assets
function openBox2Db(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(BOX2_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      [STORE_REWARDS, STORE_COLLECTION_PAGES, STORE_CREATURES, STORE_BOOK_PAGES].forEach(
        (storeName) => {
          if (!db.objectStoreNames.contains(storeName)) {
            db.createObjectStore(storeName);
          }
        }
      );
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function putInStore<T>(storeName: string, key: string, value: T): Promise<void> {
  if (typeof window === 'undefined' || !window.indexedDB) return;
  try {
    const db = await openBox2Db();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    window.dispatchEvent(new Event(BOX2_EVENT));
  } catch {
    // Ignore IDB storage failures
  }
}

async function getAllFromStore<T>(storeName: string): Promise<Record<string, T>> {
  if (typeof window === 'undefined' || !window.indexedDB) return {};
  try {
    const db = await openBox2Db();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const out: Record<string, T> = {};
      const cursorReq = store.openCursor();
      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result;
        if (cursor) {
          out[String(cursor.key)] = cursor.value as T;
          cursor.continue();
        } else {
          resolve(out);
        }
      };
      cursorReq.onerror = () => reject(cursorReq.error);
    });
  } catch {
    return {};
  }
}

async function deleteFromStore(storeName: string, key: string): Promise<void> {
  if (typeof window === 'undefined' || !window.indexedDB) return;
  try {
    const db = await openBox2Db();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    window.dispatchEvent(new Event(BOX2_EVENT));
  } catch {
    // Ignore IDB storage failures
  }
}

export async function saveLocalBox2Reward(card: RewardCardDoc): Promise<void> {
  await putInStore(STORE_REWARDS, card.itemId, card);
}

export async function deleteLocalBox2Reward(itemId: string): Promise<void> {
  await deleteFromStore(STORE_REWARDS, itemId);
}

export async function saveLocalBox2CollectionPage(page: CollectionPageDoc): Promise<void> {
  await putInStore(STORE_COLLECTION_PAGES, `page_${page.pageNumber}`, page);
}

export async function deleteLocalBox2CollectionPage(storeKey: string): Promise<void> {
  await deleteFromStore(STORE_COLLECTION_PAGES, storeKey);
}

export async function saveLocalBox2Creature(creature: CreatureDossierDoc): Promise<void> {
  await putInStore(STORE_CREATURES, creature.slug, creature);
}

export async function deleteLocalBox2Creature(slug: string): Promise<void> {
  await deleteFromStore(STORE_CREATURES, slug);
}

export async function saveLocalBox2BookPage(page: BookPageDoc): Promise<void> {
  await putInStore(STORE_BOOK_PAGES, page.slotKey, page);
}

export async function deleteLocalBox2BookPage(slotKey: BookPageSlotKey): Promise<void> {
  await deleteFromStore(STORE_BOOK_PAGES, slotKey);
}

export async function loadAllLocalBox2(): Promise<Box2VaultState> {
  const [rewards, rawPages, rawCreatures, bookPages] = await Promise.all([
    getAllFromStore<RewardCardDoc>(STORE_REWARDS),
    getAllFromStore<CollectionPageDoc>(STORE_COLLECTION_PAGES),
    getAllFromStore<CreatureDossierDoc>(STORE_CREATURES),
    getAllFromStore<BookPageDoc>(STORE_BOOK_PAGES),
  ]);

  const collectionPages: Record<number, CollectionPageDoc> = {};
  for (const [storeKey, p] of Object.entries(rawPages)) {
    if (
      p &&
      typeof p.pageNumber === 'number' &&
      p.pageNumber >= 1 &&
      p.pageNumber <= 23 &&
      storeKey !== 'page_0' &&
      storeKey !== 'page_000'
    ) {
      collectionPages[p.pageNumber] = p;
    } else {
      void deleteFromStore(STORE_COLLECTION_PAGES, storeKey);
    }
  }

  const creatures: Record<string, CreatureDossierDoc> = {};
  for (const [slug, c] of Object.entries(rawCreatures)) {
    if (c && isValidCreatureEntry(c)) {
      creatures[slug] = c;
    } else {
      void deleteFromStore(STORE_CREATURES, slug);
    }
  }

  return {
    rewards,
    collectionPages,
    creatures,
    bookPages: bookPages as Partial<Record<BookPageSlotKey, BookPageDoc>>,
  };
}

export async function resetLocalBox2UnlockStates(): Promise<void> {
  const current = await loadAllLocalBox2();
  await Promise.all([
    ...Object.values(current.rewards).map((r) =>
      saveLocalBox2Reward({
        ...r,
        unlocked: false,
        unlockedAt: 0,
        queuedNextDrop: false,
      })
    ),
    ...Object.values(current.collectionPages).map((p) =>
      saveLocalBox2CollectionPage({
        ...p,
        unlocked: false,
        unlockedAt: 0,
      })
    ),
    ...Object.values(current.creatures).map((c) =>
      saveLocalBox2Creature({
        ...c,
        unlocked: false,
      })
    ),
  ]);
}

// Exact-filename 1-tap download helper (preserves sorting filenames on Windows/macOS/iPad Files)
export async function downloadCardWithExactFilename(
  dataUrl: string,
  fileName: string
): Promise<void> {
  try {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
  } catch {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
}

// Physical Stash & Tier-Aware Reward Roller:
// 1. Respects queuedNextDrop items first (sorted by itemId).
// 2. If >=1 unearned item in a tier is checked "In Physical Stash", random rolls in that tier ONLY pick from checked items.
// 3. When >=1 unearned item is checked across the stash, restricts random selection to tiers with checked items so Scott only receives physical toys his parent actually owns.
export function pickNextRewardsForCapsules(
  rewardsMap: Record<string, RewardCardDoc>,
  count: number,
  prioritizeUnownedToys = true,
  unlockedRewardIds?: string[]
): RewardCardDoc[] {
  const unlockedIdSet = new Set(unlockedRewardIds ?? []);
  const unearned = Object.values(rewardsMap)
    .filter((r) => !unlockedIdSet.has(r.itemId) && !r.unlocked && Boolean(r.dataUrl))
    .sort(sortRewardsNaturally);

  if (unearned.length === 0 || count <= 0) return [];

  const chosen: RewardCardDoc[] = [];
  const remaining = [...unearned];

  const RARITY_WEIGHTS: Record<RewardRarity, number> = {
    Common: 40,
    Rare: 24,
    'Ultra Rare': 12,
    'Super Rare': 8,
    Exclusive: 5,
    Iconic: 4,
    Luxury: 3,
    Legendary: 2,
    'Mini Minis': 2,
  };

  for (let i = 0; i < count && remaining.length > 0; i++) {
    // 1. Queued next drop takes top priority
    const queuedIdx = remaining.findIndex((r) => r.queuedNextDrop);
    if (queuedIdx !== -1) {
      const [picked] = remaining.splice(queuedIdx, 1);
      chosen.push(picked);
      continue;
    }

    // 2. When prioritizeUnownedToys is ON, draw first from items Scott does NOT already physically own
    const unownedCandidates = prioritizeUnownedToys
      ? remaining.filter((r) => !r.physicalCollected)
      : remaining;
    const basePool = unownedCandidates.length > 0 ? unownedCandidates : remaining;

    // 3. Group candidate pool by rarity tier
    const byTier = new Map<RewardRarity, RewardCardDoc[]>();
    basePool.forEach((r) => {
      const list = byTier.get(r.rarity) ?? [];
      list.push(r);
      byTier.set(r.rarity, list);
    });

    // Respect optional parent physical stash markings if present in the active pool
    const anyCheckedOverall = basePool.some((r) => r.inPhysicalStash);
    const eligibleTiers: Array<{ rarity: RewardRarity; items: RewardCardDoc[]; weight: number }> = [];

    byTier.forEach((items, rarity) => {
      const checkedInTier = items.filter((r) => r.inPhysicalStash);
      if (anyCheckedOverall && checkedInTier.length === 0) {
        return;
      }
      const pool = checkedInTier.length >= 1 ? checkedInTier : items;
      eligibleTiers.push({
        rarity,
        items: pool,
        weight: RARITY_WEIGHTS[rarity] ?? 10,
      });
    });

    const fallbackPool = eligibleTiers.length > 0
      ? eligibleTiers
      : [{ rarity: 'Common' as RewardRarity, items: basePool, weight: 1 }];

    const totalWeight = fallbackPool.reduce((acc, t) => acc + t.weight, 0);
    let roll = Math.random() * totalWeight;
    let selectedTier = fallbackPool[0];
    for (const tier of fallbackPool) {
      roll -= tier.weight;
      if (roll <= 0) {
        selectedTier = tier;
        break;
      }
    }

    const picked =
      selectedTier.items[Math.floor(Math.random() * selectedTier.items.length)] ?? basePool[0];
    const idxToRemove = remaining.findIndex((r) => r.itemId === picked.itemId);
    if (idxToRemove !== -1) {
      remaining.splice(idxToRemove, 1);
    }
    chosen.push(picked);
  }

  return chosen;
}

/**
 * Builds the canonical 119-item Foodie Mini Brands Series 2 checklist (#001 - #119)
 * merged with all uploaded RewardCardDoc cards (including any #120+ or custom card slugs).
 */
export function buildCanonical119Checklist(
  rewardsMap: Record<string, RewardCardDoc>
): RewardCardDoc[] {
  const byId = new Map<string, RewardCardDoc>();

  for (let n = 1; n <= 119; n++) {
    const itemId = String(n).padStart(3, '0');
    const existing = rewardsMap[itemId];
    if (existing) {
      byId.set(itemId, existing);
    } else {
      byId.set(itemId, {
        shipId: 'explorer_scott',
        itemId,
        pageNumber: Math.min(23, Math.max(1, Math.ceil(n / 6))),
        title: `Foodie Mini #${itemId}`,
        rarity: 'Common',
        fileName: `foodie_mini_${itemId}.jpg`,
        dataUrl: '',
        inPhysicalStash: false,
        physicalCollected: false,
        queuedNextDrop: false,
        unlocked: false,
        unlockedAt: 0,
      });
    }
  }

  Object.values(rewardsMap).forEach((card) => {
    if (!byId.has(card.itemId)) {
      byId.set(card.itemId, card);
    }
  });

  return Array.from(byId.values()).sort(sortRewardsNaturally);
}

export function getChecklistAsset(
  bookPages: Partial<Record<BookPageSlotKey, BookPageDoc>>
): BookPageDoc | null {
  return bookPages.checklist_pdf ?? bookPages.ledger_checklist ?? null;
}

/**
 * Auto-detects the uploaded Resonance Capsule Pod image across all Box 1 & Box 2 keys,
 * prioritizing `exact_capsule_master` first, then `capsule_pod` / legacy aliases.
 */
export function findCapsulePodAsset(
  box2: Box2VaultState,
  vaultAssets: Partial<Record<string, string>> = {},
  rawAssets: Partial<Record<string, string>> = {}
): { dataUrl: string; sourceKey: string; fileName?: string } | null {
  const exactMaster =
    rawAssets.exact_capsule_master ||
    vaultAssets.exact_capsule_master ||
    (box2.bookPages as Record<string, BookPageDoc | undefined>).exact_capsule_master?.dataUrl;
  if (exactMaster && typeof exactMaster === 'string' && !exactMaster.startsWith('data:application/pdf')) {
    return {
      dataUrl: exactMaster,
      sourceKey: 'exact_capsule_master',
      fileName: 'Resonance Capsule.jpg',
    };
  }

  const bookRecord = box2.bookPages as Record<string, BookPageDoc | undefined>;
  const explicitBookKeys = [
    'exact_capsule_master',
    'capsule_pod',
    'capsule_pod_image',
    'capsulePod',
    'resonance_capsule',
  ];

  for (const key of explicitBookKeys) {
    const doc = bookRecord[key];
    if (doc?.dataUrl && !doc.mimeType?.includes('pdf')) {
      return {
        dataUrl: doc.dataUrl,
        sourceKey: `box2.${key}`,
        fileName: doc.fileName,
      };
    }
  }

  for (const [key, doc] of Object.entries(bookRecord)) {
    if (
      key.toLowerCase().includes('capsule') &&
      doc?.dataUrl &&
      !doc.mimeType?.includes('pdf')
    ) {
      return {
        dataUrl: doc.dataUrl,
        sourceKey: `box2.${key}`,
        fileName: doc.fileName,
      };
    }
  }

  const checkStringMap = (
    map: Partial<Record<string, string>>,
    prefix: string
  ): { dataUrl: string; sourceKey: string } | null => {
    for (const key of explicitBookKeys) {
      const val = map[key];
      if (val && typeof val === 'string' && !val.startsWith('data:application/pdf')) {
        return { dataUrl: val, sourceKey: `${prefix}.${key}` };
      }
    }
    for (const [key, val] of Object.entries(map)) {
      if (
        !key.startsWith('backup:') &&
        !key.startsWith('meta:') &&
        key.toLowerCase().includes('capsule') &&
        val &&
        typeof val === 'string' &&
        !val.startsWith('data:application/pdf')
      ) {
        return { dataUrl: val, sourceKey: `${prefix}.${key}` };
      }
    }
    return null;
  };

  return (
    checkStringMap(vaultAssets, 'box1') ??
    checkStringMap(rawAssets, 'local') ??
    null
  );
}

