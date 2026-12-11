// Dedicated IndexedDB store ('horizon_comedy_clips') + 28-category multi-tag system,
// dash-separated ALL-CAPS multi-category parser (parseDashSeparatedClip),
// horizon_dash_rescan_v4 auto-migration + deduplication, cooldown, and volume state
// for Chief Engineer (2027) Comedy, Show, Movie & Meme Soundboard clips.

export type CanonicalComedyCategoryId =
  | 'Hygiene'
  | 'Brushing Teeth'
  | 'Shower'
  | 'Bathroom'
  | 'Toilet'
  | 'Health'
  | 'Exercise'
  | 'Food'
  | 'Sleep'
  | 'Emotions'
  | 'General Humor'
  | 'Questions'
  | 'Celebrations'
  | 'Spooky'
  | 'What not to do'
  | 'Surprise'
  | 'Time'
  | 'Chores'
  | 'Focus'
  | 'Keep Going'
  | 'Completion'
  | 'Weather'
  | 'Task Start'
  | 'Vocabulary'
  | 'Spelling'
  | 'Greetings'
  | 'Complements'
  | 'Salutations';

export type ComedyClipCategory = CanonicalComedyCategoryId | 'Unsorted';

export interface CanonicalComedyCategoryInfo {
  id: CanonicalComedyCategoryId;
  label: string;
}

export interface ComedyClipCategoryInfo {
  id: ComedyClipCategory;
  label: string;
}

export const CANONICAL_COMEDY_CATEGORIES: CanonicalComedyCategoryInfo[] = [
  { id: 'Hygiene', label: 'Hygiene' },
  { id: 'Brushing Teeth', label: 'Brushing Teeth' },
  { id: 'Shower', label: 'Shower' },
  { id: 'Bathroom', label: 'Bathroom' },
  { id: 'Toilet', label: 'Toilet' },
  { id: 'Health', label: 'Health' },
  { id: 'Exercise', label: 'Exercise' },
  { id: 'Food', label: 'Food' },
  { id: 'Sleep', label: 'Sleep' },
  { id: 'Emotions', label: 'Emotions' },
  { id: 'General Humor', label: 'General Humor' },
  { id: 'Questions', label: 'Questions' },
  { id: 'Celebrations', label: 'Celebrations' },
  { id: 'Spooky', label: 'Spooky' },
  { id: 'What not to do', label: 'What not to do' },
  { id: 'Surprise', label: 'Surprise' },
  { id: 'Time', label: 'Time' },
  { id: 'Chores', label: 'Chores' },
  { id: 'Focus', label: 'Focus' },
  { id: 'Keep Going', label: 'Keep Going' },
  { id: 'Completion', label: 'Completion' },
  { id: 'Weather', label: 'Weather' },
  { id: 'Task Start', label: 'Task Start' },
  { id: 'Vocabulary', label: 'Vocabulary' },
  { id: 'Spelling', label: 'Spelling' },
  { id: 'Greetings', label: 'Greetings' },
  { id: 'Complements', label: 'Complements' },
  { id: 'Salutations', label: 'Salutations' },
];

export const UNSORTED_CATEGORY_INFO: ComedyClipCategoryInfo = {
  id: 'Unsorted',
  label: 'Unsorted',
};

export const VALID_CANONICAL_CATEGORY_IDS = new Set<CanonicalComedyCategoryId>(
  CANONICAL_COMEDY_CATEGORIES.map((c) => c.id)
);

// Master 28-category segment regex table (multi-word/specific patterns first)
const DASH_CATEGORY_PATTERNS: Array<{
  category: CanonicalComedyCategoryId;
  regex: RegExp;
  tailRegex: RegExp;
  exactCaseInsensitive?: RegExp;
}> = [
  {
    category: 'Brushing Teeth',
    regex: /\b(BRUSHING\s+TEETH|BRUSH\s+TEETH|TEETH\s+BRUSHING|TOOTHBRUSHING)\b/,
    tailRegex: /(?:^|[^A-Za-z])(BRUSHING\s+TEETH|BRUSH\s+TEETH|TEETH\s+BRUSHING|TOOTHBRUSHING)$/,
  },
  {
    category: 'What not to do',
    regex: /\b(WHAT\s+NOT\s+TO\s+DO|NOT\s+TO\s+DO)\b/i,
    tailRegex: /(?:^|[^A-Za-z])(WHAT\s+NOT\s+TO\s+DO|NOT\s+TO\s+DO)$/,
    exactCaseInsensitive: /^\s*(WHAT\s+NOT\s+TO\s+DO|NOT\s+TO\s+DO)\s*$/i,
  },
  {
    category: 'General Humor',
    regex: /\b(GENERAL\s+HUMOR|GENERAL\s+HUMOUR|HUMOR|HUMOUR)\b/,
    tailRegex: /(?:^|[^A-Za-z])(GENERAL\s+HUMOR|GENERAL\s+HUMOUR|HUMOR|HUMOUR)$/,
  },
  {
    category: 'Keep Going',
    regex: /\b(KEEP\s+GOING|KEEPING\s+GOING)\b/,
    tailRegex: /(?:^|[^A-Za-z])(KEEP\s+GOING|KEEPING\s+GOING)$/,
  },
  {
    category: 'Task Start',
    regex: /\b(TASK\s+STARTS?|START\s+TASKS?)\b/,
    tailRegex: /(?:^|[^A-Za-z])(TASK\s+STARTS?|START\s+TASKS?)$/,
  },
  {
    category: 'Completion',
    regex: /\b(COMPLETIONS?|COMPLETED|TASK\s+COMPLETION)\b/,
    tailRegex: /(?:^|[^A-Za-z])(TASK\s+COMPLETION|COMPLETIONS?|COMPLETED)$/,
  },
  {
    category: 'Hygiene',
    regex: /\b(HYGIENES?|HYGENE|HYGEINE)\b/,
    tailRegex: /(?:^|[^A-Za-z])(HYGIENES?|HYGENE|HYGEINE)$/,
  },
  {
    category: 'Shower',
    regex: /\b(SHOWERS?|SHOWERING)\b/,
    tailRegex: /(?:^|[^A-Za-z])(SHOWERS?|SHOWERING)$/,
  },
  {
    category: 'Bathroom',
    regex: /\b(BATHROOMS?|RESTROOMS?)\b/,
    tailRegex: /(?:^|[^A-Za-z])(BATHROOMS?|RESTROOMS?)$/,
  },
  {
    category: 'Toilet',
    regex: /\b(TOILETS?|POTTY)\b/,
    tailRegex: /(?:^|[^A-Za-z])(TOILETS?|POTTY)$/,
  },
  {
    category: 'Health',
    regex: /\b(HEALTH|HEALTHY)\b/,
    tailRegex: /(?:^|[^A-Za-z])(HEALTHY|HEALTH)$/,
  },
  {
    category: 'Exercise',
    regex: /\b(EXERCISES?|EXCERCISE|EXERSISE|EXERCISING|WORKOUTS?)\b/,
    tailRegex: /(?:^|[^A-Za-z])(EXERCISES?|EXCERCISE|EXERSISE|EXERCISING|WORKOUTS?)$/,
  },
  {
    category: 'Food',
    regex: /\b(FOODS?|SNACKS?|EATING)\b/,
    tailRegex: /(?:^|[^A-Za-z])(FOODS?|SNACKS?|EATING)$/,
  },
  {
    category: 'Sleep',
    regex: /\b(SLEEP|SLEEPING|BEDTIME)\b/,
    tailRegex: /(?:^|[^A-Za-z])(SLEEPING|BEDTIME|SLEEP)$/,
  },
  {
    category: 'Emotions',
    regex: /\b(EMOTIONS?|EMOTIONAL|FEELINGS?)\b/,
    tailRegex: /(?:^|[^A-Za-z])(EMOTIONS?|EMOTIONAL|FEELINGS?)$/,
  },
  {
    category: 'Questions',
    regex: /\bQUESTIONS?\b/,
    tailRegex: /(?:^|[^A-Za-z])(QUESTIONS?)$/,
  },
  {
    category: 'Celebrations',
    regex: /\b(CELEBRATIONS?|CELEBRATE|CELBRATIONS?)\b/,
    tailRegex: /(?:^|[^A-Za-z])(CELEBRATIONS?|CELEBRATE|CELBRATIONS?)$/,
  },
  {
    category: 'Spooky',
    regex: /\b(SPOOKY|SCARY|CREEPY)\b/,
    tailRegex: /(?:^|[^A-Za-z])(SPOOKY|SCARY|CREEPY)$/,
  },
  {
    category: 'Surprise',
    regex: /\b(SURPRISES?|SUPRISES?|SURPRISED)\b/,
    tailRegex: /(?:^|[^A-Za-z])(SURPRISES?|SUPRISES?|SURPRISED)$/,
  },
  {
    category: 'Time',
    regex: /\b(TIME|TIMERS?|TIMING)\b/,
    tailRegex: /(?:^|[^A-Za-z])(TIMERS?|TIMING|TIME)$/,
  },
  {
    category: 'Chores',
    regex: /\bCHORES?\b/,
    tailRegex: /(?:^|[^A-Za-z])(CHORES?)$/,
  },
  {
    category: 'Focus',
    regex: /\b(FOCUS|FOCUSING)\b/,
    tailRegex: /(?:^|[^A-Za-z])(FOCUSING|FOCUS)$/,
  },
  {
    category: 'Weather',
    regex: /\bWEATHER\b/,
    tailRegex: /(?:^|[^A-Za-z])(WEATHER)$/,
  },
  {
    category: 'Vocabulary',
    regex: /\b(VOCABULARY|VOCAB)\b/,
    tailRegex: /(?:^|[^A-Za-z])(VOCABULARY|VOCAB)$/,
  },
  {
    category: 'Spelling',
    regex: /\b(SPELLING|SPELL)\b/,
    tailRegex: /(?:^|[^A-Za-z])(SPELLING|SPELL)$/,
  },
  {
    category: 'Greetings',
    regex: /\bGREETINGS?\b/,
    tailRegex: /(?:^|[^A-Za-z])(GREETINGS?)$/,
  },
  {
    category: 'Complements',
    regex: /\b(COMPLEMENTS?|COMPLIMENTS?|COMPIMENTS?)\b/,
    tailRegex: /(?:^|[^A-Za-z])(COMPLEMENTS?|COMPLIMENTS?|COMPIMENTS?)$/,
  },
  {
    category: 'Salutations',
    regex: /\bSALUTATIONS?\b/,
    tailRegex: /(?:^|[^A-Za-z])(SALUTATIONS?)$/,
  },
];

export function getComedyCategoryLabel(category: ComedyClipCategory): string {
  return category || 'Unsorted';
}

export interface ComedyClipMeta {
  id: string;
  title: string;
  originalFilename: string;
  fileName: string;
  mimeType: string;
  sourceTitle: string;
  performer: string;
  exactQuoteOrSound: string;
  categories: ComedyClipCategory[];
  sizeBytes: number;
  createdAt: number;
}

export interface ComedyClipRecord extends ComedyClipMeta {
  blob: Blob;
}

const COMEDY_CLIPS_DB_NAME = 'horizon_comedy_clips';
const COMEDY_CLIPS_STORE_NAME = 'horizon_comedy_clips';
const LEGACY_COMEDY_CLIPS_DB_NAME = 'comedy_clips';
const CLIPS_RESET_V2_KEY = 'horizon_clips_reset_v2';
const DASH_RESCAN_V4_KEY = 'horizon_dash_rescan_v4';
const COMEDY_CLIP_VOLUME_KEY = 'horizon_comedy_clip_volume';
const RECENT_COMEDY_CLIPS_KEY = 'horizon_recent_comedy_clips';
const MAX_RECENT_COOLDOWN = 20;

let resetV2Promise: Promise<void> | null = null;
let dashRescanV4Promise: Promise<void> | null = null;

function clearObjectStoresIfPresent(dbName: string, storeNames: string[]): Promise<void> {
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(dbName);
      req.onupgradeneeded = () => {
        if (
          dbName === COMEDY_CLIPS_DB_NAME &&
          !req.result.objectStoreNames.contains(COMEDY_CLIPS_STORE_NAME)
        ) {
          req.result.createObjectStore(COMEDY_CLIPS_STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        const present = storeNames.filter((name) => db.objectStoreNames.contains(name));
        if (present.length === 0) {
          db.close();
          resolve();
          return;
        }
        try {
          const tx = db.transaction(present, 'readwrite');
          for (const storeName of present) {
            tx.objectStore(storeName).clear();
          }
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onerror = () => {
            db.close();
            resolve();
          };
        } catch {
          db.close();
          resolve();
        }
      };
      req.onerror = () => resolve();
      req.onblocked = () => resolve();
    } catch {
      resolve();
    }
  });
}

function deleteLegacyDatabaseSafe(dbName: string): Promise<void> {
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.deleteDatabase(dbName);
      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
      req.onblocked = () => resolve();
    } catch {
      resolve();
    }
  });
}

export function ensureClipsResetV2(): Promise<void> {
  if (typeof window === 'undefined' || !window.indexedDB) {
    return Promise.resolve();
  }
  try {
    if (window.localStorage.getItem(CLIPS_RESET_V2_KEY) === 'done') {
      return Promise.resolve();
    }
  } catch {
    // Continue reset check if localStorage threw
  }

  if (resetV2Promise) return resetV2Promise;

  resetV2Promise = (async () => {
    await clearObjectStoresIfPresent(COMEDY_CLIPS_DB_NAME, [
      COMEDY_CLIPS_STORE_NAME,
      LEGACY_COMEDY_CLIPS_DB_NAME,
    ]);
    await clearObjectStoresIfPresent(LEGACY_COMEDY_CLIPS_DB_NAME, [
      LEGACY_COMEDY_CLIPS_DB_NAME,
      COMEDY_CLIPS_STORE_NAME,
    ]);
    await deleteLegacyDatabaseSafe(LEGACY_COMEDY_CLIPS_DB_NAME);

    try {
      window.localStorage.removeItem(RECENT_COMEDY_CLIPS_KEY);
      window.localStorage.setItem(CLIPS_RESET_V2_KEY, 'done');
    } catch {
      // Ignore storage error
    }
  })();

  return resetV2Promise;
}

if (typeof window !== 'undefined') {
  void ensureClipsResetV2();
}

async function openComedyClipsDb(): Promise<IDBDatabase> {
  await ensureClipsResetV2();
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(COMEDY_CLIPS_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(COMEDY_CLIPS_STORE_NAME)) {
        db.createObjectStore(COMEDY_CLIPS_STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function slugifyClipId(fileName: string): string {
  const withoutExt = fileName
    .replace(/\.(mp3|wav|m4a|ogg|aac|flac|webm|mp4|mpeg)+$/gi, '')
    .replace(/\.[^.]+$/, '');
  const slug = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return slug || `comedy_clip_${Date.now()}`;
}

function cleanSegmentText(raw: string): string {
  return raw.replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
}

export interface ParsedClipFilename {
  originalFilename: string;
  sourceTitle: string;
  performer: string;
  exactQuoteOrSound: string;
  displayTitle: string;
  categories: ComedyClipCategory[];
}

export function parseDashSeparatedClip(rawFileName: string): ParsedClipFilename {
  const originalFilename = rawFileName;

  // 1-2. Strip audio extensions and OS copy suffixes
  let cleaned = rawFileName.trim();
  for (let i = 0; i < 3; i += 1) {
    cleaned = cleaned
      .replace(/\.(mp3|wav|m4a|ogg|aac|flac|webm|mp4|mpeg)+$/gi, '')
      .replace(/\s*(\(\d+\)|-\s*Copy)\s*$/gi, '')
      .trim();
  }

  if (!cleaned) {
    return {
      originalFilename,
      sourceTitle: 'Sound Clip',
      performer: '',
      exactQuoteOrSound: 'sound effect',
      displayTitle: 'Sound Clip',
      categories: ['Unsorted'],
    };
  }

  // 3. Split the cleaned filename on dashes into segments
  const segments = cleaned
    .split(/\s*[-–—]\s*/)
    .map((s) => s.trim())
    .filter(Boolean);

  const matchedCategories: CanonicalComedyCategoryId[] = [];
  const metaSegments: string[] = [];

  // 4-5. Check EVERY segment against all 28 canonical category patterns
  for (const rawSeg of segments) {
    const segForMatch = rawSeg.replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
    const hasLowercase = /[a-z]/.test(segForMatch);

    const segMatches: CanonicalComedyCategoryId[] = [];
    for (const entry of DASH_CATEGORY_PATTERNS) {
      if (entry.exactCaseInsensitive) {
        if (!hasLowercase && entry.regex.test(segForMatch)) {
          segMatches.push(entry.category);
        } else if (entry.exactCaseInsensitive.test(segForMatch)) {
          segMatches.push(entry.category);
        }
      } else if (!hasLowercase && entry.regex.test(segForMatch)) {
        segMatches.push(entry.category);
      }
    }

    if (segMatches.length > 0) {
      for (const cat of segMatches) {
        if (!matchedCategories.includes(cat)) {
          matchedCategories.push(cat);
        }
      }
    } else {
      metaSegments.push(cleanSegmentText(rawSeg));
    }
  }

  // Check final non-category segment for space-separated ALL-CAPS categories at end of quote
  if (metaSegments.length > 0) {
    let lastWorking = metaSegments[metaSegments.length - 1];
    const tailCategoriesRightToLeft: CanonicalComedyCategoryId[] = [];

    while (lastWorking.length > 0) {
      lastWorking = lastWorking.replace(/[\s,&/|+.]+$/, '').trim();
      if (!lastWorking) break;

      let matchedPhraseLen = 0;
      let matchedCat: CanonicalComedyCategoryId | null = null;

      for (const entry of DASH_CATEGORY_PATTERNS) {
        const m = lastWorking.match(entry.tailRegex);
        if (m && m[1]) {
          matchedPhraseLen = m[1].length;
          matchedCat = entry.category;
          break;
        }
      }

      if (!matchedCat || matchedPhraseLen === 0) {
        break;
      }

      tailCategoriesRightToLeft.push(matchedCat);
      lastWorking = lastWorking.slice(0, lastWorking.length - matchedPhraseLen);
    }

    if (tailCategoriesRightToLeft.length > 0) {
      for (const cat of tailCategoriesRightToLeft.reverse()) {
        if (!matchedCategories.includes(cat)) {
          matchedCategories.push(cat);
        }
      }
      const trimmedLast = lastWorking.replace(/[\s,&/|+.]+$/, '').trim();
      if (trimmedLast) {
        metaSegments[metaSegments.length - 1] = trimmedLast;
      } else {
        metaSegments.pop();
      }
    }
  }

  // 6. Extract sourceTitle, performer, exactQuoteOrSound from remaining non-category segments
  const sourceTitle = metaSegments[0] || 'Sound Clip';
  const performer = metaSegments.length >= 3 ? metaSegments[1] : '';
  const exactQuoteOrSound =
    metaSegments.length >= 3
      ? metaSegments.slice(2).join(' - ')
      : metaSegments[1] || metaSegments[0] || '';
  const displayTitle = performer ? `${sourceTitle} - ${performer}` : sourceTitle;

  // 7. Deduplicate or fallback to ['Unsorted']
  const categories: ComedyClipCategory[] =
    matchedCategories.length > 0 ? Array.from(new Set(matchedCategories)) : ['Unsorted'];

  return {
    originalFilename,
    sourceTitle,
    performer,
    exactQuoteOrSound,
    displayTitle,
    categories,
  };
}

export const parseClipFilename = parseDashSeparatedClip;
export const parseComedyClipFileName = parseDashSeparatedClip;

export function normalizeSingleCategory(raw: unknown): CanonicalComedyCategoryId | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned || cleaned.toUpperCase() === 'UNSORTED') return null;

  for (const cat of CANONICAL_COMEDY_CATEGORIES) {
    if (cat.id.toUpperCase() === cleaned.toUpperCase()) {
      return cat.id;
    }
  }

  const upper = cleaned.toUpperCase();
  for (const entry of DASH_CATEGORY_PATTERNS) {
    if (entry.regex.test(upper)) {
      return entry.category;
    }
  }
  return null;
}

export function normalizeCategoriesList(rawCategories: unknown): ComedyClipCategory[] {
  if (!Array.isArray(rawCategories)) return ['Unsorted'];
  const valid: CanonicalComedyCategoryId[] = [];
  for (const item of rawCategories) {
    const mapped = normalizeSingleCategory(item);
    if (mapped && !valid.includes(mapped)) {
      valid.push(mapped);
    }
  }
  return valid.length > 0 ? valid : ['Unsorted'];
}

function arraysEqual(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

export async function runDashRescanV4Migration(): Promise<void> {
  if (typeof window === 'undefined' || !window.indexedDB) return;
  try {
    if (window.localStorage.getItem(DASH_RESCAN_V4_KEY) === 'done') {
      return;
    }
  } catch {
    // Continue if localStorage read throws
  }

  if (dashRescanV4Promise) return dashRescanV4Promise;

  dashRescanV4Promise = (async () => {
    try {
      const db = await openComedyClipsDb();
      const rawItems = await new Promise<Array<Record<string, unknown>>>((resolve) => {
        const tx = db.transaction(COMEDY_CLIPS_STORE_NAME, 'readonly');
        const req = tx.objectStore(COMEDY_CLIPS_STORE_NAME).getAll();
        req.onsuccess = () =>
          resolve((req.result as Array<Record<string, unknown>> | undefined) ?? []);
        req.onerror = () => resolve([]);
      });

      const updatedRecords: ComedyClipRecord[] = [];

      for (const raw of rawItems) {
        if (!raw || typeof raw.id !== 'string' || !raw.id) continue;
        const origFilename =
          (typeof raw.originalFilename === 'string' && raw.originalFilename.trim()) ||
          (typeof raw.fileName === 'string' && raw.fileName.trim()) ||
          (typeof raw.name === 'string' && raw.name.trim()) ||
          (typeof raw.title === 'string' && raw.title.trim()) ||
          raw.id;

        const hasDash = /[-–—]/.test(origFilename);
        const parsed = parseDashSeparatedClip(origFilename);
        const existingNormalized = normalizeCategoriesList(raw.categories).filter(
          (c): c is CanonicalComedyCategoryId => c !== 'Unsorted'
        );

        let nextCategories: ComedyClipCategory[];
        if (hasDash) {
          const parsedReal = parsed.categories.filter(
            (c): c is CanonicalComedyCategoryId => c !== 'Unsorted'
          );
          const merged = Array.from(new Set([...parsedReal, ...existingNormalized]));
          nextCategories = merged.length > 0 ? merged : ['Unsorted'];
        } else {
          nextCategories = existingNormalized.length > 0 ? existingNormalized : parsed.categories;
        }

        const cleanRec: ComedyClipRecord = {
          id: raw.id,
          title: parsed.displayTitle,
          originalFilename: origFilename,
          fileName: origFilename,
          mimeType:
            typeof raw.mimeType === 'string' && raw.mimeType.trim()
              ? raw.mimeType
              : 'audio/mpeg',
          sourceTitle: parsed.sourceTitle,
          performer: parsed.performer,
          exactQuoteOrSound: parsed.exactQuoteOrSound,
          categories: nextCategories,
          sizeBytes: typeof raw.sizeBytes === 'number' ? raw.sizeBytes : 0,
          createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
          blob: raw.blob as Blob,
        };
        updatedRecords.push(cleanRec);
      }

      if (updatedRecords.length > 0) {
        await new Promise<void>((resolve) => {
          try {
            const tx = db.transaction(COMEDY_CLIPS_STORE_NAME, 'readwrite');
            const store = tx.objectStore(COMEDY_CLIPS_STORE_NAME);
            for (const rec of updatedRecords) {
              store.put(rec);
            }
            tx.oncomplete = () => resolve();
            tx.onerror = () => resolve();
          } catch {
            resolve();
          }
        });
      }

      try {
        window.localStorage.setItem(DASH_RESCAN_V4_KEY, 'done');
      } catch {
        // Ignore storage error
      }
    } catch {
      // Ignore migration error
    }
  })();

  return dashRescanV4Promise;
}

export async function listComedyClips(): Promise<ComedyClipRecord[]> {
  if (typeof window === 'undefined' || !window.indexedDB) return [];
  try {
    await runDashRescanV4Migration();
    const db = await openComedyClipsDb();
    const rawItems = await new Promise<Array<Record<string, unknown>>>((resolve) => {
      const tx = db.transaction(COMEDY_CLIPS_STORE_NAME, 'readonly');
      const req = tx.objectStore(COMEDY_CLIPS_STORE_NAME).getAll();
      req.onsuccess = () =>
        resolve((req.result as Array<Record<string, unknown>> | undefined) ?? []);
      req.onerror = () => resolve([]);
    });

    const normalized: ComedyClipRecord[] = [];
    const recordsToPersist: ComedyClipRecord[] = [];

    for (const raw of rawItems) {
      if (!raw || typeof raw.id !== 'string' || !raw.id) continue;

      const origFilename =
        (typeof raw.originalFilename === 'string' && raw.originalFilename.trim()) ||
        (typeof raw.fileName === 'string' && raw.fileName.trim()) ||
        (typeof raw.name === 'string' && raw.name.trim()) ||
        (typeof raw.title === 'string' && raw.title.trim()) ||
        raw.id;

      const parsed = parseDashSeparatedClip(origFilename);

      const finalCategories = Array.isArray(raw.categories)
        ? normalizeCategoriesList(raw.categories)
        : parsed.categories;

      const sourceTitle =
        typeof raw.sourceTitle === 'string' && raw.sourceTitle.trim()
          ? raw.sourceTitle.trim()
          : parsed.sourceTitle;
      const performer = typeof raw.performer === 'string' ? raw.performer : parsed.performer;
      const exactQuoteOrSound =
        typeof raw.exactQuoteOrSound === 'string' && raw.exactQuoteOrSound.trim()
          ? raw.exactQuoteOrSound.trim()
          : parsed.exactQuoteOrSound;
      const title =
        typeof raw.title === 'string' && raw.title.trim()
          ? raw.title.trim()
          : performer
            ? `${sourceTitle} - ${performer}`
            : sourceTitle;

      const cleanRecord: ComedyClipRecord = {
        id: raw.id,
        title,
        originalFilename: origFilename,
        fileName: origFilename,
        mimeType:
          typeof raw.mimeType === 'string' && raw.mimeType.trim()
            ? raw.mimeType
            : 'audio/mpeg',
        sourceTitle,
        performer,
        exactQuoteOrSound,
        categories: finalCategories,
        sizeBytes: typeof raw.sizeBytes === 'number' ? raw.sizeBytes : 0,
        createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
        blob: raw.blob as Blob,
      };

      const rawCategoriesArr = Array.isArray(raw.categories)
        ? raw.categories.map((v) => String(v))
        : [];
      const needsCleanWrite =
        'category' in raw ||
        raw.originalFilename !== origFilename ||
        raw.fileName !== origFilename ||
        !Array.isArray(raw.categories) ||
        !arraysEqual(rawCategoriesArr, finalCategories);

      if (needsCleanWrite) {
        recordsToPersist.push(cleanRecord);
      }

      normalized.push(cleanRecord);
    }

    if (recordsToPersist.length > 0) {
      await new Promise<void>((resolve) => {
        try {
          const tx = db.transaction(COMEDY_CLIPS_STORE_NAME, 'readwrite');
          const store = tx.objectStore(COMEDY_CLIPS_STORE_NAME);
          for (const rec of recordsToPersist) {
            store.put(rec);
          }
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
    }

    normalized.sort((a, b) => a.createdAt - b.createdAt || a.title.localeCompare(b.title));
    return normalized;
  } catch {
    return [];
  }
}

const CLOUD_COMEDY_URLS_STORAGE_KEY = 'horizon_cloud_comedy_urls_v1';

export interface CloudComedyClipEntry {
  url: string;
  meta: ComedyClipMeta;
}

function readPersistedCloudComedyMap(): Record<string, CloudComedyClipEntry> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(CLOUD_COMEDY_URLS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, CloudComedyClipEntry>)
      : {};
  } catch {
    return {};
  }
}

let cloudComedyClipMap: Record<string, CloudComedyClipEntry> = readPersistedCloudComedyMap();

export function registerCloudComedyClipEntries(
  incoming: Record<string, CloudComedyClipEntry>
): void {
  const next: Record<string, CloudComedyClipEntry> = { ...cloudComedyClipMap };
  let changed = false;
  Object.entries(incoming).forEach(([clipId, entry]) => {
    if (!entry || typeof entry.url !== 'string' || !entry.url.trim() || !entry.meta) return;
    const prev = next[clipId];
    if (!prev || prev.url !== entry.url) {
      next[clipId] = entry;
      changed = true;
    }
  });
  if (!changed) return;
  cloudComedyClipMap = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CLOUD_COMEDY_URLS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage write error
    }
  }
}

export function getCloudComedyClipEntry(clipId: string): CloudComedyClipEntry | null {
  return cloudComedyClipMap[clipId] ?? null;
}

export async function listComedyClipMeta(): Promise<ComedyClipMeta[]> {
  const records = await listComedyClips();
  const localMetas = records.map(({ blob: _blob, ...meta }) => meta);
  const seenIds = new Set(localMetas.map((m) => m.id));
  const merged = [...localMetas];
  Object.values(cloudComedyClipMap).forEach((entry) => {
    if (entry?.meta?.id && !seenIds.has(entry.meta.id)) {
      seenIds.add(entry.meta.id);
      merged.push(entry.meta);
    }
  });
  merged.sort((a, b) => a.createdAt - b.createdAt || a.title.localeCompare(b.title));
  return merged;
}

export async function saveComedyClipsBatch(files: FileList | File[]): Promise<ComedyClipMeta[]> {
  if (typeof window === 'undefined' || !window.indexedDB) return [];
  const fileArray = Array.from(files).filter((f) => {
    if (f.type.startsWith('audio/')) return true;
    return /\.(mp3|wav|ogg|m4a|aac|flac|webm|mp4|mpeg)$/i.test(f.name);
  });
  if (fileArray.length === 0) return listComedyClipMeta();

  const existing = await listComedyClipMeta();
  const existingByFilename = new Map<string, ComedyClipMeta>();
  const usedIds = new Set<string>();
  for (const item of existing) {
    usedIds.add(item.id);
    const key = (item.originalFilename || item.fileName || '').trim();
    if (key) {
      existingByFilename.set(key, item);
    }
  }

  // Deduplicate files dropped in the same batch by exact file.name
  const dedupedBatchMap = new Map<string, File>();
  for (const file of fileArray) {
    dedupedBatchMap.set(file.name, file);
  }
  const uniqueFiles = Array.from(dedupedBatchMap.values());

  const newRecords: ComedyClipRecord[] = [];
  const now = Date.now();

  uniqueFiles.forEach((file, idx) => {
    const matchedExisting = existingByFilename.get(file.name);
    let recordId: string;
    if (matchedExisting) {
      recordId = matchedExisting.id;
    } else {
      const baseId = slugifyClipId(file.name);
      let candidateId = baseId;
      let suffix = 2;
      while (usedIds.has(candidateId)) {
        candidateId = `${baseId}_${suffix}`;
        suffix += 1;
      }
      usedIds.add(candidateId);
      recordId = candidateId;
    }

    const parsed = parseDashSeparatedClip(file.name);

    newRecords.push({
      id: recordId,
      title: parsed.displayTitle,
      originalFilename: file.name,
      fileName: file.name,
      mimeType: file.type || 'audio/mpeg',
      sourceTitle: parsed.sourceTitle,
      performer: parsed.performer,
      exactQuoteOrSound: parsed.exactQuoteOrSound,
      categories: parsed.categories,
      sizeBytes: file.size,
      createdAt: matchedExisting ? matchedExisting.createdAt : now + idx,
      blob: file,
    });
  });

  const db = await openComedyClipsDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(COMEDY_CLIPS_STORE_NAME, 'readwrite');
    const store = tx.objectStore(COMEDY_CLIPS_STORE_NAME);
    for (const rec of newRecords) {
      store.put(rec);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  return listComedyClipMeta();
}

export async function upsertCloudHydratedComedyClip(record: ComedyClipRecord): Promise<void> {
  if (typeof window === 'undefined' || !window.indexedDB) return;
  const db = await openComedyClipsDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(COMEDY_CLIPS_STORE_NAME, 'readwrite');
    tx.objectStore(COMEDY_CLIPS_STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function updateComedyClipMeta(
  id: string,
  patch: Partial<
    Pick<
      ComedyClipMeta,
      'title' | 'sourceTitle' | 'performer' | 'exactQuoteOrSound' | 'categories'
    >
  >
): Promise<void> {
  if (typeof window === 'undefined' || !window.indexedDB) return;
  const db = await openComedyClipsDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(COMEDY_CLIPS_STORE_NAME, 'readwrite');
    const store = tx.objectStore(COMEDY_CLIPS_STORE_NAME);
    const getReq = store.get(id);
    getReq.onsuccess = () => {
      const existing = getReq.result as Record<string, unknown> | undefined;
      if (existing) {
        const cleanExisting: Record<string, unknown> = { ...existing };
        delete cleanExisting.category;
        const nextCategories = patch.categories
          ? normalizeCategoriesList(patch.categories)
          : normalizeCategoriesList(existing.categories);
        const origName =
          (typeof existing.originalFilename === 'string' && existing.originalFilename) ||
          (typeof existing.fileName === 'string' && existing.fileName) ||
          id;
        store.put({
          ...cleanExisting,
          ...patch,
          originalFilename: origName,
          fileName: origName,
          categories: nextCategories,
        });
      }
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteComedyClip(id: string): Promise<void> {
  if (typeof window === 'undefined' || !window.indexedDB) return;
  const db = await openComedyClipsDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(COMEDY_CLIPS_STORE_NAME, 'readwrite');
    tx.objectStore(COMEDY_CLIPS_STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function clearAllComedyClips(): Promise<void> {
  stopComedyClipAudio();
  if (typeof window === 'undefined' || !window.indexedDB) return;
  const db = await openComedyClipsDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(COMEDY_CLIPS_STORE_NAME, 'readwrite');
    tx.objectStore(COMEDY_CLIPS_STORE_NAME).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  try {
    window.localStorage.removeItem(RECENT_COMEDY_CLIPS_KEY);
  } catch {
    // Ignore storage error
  }
}

export function getComedyClipVolume(): number {
  if (typeof window === 'undefined') return 0.85;
  try {
    const raw = window.localStorage.getItem(COMEDY_CLIP_VOLUME_KEY);
    if (raw === null) return 0.85;
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) {
      return Math.max(0, Math.min(1, parsed));
    }
  } catch {
    // Ignore storage error
  }
  return 0.85;
}

export function setComedyClipVolume(volume: number): number {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(volume) ? volume : 0.85));
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(COMEDY_CLIP_VOLUME_KEY, String(clamped));
    } catch {
      // Ignore storage error
    }
  }
  return clamped;
}

export function getRecentComedyClipIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECENT_COMEDY_CLIPS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return parsed.filter((x): x is string => typeof x === 'string').slice(-MAX_RECENT_COOLDOWN);
    }
  } catch {
    // Ignore parse error
  }
  return [];
}

export function recordPlayedComedyClip(clipId: string): string[] {
  const prev = getRecentComedyClipIds().filter((id) => id !== clipId);
  const next = [...prev, clipId].slice(-MAX_RECENT_COOLDOWN);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(RECENT_COMEDY_CLIPS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage write error
    }
  }
  return next;
}

let activeClipAudio: HTMLAudioElement | null = null;
let activeClipObjectUrl: string | null = null;
let activeClipDone: (() => void) | null = null;

export function stopComedyClipAudio(): void {
  void import('./soundEngine').then(({ soundEngine }) => {
    soundEngine.stopActiveClipBuffer();
  });
  if (activeClipAudio) {
    const audio = activeClipAudio;
    activeClipAudio = null;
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
  if (activeClipObjectUrl) {
    try {
      URL.revokeObjectURL(activeClipObjectUrl);
    } catch {
      // Ignore revoke error
    }
    activeClipObjectUrl = null;
  }
  if (activeClipDone) {
    const done = activeClipDone;
    activeClipDone = null;
    done();
  }
}

export async function playComedyClipById(
  clipId: string,
  opts?: { volumeOverride?: number }
): Promise<boolean> {
  if (typeof window === 'undefined' || typeof Audio === 'undefined' || !window.indexedDB) {
    return false;
  }

  let record: ComedyClipRecord | null = null;
  try {
    const db = await openComedyClipsDb();
    record = await new Promise<ComedyClipRecord | null>((resolve) => {
      const tx = db.transaction(COMEDY_CLIPS_STORE_NAME, 'readonly');
      const req = tx.objectStore(COMEDY_CLIPS_STORE_NAME).get(clipId);
      req.onsuccess = () => resolve((req.result as ComedyClipRecord | undefined) ?? null);
      req.onerror = () => resolve(null);
    });
  } catch {
    record = null;
  }

  let streamUrl: string | null = null;
  let isBlobObjectUrl = false;

  if (record && record.blob instanceof Blob) {
    streamUrl = URL.createObjectURL(record.blob);
    isBlobObjectUrl = true;
  } else {
    const cloudEntry = getCloudComedyClipEntry(clipId);
    if (cloudEntry?.url) {
      streamUrl = cloudEntry.url;
    } else {
      try {
        const { ensureCloudComedyClipHydrated } = await import('../services/cloudAssetVault');
        const hydrated = await ensureCloudComedyClipHydrated(clipId);
        if (hydrated && hydrated.blob instanceof Blob) {
          record = hydrated;
          streamUrl = URL.createObjectURL(hydrated.blob);
          isBlobObjectUrl = true;
        }
      } catch {
        // Non-fatal cloud lookup fallback
      }
    }
  }

  if (!streamUrl) {
    return false;
  }

  stopComedyClipAudio();

  const objectUrl = streamUrl;
  const volume = opts?.volumeOverride ?? getComedyClipVolume();

  return new Promise<boolean>((resolve) => {
    let settled = false;
    const audio = new Audio(objectUrl);
    audio.volume = Math.max(0, Math.min(1, volume));
    audio.playbackRate = 1.0;

    const cleanup = (played: boolean) => {
      if (settled) return;
      settled = true;
      audio.onended = null;
      audio.onerror = null;
      if (activeClipAudio === audio) {
        activeClipAudio = null;
      }
      if (activeClipObjectUrl === objectUrl) {
        if (isBlobObjectUrl) {
          try {
            URL.revokeObjectURL(objectUrl);
          } catch {
            // Ignore revoke error
          }
        }
        activeClipObjectUrl = null;
      }
      if (activeClipDone === onInterrupted) {
        activeClipDone = null;
      }
      resolve(played);
    };

    const onInterrupted = () => cleanup(true);

    audio.onended = () => cleanup(true);
    audio.onerror = () => cleanup(false);

    activeClipAudio = audio;
    activeClipObjectUrl = isBlobObjectUrl ? objectUrl : null;
    activeClipDone = onInterrupted;

    audio.play().catch(() => {
      if (record && record.blob instanceof Blob) {
        void import('./soundEngine')
          .then(({ soundEngine }) => soundEngine.playEncodedAudioBlob(record.blob, volume))
          .then((playedViaCtx) => cleanup(playedViaCtx))
          .catch(() => cleanup(false));
      } else {
        cleanup(false);
      }
    });
  });
}
