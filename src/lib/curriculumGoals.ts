import type {
  GoalProgressEntry,
  ProtocolId,
  ScaffoldingStage,
  ZoneKey,
} from '../types/horizon';

export type CanonicalZoneKey =
  | 'horizon'
  | ZoneKey
  | 'novaGloom'
  | 'lucentGeode'
  | 'luminousVault';

export interface CanonicalCurriculumGoal {
  id: string;
  number: number;
  zoneId: CanonicalZoneKey;
  zoneNumber: number;
  zoneTitle: string;
  label: string;
  category: string;
  defaultStage: ScaffoldingStage;
}

export const SCAFFOLDING_STAGE_META: Record<
  ScaffoldingStage,
  { title: string; shortLabel: string; description: string }
> = {
  0: {
    title: 'Stage 0: Full Guided Body-Doubling Co-Pilot',
    shortLabel: 'Stage 0 · Co-Pilot',
    description:
      'Step-by-step live body-doubling co-pilot with A/B Commander Choices, 2-min starter pieces, and zero-shame help.',
  },
  1: {
    title: 'Stage 1: Strict Micro-Scaffolding',
    shortLabel: 'Stage 1 · 1-Step',
    description:
      'Strict one-step-at-a-time prompts with STOP pauses and zero multi-step list dumps.',
  },
  2: {
    title: 'Stage 2: Tactical Clusters & Self-Cue',
    shortLabel: 'Stage 2 · Clusters',
    description:
      'Grouped clusters with brief self-cue checks and instant Stage 1 downshift on stall.',
  },
  3: {
    title: 'Stage 3: Guided Milestone Checkpoints',
    shortLabel: 'Stage 3 · Checkpoints',
    description:
      'Initiates routines from milestone cues with light chronometer calibration checks.',
  },
  4: {
    title: 'Stage 4: Independent Launch & Self-Monitor',
    shortLabel: 'Stage 4 · Independent',
    description:
      'Self-initiates daily decks and tracks quality gates with minimal Blue intervention.',
  },
  5: {
    title: 'Stage 5: Autonomous Mastery',
    shortLabel: 'Stage 5 · Autonomous',
    description:
      'Full unprompted ownership and real-world transfer across home, driving, and college.',
  },
};

export const CANONICAL_ZONE_GROUPS: Array<{
  zoneId: CanonicalZoneKey;
  zoneNumber: number;
  zoneTitle: string;
  accentColor: string;
}> = [
  { zoneId: 'horizon', zoneNumber: 0, zoneTitle: '0. S.S. HORIZON', accentColor: '#00F0FF' },
  { zoneId: 'glowfinLagoon', zoneNumber: 1, zoneTitle: '1. GLOWFIN LAGOON', accentColor: '#14B8A6' },
  { zoneId: 'verdantShoals', zoneNumber: 2, zoneTitle: '2. VERDANT SHOALS', accentColor: '#3A7A44' },
  { zoneId: 'crystalReef', zoneNumber: 3, zoneTitle: '3. CRYSTAL REEF', accentColor: '#38BDF8' },
  { zoneId: 'tidecallersSanctum', zoneNumber: 4, zoneTitle: "4. TIDECALLER'S SANCTUM", accentColor: '#2B6659' },
  { zoneId: 'shipyardSector', zoneNumber: 5, zoneTitle: '5. SHIPYARD SECTOR', accentColor: '#0C8A9A' },
  { zoneId: 'liminalLabyrinth', zoneNumber: 6, zoneTitle: '6. LIMINAL LABYRINTH', accentColor: '#84CC16' },
  { zoneId: 'abyssalFrontier', zoneNumber: 7, zoneTitle: '7. ABYSSAL FRONTIER', accentColor: '#DC2626' },
  { zoneId: 'novaGloom', zoneNumber: 8, zoneTitle: '8. NOVA GLOOM', accentColor: '#10B981' },
  { zoneId: 'lucentGeode', zoneNumber: 9, zoneTitle: '9. THE LUCENT GEODE CAVERN', accentColor: '#A855F7' },
  { zoneId: 'luminousVault', zoneNumber: 10, zoneTitle: '10. THE LUMINOUS VAULT', accentColor: '#F59E0B' },
];

export const CANONICAL_51_GOALS: CanonicalCurriculumGoal[] = [
  // 0. S.S. HORIZON (4)
  {
    id: 'goal_01_pill_refill',
    number: 1,
    zoneId: 'horizon',
    zoneNumber: 0,
    zoneTitle: '0. S.S. HORIZON',
    label: 'Internal Logistics & Monthly Pill Refill Tracking',
    category: 'Logistics',
    defaultStage: 1,
  },
  {
    id: 'goal_02_morning_launch_11',
    number: 2,
    zoneId: 'horizon',
    zoneNumber: 0,
    zoneTitle: '0. S.S. HORIZON',
    label: '11-Step Morning Launch (8:05–8:10 AM Departure)',
    category: 'Routine',
    defaultStage: 1,
  },
  {
    id: 'goal_03_nutrient_capsules',
    number: 3,
    zoneId: 'horizon',
    zoneNumber: 0,
    zoneTitle: '0. S.S. HORIZON',
    label: 'AM & PM Nutrient Capsules',
    category: 'Health',
    defaultStage: 1,
  },
  {
    id: 'goal_04_schedule_able_unf',
    number: 4,
    zoneId: 'horizon',
    zoneNumber: 0,
    zoneTitle: '0. S.S. HORIZON',
    label: 'Schedule, Checking/ABLE Logistics & UNF Flight Readiness',
    category: 'Logistics',
    defaultStage: 1,
  },

  // 1. GLOWFIN LAGOON (5)
  {
    id: 'goal_05_wake_730',
    number: 5,
    zoneId: 'glowfinLagoon',
    zoneNumber: 1,
    zoneTitle: '1. GLOWFIN LAGOON',
    label: '7:30 AM Wake-Up',
    category: 'Daily Rhythm',
    defaultStage: 1,
  },
  {
    id: 'goal_06_am_hygiene',
    number: 6,
    zoneId: 'glowfinLagoon',
    zoneNumber: 1,
    zoneTitle: '1. GLOWFIN LAGOON',
    label: 'Complete Morning Launch & 6-Step AM Hygiene',
    category: 'Hygiene',
    defaultStage: 1,
  },
  {
    id: 'goal_07_pm_shower_10m',
    number: 7,
    zoneId: 'glowfinLagoon',
    zoneNumber: 1,
    zoneTitle: '1. GLOWFIN LAGOON',
    label: '10-Minute PM Shower Thoroughness (11 Steps)',
    category: 'Hygiene',
    defaultStage: 1,
  },
  {
    id: 'goal_08_pm_hygiene',
    number: 8,
    zoneId: 'glowfinLagoon',
    zoneNumber: 1,
    zoneTitle: '1. GLOWFIN LAGOON',
    label: 'Post-Shower 5-Step PM Hygiene',
    category: 'Hygiene',
    defaultStage: 1,
  },
  {
    id: 'goal_09_bedtime_12',
    number: 9,
    zoneId: 'glowfinLagoon',
    zoneNumber: 1,
    zoneTitle: '1. GLOWFIN LAGOON',
    label: '12-Step Nightly Bedtime Routine',
    category: 'Daily Rhythm',
    defaultStage: 1,
  },

  // 2. VERDANT SHOALS (6)
  {
    id: 'goal_10_exercise',
    number: 10,
    zoneId: 'verdantShoals',
    zoneNumber: 2,
    zoneTitle: '2. VERDANT SHOALS',
    label: 'Exercise & Conditioning',
    category: 'Fitness',
    defaultStage: 1,
  },
  {
    id: 'goal_11_yoga_stretching',
    number: 11,
    zoneId: 'verdantShoals',
    zoneNumber: 2,
    zoneTitle: '2. VERDANT SHOALS',
    label: 'Yoga & Stretching',
    category: 'Mobility',
    defaultStage: 1,
  },
  {
    id: 'goal_12_treadmill_bike',
    number: 12,
    zoneId: 'verdantShoals',
    zoneNumber: 2,
    zoneTitle: '2. VERDANT SHOALS',
    label: 'Treadmill / Bike Rides',
    category: 'Cardio',
    defaultStage: 1,
  },
  {
    id: 'goal_13_balanced_meals',
    number: 13,
    zoneId: 'verdantShoals',
    zoneNumber: 2,
    zoneTitle: '2. VERDANT SHOALS',
    label: 'Balanced Meals & Healthy Snacks',
    category: 'Nutrition',
    defaultStage: 1,
  },
  {
    id: 'goal_14_cooking_safety',
    number: 14,
    zoneId: 'verdantShoals',
    zoneNumber: 2,
    zoneTitle: '2. VERDANT SHOALS',
    label: 'Cooking Safety',
    category: 'Culinary',
    defaultStage: 1,
  },
  {
    id: 'goal_15_meal_grocery_plan',
    number: 15,
    zoneId: 'verdantShoals',
    zoneNumber: 2,
    zoneTitle: '2. VERDANT SHOALS',
    label: 'Meal & Grocery Supply Planning',
    category: 'Nutrition',
    defaultStage: 1,
  },

  // 3. CRYSTAL REEF (6)
  {
    id: 'goal_16_spelling_grammar',
    number: 16,
    zoneId: 'crystalReef',
    zoneNumber: 3,
    zoneTitle: '3. CRYSTAL REEF',
    label: 'Spelling, Grammar & Punctuation',
    category: 'Academics',
    defaultStage: 1,
  },
  {
    id: 'goal_17_vocab_reading',
    number: 17,
    zoneId: 'crystalReef',
    zoneNumber: 3,
    zoneTitle: '3. CRYSTAL REEF',
    label: 'Vocabulary & Reading Comprehension',
    category: 'Academics',
    defaultStage: 1,
  },
  {
    id: 'goal_18_auditory_processing',
    number: 18,
    zoneId: 'crystalReef',
    zoneNumber: 3,
    zoneTitle: '3. CRYSTAL REEF',
    label: 'Auditory Processing',
    category: 'Cognition',
    defaultStage: 1,
  },
  {
    id: 'goal_19_note_taking_study',
    number: 19,
    zoneId: 'crystalReef',
    zoneNumber: 3,
    zoneTitle: '3. CRYSTAL REEF',
    label: 'Note-Taking & Study Basics (Desk Prosthetics)',
    category: 'Study Skills',
    defaultStage: 1,
  },
  {
    id: 'goal_20_flvs_spanish',
    number: 20,
    zoneId: 'crystalReef',
    zoneNumber: 3,
    zoneTitle: '3. CRYSTAL REEF',
    label: 'FLVS Spanish (Call Your Shot)',
    category: 'Academics',
    defaultStage: 1,
  },
  {
    id: 'goal_21_act_clt_prep',
    number: 21,
    zoneId: 'crystalReef',
    zoneNumber: 3,
    zoneTitle: '3. CRYSTAL REEF',
    label: 'ACT/CLT Prep Targeting ACT 24/CLT 82',
    category: 'College Target',
    defaultStage: 1,
  },

  // 4. TIDECALLER'S SANCTUM (6)
  {
    id: 'goal_22_sanctum_regulation',
    number: 22,
    zoneId: 'tidecallersSanctum',
    zoneNumber: 4,
    zoneTitle: "4. TIDECALLER'S SANCTUM",
    label: 'Sanctum Resonance Emotional Processing',
    category: 'Regulation',
    defaultStage: 1,
  },
  {
    id: 'goal_23_friend_sonar_pings',
    number: 23,
    zoneId: 'tidecallersSanctum',
    zoneNumber: 4,
    zoneTitle: "4. TIDECALLER'S SANCTUM",
    label: 'Friend Sonar Pings (Texts / Calls / Plans)',
    category: 'Social',
    defaultStage: 1,
  },
  {
    id: 'goal_24_easy_onset',
    number: 24,
    zoneId: 'tidecallersSanctum',
    zoneNumber: 4,
    zoneTitle: "4. TIDECALLER'S SANCTUM",
    label: 'Easy Onset Speech Calm',
    category: 'Speech',
    defaultStage: 1,
  },
  {
    id: 'goal_25_dbt_anxiety',
    number: 25,
    zoneId: 'tidecallersSanctum',
    zoneNumber: 4,
    zoneTitle: "4. TIDECALLER'S SANCTUM",
    label: 'DBT & Anxiety Tools',
    category: 'Regulation',
    defaultStage: 1,
  },
  {
    id: 'goal_26_meditation',
    number: 26,
    zoneId: 'tidecallersSanctum',
    zoneNumber: 4,
    zoneTitle: "4. TIDECALLER'S SANCTUM",
    label: 'Meditation & Breath Pacing',
    category: 'Mindfulness',
    defaultStage: 1,
  },
  {
    id: 'goal_27_tic_awareness',
    number: 27,
    zoneId: 'tidecallersSanctum',
    zoneNumber: 4,
    zoneTitle: "4. TIDECALLER'S SANCTUM",
    label: 'Tic Awareness',
    category: 'Body Awareness',
    defaultStage: 1,
  },

  // 5. SHIPYARD SECTOR (5)
  {
    id: 'goal_28_laundry_seq',
    number: 28,
    zoneId: 'shipyardSector',
    zoneNumber: 5,
    zoneTitle: '5. SHIPYARD SECTOR',
    label: 'Laundry Sequencing (Start Load & Put Away Clean Laundry)',
    category: 'Habitat',
    defaultStage: 1,
  },
  {
    id: 'goal_29_vacuum_dishes',
    number: 29,
    zoneId: 'shipyardSector',
    zoneNumber: 5,
    zoneTitle: '5. SHIPYARD SECTOR',
    label: 'Vacuuming & Dishes',
    category: 'Habitat',
    defaultStage: 1,
  },
  {
    id: 'goal_30_trash_cans',
    number: 30,
    zoneId: 'shipyardSector',
    zoneNumber: 5,
    zoneTitle: '5. SHIPYARD SECTOR',
    label: 'Household Trash + Bedroom & Bathroom Garbage Cans',
    category: 'Habitat',
    defaultStage: 1,
  },
  {
    id: 'goal_31_room_bath_tidy',
    number: 31,
    zoneId: 'shipyardSector',
    zoneNumber: 5,
    zoneTitle: '5. SHIPYARD SECTOR',
    label: 'Bedroom & Bathroom Tidiness',
    category: 'Habitat',
    defaultStage: 1,
  },
  {
    id: 'goal_32_pack_lunch',
    number: 32,
    zoneId: 'shipyardSector',
    zoneNumber: 5,
    zoneTitle: '5. SHIPYARD SECTOR',
    label: 'Pack Lunch for Tomorrow (After Dinner)',
    category: 'Logistics',
    defaultStage: 1,
  },

  // 6. LIMINAL LABYRINTH (6)
  {
    id: 'goal_33_shower_clock',
    number: 33,
    zoneId: 'liminalLabyrinth',
    zoneNumber: 6,
    zoneTitle: '6. LIMINAL LABYRINTH',
    label: 'Beating the 10-Minute Shower Clock',
    category: 'Time Calibration',
    defaultStage: 1,
  },
  {
    id: 'goal_34_ontime_departure',
    number: 34,
    zoneId: 'liminalLabyrinth',
    zoneNumber: 6,
    zoneTitle: '6. LIMINAL LABYRINTH',
    label: 'On-Time 8:05 AM School Departure',
    category: 'Time Calibration',
    defaultStage: 1,
  },
  {
    id: 'goal_35_terminal_sync',
    number: 35,
    zoneId: 'liminalLabyrinth',
    zoneNumber: 6,
    zoneTitle: '6. LIMINAL LABYRINTH',
    label: 'Terminal Synchronization (Phone + Calendar Check)',
    category: 'Executive Control',
    defaultStage: 1,
  },
  {
    id: 'goal_36_timers_calendars',
    number: 36,
    zoneId: 'liminalLabyrinth',
    zoneNumber: 6,
    zoneTitle: '6. LIMINAL LABYRINTH',
    label: 'Setting Timers / Calendars & Call Your Shot',
    category: 'Time Calibration',
    defaultStage: 1,
  },
  {
    id: 'goal_37_three_second_pause',
    number: 37,
    zoneId: 'liminalLabyrinth',
    zoneNumber: 6,
    zoneTitle: '6. LIMINAL LABYRINTH',
    label: '3-Second Pause Brake',
    category: 'Self-Regulation',
    defaultStage: 1,
  },
  {
    id: 'goal_38_voice_situational',
    number: 38,
    zoneId: 'liminalLabyrinth',
    zoneNumber: 6,
    zoneTitle: '6. LIMINAL LABYRINTH',
    label: 'Voice Volume & Situational Awareness',
    category: 'Social Calibration',
    defaultStage: 1,
  },

  // 7. ABYSSAL FRONTIER (3)
  {
    id: 'goal_39_autonomous_launch',
    number: 39,
    zoneId: 'abyssalFrontier',
    zoneNumber: 7,
    zoneTitle: '7. ABYSSAL FRONTIER',
    label: 'Autonomous Daily Launch without Prompts',
    category: 'Autonomy',
    defaultStage: 1,
  },
  {
    id: 'goal_40_complex_missions',
    number: 40,
    zoneId: 'abyssalFrontier',
    zoneNumber: 7,
    zoneTitle: '7. ABYSSAL FRONTIER',
    label: 'Complex Multi-Step Independence Missions',
    category: 'Autonomy',
    defaultStage: 1,
  },
  {
    id: 'goal_41_unf_advocacy',
    number: 41,
    zoneId: 'abyssalFrontier',
    zoneNumber: 7,
    zoneTitle: '7. ABYSSAL FRONTIER',
    label: 'UNF Transition Readiness & Self-Advocacy',
    category: 'College Transition',
    defaultStage: 1,
  },

  // 8. NOVA GLOOM (3)
  {
    id: 'goal_42_permit_driving',
    number: 42,
    zoneId: 'novaGloom',
    zoneNumber: 8,
    zoneTitle: '8. NOVA GLOOM',
    label: 'Permit-Phase Driving',
    category: 'Independence',
    defaultStage: 1,
  },
  {
    id: 'goal_43_hrt_therapy',
    number: 43,
    zoneId: 'novaGloom',
    zoneNumber: 8,
    zoneTitle: '8. NOVA GLOOM',
    label: 'HRT Therapy',
    category: 'Clinical',
    defaultStage: 1,
  },
  {
    id: 'goal_44_beacon_ai_ms',
    number: 44,
    zoneId: 'novaGloom',
    zoneNumber: 8,
    zoneTitle: '8. NOVA GLOOM',
    label: 'Beacon College Navigator Prep (Intro to AI / Microsoft)',
    category: 'College Transition',
    defaultStage: 1,
  },

  // 9. THE LUCENT GEODE CAVERN (3)
  {
    id: 'goal_45_able_banking',
    number: 45,
    zoneId: 'lucentGeode',
    zoneNumber: 9,
    zoneTitle: '9. THE LUCENT GEODE CAVERN',
    label: 'Autonomous Checking/ABLE Bank Management (Unprompted)',
    category: 'Finance',
    defaultStage: 1,
  },
  {
    id: 'goal_46_personal_finances',
    number: 46,
    zoneId: 'lucentGeode',
    zoneNumber: 9,
    zoneTitle: '9. THE LUCENT GEODE CAVERN',
    label: 'Personal Finances & Budgeting',
    category: 'Finance',
    defaultStage: 1,
  },
  {
    id: 'goal_47_journaling_purpose',
    number: 47,
    zoneId: 'lucentGeode',
    zoneNumber: 9,
    zoneTitle: '9. THE LUCENT GEODE CAVERN',
    label: 'Journaling Inner Purpose & Self-Worth',
    category: 'Reflection',
    defaultStage: 1,
  },

  // 10. THE LUMINOUS VAULT (4)
  {
    id: 'goal_48_memory_reason',
    number: 48,
    zoneId: 'luminousVault',
    zoneNumber: 10,
    zoneTitle: '10. THE LUMINOUS VAULT',
    label: 'Memory & Reason',
    category: 'Mastery',
    defaultStage: 1,
  },
  {
    id: 'goal_49_autonomous_alarms',
    number: 49,
    zoneId: 'luminousVault',
    zoneNumber: 10,
    zoneTitle: '10. THE LUMINOUS VAULT',
    label: 'Autonomous Launch Protocol Alarms',
    category: 'Mastery',
    defaultStage: 1,
  },
  {
    id: 'goal_50_drivers_test',
    number: 50,
    zoneId: 'luminousVault',
    zoneNumber: 10,
    zoneTitle: '10. THE LUMINOUS VAULT',
    label: "Driver's Test Completion",
    category: 'Independence',
    defaultStage: 1,
  },
  {
    id: 'goal_51_college_completion',
    number: 51,
    zoneId: 'luminousVault',
    zoneNumber: 10,
    zoneTitle: '10. THE LUMINOUS VAULT',
    label: 'College Transition Completion',
    category: 'College Transition',
    defaultStage: 1,
  },
];

export const CANONICAL_GOAL_BY_ID: Record<string, CanonicalCurriculumGoal> = Object.fromEntries(
  CANONICAL_51_GOALS.map((g) => [g.id, g])
);

export function buildDefaultGoalProgress(): Record<string, GoalProgressEntry> {
  const out: Record<string, GoalProgressEntry> = {};
  for (const g of CANONICAL_51_GOALS) {
    out[g.id] = {
      practiceCount: 0,
      stage: g.defaultStage,
      lastPracticedAt: 0,
    };
  }
  return out;
}

export function incrementGoalProgressMap(
  current: Record<string, GoalProgressEntry> | undefined,
  goalIds: string[],
  nowMs = Date.now()
): Record<string, GoalProgressEntry> {
  const next: Record<string, GoalProgressEntry> = {
    ...buildDefaultGoalProgress(),
    ...(current ?? {}),
  };
  for (const id of Array.from(new Set(goalIds))) {
    if (!CANONICAL_GOAL_BY_ID[id]) continue;
    const prev = next[id] ?? { practiceCount: 0, stage: 1 as ScaffoldingStage, lastPracticedAt: 0 };
    next[id] = {
      practiceCount: Math.min(9999, (prev.practiceCount ?? 0) + 1),
      stage: prev.stage ?? 1,
      lastPracticedAt: nowMs,
    };
  }
  return next;
}

export function mapActivityToGoalIds(input: {
  protocolId?: ProtocolId | 'SYNC' | 'EVA' | 'SANCTUM' | 'NUTRIENT';
  zoneKey?: ZoneKey;
  title?: string;
  detail?: string;
}): string[] {
  const ids = new Set<string>();
  const combined = `${input.title ?? ''} ${input.detail ?? ''}`.toLowerCase();

  if (input.protocolId === 'A') {
    ids.add('goal_02_morning_launch_11');
    ids.add('goal_03_nutrient_capsules');
    ids.add('goal_05_wake_730');
    ids.add('goal_06_am_hygiene');
    ids.add('goal_35_terminal_sync');
  } else if (input.protocolId === 'B') {
    ids.add('goal_19_note_taking_study');
    ids.add('goal_35_terminal_sync');
    ids.add('goal_37_three_second_pause');
    ids.add('goal_38_voice_situational');
  } else if (input.protocolId === 'C') {
    ids.add('goal_07_pm_shower_10m');
    ids.add('goal_33_shower_clock');
  } else if (input.protocolId === 'D') {
    ids.add('goal_08_pm_hygiene');
  } else if (input.protocolId === 'E') {
    ids.add('goal_09_bedtime_12');
    ids.add('goal_03_nutrient_capsules');
    ids.add('goal_36_timers_calendars');
  } else if (input.protocolId === 'SANCTUM') {
    ids.add('goal_22_sanctum_regulation');
    ids.add('goal_25_dbt_anxiety');
  } else if (input.protocolId === 'NUTRIENT') {
    ids.add('goal_01_pill_refill');
    ids.add('goal_03_nutrient_capsules');
  }

  if (input.zoneKey === 'verdantShoals') {
    if (/yoga|stretch/.test(combined)) ids.add('goal_11_yoga_stretching');
    if (/treadmill|bike/.test(combined)) ids.add('goal_12_treadmill_bike');
    if (/workout|movement|exercise/.test(combined)) ids.add('goal_10_exercise');
    if (/cook/.test(combined)) ids.add('goal_14_cooking_safety');
    if (/grocery|supply/.test(combined)) ids.add('goal_15_meal_grocery_plan');
    if (/meal|snack|nutrition/.test(combined)) ids.add('goal_13_balanced_meals');
    if (ids.size === 0) ids.add('goal_10_exercise');
  } else if (input.zoneKey === 'crystalReef') {
    if (/spanish|flvs/.test(combined)) ids.add('goal_20_flvs_spanish');
    if (/act|clt|trap/.test(combined)) ids.add('goal_21_act_clt_prep');
    if (/vocab|reading|decryption|alien terminal/.test(combined)) ids.add('goal_17_vocab_reading');
    if (/grammar|spelling|punctuation/.test(combined)) ids.add('goal_16_spelling_grammar');
    if (/prosthetic|note|outline|focus/.test(combined)) ids.add('goal_19_note_taking_study');
    if (/auditory/.test(combined)) ids.add('goal_18_auditory_processing');
    if (ids.size === 0) ids.add('goal_17_vocab_reading');
  } else if (input.zoneKey === 'tidecallersSanctum') {
    if (/friend|sonar ping|outreach/.test(combined)) ids.add('goal_23_friend_sonar_pings');
    if (/easy onset/.test(combined)) ids.add('goal_24_easy_onset');
    if (/dbt|anxiety/.test(combined)) ids.add('goal_25_dbt_anxiety');
    if (/meditation/.test(combined)) ids.add('goal_26_meditation');
    if (/tic/.test(combined)) ids.add('goal_27_tic_awareness');
    if (ids.size === 0) ids.add('goal_22_sanctum_regulation');
  } else if (input.zoneKey === 'shipyardSector') {
    if (/laundry/.test(combined)) ids.add('goal_28_laundry_seq');
    if (/vacuum|dish/.test(combined)) ids.add('goal_29_vacuum_dishes');
    if (/trash|garbage/.test(combined)) ids.add('goal_30_trash_cans');
    if (/tidy|bedroom|bathroom|room/.test(combined)) ids.add('goal_31_room_bath_tidy');
    if (/lunch|pack/.test(combined)) ids.add('goal_32_pack_lunch');
    if (/call your shot|called/.test(combined)) ids.add('goal_36_timers_calendars');
    if (ids.size === 0) ids.add('goal_31_room_bath_tidy');
  } else if (input.zoneKey === 'liminalLabyrinth') {
    if (/3-second|pause/.test(combined)) ids.add('goal_37_three_second_pause');
    if (/voice|volume|situational/.test(combined)) ids.add('goal_38_voice_situational');
    if (/departure|8:05/.test(combined)) ids.add('goal_34_ontime_departure');
    if (/sync/.test(combined)) ids.add('goal_35_terminal_sync');
    if (ids.size === 0) ids.add('goal_36_timers_calendars');
  }

  return Array.from(ids);
}

/**
 * Deterministic Stage-1 Anti-List Guardrail:
 * When Scaffolding Stage === 1, strip any second numbered step (`2.`, `Step 2`, etc.)
 * or bulleted multi-step lists so Blue NEVER outputs a multi-step list.
 */
export function enforceStage1SingleStep(
  rawText: string,
  _currentStepInstruction?: string | null
): string {
  const cleaned = rawText
    .replace(/\*[^*]*\*/g, ' ')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/[*#`]/g, '')
    .trim();
  if (!cleaned) return cleaned;

  // 1. Cut off if a multi-numbered step ("2.", "2)", "Step 2:", "Next, step 2") appears
  const secondStepMatch = cleaned.match(
    /(?:^|\s)(?:step\s*[2-9]|2[.)]\s+|3[.)]\s+|second,\s+|third,\s+)/i
  );
  let single = cleaned;
  if (secondStepMatch && typeof secondStepMatch.index === 'number' && secondStepMatch.index > 8) {
    single = cleaned.slice(0, secondStepMatch.index).trim();
  }

  // 2. If newlines with bullets/list lines exist, keep only first meaningful line/item
  const lines = single
    .split(/\r?\n+/)
    .map((l) => l.replace(/^\s*(?:[-•*]|\d+[.)])\s*/, '').trim())
    .filter(Boolean);
  if (lines.length > 1) {
    single = lines[0];
  } else if (lines.length === 1) {
    single = lines[0];
  }

  // Strip leading "1." or "Step 1:" / "Step One:" if present so Stage 1 sounds conversational
  single = single
    .replace(/^\s*(?:step\s*(?:one|1)\s*[:.-]\s*|1[.)]\s+)/i, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!/[.!?]$/.test(single) && single.length > 0) {
    single = `${single}.`;
  }
  return single;
}
