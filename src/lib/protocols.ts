import type { ProtocolDefinition, ProtocolId, ZoneKey } from '../types/horizon';

export interface ZoneVisualConfig {
  key: ZoneKey;
  index: number;
  label: string;
  sectorTag: string;
  primaryColor: string;
  secondaryColor: string;
  trackGlow: string;
}

export const SURFACE_ZONES: ZoneVisualConfig[] = [
  {
    key: 'glowfinLagoon',
    index: 1,
    label: 'GLOWFIN LAGOON',
    sectorTag: 'Decontamination & Hygiene',
    primaryColor: '#14B8A6',
    secondaryColor: '#EAB308',
    trackGlow: 'rgba(20, 184, 166, 0.35)',
  },
  {
    key: 'verdantShoals',
    index: 2,
    label: 'VERDANT SHOALS',
    sectorTag: 'Suit Fuel & Morning Launch',
    primaryColor: '#10B981',
    secondaryColor: '#15803D',
    trackGlow: 'rgba(16, 185, 129, 0.35)',
  },
  {
    key: 'crystalReef',
    index: 3,
    label: 'CRYSTAL REEF',
    sectorTag: 'Classroom Focus & Recall',
    primaryColor: '#38BDF8',
    secondaryColor: '#D946EF',
    trackGlow: 'rgba(56, 189, 248, 0.35)',
  },
  {
    key: 'tidecallersSanctum',
    index: 4,
    label: "TIDECALLER'S SANCTUM",
    sectorTag: 'Emotional Regulation & Recovery',
    primaryColor: '#10B981',
    secondaryColor: '#8B5CF6',
    trackGlow: 'rgba(139, 92, 246, 0.32)',
  },
  {
    key: 'shipyardSector',
    index: 5,
    label: 'SHIPYARD SECTOR',
    sectorTag: 'Habitat Maintenance & Gear',
    primaryColor: '#3B82F6',
    secondaryColor: '#F59E0B',
    trackGlow: 'rgba(59, 130, 246, 0.35)',
  },
  {
    key: 'liminalLabyrinth',
    index: 6,
    label: 'LIMINAL LABYRINTH',
    sectorTag: 'Calibration & Social Pausing',
    primaryColor: '#D97706',
    secondaryColor: '#84CC16',
    trackGlow: 'rgba(217, 119, 6, 0.32)',
  },
];

export const ABYSSAL_ZONE: ZoneVisualConfig = {
  key: 'abyssalFrontier',
  index: 7,
  label: 'ABYSSAL FRONTIER',
  sectorTag: 'Deep-Water Autonomy',
  primaryColor: '#DC2626',
  secondaryColor: '#991B1B',
  trackGlow: 'rgba(220, 38, 38, 0.4)',
};

// Calibrated proportional zone weights (at 1.0x Standard Senior-Year Pace)
export const ZONE_TELEMETRY_WEIGHTS = {
  glowfinLagoon: {
    morningLaunch: 1.8,
    showerThoroughness: 2.0,
    pmHygiene: 1.2,
    nightlyLockdown: 1.8,
  },
  verdantShoals: {
    workoutMovementEva: 2.2,
    balancedMealNutrition: 1.8,
  },
  crystalReef: {
    classroomFocusCheck: 1.0,
    vocabCatchWithBlue: 0.8,
    dedicatedStudyEva: 2.5,
  },
  tidecallersSanctum: {
    sanctumResonanceCycle: 1.5,
    friendSonarPing: 2.0,
    easyOnsetDbtMeditation: 1.5,
  },
  shipyardSector: {
    quickRoomTrashSpeedrun: 1.2,
    majorChoreSequencing: 2.5,
  },
  liminalLabyrinth: {
    terminalSync: 0.5,
    beatingShowerClock: 1.0,
    onTimeDeparture: 1.0,
    afternoonPauseAwareness: 0.8,
  },
} as const;

export function roundZonePct(val: number): number {
  return Math.max(0, Math.min(100, Math.round(val * 100) / 100));
}

export function scaleZoneDelta(basePct: number, multiplier: number = 1): number {
  const safeMult = multiplier === 0.5 || multiplier === 1.5 ? multiplier : 1;
  return Math.round(basePct * safeMult * 100) / 100;
}

export const PROTOCOLS: Record<ProtocolId, ProtocolDefinition> = {
  A: {
    id: 'A',
    codeName: 'MORNING MISSION',
    shortName: 'Morning Launch',
    subtitle: '7:30 AM Check-In, Breakfast, AM Capsules & Hygiene',
    windowLabel: '07:30 AM – 08:05 AM Departure',
    gateType: 'full_morning',
    primaryZone: 'verdantShoals',
    steps: [
      {
        id: 'A1',
        title: 'Suit Fuel Prep',
        instruction: 'Make your breakfast.',
        clusterLabel: 'Biological Fuel',
      },
      {
        id: 'A2',
        title: 'Stabilize Biological Fuel',
        instruction: 'Eat your breakfast completely to stabilize biological suit fuel before taking capsules.',
        clusterLabel: 'Biological Fuel',
      },
      {
        id: 'A3',
        title: 'AM Nutrient Payload',
        instruction: 'Deploy your daily AM Nutrient Capsule payload from your morning organizer.',
        clusterLabel: 'Biological Fuel',
      },
      {
        id: 'A4',
        title: 'Focus & Respiratory Support',
        instruction: 'Take your AM breakfast focus supplements (and nasal allergy spray if needed).',
        clusterLabel: 'Biological Fuel',
      },
      {
        id: 'A5',
        title: 'Environmental Attire',
        instruction: "Get dressed appropriately for today's local weather report and schedule.",
        clusterLabel: 'Suit & Gear Calibration',
      },
      {
        id: 'A6',
        title: 'AM Hygiene (1/6)',
        instruction: 'AM Hygiene (1/6): Brush teeth thoroughly.',
        clusterLabel: 'AM Hygiene Sequence',
      },
      {
        id: 'A7',
        title: 'AM Hygiene (2/6)',
        instruction: 'AM Hygiene (2/6): Wash face with facial cleanser.',
        clusterLabel: 'AM Hygiene Sequence',
      },
      {
        id: 'A8',
        title: 'AM Hygiene (3/6)',
        instruction: 'AM Hygiene (3/6): Apply blemish/spot care as needed.',
        clusterLabel: 'AM Hygiene Sequence',
      },
      {
        id: 'A9',
        title: 'AM Hygiene (4/6)',
        instruction: 'AM Hygiene (4/6): Apply sunscreen to face and neck.',
        clusterLabel: 'AM Hygiene Sequence',
      },
      {
        id: 'A10',
        title: 'AM Hygiene (5/6)',
        instruction: 'AM Hygiene (5/6): Apply deodorant.',
        clusterLabel: 'AM Hygiene Sequence',
      },
      {
        id: 'A11',
        title: 'AM Hygiene (6/6)',
        instruction: 'AM Hygiene (6/6): Apply cologne.',
        clusterLabel: 'AM Hygiene Sequence',
      },
      {
        id: 'A12',
        title: 'Quarters Reset',
        instruction: 'Tidy up your bedroom.',
        clusterLabel: 'Habitat & Gear',
      },
      {
        id: 'A13',
        title: 'Waste Containment Clear',
        instruction: 'Empty the bathroom and bedroom garbage cans.',
        clusterLabel: 'Habitat & Gear',
      },
      {
        id: 'A14',
        title: 'Field Pack Verification',
        instruction: 'Gather your packed lunch, filled water bottle, and all school gear.',
        clusterLabel: 'Habitat & Gear',
      },
      {
        id: 'A15',
        title: 'Final Departure Sync',
        instruction: 'Final Departure Sync — Out the door for school (Target window: 8:05–8:10 AM).',
        clusterLabel: 'Departure',
      },
    ],
  },
  B: {
    id: 'B',
    codeName: 'AFTERNOON MISSION',
    shortName: 'Afternoon Check-In',
    subtitle: 'Post-School Debrief, Shipyard Chores & Study EVA',
    windowLabel: '11:30 AM – 05:29 PM Window',
    gateType: 'abbreviated',
    primaryZone: 'crystalReef',
    steps: [
      {
        id: 'B1',
        title: 'Crystal Reef Sensor Check',
        instruction: 'Crystal Reef Sensor Check: Rate classroom focus & raising hand today (1–5 quick tap).',
        clusterLabel: 'Cognitive & Comms Sweep',
        interactiveType: 'rating_1_5',
      },
      {
        id: 'B2',
        title: 'Liminal Labyrinth Sensor Check',
        instruction:
          'Liminal Labyrinth Sensor Check: Did you apply the 3-second pause and calibrate voice volume today?',
        clusterLabel: 'Cognitive & Comms Sweep',
        interactiveType: 'pause_calibration',
      },
      {
        id: 'B3',
        title: 'Hull & Situational Check',
        instruction:
          'Hull & Situational Check: Any spontaneous field wins, workouts, friend texts, or academic tasks (Spanish / ACT 24 & CLT 82 prep) on deck this afternoon?',
        clusterLabel: 'Afternoon Operations',
        interactiveType: 'situational_note',
      },
      {
        id: 'B4',
        title: 'Shipyard "Call Your Shot" Speedrun',
        instruction:
          'Shipyard "Call Your Shot" Speedrun: Optional self-estimated countdown timer for room tidy, laundry, trash, or packing tomorrow’s lunch.',
        clusterLabel: 'Afternoon Operations',
        interactiveType: 'speedrun_timer',
      },
    ],
  },
  C: {
    id: 'C',
    codeName: 'SHOWER SEQUENCE',
    shortName: 'Decontamination Shower',
    subtitle: '10-Min Shower Sequence & Post-Shower Hygiene',
    windowLabel: '10:00 Target · 12:00 Grace',
    gateType: 'none',
    primaryZone: 'glowfinLagoon',
    targetMinutes: 10,
    maxGraceMinutes: 12,
    steps: [
      {
        id: 'C1',
        title: 'Thermal Calibration',
        instruction: 'Let water warm up.',
        clusterLabel: 'Entry & Rinse',
      },
      {
        id: 'C2',
        title: 'Primary Rinse',
        instruction: 'Step in and rinse off.',
        clusterLabel: 'Entry & Rinse',
      },
      {
        id: 'C3',
        title: 'Facial Decontamination',
        instruction:
          'Wash face with cleanser and a clean washcloth (exfoliate and scrub around/behind ears thoroughly).',
        clusterLabel: 'Head & Face',
      },
      {
        id: 'C4',
        title: 'Facial Rinse',
        instruction: 'Rinse face.',
        clusterLabel: 'Head & Face',
      },
      {
        id: 'C5',
        title: '2-Minute Scalp Scrub',
        instruction: 'Apply shampoo and scrub scalp vigorously for 2 minutes.',
        clusterLabel: 'Head & Face',
        interactiveType: 'scalp_micro_timer',
      },
      {
        id: 'C6',
        title: 'Hair Rinse',
        instruction: 'Rinse hair.',
        clusterLabel: 'Head & Face',
      },
      {
        id: 'C7',
        title: 'Primary Suit Wash',
        instruction: 'Wash body thoroughly with body wash and puff.',
        clusterLabel: 'Full Decontamination',
      },
      {
        id: 'C8',
        title: 'Secondary Detail Wash',
        instruction: 'Wash remaining regions with bar soap and washcloth.',
        clusterLabel: 'Full Decontamination',
      },
      {
        id: 'C9',
        title: 'Final Hull Rinse',
        instruction: 'Final full rinse.',
        clusterLabel: 'Exit & Dry',
      },
      {
        id: 'C10',
        title: 'Valve Shutdown',
        instruction: 'Turn off water.',
        clusterLabel: 'Exit & Dry',
      },
      {
        id: 'C11',
        title: 'In-Enclosure Dry',
        instruction: 'Dry off while still standing inside the shower.',
        clusterLabel: 'Exit & Dry',
      },
    ],
  },
  D: {
    id: 'D',
    codeName: 'POST-SHOWER HYGIENE',
    shortName: 'Post-Shower PM Hygiene',
    subtitle: 'Drying Off, Facial Care, Lotion & Deodorant',
    windowLabel: '10:00 Target',
    gateType: 'none',
    primaryZone: 'glowfinLagoon',
    targetMinutes: 10,
    steps: [
      {
        id: 'D1',
        title: 'Complete Dry-Off',
        instruction: 'Finish drying off completely.',
        clusterLabel: 'Skin Prep',
      },
      {
        id: 'D2',
        title: 'Targeted Blemish Care',
        instruction: 'Apply blemish/spot care as needed.',
        clusterLabel: 'Skin Prep',
      },
      {
        id: 'D3',
        title: 'PM Facial Seal',
        instruction: 'Apply PM facial moisturizer to face.',
        clusterLabel: 'Hydration & Seal',
      },
      {
        id: 'D4',
        title: 'Body Barrier',
        instruction: 'Apply body lotion.',
        clusterLabel: 'Hydration & Seal',
      },
      {
        id: 'D5',
        title: 'Final Application',
        instruction: 'Apply deodorant.',
        clusterLabel: 'Hydration & Seal',
      },
    ],
  },
  E: {
    id: 'E',
    codeName: 'BEDTIME MISSION',
    shortName: 'Nightly Lockdown',
    subtitle: 'PM Capsules, Bedtime Prep & Alarms',
    windowLabel: '10:00 Prep Target · Standby until 07:30',
    gateType: 'abbreviated',
    primaryZone: 'tidecallersSanctum',
    targetMinutes: 10,
    steps: [
      {
        id: 'E1',
        title: 'Oral Decontamination (1/3)',
        instruction: 'Brush teeth thoroughly.',
        clusterLabel: 'Evening Hygiene',
      },
      {
        id: 'E2',
        title: 'Oral Decontamination (2/3)',
        instruction: 'Floss teeth.',
        clusterLabel: 'Evening Hygiene',
      },
      {
        id: 'E3',
        title: 'Oral Decontamination (3/3)',
        instruction: 'Rinse with mouthwash.',
        clusterLabel: 'Evening Hygiene',
      },
      {
        id: 'E4',
        title: 'PM Nutrient Payload',
        instruction: 'Deploy your evening PM Nutrient Capsule payload from your night organizer.',
        clusterLabel: 'Evening Payload',
      },
      {
        id: 'E5',
        title: 'Wake-Up Chronometer',
        instruction: 'Set and verify your 7:30 AM wake-up alarm(s).',
        clusterLabel: 'Systems & Alarms',
      },
      {
        id: 'E6',
        title: 'Haptic Wristband Sync',
        instruction: 'Put on your physical wristband alarm.',
        clusterLabel: 'Systems & Alarms',
      },
      {
        id: 'E7',
        title: 'Next-Day Horizon Scan',
        instruction: 'Check the calendar on your phone for tomorrow’s schedule.',
        clusterLabel: 'Systems & Alarms',
        interactiveType: 'bedtime_horizon_scan',
      },
      {
        id: 'E8',
        title: 'Comms Power Dock',
        instruction: 'Plug your phone in to charge near your bed.',
        clusterLabel: 'Systems & Alarms',
      },
      {
        id: 'E9',
        title: 'Transmit Final Log-Off',
        instruction: 'Transmit Final Log-Off to close the day.',
        clusterLabel: 'Standby Transition',
        interactiveType: 'final_logoff',
      },
      {
        id: 'E10',
        title: 'Bedtime Meditation',
        instruction:
          'Lay down in bed with headphones and start your 10–15 minute bedtime meditation.',
        clusterLabel: 'Standby Transition',
        interactiveType: 'meditation_timer',
      },
      {
        id: 'E11',
        title: 'Equipment Stowage',
        instruction: 'Set headphones and items aside when meditation finishes.',
        clusterLabel: 'Standby Transition',
      },
      {
        id: 'E12',
        title: 'Night-Watch Standby',
        instruction: 'Sleep — S.S. Horizon entering Night-Watch Standby until 07:30.',
        clusterLabel: 'Standby Transition',
      },
    ],
  },
};

export interface SmartTimeRecommendation {
  windowName: string;
  timeRange: string;
  primaryProtocol: ProtocolId;
  secondaryProtocol?: ProtocolId;
  syncNote: string;
}

export function getSmartTimeRecommendation(hour: number): SmartTimeRecommendation {
  if (hour >= 5 && (hour < 11 || (hour === 11 && new Date().getMinutes() < 30))) {
    return {
      windowName: 'Morning Launch Window',
      timeRange: '05:00 – 11:29',
      primaryProtocol: 'A',
      syncNote: 'Full Morning Synchronization & Overnight Capsule Release',
    };
  }
  if (hour >= 11 && (hour < 17 || (hour === 17 && new Date().getMinutes() < 30))) {
    return {
      windowName: 'Afternoon Telemetry Window',
      timeRange: '11:30 – 17:29',
      primaryProtocol: 'B',
      syncNote: 'Abbreviated Synchronization & 60-Second Post-School Sensor Sweep',
    };
  }
  return {
    windowName: 'Evening Containment & Night-Watch Window',
    timeRange: '17:30 – 04:59',
    primaryProtocol: 'C',
    secondaryProtocol: 'E',
    syncNote: 'Glowfin Lagoon Decontamination Shower or Nightly Lockdown · Overnight Capsule Containment Active',
  };
}
