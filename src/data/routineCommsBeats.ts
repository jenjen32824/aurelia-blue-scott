import type { RoutineStepKey } from './blueVoiceVault';

export interface QuickCommsOption {
  emoji: string;
  label: string;
}

export interface RoutineBeatMeta {
  objectiveLabel: string;
  quickReplies: readonly [QuickCommsOption, QuickCommsOption];
}

export const ROUTINE_BEAT_META: Record<RoutineStepKey, RoutineBeatMeta> = {
  // PROTOCOL A: Morning Launch Sequence (Breakfast strictly before AM capsules)
  A1: {
    objectiveLabel: 'Galley Burners & Prep',
    quickReplies: [
      { emoji: '🍳', label: 'Galley lit—breakfast is cooking!' },
      { emoji: '🥞', label: 'Plate built and ready to eat!' },
    ],
  },
  A2: {
    objectiveLabel: 'Bio-Reactor Fuel Intake',
    quickReplies: [
      { emoji: '⚡', label: 'Reactor fueled—breakfast cleared!' },
      { emoji: '🍽️', label: 'Every bite gone, bring the cores!' },
    ],
  },
  A3: {
    objectiveLabel: 'AM Reactor Cores (Capsules)',
    quickReplies: [
      { emoji: '💊', label: 'AM Capsules deployed with water!' },
      { emoji: '💧', label: 'Morning organizer tray is clear!' },
    ],
  },
  A4: {
    objectiveLabel: 'Focus Fuel & Cockpit Air',
    quickReplies: [
      { emoji: '🧠', label: 'Focus boost & airways clear!' },
      { emoji: '🌬️', label: 'Supplements aboard, sensors sharp!' },
    ],
  },
  A5: {
    objectiveLabel: 'Shore-Leave Exo-Suit Armor',
    quickReplies: [
      { emoji: '🧥', label: 'Weather-matched armor equipped!' },
      { emoji: '👟', label: 'Dressed sharp and forecast-ready!' },
    ],
  },
  A6: {
    objectiveLabel: 'Periscope Molar Polish',
    quickReplies: [
      { emoji: '🪥', label: 'Teeth gleaming like sonar glass!' },
      { emoji: '✨', label: 'Back molars scrubbed—minty fresh!' },
    ],
  },
  A7: {
    objectiveLabel: 'Visor Dome Facial Wash',
    quickReplies: [
      { emoji: '🧼', label: 'Face washed and sea mist gone!' },
      { emoji: '💦', label: 'Visor dome scrubbed squeaky clean!' },
    ],
  },
  A8: {
    objectiveLabel: 'Precision Hull Spot Care',
    quickReplies: [
      { emoji: '🎯', label: 'Spot care tapped cleanly!' },
      { emoji: '🪞', label: 'Mirror radar clear—all set!' },
    ],
  },
  A9: {
    objectiveLabel: 'UV Solar Shielding',
    quickReplies: [
      { emoji: '☀️', label: 'Sunscreen shield locked on!' },
      { emoji: '🛡️', label: 'Face and neck armored vs UV!' },
    ],
  },
  A10: {
    objectiveLabel: 'Airlock Atmosphere Guard',
    quickReplies: [
      { emoji: '🧊', label: 'Deodorant on—cockpit air crisp!' },
      { emoji: '💨', label: 'Zero Mossback fumes detected!' },
    ],
  },
  A11: {
    objectiveLabel: 'Final Shore Breeze Polish',
    quickReplies: [
      { emoji: '🌊', label: 'One calm mist—not a tidal wave!' },
      { emoji: '🫡', label: 'Grooming bay shining, Commander!' },
    ],
  },
  A12: {
    objectiveLabel: 'Quarters Deck Sweep',
    quickReplies: [
      { emoji: '🛏️', label: 'Bunkroom pathways crystal clear!' },
      { emoji: '🧹', label: 'Floor cleared—zero sneak traps!' },
    ],
  },
  A13: {
    objectiveLabel: 'Waste Pod Jettison',
    quickReplies: [
      { emoji: '🗑️', label: 'Both trash cans emptied cleanly!' },
      { emoji: '♻️', label: 'Waste pods jettisoned from deck!' },
    ],
  },
  A14: {
    objectiveLabel: 'Expedition Field Pack Audit',
    quickReplies: [
      { emoji: '🎒', label: 'Lunch, water & gear all aboard!' },
      { emoji: '🥪', label: 'Packed and lined up by the hatch!' },
    ],
  },
  A15: {
    objectiveLabel: 'Airlock Departure Launch',
    quickReplies: [
      { emoji: '🚀', label: 'Hatch open—launching out the door!' },
      { emoji: '🌊', label: 'Stepping out on schedule, Blue!' },
    ],
  },

  // PROTOCOL B: Afternoon Check-In & Sensor Sweep
  B1: {
    objectiveLabel: 'Crystal Reef Focus Radar',
    quickReplies: [
      { emoji: '📡', label: 'Classroom focus rating locked in!' },
      { emoji: '🖐️', label: 'Honest radar logged for today!' },
    ],
  },
  B2: {
    objectiveLabel: 'Thruster Brake & Volume Check',
    quickReplies: [
      { emoji: '⏸️', label: 'Pause brake calibration logged!' },
      { emoji: '🎙️', label: 'Cockpit voice check recorded!' },
    ],
  },
  B3: {
    objectiveLabel: 'Afternoon Field Wins & Radar',
    quickReplies: [
      { emoji: '📝', label: 'Afternoon deck notes captured!' },
      { emoji: '🌟', label: 'All wins & plans on sonar now!' },
    ],
  },
  B4: {
    objectiveLabel: 'Shipyard Sprint or Debrief Seal',
    quickReplies: [
      { emoji: '⏱️', label: 'Shot called & debrief complete!' },
      { emoji: '✅', label: 'Afternoon sweep verified clean!' },
    ],
  },

  // PROTOCOL C: Glowfin Lagoon Decontamination Shower
  C1: {
    objectiveLabel: 'Airlock Thermal Valve Check',
    quickReplies: [
      { emoji: '🌡️', label: 'Water warm—no ice ambush!' },
      { emoji: '🚿', label: 'Valve tuned to lagoon comfort!' },
    ],
  },
  C2: {
    objectiveLabel: 'Initial Hull Warm Rinse',
    quickReplies: [
      { emoji: '💧', label: 'Under spray—head to heels soaked!' },
      { emoji: '🌊', label: 'Full warm rinse complete!' },
    ],
  },
  C3: {
    objectiveLabel: 'Visor & Behind-Ears Scrub',
    quickReplies: [
      { emoji: '🧼', label: 'Face & behind both ears scrubbed!' },
      { emoji: '👂', label: 'Washcloth hit every ear corner!' },
    ],
  },
  C4: {
    objectiveLabel: 'Clear Facial & Ear Rinse',
    quickReplies: [
      { emoji: '✨', label: 'All facial cleanser rinsed clean!' },
      { emoji: '💦', label: 'Visor dome squeaky clean now!' },
    ],
  },
  C5: {
    objectiveLabel: '2-Min Cranial-Kelp Scalp Scrub',
    quickReplies: [
      { emoji: '🫧', label: 'Full two-minute scalp scrub done!' },
      { emoji: '⏱️', label: 'Cranial kelp defeated cleanly!' },
    ],
  },
  C6: {
    objectiveLabel: 'Hair Suds Clear Flush',
    quickReplies: [
      { emoji: '🚿', label: 'Zero shampoo left behind!' },
      { emoji: '💧', label: 'Hair rinsed crystal clear!' },
    ],
  },
  C7: {
    objectiveLabel: 'Body-Wash Puff Neutralizer',
    quickReplies: [
      { emoji: '🧽', label: 'Puff lather cleared the whole hull!' },
      { emoji: '💪', label: 'Bio-fumes officially neutralized!' },
    ],
  },
  C8: {
    objectiveLabel: 'Bar-Soap Detail Scrub',
    quickReplies: [
      { emoji: '🧼', label: 'Bar soap detail zones scrubbed!' },
      { emoji: '🎯', label: 'Every nook scrubbed with zero skips!' },
    ],
  },
  C9: {
    objectiveLabel: 'Full Top-to-Bottom Rinse',
    quickReplies: [
      { emoji: '🌊', label: 'Every last bubble overboard!' },
      { emoji: '✨', label: 'Final hull rinse spotless!' },
    ],
  },
  C10: {
    objectiveLabel: 'Water Valve Shutdown',
    quickReplies: [
      { emoji: '🔒', label: 'Water handles shut tight!' },
      { emoji: '💧', label: 'Zero drips whistling in the pipe!' },
    ],
  },
  C11: {
    objectiveLabel: 'Airlock Drip Containment',
    quickReplies: [
      { emoji: '🛁', label: 'Towel-dried inside the enclosure!' },
      { emoji: '✅', label: 'Bath mat dry—decontamination done!' },
    ],
  },

  // PROTOCOL D: Post-Shower PM Hygiene
  D1: {
    objectiveLabel: 'Dry-Dock Complete Towel Off',
    quickReplies: [
      { emoji: '🧻', label: 'Hull completely towel-dried!' },
      { emoji: '💧', label: 'Zero damp patches—ready for care!' },
    ],
  },
  D2: {
    objectiveLabel: 'Evening Spot Precision Care',
    quickReplies: [
      { emoji: '🎯', label: 'Spot care tapped calmly!' },
      { emoji: '🪞', label: 'Precision care done cleanly!' },
    ],
  },
  D3: {
    objectiveLabel: 'PM Facial Hydration Seal',
    quickReplies: [
      { emoji: '🧴', label: 'PM facial moisturizer sealed!' },
      { emoji: '✨', label: 'Face & neck hydrated smoothly!' },
    ],
  },
  D4: {
    objectiveLabel: 'Full-Hull Lotion Barrier',
    quickReplies: [
      { emoji: '🛡️', label: 'Body lotion barrier locked on!' },
      { emoji: '🌊', label: 'Suit shield ready for cabin air!' },
    ],
  },
  D5: {
    objectiveLabel: 'Night-Watch Freshness Seal',
    quickReplies: [
      { emoji: '🧊', label: 'Deodorant on—dry dock complete!' },
      { emoji: '🫡', label: 'All sparkling for bedtime watch!' },
    ],
  },

  // PROTOCOL E: Bedtime Nightly Lockdown
  E1: {
    objectiveLabel: 'Night-Watch Molar Brush',
    quickReplies: [
      { emoji: '🪥', label: 'Teeth brushed for night watch!' },
      { emoji: '✨', label: 'Zero room for cavity pirates!' },
    ],
  },
  E2: {
    objectiveLabel: 'Coral Crevice Floss Sweep',
    quickReplies: [
      { emoji: '🧵', label: 'Flossed steadily—zero rushing!' },
      { emoji: '🦷', label: 'Every crevice swept clean!' },
    ],
  },
  E3: {
    objectiveLabel: 'Minty Airlock Mouthwash',
    quickReplies: [
      { emoji: '🌊', label: 'Mouthwash swished—sink closed!' },
      { emoji: '❄️', label: 'Oral care hits gold standard!' },
    ],
  },
  E4: {
    objectiveLabel: 'PM Nutrient Core Intake',
    quickReplies: [
      { emoji: '💊', label: 'PM Capsules deployed with water!' },
      { emoji: '🌙', label: 'Night tray empty & logged!' },
    ],
  },
  E5: {
    objectiveLabel: 'Dawn Chronometer Audit',
    quickReplies: [
      { emoji: '⏰', label: 'Morning alarms armed & loud!' },
      { emoji: '✅', label: 'Dawn switches verified green!' },
    ],
  },
  E6: {
    objectiveLabel: 'Wristband Sonar Strap-On',
    quickReplies: [
      { emoji: '⌚', label: 'Vibrating wristband fastened!' },
      { emoji: '🔔', label: 'Dual-layer wake defense locked!' },
    ],
  },
  E7: {
    objectiveLabel: 'Tomorrow Horizon Radar',
    quickReplies: [
      { emoji: '📅', label: 'Checked tomorrow—looks standard!' },
      { emoji: '⚡', label: 'Shift spotted—plan locked in!' },
    ],
  },
  E8: {
    objectiveLabel: 'Bedside Comms Power Dock',
    quickReplies: [
      { emoji: '🔌', label: 'Phone plugged in by the bed!' },
      { emoji: '🔋', label: 'Comms docked for full charge!' },
    ],
  },
  E9: {
    objectiveLabel: 'Bridge Final Log-Off Signal',
    quickReplies: [
      { emoji: '📡', label: 'Final Log-Off transmitted!' },
      { emoji: '🫡', label: 'Bridge watch signed off cleanly!' },
    ],
  },
  E10: {
    objectiveLabel: 'Quiet Headphone Wind-Down',
    quickReplies: [
      { emoji: '🎧', label: 'Meditation done—brain calm!' },
      { emoji: '🧘', label: 'Breathing slow and steady now!' },
    ],
  },
  E11: {
    objectiveLabel: 'Nightstand Gear Stow',
    quickReplies: [
      { emoji: '🛋️', label: 'Headphones stowed on nightstand!' },
      { emoji: '✨', label: 'Mattress clear of cables & gear!' },
    ],
  },
  E12: {
    objectiveLabel: 'Deep Harbor Sleep Watch',
    quickReplies: [
      { emoji: '😴', label: 'Lights out—Blue has the helm!' },
      { emoji: '🌙', label: 'Goodnight, S.S. Horizon!' },
    ],
  },
};

export interface ShowerCopilotPhase {
  id: string;
  startSec: number;
  endSec: number;
  title: string;
  caption: string;
  stepKey: RoutineStepKey;
  hasHalfwayScalpCue?: boolean;
}

// Anchored via Date.now() elapsed seconds for hands-free Bathroom Counter Co-Pilot mode
export const SHOWER_COPILOT_PHASES: readonly ShowerCopilotPhase[] = [
  {
    id: 'warmup_rinse',
    startSec: 0,
    endSec: 45,
    title: 'Warm-Up & Initial Hull Rinse',
    caption: 'Set water to warm comfort, step under the spray, and soak from head to heels.',
    stepKey: 'C2',
  },
  {
    id: 'face_ears',
    startSec: 45,
    endSec: 120,
    title: 'CeraVe Face & Behind-Ears Scrub + Rinse',
    caption:
      'Lather cleanser onto your washcloth, scrub face plus around & behind both ears, then rinse clean.',
    stepKey: 'C3',
  },
  {
    id: 'scalp_scrub_2m',
    startSec: 120,
    endSec: 240,
    title: '2-Minute Cranial-Kelp Scalp Scrub + Hair Rinse',
    caption:
      'Massage shampoo vigorously across your full scalp for two solid minutes, then flush every sud away.',
    stepKey: 'C5',
    hasHalfwayScalpCue: true,
  },
  {
    id: 'body_puff_bar',
    startSec: 240,
    endSec: 360,
    title: 'Body-Wash Puff + Bar Soap Detail Zones',
    caption:
      'Neutralize bio-fumes with body wash on your puff, then hit detail zones cleanly with bar soap.',
    stepKey: 'C7',
  },
  {
    id: 'final_rinse',
    startSec: 360,
    endSec: 405,
    title: 'Full Top-to-Bottom Hull Rinse',
    caption: 'Spin slowly under clear warm spray from crown to toes until zero bubbles remain.',
    stepKey: 'C9',
  },
  {
    id: 'valve_dryoff',
    startSec: 405,
    endSec: 465,
    title: 'Valve Off & Inside-Enclosure Dry-Off',
    caption:
      'Shut the water handles tight and towel dry while standing inside the shower before stepping out.',
    stepKey: 'C10',
  },
];

export const STAGE2_CLUSTER_QUICK_COMMS: readonly QuickCommsOption[] = [
  { emoji: '⚡', label: 'Cluster wing cleared—what next?' },
  { emoji: '🎯', label: 'Self-cue locked—cruising clean!' },
];

export interface Stage0ABChoice {
  id: string;
  prompt: string;
  optionA: { label: string; ackLine: string };
  optionB: { label: string; ackLine: string };
}

export interface Stage0CopilotStep {
  id: string;
  title: string;
  instruction: string;
  twoMinStarter?: boolean;
  rushGateKey?: 'shampoo_scalp' | 'brush_teeth' | 'body_wash_soap' | 'cerave_face_ears' | 'dry_in_shower';
  abChoice?: Stage0ABChoice;
}

export interface Stage0RoutineBlueprint {
  id: import('../types/horizon').TargetRoutineId;
  label: string;
  codeName: string;
  targetWindowMinutes: number;
  stallTimeoutSec: number;
  twoMinStarterInstruction: string;
  steps: readonly Stage0CopilotStep[];
}

export const TARGET_ROUTINE_LABELS: Record<
  import('../types/horizon').TargetRoutineId,
  { label: string; codeName: string; targetWindowMinutes: number }
> = {
  shower: {
    label: 'Shower (Decontamination Airlock)',
    codeName: 'PROTOCOL C · SHOWER',
    targetWindowMinutes: 10,
  },
  amHygiene: {
    label: 'AM Hygiene Routine (Steps A6–A11)',
    codeName: 'AM HYGIENE · STAGE 0',
    targetWindowMinutes: 8,
  },
  pmHygiene: {
    label: 'PM Hygiene Routine (Post-Shower)',
    codeName: 'PROTOCOL D · PM HYGIENE',
    targetWindowMinutes: 6,
  },
  bedroom: {
    label: 'Cleaning Bedroom (Shipyard Room Reset)',
    codeName: 'SHIPYARD · BEDROOM RESET',
    targetWindowMinutes: 15,
  },
  laundry: {
    label: 'Laundry (Shipyard Textile Ops)',
    codeName: 'SHIPYARD · LAUNDRY OPS',
    targetWindowMinutes: 15,
  },
  studying: {
    label: 'Studying & Homework (Quiet 5-Min Sprints)',
    codeName: 'CRYSTAL REEF · STUDY SPRINT',
    targetWindowMinutes: 25,
  },
};

export const STAGE0_COPILOT_SCRIPTS: Record<
  import('../types/horizon').TargetRoutineId,
  Stage0RoutineBlueprint
> = {
  shower: {
    id: 'shower',
    label: 'Shower (Decontamination Airlock)',
    codeName: 'STAGE 0 · SHOWER CO-PILOT',
    targetWindowMinutes: 10,
    stallTimeoutSec: 150,
    twoMinStarterInstruction:
      'Step 2-minute micro-starter: Turn on warm comfort water, test temperature with your wrist, and wet your hair and shoulders.',
    steps: [
      {
        id: 'C2',
        title: 'Water Temperature & Full Hull Soak',
        instruction:
          'Dial warm comfort temperature and let the spray soak head to heels so every decontamination pass glides cleanly.',
        twoMinStarter: true,
      },
      {
        id: 'C3',
        title: 'CeraVe Face & Behind-Ears Wash',
        instruction:
          'Pump CeraVe onto your damp washcloth and gently wash your entire face, jawline, neck, and behind both ears, then rinse clean.',
        rushGateKey: 'cerave_face_ears',
      },
      {
        id: 'C5',
        title: 'Five-Part Scalp Shampoo Pass (2 Min Steady)',
        instruction:
          'Work fingertip pads slowly across five parted scalp zones until every inch lathers cleanly before rinsing.',
        rushGateKey: 'shampoo_scalp',
        abChoice: {
          id: 'shower_scalp_route',
          prompt: 'Commander’s Choice: Which shampoo scalp pattern do you want to run first?',
          optionA: {
            label: 'A · Front Hairline Back in Rows',
            ackLine: 'Front hairline back locked in—steady fingertip rows across all five zones.',
          },
          optionB: {
            label: 'B · Temples & Sides Inward to Crown',
            ackLine: 'Temples inward locked in—work both sides cleanly up to the crown and nape.',
          },
        },
      },
      {
        id: 'C7',
        title: 'Body Wash Puff + Bar Soap Detail Zones',
        instruction:
          'Lather your puff with body wash, then finish your high-bio zones cleanly with bar soap and run a full top-to-bottom rinse.',
        rushGateKey: 'body_wash_soap',
        abChoice: {
          id: 'shower_body_order',
          prompt: 'Commander’s Choice: Which body pass goes first?',
          optionA: {
            label: 'A · Body Puff Top-Down First',
            ackLine: 'Puff top-down first, then crisp bar-soap pass at the end.',
          },
          optionB: {
            label: 'B · Washcloth & Detail Zones First',
            ackLine: 'Detail zones locked first, then full puff lather and clean rinse.',
          },
        },
      },
      {
        id: 'C11',
        title: 'Shut Water Off & Dry Inside Shower',
        instruction:
          'Turn both valves tight, wring out your hair, and towel dry head-to-ankles standing right inside the shower before stepping onto the mat.',
        rushGateKey: 'dry_in_shower',
      },
    ],
  },
  amHygiene: {
    id: 'amHygiene',
    label: 'AM Hygiene Routine (6-Step Crew Prep)',
    codeName: 'STAGE 0 · AM HYGIENE CO-PILOT',
    targetWindowMinutes: 8,
    stallTimeoutSec: 150,
    twoMinStarterInstruction:
      'Step 2-minute micro-starter: Pick up your toothbrush, load a pea-size strip of paste, and brush your upper right quadrant gently.',
    steps: [
      {
        id: 'A6',
        title: 'Four-Quadrant Toothbrush Sweep',
        instruction:
          'Brush all four mouth quadrants—front, back, and chewing surfaces—at a steady unhurried pace for a full two minutes.',
        twoMinStarter: true,
        rushGateKey: 'brush_teeth',
        abChoice: {
          id: 'am_brush_quadrant',
          prompt: 'Commander’s Choice: Which tooth quadrant are we clearing first?',
          optionA: {
            label: 'A · Upper-Right Quadrant First',
            ackLine: 'Upper-right first—thirty calm seconds per quadrant around the loop.',
          },
          optionB: {
            label: 'B · Upper-Left Quadrant First',
            ackLine: 'Upper-left first—steady circular strokes around all four corners.',
          },
        },
      },
      {
        id: 'A7',
        title: 'CeraVe Face & Neck Wash',
        instruction:
          'Wash face, chin, hairline, and behind ears with CeraVe cleanser using cool-warm water, then pat gently with a clean towel.',
        rushGateKey: 'cerave_face_ears',
      },
      {
        id: 'A8',
        title: 'Spot Treatment + Face & Neck Sunscreen Shield',
        instruction:
          'Dab prescription zit cream onto any active spots, then smooth broad-spectrum sunscreen evenly over your face and neck.',
      },
      {
        id: 'A10',
        title: 'Deodorant & Signature Cologne Seal',
        instruction:
          'Apply clean deodorant swipes under both arms, plus one subtle signature spritz on your wrist or collar.',
      },
    ],
  },
  pmHygiene: {
    id: 'pmHygiene',
    label: 'PM Hygiene Routine (Post-Shower Seal)',
    codeName: 'STAGE 0 · PM HYGIENE CO-PILOT',
    targetWindowMinutes: 6,
    stallTimeoutSec: 150,
    twoMinStarterInstruction:
      'Step 2-minute micro-starter: Stand on dry tile, confirm neck, elbows, and hair are 100% towel-dried, then pick up zit cream.',
    steps: [
      {
        id: 'D1',
        title: 'Full Hull Dry-Off Verification',
        instruction:
          'Confirm skin, ears, back, and hair are completely dry before sealing moisture onto clean skin.',
        twoMinStarter: true,
        rushGateKey: 'dry_in_shower',
      },
      {
        id: 'D2',
        title: 'Night Spot Cream + Moisture Armor Choice',
        instruction:
          'Dab a thin dot of spot cream onto blemishes, then apply both CeraVe PM face lotion and unscented body lotion cleanly.',
        abChoice: {
          id: 'pm_lotion_order',
          prompt: 'Commander’s Choice: Which armor shield are we applying first?',
          optionA: {
            label: 'A · CeraVe PM Face Shield First',
            ackLine: 'CeraVe PM face shield first, then smooth body lotion onto arms and shoulders.',
          },
          optionB: {
            label: 'B · Body Lotion First, Face Shield Second',
            ackLine: 'Body armor first, then light CeraVe PM layer across face and neck.',
          },
        },
      },
      {
        id: 'D5',
        title: 'Fresh Night Deodorant & Towel Hang',
        instruction:
          'Apply fresh deodorant swipes and hang your damp towel flat on the rack so tomorrow morning starts crisp.',
      },
    ],
  },
  bedroom: {
    id: 'bedroom',
    label: 'Cleaning Bedroom (Shipyard Room Reset)',
    codeName: 'STAGE 0 · BEDROOM CO-PILOT',
    targetWindowMinutes: 15,
    stallTimeoutSec: 150,
    twoMinStarterInstruction:
      'Step 2-minute micro-starter: Grab a trash bag and gather ONLY visible wrappers, cups, and dishes from your desk and nightstand.',
    steps: [
      {
        id: 'bedroom_trash_dishes',
        title: 'Pass 1 · Trash & Dishes Perimeter Sweep',
        instruction:
          'Walk one calm circle with a bag—collect empty bottles, plates, and wrappers only. Leave drawers and shelves alone.',
        twoMinStarter: true,
      },
      {
        id: 'bedroom_floor_or_desk',
        title: 'Pass 2 · Floor Laundry vs. Desk Clear',
        instruction:
          'Move clothes into the hamper and clear loose gear onto its home spot—one small zone at a time.',
        abChoice: {
          id: 'bedroom_zone_order',
          prompt: 'Commander’s Choice: Clear the floor first or clear the desk first?',
          optionA: {
            label: 'A · Clear the Floor First',
            ackLine: 'Floor first locked in—all laundry straight into the hamper and shoes lined up.',
          },
          optionB: {
            label: 'B · Clear the Desk First',
            ackLine: 'Desk first locked in—wipe the workspace clear so visual fog drops fast.',
          },
        },
      },
      {
        id: 'bedroom_dust_direction',
        title: 'Pass 3 · Calm Dusting Sweep',
        instruction:
          'Run your microfiber cloth across dresser, desk, and nightstand ledges in one smooth continuous pass.',
        abChoice: {
          id: 'bedroom_dust_clockwise',
          prompt:
            'Explorer Scott, would you like to go clockwise or counter-clockwise when dusting your room?',
          optionA: {
            label: 'A · Clockwise Room Sweep',
            ackLine: 'Clockwise dusting pass engaged—start at the doorway and ride the right wall around.',
          },
          optionB: {
            label: 'B · Counter-Clockwise Room Sweep',
            ackLine: 'Counter-clockwise pass engaged—sweep smoothly from the left wall back to door.',
          },
        },
      },
      {
        id: 'bedroom_bed_final',
        title: 'Pass 4 · Bed Straighten & 100% Corners Scan',
        instruction:
          'Pull sheets and blanket smooth, set pillows upright, and run one final look under the bed edge and closet corner.',
      },
    ],
  },
  laundry: {
    id: 'laundry',
    label: 'Laundry (Shipyard Textile Ops)',
    codeName: 'STAGE 0 · LAUNDRY CO-PILOT',
    targetWindowMinutes: 15,
    stallTimeoutSec: 150,
    twoMinStarterInstruction:
      'Step 2-minute micro-starter: Carry the hamper to the laundry bay and load one balanced batch into the drum.',
    steps: [
      {
        id: 'laundry_load_start',
        title: 'Sort & Load Washer / Dryer Transfer',
        instruction:
          'Check pockets for pens or earbuds, add detergent cleanly, and verify your cycle setting before sealing the door.',
        twoMinStarter: true,
      },
      {
        id: 'laundry_fold_order',
        title: 'Chunked Folding Bay (Zero Overwhelm Pile)',
        instruction:
          'Empty the clean basket onto your bed and fold in two neat groups instead of staring at one giant mountain.',
        abChoice: {
          id: 'laundry_fold_choice',
          prompt: 'Commander’s Choice: Fold shirts & hoodies first, or knock out pants & socks first?',
          optionA: {
            label: 'A · Shirts & Hoodies First',
            ackLine: 'Shirts and hoodies first—big items clear the pile fast!',
          },
          optionB: {
            label: 'B · Pants & Socks First',
            ackLine: 'Pants and socks first—pair up the socks and stack shorts clean.',
          },
        },
      },
      {
        id: 'laundry_put_away',
        title: 'Drawer & Hanger Stowaway Scan',
        instruction:
          'Place folded stacks straight into drawers and hang shirts cleanly until the laundry basket stands empty.',
      },
    ],
  },
  studying: {
    id: 'studying',
    label: 'Studying & Homework (Quiet 5-Min Sprints)',
    codeName: 'STAGE 0 · STUDY CO-PILOT',
    targetWindowMinutes: 25,
    stallTimeoutSec: 240,
    twoMinStarterInstruction:
      'Step 2-minute micro-starter: Clear only your immediate desk elbow space, pick ONE physical prosthetic, and open just problem #1.',
    steps: [
      {
        id: 'study_desk_prosthetic',
        title: 'Clear Desk + Pick Physical Prosthetic',
        instruction:
          'Move phones and clutter off your desk, grab Graph Paper, Paper Line Blinder, 3-Keyword Outline, or Speech-to-Text, and open only one page.',
        twoMinStarter: true,
      },
      {
        id: 'study_ab_entry',
        title: 'Pick Your Launch Path Before Quiet Focus',
        instruction:
          'Choose your entry angle below—then Blue drops into 100% Silent Bridge Mode for a calm 5-minute sprint.',
        abChoice: {
          id: 'study_entry_fork',
          prompt:
            'Commander’s Choice: Warm up with 2 easy items first, or dive into the main reading/practice chunk first?',
          optionA: {
            label: 'A · Warm Up With 2 Easy Items First',
            ackLine: 'Two easy items first—nice warm engine start, then quiet focus.',
          },
          optionB: {
            label: 'B · Dive Into Main Chunk First',
            ackLine: 'Main chunk first—locking bridge comms to quiet while you cruise.',
          },
        },
      },
      {
        id: 'study_quiet_sprint',
        title: 'Quiet 5-Minute Study Sprint (Blue Silent)',
        instruction:
          'Zero chatter on comms while you read, write, or solve. Blue gives one calm check-in pulse at the 5-minute boundary.',
      },
    ],
  },
};

