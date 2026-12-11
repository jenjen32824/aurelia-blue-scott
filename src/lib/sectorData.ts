import type { SectorId } from '../types/horizon';

export interface SectorDossierData {
  id: SectorId;
  zoneNumber: number;
  title: string;
  tierBadge: string;
  paletteLabel: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  theme: string;
  visualsAndAtmosphere: string;
  emotionalTone?: string;
  coreMissions: string[];
  faunaSignatures: string[];
}

export const SECTOR_DOSSIERS: Record<SectorId, SectorDossierData> = {
  horizon: {
    id: 'horizon',
    zoneNumber: 0,
    title: '0. S.S. HORIZON',
    tierBadge: 'Tier 0 — Command Hub',
    paletteLabel: 'Slate #0F172A & Cyan #00F0FF',
    primaryColor: '#00F0FF',
    secondaryColor: '#0F172A',
    accentColor: '#38BDF8',
    theme: 'Mobile Aquatic Safe Base & Central Logistics',
    visualsAndAtmosphere:
      'Sleek metallic bulkheads, glowing cyan consoles, observation windows.',
    coreMissions: [
      'Internal Logistics & Monthly Pill Refill Tracking',
      'AM & PM Hygiene Quality Verification',
      '11-Step Morning Launch (8:05–8:10 AM Departure)',
      'AM & PM Nutrient Capsules',
      'Schedule, Checking/ABLE Logistics & UNF Flight Readiness',
    ],
    faunaSignatures: [],
  },
  glowfinLagoon: {
    id: 'glowfinLagoon',
    zoneNumber: 1,
    title: '1. GLOWFIN LAGOON',
    tierBadge: 'Tier 1 ◆■■■■',
    paletteLabel: 'Ocean Teal, Cyan & Warm Gold',
    primaryColor: '#14B8A6',
    secondaryColor: '#00F0FF',
    accentColor: '#EAB308',
    theme: 'Safe-Harbor Decontamination & Daily Rhythms',
    visualsAndAtmosphere:
      'Bright bioluminescent shallow waters, silica crystal beds, glowing reeds & orange flora.',
    emotionalTone: 'Magical, serene, welcoming safe zone.',
    coreMissions: [
      '7:30 AM Wake-Up',
      'Complete Morning Launch & AM Hygiene',
      '10-Minute PM Shower Thoroughness',
      'Post-Shower PM Hygiene',
      'Nightly Bedtime Routine',
    ],
    faunaSignatures: ['Prismfin Sprite', 'Echo Reef Siren'],
  },
  verdantShoals: {
    id: 'verdantShoals',
    zoneNumber: 2,
    title: '2. VERDANT SHOALS',
    tierBadge: 'Tier 2 ◆◆■■■',
    paletteLabel: 'Forest Green #3A7A44, Golden Sunlight & Cream',
    primaryColor: '#3A7A44',
    secondaryColor: '#D4AF37',
    accentColor: '#FEF3C7',
    theme: 'Biological Vitality, Suit Fuel & Culinary Craft',
    visualsAndAtmosphere:
      'Sunlit kelp forests, seagrass meadows, mossy cavern pillars & glowing orange-spotted fungi.',
    emotionalTone: 'Peaceful, lush, alive, growing.',
    coreMissions: [
      'Exercise',
      'Yoga',
      'Stretching',
      'Treadmill/Bike Rides',
      'Balanced Meals & Healthy Snacks',
      'Cooking Safety',
      'Meal & Grocery Supply Planning',
    ],
    faunaSignatures: ['Tanglebranch Nymph', 'Mossback Scavenger'],
  },
  crystalReef: {
    id: 'crystalReef',
    zoneNumber: 3,
    title: '3. CRYSTAL REEF',
    tierBadge: 'Tier 2 ◆◆■■■',
    paletteLabel: 'Icy Blue, Crystalline White & Prismatic Coral',
    primaryColor: '#38BDF8',
    secondaryColor: '#E0F2FE',
    accentColor: '#D946EF',
    theme: 'Cognitive Clarity, Academic Focus & Recall',
    visualsAndAtmosphere:
      'Sunlit blue quartz spires, refractive crystal formations, vibrant orange & purple coral reefs.',
    emotionalTone: 'Focused clarity, reflection, alien beauty.',
    coreMissions: [
      'Spelling, Grammar & Punctuation',
      'Vocabulary & Reading Comprehension',
      'Auditory Processing',
      'Note-Taking & Study Basics',
      'FLVS Spanish',
      'ACT/CLT Prep Targeting ACT 24/CLT 82',
    ],
    faunaSignatures: ['Shardscale Glider', 'Opalite Monarch'],
  },
  tidecallersSanctum: {
    id: 'tidecallersSanctum',
    zoneNumber: 4,
    title: "4. TIDECALLER'S SANCTUM",
    tierBadge: 'Tier 3 ◆◆◆■■',
    paletteLabel: 'Sea-Green #2B6659, Warm Sand & Silver',
    primaryColor: '#2B6659',
    secondaryColor: '#E7D8B1',
    accentColor: '#CBD5E1',
    theme: 'Emotional Grounding, Social Comms & Regulation',
    visualsAndAtmosphere:
      'Ancient sunken precursor arches, glowing blue waterfalls, serene lily-pad pool.',
    emotionalTone: 'Mystical, sacred, calm, contemplative.',
    coreMissions: [
      'Sanctum Resonance Emotional Processing',
      'Friend Sonar Pings (Texts/Calls/Plans)',
      'Easy Onset Speech Calm',
      'DBT & Anxiety Tools',
      'Meditation',
      'Tic Awareness',
    ],
    faunaSignatures: ['Tideward Sentinel', 'Echo-Depth Oracle'],
  },
  shipyardSector: {
    id: 'shipyardSector',
    zoneNumber: 5,
    title: '5. SHIPYARD SECTOR',
    tierBadge: 'Tier 3 ◆◆◆■■',
    paletteLabel: 'Industrial Teal #0C8A9A, Steel Grey & Hazard Amber',
    primaryColor: '#0C8A9A',
    secondaryColor: '#64748B',
    accentColor: '#F59E0B',
    theme: 'Habitat Salvage, Chores & Logistics Readiness',
    visualsAndAtmosphere:
      'Silent underwater technological graveyard, rusted hulls, oxidized steel & amber conduits.',
    emotionalTone: 'Eerie, industrious place of fixing and salvage.',
    coreMissions: [
      'Laundry Sequencing (Start Load & Put Away Clean Laundry)',
      'Vacuuming & Dishes',
      'Household Trash + Bedroom & Bathroom Garbage Cans',
      'Bedroom & Bathroom Tidiness',
      'Pack Lunch for Tomorrow (After Dinner)',
    ],
    faunaSignatures: ['Chassiscrawler Salvager', 'Wirecoil Strider'],
  },
  liminalLabyrinth: {
    id: 'liminalLabyrinth',
    zoneNumber: 6,
    title: '6. LIMINAL LABYRINTH',
    tierBadge: 'Tier 4 ◆◆◆◆■',
    paletteLabel: 'Desaturated Yellow-Green & Dark Maroon/Amber',
    primaryColor: '#84CC16',
    secondaryColor: '#991B1B',
    accentColor: '#D97706',
    theme: 'Precision Time Calibration & Mindful Pacing',
    visualsAndAtmosphere:
      'Endless flooded Backrooms-style corridors with shallow murky water and crimson roots.',
    emotionalTone: 'Uncanny, time-bound "get in, complete, get out" focus.',
    coreMissions: [
      'Beating the 10-Minute Shower Clock',
      'On-Time 8:05 AM School Departure',
      'Terminal Synchronization',
      'Setting Timers/Calendars',
      '3-Second Pause',
      'Voice Volume & Situational Awareness',
    ],
    faunaSignatures: ['Threshold Lurker', 'Echo-Hall Stalker'],
  },
  abyssalFrontier: {
    id: 'abyssalFrontier',
    zoneNumber: 7,
    title: '7. ABYSSAL FRONTIER',
    tierBadge: 'Tier 5 ◆◆◆◆◆',
    paletteLabel: 'Deep Crimson & Obsidian',
    primaryColor: '#DC2626',
    secondaryColor: '#991B1B',
    accentColor: '#F87171',
    theme: 'High-Autonomy Deep-Trench Expeditions',
    visualsAndAtmosphere:
      'Dark volcanic ocean trenches lit by deep bioluminescence and hull searchlights.',
    emotionalTone: 'Independent, poised, steady under pressure.',
    coreMissions: [
      'Autonomous Daily Launch without Prompts',
      'Complex Multi-Step Independence Missions',
      'UNF Transition Readiness & Self-Advocacy',
    ],
    faunaSignatures: ['Leviathan Scout', 'Trench Beacon Ray'],
  },
};

// Pre-configured secret/spoiler zones kept 100% hidden from Scott unless manually unlocked in future updates
export const LOCKED_FUTURE_SECTORS = [
  {
    id: 'novaGloom',
    zoneNumber: 8,
    title: '8. NOVA GLOOM',
    tierBadge: 'SEALED ARCHIVE',
    theme: 'Deep-Ocean Cosmic Rift (Sealed)',
  },
  {
    id: 'lucentGeode',
    zoneNumber: 9,
    title: '9. THE LUCENT GEODE CAVERN',
    tierBadge: 'SEALED ARCHIVE',
    theme: 'Subterranean Luminous Crystal Hollow (Sealed)',
  },
  {
    id: 'luminousVault',
    zoneNumber: 10,
    title: '10. THE LUMINOUS VAULT',
    tierBadge: 'SEALED ARCHIVE',
    theme: 'Precursor Horizon Core (Sealed)',
  },
] as const;
