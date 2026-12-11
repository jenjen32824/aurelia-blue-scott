export type AuthorizedTitle =
  | 'Explorer Scott'
  | 'Commander Scott'
  | 'Scientist Scott'
  | 'Biologist Scott'
  | 'Scott';

export const AUTHORIZED_TITLES: AuthorizedTitle[] = [
  'Explorer Scott',
  'Commander Scott',
  'Scientist Scott',
  'Biologist Scott',
  'Scott',
];

export type ZoneKey =
  | 'glowfinLagoon'
  | 'verdantShoals'
  | 'crystalReef'
  | 'tidecallersSanctum'
  | 'shipyardSector'
  | 'liminalLabyrinth'
  | 'abyssalFrontier';

export type SectorId = 'horizon' | ZoneKey;

export type SubterraneanZoneId = 'novaGloom' | 'lucentGeode' | 'luminousVault';

export type ActiveSectorSelection = SectorId | 'archipelago' | SubterraneanZoneId;

export interface ArchipelagoPinPos {
  xPct: number;
  yPct: number;
}

export interface MapPinCoord {
  x: number;
  y: number;
}

export interface SubMapCoordsMap {
  nova_gloom: MapPinCoord;
  lucent_geode: MapPinCoord;
  luminous_vault: MapPinCoord;
}

export type ProtocolId = 'A' | 'B' | 'C' | 'D' | 'E';

export type HorizonTab = 'telemetry' | 'missions' | 'upgrades' | 'transmissions';

export type GeminiVoiceName =
  | 'Charon'
  | 'Orus'
  | 'Enceladus'
  | 'Iapetus'
  | 'Alnilam'
  | 'Schedar'
  | 'Fenrir'
  | 'Achird'
  | 'Puck'
  | 'Algieba'
  | 'Umbriel'
  | 'Zubenelgenubi';

export interface GeminiVoiceOption {
  name: GeminiVoiceName;
  displayName: string;
  description: string;
  testLine: string;
  isDefault?: boolean;
}

export type BlueVoiceLabel =
  | 'Blue 1'
  | 'Blue 2'
  | 'Blue 3'
  | 'Blue 4'
  | 'Blue 5'
  | 'Blue 6'
  | 'Blue 7'
  | 'Blue 8'
  | 'Blue 9'
  | 'Blue 10'
  | 'Blue 11'
  | 'Blue 12';

const VOICE_SAMPLE_GREETING =
  'Hey Explorer Scott, this is Blue—systems are online and ready when you are!';

export const GEMINI_MALE_VOICES: GeminiVoiceOption[] = [
  {
    name: 'Orus',
    displayName: 'Blue 1',
    description: 'Firm, steady, resonant bridge core — Default',
    testLine: VOICE_SAMPLE_GREETING,
    isDefault: true,
  },
  {
    name: 'Charon',
    displayName: 'Blue 2',
    description: 'Deep, calm, cinematic command voice',
    testLine: VOICE_SAMPLE_GREETING,
  },
  {
    name: 'Puck',
    displayName: 'Blue 3',
    description: 'Playful, quick-witted comedic frequency',
    testLine: VOICE_SAMPLE_GREETING,
  },
  {
    name: 'Fenrir',
    displayName: 'Blue 4',
    description: 'Bold, high-energy expedition tone',
    testLine: VOICE_SAMPLE_GREETING,
  },
  {
    name: 'Enceladus',
    displayName: 'Blue 5',
    description: 'Warm, smooth deep-ocean frequency',
    testLine: VOICE_SAMPLE_GREETING,
  },
  {
    name: 'Iapetus',
    displayName: 'Blue 6',
    description: 'Clear, grounded scientific telemetry',
    testLine: VOICE_SAMPLE_GREETING,
  },
  {
    name: 'Alnilam',
    displayName: 'Blue 7',
    description: 'Crisp tactical navigation synth',
    testLine: VOICE_SAMPLE_GREETING,
  },
  {
    name: 'Schedar',
    displayName: 'Blue 8',
    description: 'Composed, steady support frequency',
    testLine: VOICE_SAMPLE_GREETING,
  },
  {
    name: 'Achird',
    displayName: 'Blue 9',
    description: 'Warm, conversational companion synth',
    testLine: VOICE_SAMPLE_GREETING,
  },
  {
    name: 'Algieba',
    displayName: 'Blue 10',
    description: 'Smooth, polished starship cadence',
    testLine: VOICE_SAMPLE_GREETING,
  },
  {
    name: 'Umbriel',
    displayName: 'Blue 11',
    description: 'Relaxed, low-pressure ambient voice',
    testLine: VOICE_SAMPLE_GREETING,
  },
  {
    name: 'Zubenelgenubi',
    displayName: 'Blue 12',
    description: 'Deep sub-bass hull resonance',
    testLine: VOICE_SAMPLE_GREETING,
  },
];

export const BLUE_VOICE_LABELS: BlueVoiceLabel[] = GEMINI_MALE_VOICES.map(
  (v) => v.displayName as BlueVoiceLabel
);

export const GEMINI_VOICE_NAMES: GeminiVoiceName[] = GEMINI_MALE_VOICES.map((v) => v.name);

export function resolveBlueVoiceName(input?: string | null): GeminiVoiceName {
  switch (input) {
    case 'Blue 1':
    case 'Orus':
      return 'Orus';
    case 'Blue 2':
    case 'Charon':
      return 'Charon';
    case 'Blue 3':
    case 'Puck':
      return 'Puck';
    case 'Blue 4':
    case 'Fenrir':
      return 'Fenrir';
    case 'Blue 5':
    case 'Enceladus':
      return 'Enceladus';
    case 'Blue 6':
    case 'Iapetus':
      return 'Iapetus';
    case 'Blue 7':
    case 'Alnilam':
      return 'Alnilam';
    case 'Blue 8':
    case 'Schedar':
      return 'Schedar';
    case 'Blue 9':
    case 'Achird':
      return 'Achird';
    case 'Blue 10':
    case 'Algieba':
      return 'Algieba';
    case 'Blue 11':
    case 'Umbriel':
      return 'Umbriel';
    case 'Blue 12':
    case 'Zubenelgenubi':
      return 'Zubenelgenubi';
    default:
      return 'Orus';
  }
}

export function getVoiceDisplayLabel(voiceName?: string | null): BlueVoiceLabel {
  const resolved = resolveBlueVoiceName(voiceName);
  const match = GEMINI_MALE_VOICES.find((v) => v.name === resolved);
  return (match?.displayName as BlueVoiceLabel | undefined) ?? 'Blue 1';
}

export type VisualCanonKey =
  | 'aureliaMap'
  | 'horizonInsignia'
  | 'horizonInterior'
  | 'glowfinLagoon'
  | 'verdantShoals'
  | 'crystalReef'
  | 'tidecallersSanctum'
  | 'shipyardSector'
  | 'liminalLabyrinth'
  | 'abyssalFrontier';

export interface DriveImageIdsMap {
  aureliaMap: string;
  horizonInsignia: string;
  horizonInterior: string;
  glowfinLagoon: string;
  verdantShoals: string;
  crystalReef: string;
  tidecallersSanctum: string;
  shipyardSector: string;
  liminalLabyrinth: string;
  abyssalFrontier: string;
}

export interface HotspotOffset {
  dx: number;
  dy: number;
}

export interface MapHotspotOffsetsMap {
  horizon: HotspotOffset;
  glowfinLagoon: HotspotOffset;
  verdantShoals: HotspotOffset;
  crystalReef: HotspotOffset;
  tidecallersSanctum: HotspotOffset;
  shipyardSector: HotspotOffset;
  liminalLabyrinth: HotspotOffset;
  abyssalFrontier: HotspotOffset;
}

export type ZonePacingMultiplier = 0.5 | 1 | 1.5;

export type VoiceSpeedPreset = 0.85 | 0.91 | 0.96 | 1;

export interface VoiceSpeedOption {
  value: VoiceSpeedPreset;
  label: string;
  shortLabel: string;
}

export const VOICE_SPEED_OPTIONS: VoiceSpeedOption[] = [
  { value: 0.85, label: '0.85x Relaxed', shortLabel: '0.85x' },
  { value: 0.91, label: '0.91x Calm Ship AI', shortLabel: '0.91x' },
  { value: 0.96, label: '0.96x Measured', shortLabel: '0.96x' },
  { value: 1, label: '1.0x Natural [Default]', shortLabel: '1.0x Default' },
];

export type InsigniaBadgeId =
  | SectorId
  | 'novaGloom'
  | 'lucentGeode'
  | 'luminousVault';

export type InsigniaCropSource = 'divider' | 'template';

export interface InsigniaCropConfig {
  source: InsigniaCropSource;
  xPct: number;
  yPct: number;
  radiusPct: number;
}

export type InsigniaCropsMap = Record<InsigniaBadgeId, InsigniaCropConfig>;

export interface ZonesMap {
  glowfinLagoon: number;
  verdantShoals: number;
  crystalReef: number;
  tidecallersSanctum: number;
  shipyardSector: number;
  liminalLabyrinth: number;
  abyssalFrontier: number;
}

export type ScaffoldingStage = 0 | 1 | 2 | 3 | 4 | 5;

export type TargetRoutineId =
  | 'shower'
  | 'amHygiene'
  | 'pmHygiene'
  | 'bedroom'
  | 'laundry'
  | 'studying';

export const TARGET_ROUTINE_IDS: TargetRoutineId[] = [
  'shower',
  'amHygiene',
  'pmHygiene',
  'bedroom',
  'laundry',
  'studying',
];

export type TargetRoutineStagesMap = Record<TargetRoutineId, ScaffoldingStage>;
export type RoutineMasteryMap = Record<TargetRoutineId, number>;
export type RoutineMissCounterMap = Record<TargetRoutineId, number>;

export interface ProtocolStagesMap {
  A: ScaffoldingStage;
  B: ScaffoldingStage;
  C: ScaffoldingStage;
  D: ScaffoldingStage;
  E: ScaffoldingStage;
}

export interface GoalProgressEntry {
  practiceCount: number;
  stage: ScaffoldingStage;
  lastPracticedAt: number;
}

export interface TransmissionUrlsMap {
  t00: string;
  t01: string;
  t02: string;
  t03: string;
  t04?: string;
  t05?: string;
  t06?: string;
  t07?: string;
  t08?: string;
}

export interface OnboardingProfile {
  explorerName: string;
  primaryGoal: string;
  wakeTime: string;
}

export interface PillLoadoutConfig {
  amItems: string[];
  breakfastNote: string;
  pmItems: string[];
}

export interface PillRefillWeek {
  am: boolean;
  pm: boolean;
  verifiedAt: number;
}

export interface PillRefillProgress {
  w1: PillRefillWeek;
  w2: PillRefillWeek;
  w3: PillRefillWeek;
  w4: PillRefillWeek;
  monthLabel: string;
}

export type HorizonListAction = 'add_item' | 'complete_item' | 'create_list';

export interface HorizonListOperation {
  action: HorizonListAction;
  listCategoryOrName: string;
  items: string[];
}

export interface HorizonListItem {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
  completedAt?: number;
  rewardedTelemetry?: boolean;
  subjectTag?: string;
  dueDate?: string;
}

export interface HorizonUserList {
  id: string;
  title: string;
  sectorId: SectorId | 'custom';
  isBuiltIn: boolean;
  items: HorizonListItem[];
  updatedAt: number;
}

export interface HorizonShipState {
  selectedTitle: AuthorizedTitle;
  selectedVoice: GeminiVoiceName;
  selectedVoiceSpeed: VoiceSpeedPreset;
  vVoiceSpeed10Applied?: boolean;
  explorerAccessCode: string;
  streakDays: number;
  zones: ZonesMap;
  abyssalVisible: boolean;
  overnightContainmentEnabled: boolean;
  overnightContainmentPod: number;
  earnedCapsules: number;
  ledgerUnlocked: boolean;
  ledgerCount: number;
  ledgerUrl: string;
  compendiumUnlocked: boolean;
  compendiumCount: number;
  compendiumUrl: string;
  checklistDriveUrl: string;
  showFullChecklistNames: boolean;
  prioritizeUnownedToys: boolean;
  actScore: number;
  cltScore: number;
  cltTarget: number;
  act24Unlocked: boolean;
  subterraneanMapUnlocked: boolean;
  novaGloomUnlocked: boolean;
  lucentGeodeUnlocked: boolean;
  luminousVaultUnlocked: boolean;
  relicBookUnlocked: boolean;
  upgradesBayUnlocked: boolean;
  programMasteryComplete: boolean;
  finaleUnlocked: boolean;
  act24GrandFinaleUnlocked: boolean;
  earnedSuitUpgrades: string[];
  earnedShipUpgrades: string[];
  unlockedUpgrades: string[];
  unlockedRelics: string[];
  unlockedCreatureIds: string[];
  unlockedRewardIds: string[];
  unlockedRelicIds: string[];
  unlockedUpgradeIds: string[];
  briefingSeen: boolean;
  usedGreetingIds: string[];
  allowAiImageGeneration: boolean;
  archipelagoPinPos: ArchipelagoPinPos;
  preferBuiltInCapsuleAnim: boolean;
  lastShowerDateKey: string;
  openingVideoUrl: string;
  capsuleVideoUrl: string;
  capsuleClipStartSec: number;
  capsuleClipEndSec: number;
  capsuleMuteOriginalAudio: boolean;
  capsuleExplosionTimestampSec: number;
  playOriginalVideoAudio: boolean;
  topMaskHeightPct: number;
  capsuleHeaderText: string;
  explosionTriggerFromEnd: number;
  bioScanVideoUrl: string;
  autoPlayOpeningVideo: boolean;
  dayOneOpeningWatched: boolean;
  onboardingCompleted: boolean;
  onboardingProfile: OnboardingProfile;
  sanctumResonanceMode: boolean;
  legendaryUpgradeCount: number;
  legendaryUpgradeUnlocked: boolean;
  protocolStages: ProtocolStagesMap;
  targetRoutineStages?: TargetRoutineStagesMap;
  routineMasteryStreaks?: RoutineMasteryMap;
  routineMissCounters?: RoutineMissCounterMap;
  transmissionUrls: TransmissionUrlsMap;
  unlockedTransmissions: number;
  driveImageIds: DriveImageIdsMap;
  mapHotspotOffsets: MapHotspotOffsetsMap;
  subMapCoords: SubMapCoordsMap;
  subterraneanHidePrintedNames?: boolean;
  showHotspotGuides: boolean;
  zonePacingMultiplier: ZonePacingMultiplier;
  vZeroFix1Applied: boolean;
  insigniaCrops: InsigniaCropsMap;
  pillLoadout: PillLoadoutConfig;
  pillRefillProgress: PillRefillProgress;
  userLists: HorizonUserList[];
  goalProgress: Record<string, GoalProgressEntry>;
  pinnedWeeklyGoalIds: string[];
  parentCalibrationNote: string;
  activeEvaPassage: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MissionLogEntry {
  id: string;
  shipId: string;
  protocolId: string;
  title: string;
  authorizedTitle: string;
  summary: string;
  capsulesAwarded: number;
  durationSeconds: number;
  createdAt?: unknown;
}

export interface VaultEntry {
  id: string;
  shipId: string;
  kind: 'capsule' | 'upgrade' | 'transmission' | 'note';
  label: string;
  zone: string;
  status: 'contained' | 'decrypted' | 'active';
  detail: string;
  createdAt?: unknown;
}

export type RewardRarity =
  | 'Mini Minis'
  | 'Super Rare'
  | 'Ultra Rare'
  | 'Exclusive'
  | 'Legendary'
  | 'Luxury'
  | 'Iconic'
  | 'Rare'
  | 'Common';

export const REWARD_RARITIES: RewardRarity[] = [
  'Mini Minis',
  'Super Rare',
  'Ultra Rare',
  'Exclusive',
  'Legendary',
  'Luxury',
  'Iconic',
  'Rare',
  'Common',
];

export interface RewardCardDoc {
  shipId: string;
  itemId: string; // e.g. "001" - "160+" or clean slug
  pageNumber: number; // 1 - 23 (or slide-mapped page)
  title: string;
  rarity: RewardRarity;
  fileName: string;
  originalFileName?: string;
  dataUrl: string;
  inPhysicalStash: boolean;
  physicalCollected?: boolean;
  queuedNextDrop: boolean;
  unlocked: boolean;
  unlockedAt: number;
  updatedAt?: unknown;
}

export interface CollectionPageDoc {
  shipId: string;
  pageNumber: number; // 1 - 23
  fileName: string;
  dataUrl: string;
  unlocked: boolean;
  unlockedAt: number;
  updatedAt?: unknown;
}

export interface CreatureDossierDoc {
  shipId: string;
  slug: string;
  zoneKey: string;
  zoneNumber: number;
  creatureName: string;
  fileName: string;
  dataUrl: string;
  isSpoilerZypurium: boolean;
  unlocked: boolean;
  lockedNoRevision?: boolean;
  updatedAt?: unknown;
}

export type BookPageSlotKey =
  | 'ledger_front'
  | 'ledger_intro'
  | 'ledger_back'
  | 'ledger_checklist'
  | 'checklist_pdf'
  | 'capsule_pod'
  | 'compendium_front'
  | 'compendium_intro'
  | 'compendium_back'
  | 'relic_vault_front'
  | 'relic_vault_intro'
  | 'vault_cover'
  | 'vault_intro'
  | 'vault_back_cover'
  | 'relic_s01'
  | 'relic_s02'
  | 'relic_s03'
  | 'relic_s04'
  | 'relic_s05'
  | 'relic_s06'
  | 'relic_s07'
  | 'relic_s08'
  | 'relic_s09'
  | 'relic_s10'
  | 'relic_s11'
  | 'relic_s12'
  | 'relic_s13'
  | 'relic_s14'
  | 'relic_s15'
  | 'relic_s16'
  | 'relic_s17'
  | 'relic_s18'
  | 'suit_1'
  | 'suit_2'
  | 'suit_3'
  | 'suit_4'
  | 'suit_5'
  | 'suit_6'
  | 'ship_1'
  | 'ship_2'
  | 'ship_3'
  | 'ship_4'
  | 'ship_5'
  | 'ship_6';

export interface BookPageDoc {
  shipId: string;
  slotKey: BookPageSlotKey;
  fileName: string;
  mimeType: string;
  dataUrl: string;
  updatedAt?: unknown;
}

export interface Box2VaultState {
  rewards: Record<string, RewardCardDoc>;
  collectionPages: Record<number, CollectionPageDoc>;
  creatures: Record<string, CreatureDossierDoc>;
  bookPages: Partial<Record<BookPageSlotKey, BookPageDoc>>;
}

export interface ProtocolStep {
  id: string;
  title: string;
  instruction: string;
  clusterLabel: string;
  interactiveType?:
    | 'standard'
    | 'rating_1_5'
    | 'pause_calibration'
    | 'situational_note'
    | 'speedrun_timer'
    | 'scalp_micro_timer'
    | 'final_logoff'
    | 'meditation_timer'
    | 'bedtime_horizon_scan';
}

export interface ProtocolDefinition {
  id: ProtocolId;
  codeName: string;
  shortName: string;
  subtitle: string;
  windowLabel: string;
  gateType: 'none' | 'full_morning' | 'abbreviated';
  primaryZone: ZoneKey;
  targetMinutes?: number;
  maxGraceMinutes?: number;
  steps: ProtocolStep[];
}

export const DEFAULT_DRIVE_IMAGE_IDS: DriveImageIdsMap = {
  aureliaMap: '',
  horizonInsignia: '',
  horizonInterior: '',
  glowfinLagoon: '',
  verdantShoals: '',
  crystalReef: '',
  tidecallersSanctum: '',
  shipyardSector: '',
  liminalLabyrinth: '',
  abyssalFrontier: '',
};

export const DEFAULT_HOTSPOT_OFFSETS: MapHotspotOffsetsMap = {
  horizon: { dx: 0, dy: 0 },
  glowfinLagoon: { dx: 0, dy: 0 },
  verdantShoals: { dx: 0, dy: 0 },
  crystalReef: { dx: 0, dy: 0 },
  tidecallersSanctum: { dx: 0, dy: 0 },
  shipyardSector: { dx: 0, dy: 0 },
  liminalLabyrinth: { dx: 0, dy: 0 },
  abyssalFrontier: { dx: 0, dy: 0 },
};

export const DEFAULT_ARCHIPELAGO_PIN_POS: ArchipelagoPinPos = {
  xPct: 68.6,
  yPct: 9.2,
};

export const DEFAULT_SUB_MAP_COORDS: SubMapCoordsMap = {
  nova_gloom: { x: 43.2, y: 28.0 },
  lucent_geode: { x: 60.4, y: 53.5 },
  luminous_vault: { x: 59.2, y: 87.1 },
};

export const DEFAULT_DIVIDER_CROP: InsigniaCropConfig = {
  source: 'divider',
  xPct: 50,
  yPct: 46,
  radiusPct: 11,
};

export const DEFAULT_TEMPLATE_CROP: InsigniaCropConfig = {
  source: 'template',
  xPct: 11.2,
  yPct: 86.5,
  radiusPct: 7.5,
};

export const DEFAULT_HORIZON_DIVIDER_CROP: InsigniaCropConfig = {
  source: 'divider',
  xPct: 50,
  yPct: 63.5,
  radiusPct: 11.5,
};

export const DEFAULT_INSIGNIA_CROPS: InsigniaCropsMap = {
  horizon: { ...DEFAULT_HORIZON_DIVIDER_CROP },
  glowfinLagoon: { ...DEFAULT_TEMPLATE_CROP },
  verdantShoals: { ...DEFAULT_TEMPLATE_CROP },
  crystalReef: { ...DEFAULT_TEMPLATE_CROP },
  tidecallersSanctum: { ...DEFAULT_TEMPLATE_CROP },
  shipyardSector: { ...DEFAULT_TEMPLATE_CROP },
  liminalLabyrinth: { ...DEFAULT_TEMPLATE_CROP },
  abyssalFrontier: { ...DEFAULT_TEMPLATE_CROP },
  novaGloom: { ...DEFAULT_DIVIDER_CROP },
  lucentGeode: { ...DEFAULT_DIVIDER_CROP },
  luminousVault: { ...DEFAULT_DIVIDER_CROP },
};

export const DEFAULT_ONBOARDING_PROFILE: OnboardingProfile = {
  explorerName: 'Explorer Scott',
  primaryGoal: 'UNF Marine Biology',
  wakeTime: '07:30 AM',
};

export const DEFAULT_PILL_LOADOUT: PillLoadoutConfig = {
  amItems: [
    'Escitalopram (1)',
    'Azstarys (1)',
    'Multi Vitamin (1)',
    'Iron 65mg (2)',
    'Guanfacine (1)',
    'Probiotic (1)',
  ],
  breakfastNote: 'Creatine, Saffron extract, Flonase (as needed)',
  pmItems: [
    'Loratadine (1)',
    'Melatonin 5mg (1)',
    'Fish Oil (3)',
    'Magnesium Glycinate (1)',
  ],
};

export const DEFAULT_PILL_REFILL_PROGRESS: PillRefillProgress = {
  w1: { am: false, pm: false, verifiedAt: 0 },
  w2: { am: false, pm: false, verifiedAt: 0 },
  w3: { am: false, pm: false, verifiedAt: 0 },
  w4: { am: false, pm: false, verifiedAt: 0 },
  monthLabel: '',
};

export const DEFAULT_USER_LISTS: HorizonUserList[] = [
  {
    id: 'command_todo',
    title: 'Command To-Do & Planning List',
    sectorId: 'horizon',
    isBuiltIn: true,
    items: [],
    updatedAt: 0,
  },
  {
    id: 'homework_list',
    title: 'Homework List',
    sectorId: 'crystalReef',
    isBuiltIn: true,
    items: [],
    updatedAt: 0,
  },
  {
    id: 'shopping_list',
    title: 'Supply & Grocery Shopping List',
    sectorId: 'verdantShoals',
    isBuiltIn: true,
    items: [],
    updatedAt: 0,
  },
  {
    id: 'meal_ideas',
    title: 'Meal & Snack Ideas',
    sectorId: 'verdantShoals',
    isBuiltIn: true,
    items: [],
    updatedAt: 0,
  },
  {
    id: 'academic_todo',
    title: 'Academic & Study To-Do List',
    sectorId: 'crystalReef',
    isBuiltIn: true,
    items: [],
    updatedAt: 0,
  },
  {
    id: 'shipyard_chores',
    title: 'Ship Maintenance & Chore List',
    sectorId: 'shipyardSector',
    isBuiltIn: true,
    items: [],
    updatedAt: 0,
  },
  {
    id: 'friend_sonar',
    title: 'Friend Sonar Ping List',
    sectorId: 'tidecallersSanctum',
    isBuiltIn: true,
    items: [],
    updatedAt: 0,
  },
];

export const DEFAULT_HORIZON_STATE: HorizonShipState = {
  selectedTitle: 'Explorer Scott',
  selectedVoice: 'Orus',
  selectedVoiceSpeed: 1,
  vVoiceSpeed10Applied: true,
  explorerAccessCode: '1024',
  streakDays: 0,
  zones: {
    glowfinLagoon: 0,
    verdantShoals: 0,
    crystalReef: 0,
    tidecallersSanctum: 0,
    shipyardSector: 0,
    liminalLabyrinth: 0,
    abyssalFrontier: 0,
  },
  abyssalVisible: false,
  overnightContainmentEnabled: true,
  overnightContainmentPod: 0,
  earnedCapsules: 0,
  ledgerUnlocked: false,
  ledgerCount: 0,
  ledgerUrl: '',
  compendiumUnlocked: false,
  compendiumCount: 0,
  compendiumUrl: '',
  checklistDriveUrl: '',
  showFullChecklistNames: false,
  prioritizeUnownedToys: true,
  actScore: 19,
  cltScore: 57,
  cltTarget: 82,
  act24Unlocked: false,
  subterraneanMapUnlocked: false,
  novaGloomUnlocked: false,
  lucentGeodeUnlocked: false,
  luminousVaultUnlocked: false,
  relicBookUnlocked: false,
  upgradesBayUnlocked: false,
  programMasteryComplete: false,
  finaleUnlocked: false,
  act24GrandFinaleUnlocked: false,
  earnedSuitUpgrades: [],
  earnedShipUpgrades: [],
  unlockedUpgrades: [],
  unlockedRelics: [],
  unlockedCreatureIds: [],
  unlockedRewardIds: [],
  unlockedRelicIds: [],
  unlockedUpgradeIds: [],
  briefingSeen: false,
  usedGreetingIds: [],
  allowAiImageGeneration: false,
  archipelagoPinPos: DEFAULT_ARCHIPELAGO_PIN_POS,
  preferBuiltInCapsuleAnim: false,
  lastShowerDateKey: '',
  openingVideoUrl: '',
  capsuleVideoUrl: '',
  capsuleClipStartSec: 0,
  capsuleClipEndSec: 5,
  capsuleMuteOriginalAudio: false,
  capsuleExplosionTimestampSec: 0,
  playOriginalVideoAudio: true,
  topMaskHeightPct: 34,
  capsuleHeaderText: 'You Earned a Resonance Capsule Reward!',
  explosionTriggerFromEnd: 0.45,
  bioScanVideoUrl: '',
  autoPlayOpeningVideo: false,
  dayOneOpeningWatched: false,
  onboardingCompleted: false,
  onboardingProfile: DEFAULT_ONBOARDING_PROFILE,
  sanctumResonanceMode: false,
  legendaryUpgradeCount: 0,
  legendaryUpgradeUnlocked: false,
  protocolStages: {
    A: 1,
    B: 1,
    C: 1,
    D: 1,
    E: 1,
  },
  targetRoutineStages: {
    shower: 1,
    amHygiene: 1,
    pmHygiene: 1,
    bedroom: 1,
    laundry: 1,
    studying: 1,
  },
  routineMasteryStreaks: {
    shower: 0,
    amHygiene: 0,
    pmHygiene: 0,
    bedroom: 0,
    laundry: 0,
    studying: 0,
  },
  routineMissCounters: {
    shower: 0,
    amHygiene: 0,
    pmHygiene: 0,
    bedroom: 0,
    laundry: 0,
    studying: 0,
  },
  transmissionUrls: {
    t00: '',
    t01: '',
    t02: '',
    t03: '',
    t04: '',
    t05: '',
    t06: '',
    t07: '',
    t08: '',
  },
  unlockedTransmissions: 1,
  driveImageIds: DEFAULT_DRIVE_IMAGE_IDS,
  mapHotspotOffsets: DEFAULT_HOTSPOT_OFFSETS,
  subMapCoords: DEFAULT_SUB_MAP_COORDS,
  subterraneanHidePrintedNames: false,
  showHotspotGuides: false,
  zonePacingMultiplier: 1,
  vZeroFix1Applied: false,
  insigniaCrops: DEFAULT_INSIGNIA_CROPS,
  pillLoadout: DEFAULT_PILL_LOADOUT,
  pillRefillProgress: DEFAULT_PILL_REFILL_PROGRESS,
  userLists: DEFAULT_USER_LISTS,
  goalProgress: {},
  pinnedWeeklyGoalIds: [],
  parentCalibrationNote: '',
  activeEvaPassage: '',
};

export function hasReachedAcademicTarget(
  shipState: Pick<HorizonShipState, 'act24Unlocked' | 'actScore' | 'cltScore'> & {
    archipelagoUnlocked?: boolean;
  }
): boolean {
  return Boolean(
    shipState.act24Unlocked ||
      shipState.actScore >= 24 ||
      shipState.cltScore >= 82 ||
      shipState.archipelagoUnlocked === true
  );
}

const ALL_SUBTERRANEAN_RELIC_IDS = [
  'S01', 'S02', 'S03', 'S04', 'S05', 'S06',
  'S07', 'S08', 'S09', 'S10', 'S11', 'S12',
  'S13', 'S14', 'S15', 'S16', 'S17', 'S18',
];

/**
 * Checks whether all Surface Zones (Zones 1-6 + Abyssal Frontier) and all Subterranean Chambers
 * (Nova Gloom, Lucent Geode Cavern, The Luminous Vault + all 18 chamber relics) have reached 100% mastery,
 * OR whether the Chief Engineer manually toggled End-of-Program Mastery. Completely decoupled from ACT/CLT scores.
 */
export function hasProgramMasteryComplete(
  shipState: Pick<
    HorizonShipState,
    | 'zones'
    | 'abyssalVisible'
    | 'novaGloomUnlocked'
    | 'lucentGeodeUnlocked'
    | 'luminousVaultUnlocked'
    | 'unlockedRelics'
    | 'unlockedRelicIds'
    | 'finaleUnlocked'
    | 'act24GrandFinaleUnlocked'
  > & { programMasteryComplete?: boolean }
): boolean {
  if (
    shipState.programMasteryComplete ||
    shipState.finaleUnlocked ||
    shipState.act24GrandFinaleUnlocked
  ) {
    return true;
  }
  const z = shipState.zones;
  const allSurfaceMastered = Boolean(
    z &&
      z.glowfinLagoon >= 100 &&
      z.verdantShoals >= 100 &&
      z.crystalReef >= 100 &&
      z.tidecallersSanctum >= 100 &&
      z.shipyardSector >= 100 &&
      z.liminalLabyrinth >= 100 &&
      shipState.abyssalVisible &&
      z.abyssalFrontier >= 100
  );
  if (!allSurfaceMastered) return false;
  if (
    !shipState.novaGloomUnlocked ||
    !shipState.lucentGeodeUnlocked ||
    !shipState.luminousVaultUnlocked
  ) {
    return false;
  }
  const recoveredSet = new Set(
    shipState.unlockedRelicIds?.length
      ? shipState.unlockedRelicIds
      : shipState.unlockedRelics ?? []
  );
  return ALL_SUBTERRANEAN_RELIC_IDS.every((id) => recoveredSet.has(id));
}

