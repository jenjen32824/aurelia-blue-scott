// 12 Built-In Suit & Ship Upgrade Blueprint Rewards (6 Exo-Suit + 6 S.S. Horizon)
// Unlocks 1 Blueprint automatically whenever Scott crosses 50% or 100% Stability in any Surface Zone (6 zones × 2 milestones = 12 Blueprints).

import type { ZoneKey, ZonesMap } from '../types/horizon';

export type UpgradeCategory = 'exo' | 'ship';

export interface BlueprintUpgradeDef {
  id: string;
  order: number;
  category: UpgradeCategory;
  name: string;
  code: string;
  zoneKey: ZoneKey;
  zoneLabel: string;
  thresholdPct: 50 | 100;
  tagline: string;
  specs: [string, string, string];
  benefit: string;
  svgKind:
    | 'gloves'
    | 'visor'
    | 'rebreather'
    | 'boots'
    | 'beacon_rig'
    | 'exo_frame'
    | 'hull_patch'
    | 'bioreactor'
    | 'biome_scanner'
    | 'silent_thrusters'
    | 'drone_bay'
    | 'cyclops_shield';
}

export const SUIT_AND_SHIP_BLUEPRINTS: BlueprintUpgradeDef[] = [
  // 6 EXO-SUIT UPGRADES
  {
    id: 'exo_hydro_thermal_gloves',
    order: 1,
    category: 'exo',
    name: 'Hydro-Thermal Gloves',
    code: 'EXO-01',
    zoneKey: 'glowfinLagoon',
    zoneLabel: 'Glowfin Lagoon',
    thresholdPct: 50,
    tagline: 'Insulated Micro-Servo Grip Liners',
    specs: ['Thermal Rating: +45C Vent Safe', 'Grip Torque: 2.4x Titanium Hold', 'Power Draw: 0.4 kW Passive'],
    benefit: 'Safely handles hot volcanic vent minerals and delicate bioluminescent coral samples.',
    svgKind: 'gloves',
  },
  {
    id: 'exo_sonar_pulse_visor',
    order: 2,
    category: 'exo',
    name: 'Sonar Pulse Visor',
    code: 'EXO-02',
    zoneKey: 'glowfinLagoon',
    zoneLabel: 'Glowfin Lagoon',
    thresholdPct: 100,
    tagline: 'AR Acoustic Bathymetry HUD Helmet',
    specs: ['Ping Range: 180m 3D Wireframe', 'Clarity: Zero-Turbidity Overlay', 'Sync: Direct Blue Telemetry'],
    benefit: 'Projects topographic contour lines and hidden cave exits cleanly across low-visibility waters.',
    svgKind: 'visor',
  },
  {
    id: 'exo_rebreather_mk2',
    order: 3,
    category: 'exo',
    name: 'Rebreather Mk II',
    code: 'EXO-03',
    zoneKey: 'verdantShoals',
    zoneLabel: 'Verdant Shoals',
    thresholdPct: 50,
    tagline: 'Closed-Loop Depth O2 Recycler',
    specs: ['O2 Efficiency: +100% Below 300ft', 'Scrubber: Dual Kelp-CO2 Core', 'Breathing: Zero-Effort Valve'],
    benefit: 'Eliminates depth-pressure oxygen penalty so deep dives feel calm and unhurried.',
    svgKind: 'rebreather',
  },
  {
    id: 'exo_mag_grip_boots',
    order: 4,
    category: 'exo',
    name: 'Mag-Grip Dive Boots',
    code: 'EXO-04',
    zoneKey: 'verdantShoals',
    zoneLabel: 'Verdant Shoals',
    thresholdPct: 100,
    tagline: 'Electro-Adhesive Trench Treads',
    specs: ['Lock Force: 420 kgf on Basalt', 'Current Hold: 8-Knot Surge', 'Mode: Auto Heel Release'],
    benefit: 'Anchors Explorer Scott steady onto sloped hull plating and swift tidal shelf ledges.',
    svgKind: 'boots',
  },
  {
    id: 'exo_biolum_beacon_rig',
    order: 5,
    category: 'exo',
    name: 'Bioluminescent Beacon Rig',
    code: 'EXO-05',
    zoneKey: 'crystalReef',
    zoneLabel: 'Crystal Reef',
    thresholdPct: 50,
    tagline: 'Harmonic Cyan Navigation Array',
    specs: ['Nodes: 6 Deployable Pylons', 'Beacon Color: 495nm Ice Cyan', 'Battery: Crystal Solar Harvest'],
    benefit: 'Marks twisty Crystal Reef & labyrinth passages with bright pulsing waypoints back to base.',
    svgKind: 'beacon_rig',
  },
  {
    id: 'exo_abyssal_pressure_frame',
    order: 6,
    category: 'exo',
    name: 'Abyssal Pressure Exo-Frame',
    code: 'EXO-06',
    zoneKey: 'crystalReef',
    zoneLabel: 'Crystal Reef',
    thresholdPct: 100,
    tagline: 'Plasteel articulated Spine Struts',
    specs: ['Crush Depth: 2,200 ft Rated', 'Joints: Titanium Torsion Rings', 'Weight: Neutral Buoyancy'],
    benefit: 'Protects suit integrity under crushing deep-trench atmosphere during abyssal expeditions.',
    svgKind: 'exo_frame',
  },

  // 6 S.S. HORIZON SHIP UPGRADES
  {
    id: 'ship_titanium_hull_patch',
    order: 7,
    category: 'ship',
    name: 'Titanium Hull Patch',
    code: 'SHIP-01',
    zoneKey: 'tidecallersSanctum',
    zoneLabel: "Tidecaller's Sanctum",
    thresholdPct: 50,
    tagline: 'Self-Sealing Plasteel Bulkhead Plating',
    specs: ['Hull Integrity: +350 Structural', 'Seam Seal: Nano-Weld Polymer', 'Micro-Fracture: Auto-Repair'],
    benefit: 'Reinforces S.S. Horizon outer ribs against sharp obsidian ridges and pressure shocks.',
    svgKind: 'hull_patch',
  },
  {
    id: 'ship_bio_reactor_tuning',
    order: 8,
    category: 'ship',
    name: 'Bio-Reactor Core Tuning',
    code: 'SHIP-02',
    zoneKey: 'tidecallersSanctum',
    zoneLabel: "Tidecaller's Sanctum",
    thresholdPct: 100,
    tagline: 'High-Output Kelp Thermal Chamber',
    specs: ['Yield: +65% Watts per Sample', 'Thermal Loop: Zero Waste Heat', 'Grid: Instant Bridge Capacitor'],
    benefit: 'Doubles reserve reactor wattage for long lighting, fabricator runs, and beacon recharging.',
    svgKind: 'bioreactor',
  },
  {
    id: 'ship_long_range_scanner',
    order: 9,
    category: 'ship',
    name: 'Long-Range Biome Scanner',
    code: 'SHIP-03',
    zoneKey: 'shipyardSector',
    zoneLabel: 'Shipyard Sector',
    thresholdPct: 50,
    tagline: 'Multi-Beam Bathymetric Hull Array',
    specs: ['Radius: 500m High-Res Sweep', 'Lock: Fauna + Salvage Signatures', 'Antenna: Retractable Dorsal Fin'],
    benefit: 'Reveals hidden precursor drydocks, salvage caches, and pelagic species across the planetary map.',
    svgKind: 'biome_scanner',
  },
  {
    id: 'ship_silent_drive_thrusters',
    order: 10,
    category: 'ship',
    name: 'Silent Drive Thrusters',
    code: 'SHIP-04',
    zoneKey: 'shipyardSector',
    zoneLabel: 'Shipyard Sector',
    thresholdPct: 100,
    tagline: 'Whisper-Cavitation Impeller Shroud',
    specs: ['Acoustic Signature: -82 dB Drop', 'Cruising Drag: Ultra-Low Eddy', 'Stealth: Leviathan-Safe Glide'],
    benefit: 'Lets S.S. Horizon glide silently beside sensitive deep fauna without startling a single fin.',
    svgKind: 'silent_thrusters',
  },
  {
    id: 'ship_autonomous_drone_bay',
    order: 11,
    category: 'ship',
    name: 'Automated Ballast Stabilizers',
    code: 'SHIP-05',
    zoneKey: 'liminalLabyrinth',
    zoneLabel: 'Liminal Labyrinth',
    thresholdPct: 50,
    tagline: 'Dynamic Trim & Ballast Hydro-Control',
    specs: ['Trim Response: 4ms Hydro-Vanes', 'Roll Dampening: +88% Surge Hold', 'Dock: Bridge Auto-Level Link'],
    benefit:
      'Automatically balances ballast tanks during steep dive angles and turbulent cross-currents.',
    svgKind: 'drone_bay',
  },
  {
    id: 'ship_deep_trench_cyclops_shield',
    order: 12,
    category: 'ship',
    name: 'Deep-Trench Cyclops Shield',
    code: 'SHIP-06',
    zoneKey: 'liminalLabyrinth',
    zoneLabel: 'Liminal Labyrinth',
    thresholdPct: 100,
    tagline: 'Ionic Harmonic Hull Perimeter Matrix',
    specs: ['Field Output: 360deg Ion Barrier', 'Impact Buffer: High-Impulse Damp', 'Trigger: Smart Collision Guard'],
    benefit: 'Surrounds the vessel with a shimmering cyan force shield ready for final deep-trench descent.',
    svgKind: 'cyclops_shield',
  },
];

export const EXO_SUIT_BLUEPRINTS = SUIT_AND_SHIP_BLUEPRINTS.filter((b) => b.category === 'exo');
export const SHIP_BLUEPRINTS = SUIT_AND_SHIP_BLUEPRINTS.filter((b) => b.category === 'ship');

export const STARTER_SURFACE_ZONES: ZoneKey[] = [
  'glowfinLagoon',
  'verdantShoals',
  'crystalReef',
  'tidecallersSanctum',
  'shipyardSector',
  'liminalLabyrinth',
];

export const SUIT_UPGRADE_CODES = EXO_SUIT_BLUEPRINTS.map((b) => b.code);
export const SHIP_UPGRADE_CODES = SHIP_BLUEPRINTS.map((b) => b.code);

export function codesToUpgradeIds(codes: string[] = []): string[] {
  const codeSet = new Set(codes.map((c) => c.toUpperCase()));
  return SUIT_AND_SHIP_BLUEPRINTS.filter((b) => codeSet.has(b.code.toUpperCase())).map((b) => b.id);
}

export function upgradeIdsToCodes(ids: string[] = []): {
  suitCodes: string[];
  shipCodes: string[];
} {
  const idSet = new Set(ids);
  return {
    suitCodes: EXO_SUIT_BLUEPRINTS.filter((b) => idSet.has(b.id)).map((b) => b.code),
    shipCodes: SHIP_BLUEPRINTS.filter((b) => idSet.has(b.id)).map((b) => b.code),
  };
}

/**
 * Sequential 1-at-a-time upgrade milestone rule:
 * - Each of the 6 starter surface zones at >=50% grants 1 Exo-Suit upgrade (EXO-01..EXO-06 in sequence).
 * - Each of the 6 starter surface zones at >=100% grants 1 Ship upgrade (SHIP-01..SHIP-06 in sequence).
 * Preserves any individually unlocked/awarded codes & IDs and awards ONLY the next unearned slot per newly crossed milestone.
 */
export function evaluateZoneMilestoneUpgrades(
  zones: ZonesMap,
  currentUnlockedIds: string[] = [],
  currentEarnedSuitCodes?: string[],
  currentEarnedShipCodes?: string[]
): {
  nextSuitCodes: string[];
  nextShipCodes: string[];
  nextUnlockedIds: string[];
  newlyUnlocked: BlueprintUpgradeDef[];
} {
  const derivedFromIds = upgradeIdsToCodes(currentUnlockedIds);
  const suitSet = new Set<string>(
    currentEarnedSuitCodes !== undefined ? currentEarnedSuitCodes : derivedFromIds.suitCodes
  );
  const shipSet = new Set<string>(
    currentEarnedShipCodes !== undefined ? currentEarnedShipCodes : derivedFromIds.shipCodes
  );
  const unlockedSet = new Set<string>([
    ...currentUnlockedIds,
    ...codesToUpgradeIds([...suitSet, ...shipSet]),
  ]);
  const newlyUnlocked: BlueprintUpgradeDef[] = [];

  const zonesAt50 = Math.min(
    EXO_SUIT_BLUEPRINTS.length,
    STARTER_SURFACE_ZONES.filter((k) => (zones[k] ?? 0) >= 50).length
  );
  const zonesAt100 = Math.min(
    SHIP_BLUEPRINTS.length,
    STARTER_SURFACE_ZONES.filter((k) => (zones[k] ?? 0) >= 100).length
  );

  for (const bp of EXO_SUIT_BLUEPRINTS) {
    if (suitSet.size >= zonesAt50) break;
    if (!suitSet.has(bp.code)) {
      suitSet.add(bp.code);
      unlockedSet.add(bp.id);
      newlyUnlocked.push(bp);
    }
  }

  for (const bp of SHIP_BLUEPRINTS) {
    if (shipSet.size >= zonesAt100) break;
    if (!shipSet.has(bp.code)) {
      shipSet.add(bp.code);
      unlockedSet.add(bp.id);
      newlyUnlocked.push(bp);
    }
  }

  return {
    nextSuitCodes: EXO_SUIT_BLUEPRINTS.map((b) => b.code).filter((c) => suitSet.has(c)),
    nextShipCodes: SHIP_BLUEPRINTS.map((b) => b.code).filter((c) => shipSet.has(c)),
    nextUnlockedIds: SUIT_AND_SHIP_BLUEPRINTS.map((b) => b.id).filter((id) => unlockedSet.has(id)),
    newlyUnlocked,
  };
}
