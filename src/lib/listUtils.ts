import type {
  HorizonListItem,
  HorizonListOperation,
  HorizonUserList,
  SectorId,
  ZoneKey,
} from '../types/horizon';

export const USER_LISTS_LOCAL_KEY = 'ss_horizon_user_lists_v1';

export interface BuiltInListDefinition {
  id: string;
  title: string;
  sectorId: SectorId;
  visibleSectorIds?: SectorId[];
  subtitle: string;
  placeholder: string;
}

export const BUILT_IN_LIST_DEFS: BuiltInListDefinition[] = [
  {
    id: 'command_todo',
    title: 'Command To-Do & Planning List',
    sectorId: 'horizon',
    subtitle: 'Daily/weekly to-dos, schedule items, and reminders',
    placeholder: 'Add a to-do, appointment, or reminder...',
  },
  {
    id: 'homework_list',
    title: 'Homework List',
    sectorId: 'crystalReef',
    visibleSectorIds: ['crystalReef', 'horizon', 'liminalLabyrinth'],
    subtitle:
      'Spanish modules, school assignments & ACT 24/CLT 82 prep homework (synced across Crystal Reef, Bridge & Liminal)',
    placeholder: 'Add homework, FLVS module, or ACT/CLT assignment...',
  },
  {
    id: 'shopping_list',
    title: 'Supply & Grocery Shopping List',
    sectorId: 'verdantShoals',
    subtitle: 'Snacks, meal ingredients, toothpaste, CeraVe, sunscreen, deodorant, vitamins',
    placeholder: 'Add groceries, snacks, or suit supplies...',
  },
  {
    id: 'meal_ideas',
    title: 'Meal & Snack Ideas',
    sectorId: 'verdantShoals',
    subtitle: 'Healthy meals, high-protein breakfasts, and quick fuel snacks',
    placeholder: 'Add a meal or healthy snack idea...',
  },
  {
    id: 'academic_todo',
    title: 'Academic & Study To-Do List',
    sectorId: 'crystalReef',
    subtitle: 'FLVS Spanish modules, ACT 24/CLT 82 prep targets, and books to read',
    placeholder: 'Add an assignment, quiz, or book to read...',
  },
  {
    id: 'shipyard_chores',
    title: 'Ship Maintenance & Chore List',
    sectorId: 'shipyardSector',
    subtitle: 'Laundry, dishes, vacuuming, and bedroom/bathroom tidy',
    placeholder: 'Add a maintenance chore or room task...',
  },
  {
    id: 'friend_sonar',
    title: 'Friend Sonar Ping List',
    sectorId: 'tidecallersSanctum',
    subtitle: 'Friends to text, call, or make weekend plans with',
    placeholder: 'Add a friend to text, call, or plan with...',
  },
];

export function createDefaultBuiltInLists(): HorizonUserList[] {
  return BUILT_IN_LIST_DEFS.map((def) => ({
    id: def.id,
    title: def.title,
    sectorId: def.sectorId,
    isBuiltIn: true,
    items: [],
    updatedAt: 0,
  }));
}

export function makeListItemId(): string {
  return `li_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function makeCustomListId(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 32);
  return `custom_${slug || 'list'}_${Date.now().toString(36)}`;
}

export function ensureBuiltInLists(rawLists?: HorizonUserList[]): HorizonUserList[] {
  const incoming = Array.isArray(rawLists) ? rawLists : [];
  const byId = new Map<string, HorizonUserList>();

  incoming.forEach((list) => {
    if (list && typeof list.id === 'string' && list.id.trim()) {
      byId.set(list.id, {
        id: list.id.slice(0, 80),
        title: (list.title || 'Custom List').slice(0, 100),
        sectorId: list.sectorId || 'custom',
        isBuiltIn: Boolean(list.isBuiltIn),
        items: Array.isArray(list.items)
          ? list.items
              .filter((it) => it && typeof it.text === 'string' && it.text.trim())
              .slice(0, 150)
              .map((it) => ({
                id: typeof it.id === 'string' && it.id ? it.id.slice(0, 64) : makeListItemId(),
                text: it.text.trim().slice(0, 180),
                completed: Boolean(it.completed),
                createdAt:
                  typeof it.createdAt === 'number' && Number.isFinite(it.createdAt)
                    ? it.createdAt
                    : Date.now(),
                completedAt:
                  typeof it.completedAt === 'number' && Number.isFinite(it.completedAt)
                    ? it.completedAt
                    : undefined,
                rewardedTelemetry: Boolean(it.rewardedTelemetry),
                ...(typeof it.subjectTag === 'string' && it.subjectTag.trim()
                  ? { subjectTag: it.subjectTag.trim().slice(0, 40) }
                  : {}),
                ...(typeof it.dueDate === 'string' && it.dueDate.trim()
                  ? { dueDate: it.dueDate.trim().slice(0, 30) }
                  : {}),
              }))
          : [],
        updatedAt:
          typeof list.updatedAt === 'number' && Number.isFinite(list.updatedAt)
            ? list.updatedAt
            : 0,
      });
    }
  });

  const builtIns: HorizonUserList[] = BUILT_IN_LIST_DEFS.map((def) => {
    const existing = byId.get(def.id);
    if (existing) {
      byId.delete(def.id);
      return {
        ...existing,
        id: def.id,
        title: def.title,
        sectorId: def.sectorId,
        isBuiltIn: true,
      };
    }
    return {
      id: def.id,
      title: def.title,
      sectorId: def.sectorId,
      isBuiltIn: true,
      items: [],
      updatedAt: 0,
    };
  });

  const customs = Array.from(byId.values()).map((c) => ({
    ...c,
    isBuiltIn: false,
    sectorId: c.sectorId || ('custom' as const),
  }));

  return [...builtIns, ...customs].slice(0, 40);
}

export function loadUserListsLocal(): HorizonUserList[] {
  try {
    const raw = localStorage.getItem(USER_LISTS_LOCAL_KEY);
    if (!raw) return createDefaultBuiltInLists();
    return ensureBuiltInLists(JSON.parse(raw) as HorizonUserList[]);
  } catch {
    return createDefaultBuiltInLists();
  }
}

export function saveUserListsLocal(lists: HorizonUserList[]): void {
  try {
    localStorage.setItem(USER_LISTS_LOCAL_KEY, JSON.stringify(ensureBuiltInLists(lists)));
  } catch {
    // Ignore storage quota errors
  }
}

function capitalizeLeading(s: string): string {
  const trimmed = s.trim().replace(/^[-•*\s]+|[-•*\s]+$/g, '');
  if (!trimmed) return '';
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

export function canSplitText(text: string): boolean {
  return /,|\band\b/i.test(text);
}

export function parseVoiceListItems(rawSpeech: string): string[] {
  const cleaned = rawSpeech
    .replace(/^(add|put|create|include)\s+/i, '')
    .trim();
  if (!cleaned) return [];

  const parts = cleaned
    .split(/\s*,\s*(?:and\s+)?|\s+\band\b\s+/i)
    .map(capitalizeLeading)
    .filter((item) => item.length > 0);

  return Array.from(new Set(parts));
}

export function getTelemetryZoneForList(sectorId: SectorId | 'custom'): ZoneKey {
  switch (sectorId) {
    case 'verdantShoals':
      return 'verdantShoals';
    case 'crystalReef':
      return 'crystalReef';
    case 'shipyardSector':
      return 'shipyardSector';
    case 'tidecallersSanctum':
      return 'tidecallersSanctum';
    case 'glowfinLagoon':
      return 'glowfinLagoon';
    case 'abyssalFrontier':
      return 'abyssalFrontier';
    case 'horizon':
    case 'liminalLabyrinth':
    case 'custom':
    default:
      return 'liminalLabyrinth';
  }
}

export function resolveTargetList(
  lists: HorizonUserList[],
  categoryOrName: string
): HorizonUserList | undefined {
  const q = categoryOrName.trim().toLowerCase();
  if (!q) return undefined;

  // Exact or substring title match first (checks custom lists as well)
  const exact = lists.find((l) => l.title.toLowerCase() === q || l.id.toLowerCase() === q);
  if (exact) return exact;

  const titleSub = lists.find(
    (l) => l.title.toLowerCase().includes(q) || q.includes(l.title.toLowerCase())
  );
  if (titleSub) return titleSub;

  // Smart semantic routing to the built-in lists (Homework List checked before general Academic)
  if (/\b(homework|hw|assignment|assignments|flvs|spanish module|module\s*\d+)\b/i.test(q)) {
    return lists.find((l) => l.id === 'homework_list');
  }
  if (/\b(shop|shopping|grocery|groceries|store|target|toiletries|supply|supplies)\b/i.test(q)) {
    return lists.find((l) => l.id === 'shopping_list');
  }
  if (/\b(meal|meals|snack|snacks|breakfast|lunch|dinner|recipe|recipes|food ideas)\b/i.test(q)) {
    return lists.find((l) => l.id === 'meal_ideas');
  }
  if (/\b(academic|study|school|spanish|act|book|books|read|quiz)\b/i.test(q)) {
    return lists.find((l) => l.id === 'academic_todo');
  }
  if (/\b(chore|chores|maintenance|laundry|dishes|vacuum|trash|clean|tidy|shipyard)\b/i.test(q)) {
    return lists.find((l) => l.id === 'shipyard_chores');
  }
  if (/\b(friend|friends|sonar|ping|text|call|hang out|plans|sanctum)\b/i.test(q)) {
    return lists.find((l) => l.id === 'friend_sonar');
  }
  if (/\b(to-do|todo|to do|command|planning|plan|reminder|schedule|task|tasks)\b/i.test(q)) {
    return lists.find((l) => l.id === 'command_todo');
  }

  return undefined;
}

export interface AppliedListOperationsResult {
  nextLists: HorizonUserList[];
  toasts: string[];
  boostedZones: ZoneKey[];
  didChange: boolean;
}

export function applyBlueListOperations(
  currentLists: HorizonUserList[],
  operations: HorizonListOperation[] | undefined
): AppliedListOperationsResult {
  if (!operations || operations.length === 0) {
    return { nextLists: currentLists, toasts: [], boostedZones: [], didChange: false };
  }

  let nextLists = ensureBuiltInLists(currentLists).map((l) => ({
    ...l,
    items: [...l.items],
  }));
  const toasts: string[] = [];
  const boostedZones: ZoneKey[] = [];
  let didChange = false;
  const now = Date.now();

  for (const op of operations) {
    const rawTarget = (op.listCategoryOrName || '').trim();
    const rawItems = Array.isArray(op.items)
      ? op.items.flatMap((it) => parseVoiceListItems(String(it))).filter(Boolean)
      : [];

    if (op.action === 'create_list') {
      const targetName = rawTarget || 'Custom List';
      const existing = resolveTargetList(nextLists, targetName);
      if (existing) {
        if (rawItems.length > 0) {
          const newItems: HorizonListItem[] = rawItems.map((text) => ({
            id: makeListItemId(),
            text,
            completed: false,
            createdAt: now,
          }));
          existing.items = [...existing.items, ...newItems].slice(0, 150);
          existing.updatedAt = now;
          didChange = true;
          toasts.push(`✓ Added ${rawItems.length} to ${existing.title}`);
        }
      } else {
        const created: HorizonUserList = {
          id: makeCustomListId(targetName),
          title: targetName.slice(0, 100),
          sectorId: 'custom',
          isBuiltIn: false,
          items: rawItems.map((text) => ({
            id: makeListItemId(),
            text,
            completed: false,
            createdAt: now,
          })),
          updatedAt: now,
        };
        nextLists = [...nextLists, created].slice(0, 40);
        didChange = true;
        toasts.push(`✓ Created "${created.title}"`);
      }
      continue;
    }

    if (op.action === 'add_item') {
      if (rawItems.length === 0) continue;
      let target = resolveTargetList(nextLists, rawTarget || 'Command To-Do & Planning List');
      if (!target) {
        // Create custom list if user asked for an explicit custom list name
        const customTitle = (rawTarget || 'Custom List').slice(0, 100);
        target = {
          id: makeCustomListId(customTitle),
          title: customTitle,
          sectorId: 'custom',
          isBuiltIn: false,
          items: [],
          updatedAt: now,
        };
        nextLists = [...nextLists, target].slice(0, 40);
      }

      const existingLower = new Set(target.items.map((i) => i.text.trim().toLowerCase()));
      const additions: HorizonListItem[] = [];
      for (const text of rawItems) {
        if (!existingLower.has(text.toLowerCase())) {
          existingLower.add(text.toLowerCase());
          additions.push({
            id: makeListItemId(),
            text,
            completed: false,
            createdAt: now,
          });
        }
      }
      if (additions.length > 0) {
        target.items = [...target.items, ...additions].slice(0, 150);
        target.updatedAt = now;
        didChange = true;
        toasts.push(`✓ Added to ${target.title}`);
      }
      continue;
    }

    if (op.action === 'complete_item' && rawItems.length > 0) {
      const target = rawTarget ? resolveTargetList(nextLists, rawTarget) : undefined;
      const searchLists = target ? [target] : nextLists;
      for (const queryItem of rawItems) {
        const needle = queryItem.toLowerCase();
        for (const list of searchLists) {
          const idx = list.items.findIndex(
            (item) =>
              !item.completed &&
              (item.text.toLowerCase().includes(needle) || needle.includes(item.text.toLowerCase()))
          );
          if (idx !== -1) {
            const matched = list.items[idx];
            const shouldBoost = !matched.rewardedTelemetry;
            list.items[idx] = {
              ...matched,
              completed: true,
              completedAt: now,
              rewardedTelemetry: true,
            };
            list.updatedAt = now;
            didChange = true;
            if (shouldBoost) {
              boostedZones.push(getTelemetryZoneForList(list.sectorId));
            }
            toasts.push(`✓ Checked off "${matched.text}" in ${list.title}`);
            break;
          }
        }
      }
    }
  }

  return {
    nextLists: ensureBuiltInLists(nextLists),
    toasts,
    boostedZones,
    didChange,
  };
}
