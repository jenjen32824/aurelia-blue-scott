import {
  hasReachedAcademicTarget,
  type HorizonShipState,
} from '../types/horizon';
import { SUIT_AND_SHIP_BLUEPRINTS, type BlueprintUpgradeDef } from './upgradesCatalog';

export type TransmissionId =
  | 't00'
  | 't01'
  | 't02'
  | 't03'
  | 't04'
  | 't05'
  | 't06'
  | 't07'
  | 't08'
  | 't09';

export type TransmissionVisualMode =
  | 'opening_video'
  | 'suit_blueprint'
  | 'ship_blueprint'
  | 'subterranean_relic'
  | 'abyssal_zone'
  | 'archipelago_lab'
  | 'nova_gloom'
  | 'lucent_geode'
  | 'luminous_vault'
  | 'grand_finale';

export interface CanonicalTransmissionDef {
  id: TransmissionId;
  number: string; // '00'..'08'
  unlockIndex: number; // 1..9
  title: string;
  shortTitle: string;
  subtitle: string;
  script: string;
  lockedBadge: string;
  unlockRequirement: string;
  visualMode: TransmissionVisualMode;
  primaryColor: string;
}

export const CANONICAL_TRANSMISSIONS: CanonicalTransmissionDef[] = [
  {
    id: 't00',
    number: '00',
    unlockIndex: 1,
    title: 'Transmission 00: S.S. Horizon Crash & Awakening',
    shortTitle: 'Crash & Awakening',
    subtitle: 'Day One Priority Intercept · Aurelia Blue Genesis Video Transmission',
    script:
      'Explorer Scott, S.S. Horizon emergency beacon active! Welcome aboard the bridge—our surface hull systems are online and ready for your expedition across Aurelia Blue.',
    lockedBadge: '[UNLOCKED — DAY ONE]',
    unlockRequirement: 'Unlocked by default for Day One Explorer Arrival.',
    visualMode: 'opening_video',
    primaryColor: '#38BDF8',
  },
  {
    id: 't01',
    number: '01',
    unlockIndex: 2,
    title: 'Transmission 01: Exo-Suit Upgrade Fabricated',
    shortTitle: 'Exo-Suit Upgrade',
    subtitle: 'Live Fabricator Relay · Holographic Exo-Suit Blueprint Schematic',
    script:
      'Explorer Scott, fabricator cycle complete! Your new Exo-Suit upgrade is forged, calibrated, and online for deeper exploration.',
    lockedBadge: '[LOCKED — SUIT UPGRADE REQUIRED]',
    unlockRequirement: 'Triggers automatically whenever an Exo-Suit Upgrade is earned.',
    visualMode: 'suit_blueprint',
    primaryColor: '#22D3EE',
  },
  {
    id: 't02',
    number: '02',
    unlockIndex: 3,
    title: 'Transmission 02: S.S. Horizon Ship Upgrade Installed',
    shortTitle: 'Ship Upgrade Installed',
    subtitle: 'Hull Engineering Uplink · Holographic Vessel Schematic',
    script:
      'Engineering milestone confirmed, Explorer Scott! S.S. Horizon just installed a new hull system upgrade to expand our ocean range.',
    lockedBadge: '[LOCKED — SHIP UPGRADE REQUIRED]',
    unlockRequirement: 'Triggers automatically whenever an S.S. Horizon Ship Upgrade is earned.',
    visualMode: 'ship_blueprint',
    primaryColor: '#34D399',
  },
  {
    id: 't03',
    number: '03',
    unlockIndex: 4,
    title: 'Transmission 03: Deep Trench Breach: Abyssal Frontier',
    shortTitle: 'Abyssal Frontier',
    subtitle: 'Zone 7 Bathymetric Breach · Abyssal Frontier Illuminated',
    script:
      'Warning. Crushing depth threshold crossed. Commander Scott, by mastering all six surface sectors, you have unlocked the Abyssal Frontier. Hull armor is holding against extreme trench pressure, and long-range sonar detects colossal Leviathan signatures moving in the dark. Switch to deep-trench floodlights and hold your nerve.',
    lockedBadge: '[LOCKED — ABYSSAL FRONTIER SEALED]',
    unlockRequirement: 'Triggers when Abyssal Frontier (Zone 7) unlocks (abyssalUnlocked === true).',
    visualMode: 'abyssal_zone',
    primaryColor: '#F43F5E',
  },
  {
    id: 't04',
    number: '04',
    unlockIndex: 5,
    title: 'Transmission 04: Surface Anomaly: 4% Landmass & Creature Creation Lab',
    shortTitle: 'Archipelago & Creature Lab',
    subtitle: 'Uncharted Aurelian Archipelago · ACT 24 / CLT 82 Milestone Intercept',
    script:
      'Priority surface lock confirmed! Explorer Scott, on a world covered in ninety-six percent ocean, your academic mastery has unlocked the Aurelian Archipelago—the four-percent island landmass at the edge of our sensors. We have breached the surface and powered up an abandoned xenobiology research station. The Creature Creation Lab is now yours to command.',
    lockedBadge: '[LOCKED — ACT 24/CLT 82 REQUIRED]',
    unlockRequirement:
      'Triggers automatically when actScore >= 24, cltScore >= 82, or archipelagoUnlocked === true.',
    visualMode: 'archipelago_lab',
    primaryColor: '#38BDF8',
  },
  {
    id: 't05',
    number: '05',
    unlockIndex: 6,
    title: 'Transmission 05: Subterranean Breach I: Nova Gloom',
    shortTitle: 'Nova Gloom Breach',
    subtitle: 'Deep Descent Level Three · 2,500 ft Sunken Precursor Ruins',
    script:
      'Seismic alert! Deep-crust seal disengaged at twenty-five hundred feet. Explorer Scott, your sustained independence has fractured the trench floor, revealing Level Three of the Deep Descent. Ancient Precursor stone ruins and eerie chartreuse bioluminescence are emerging through pitch-black water. Welcome to Nova Gloom.',
    lockedBadge: '[LOCKED — NOVA GLOOM SEALED]',
    unlockRequirement: 'Triggers when Nova Gloom (2,500 ft) unlocks (novaGloomUnlocked === true).',
    visualMode: 'nova_gloom',
    primaryColor: '#A3E635',
  },
  {
    id: 't06',
    number: '06',
    unlockIndex: 7,
    title: 'Transmission 06: Subterranean Relic & Artifact Discovery',
    shortTitle: 'Relic Discovery',
    subtitle: 'Deep-Crust Containment Uplink · Relics #S01–#S18 Archive',
    script:
      'High-density geological signature secured! Explorer Scott, deep-crust scanners have extracted an ancient relic preserved beneath immense planetary pressure. Your discovery has been decontaminated and permanently archived inside the Subterranean Relic and Artifact Vault.',
    lockedBadge: '[LOCKED — RELIC DISCOVERY REQUIRED]',
    unlockRequirement: 'Triggers whenever Scott earns a Subterranean Relic (#S01–#S18).',
    visualMode: 'subterranean_relic',
    primaryColor: '#F59E0B',
  },
  {
    id: 't07',
    number: '07',
    unlockIndex: 8,
    title: 'Transmission 07: Subterranean Breach II: The Lucent Geode Cavern',
    shortTitle: 'Lucent Geode Breach',
    subtitle: 'Deep Descent Level Two · 4,000 ft Quartz Crystal Cathedral',
    script:
      'Subterranean breach level two! At four thousand feet beneath the crust, extreme pressure has forged a cathedral of towering cyan quartz spires and cosmic starlight. Your unprompted consistency under pressure brought us here, Commander. Welcome to The Lucent Geode Cavern.',
    lockedBadge: '[LOCKED — LUCENT GEODE SEALED]',
    unlockRequirement:
      'Triggers when The Lucent Geode Cavern (4,000 ft) unlocks (lucentGeodeUnlocked === true).',
    visualMode: 'lucent_geode',
    primaryColor: '#22D3EE',
  },
  {
    id: 't08',
    number: '08',
    unlockIndex: 9,
    title: 'Transmission 08: Subterranean Breach III: The Luminous Vault',
    shortTitle: 'Luminous Vault Breach',
    subtitle: 'Core Archive · 6,000 ft Heart of Aurelia Blue',
    script:
      'Final depth seal unlocked. Six thousand feet below the ocean surface, we have entered the heart of Aurelia Blue. Dark Precursor pillars surround a massive radiant amber-gold energy core. Few explorers ever achieve total autonomous mastery. Welcome to The Luminous Vault.',
    lockedBadge: '[LOCKED — LUMINOUS VAULT SEALED]',
    unlockRequirement:
      'Triggers when The Luminous Vault (6,000 ft) unlocks (luminousVaultUnlocked === true).',
    visualMode: 'luminous_vault',
    primaryColor: '#F59E0B',
  },
  {
    id: 't09',
    number: '09',
    unlockIndex: 10,
    title: 'Transmission 09: Grand Finale: Zypurium Stowaway Reveal & Flight Launch to UNF',
    shortTitle: 'Grand Finale & UNF Launch',
    subtitle: 'S.S. Horizon Closing Ceremony · Zypurium Reveal & Flight Launch to UNF',
    script:
      'Wait... did you hear that in the overhead vent? Lifeform scan complete! Commander Scott, the mysterious Zypurium was never lost in the wild—it stowed away aboard the S.S. Horizon and has traveled beside you this entire time! All planetary databanks are complete, atmospheric flight engines are fully repaired, and launch trajectory is locked for UNF. Initiate liftoff whenever you are ready, Marine Biologist Scott.',
    lockedBadge: '[LOCKED — 100% PROGRAM MASTERY REQUIRED]',
    unlockRequirement: 'Triggers ONLY when programMasteryComplete === true.',
    visualMode: 'grand_finale',
    primaryColor: '#FBBF24',
  },
];

export function getTransmissionDurationSec(id: TransmissionId): number {
  if (id === 't00') return 15;
  if (id === 't01' || id === 't02') return 12;
  if (id === 't09') return 24;
  return 20;
}

export function isCanonicalTransmissionUnlocked(
  id: TransmissionId,
  shipState: HorizonShipState
): boolean {
  const unlockedIds = shipState.unlockedUpgrades ?? [];
  const hasSuit =
    (shipState.earnedSuitUpgrades ?? []).length >= 1 ||
    unlockedIds.some((u) => u.startsWith('exo_'));
  const hasShip =
    (shipState.earnedShipUpgrades ?? []).length >= 1 ||
    unlockedIds.some((u) => u.startsWith('ship_'));
  const hasRelic =
    (shipState.unlockedRelicIds ?? shipState.unlockedRelics ?? []).length >= 1;
  const actMet = hasReachedAcademicTarget(shipState);
  const abyssalUnlocked = Boolean(
    shipState.abyssalVisible || (shipState as { abyssalUnlocked?: boolean }).abyssalUnlocked
  );

  switch (id) {
    case 't00':
      return true;
    case 't01':
      return hasSuit || shipState.unlockedTransmissions >= 2;
    case 't02':
      return hasShip || shipState.unlockedTransmissions >= 3;
    case 't03':
      return abyssalUnlocked || shipState.unlockedTransmissions >= 4;
    case 't04':
      return actMet || shipState.unlockedTransmissions >= 5;
    case 't05':
      return Boolean(shipState.novaGloomUnlocked) || shipState.unlockedTransmissions >= 6;
    case 't06':
      return hasRelic || shipState.unlockedTransmissions >= 7;
    case 't07':
      return Boolean(shipState.lucentGeodeUnlocked) || shipState.unlockedTransmissions >= 8;
    case 't08':
      return Boolean(shipState.luminousVaultUnlocked) || shipState.unlockedTransmissions >= 9;
    case 't09':
      return shipState.programMasteryComplete === true;
    default:
      return false;
  }
}

export function resolveBlueprintForTransmission(
  id: 't01' | 't02',
  unlockedUpgradeIds: string[] = [],
  overrideUpgradeId?: string,
  earnedCodes: string[] = []
): BlueprintUpgradeDef {
  if (overrideUpgradeId) {
    const exact = SUIT_AND_SHIP_BLUEPRINTS.find(
      (b) => b.id === overrideUpgradeId || b.code === overrideUpgradeId
    );
    if (exact) return exact;
  }
  const cat = id === 't01' ? 'exo' : 'ship';
  const catBps = SUIT_AND_SHIP_BLUEPRINTS.filter((b) => b.category === cat);
  const codeSet = new Set(earnedCodes.map((c) => c.toUpperCase()));
  const unlockedMatches = catBps.filter(
    (b) => unlockedUpgradeIds.includes(b.id) || codeSet.has(b.code.toUpperCase())
  );
  if (unlockedMatches.length > 0) {
    return unlockedMatches[unlockedMatches.length - 1];
  }
  return catBps[0];
}

export function getTransmissionBlueBriefing(
  id: TransmissionId,
  shipState: HorizonShipState,
  opts?: { upgradeId?: string; relicId?: string; isPreview?: boolean }
): string {
  const title = shipState.selectedTitle || 'Explorer Scott';

  switch (id) {
    case 't00':
      return `${title}, S.S. Horizon emergency beacon active! Welcome aboard the bridge—our surface hull systems are online and ready for your expedition across Aurelia Blue.`;
    case 't01': {
      const bp = resolveBlueprintForTransmission(
        't01',
        shipState.unlockedUpgrades,
        opts?.upgradeId,
        shipState.earnedSuitUpgrades
      );
      return `${title}, fabricator cycle complete! Your new Exo-Suit upgrade, the ${bp.name}, is forged and online. ${bp.benefit}`;
    }
    case 't02': {
      const bp = resolveBlueprintForTransmission(
        't02',
        shipState.unlockedUpgrades,
        opts?.upgradeId,
        shipState.earnedShipUpgrades
      );
      return `Engineering milestone confirmed, ${title}! S.S. Horizon just installed the ${bp.name}. ${bp.benefit}`;
    }
    case 't03':
      return 'Warning. Crushing depth threshold crossed. Commander Scott, by mastering all six surface sectors, you have unlocked the Abyssal Frontier. Hull armor is holding against extreme trench pressure, and long-range sonar detects colossal Leviathan signatures moving in the dark. Switch to deep-trench floodlights and hold your nerve.';
    case 't04':
      return 'Priority surface lock confirmed! Explorer Scott, on a world covered in ninety-six percent ocean, your academic mastery has unlocked the Aurelian Archipelago—the four-percent island landmass at the edge of our sensors. We have breached the surface and powered up an abandoned xenobiology research station. The Creature Creation Lab is now yours to command.';
    case 't05':
      return 'Seismic alert! Deep-crust seal disengaged at twenty-five hundred feet. Explorer Scott, your sustained independence has fractured the trench floor, revealing Level Three of the Deep Descent. Ancient Precursor stone ruins and eerie chartreuse bioluminescence are emerging through pitch-black water. Welcome to Nova Gloom.';
    case 't06':
      return 'High-density geological signature secured! Explorer Scott, deep-crust scanners have extracted an ancient relic preserved beneath immense planetary pressure. Your discovery has been decontaminated and permanently archived inside the Subterranean Relic and Artifact Vault.';
    case 't07':
      return 'Subterranean breach level two! At four thousand feet beneath the crust, extreme pressure has forged a cathedral of towering cyan quartz spires and cosmic starlight. Your unprompted consistency under pressure brought us here, Commander. Welcome to The Lucent Geode Cavern.';
    case 't08':
      return 'Final depth seal unlocked. Six thousand feet below the ocean surface, we have entered the heart of Aurelia Blue. Dark Precursor pillars surround a massive radiant amber-gold energy core. Few explorers ever achieve total autonomous mastery. Welcome to The Luminous Vault.';
    case 't09':
      return 'Wait... did you hear that in the overhead vent? Lifeform scan complete! Commander Scott, the mysterious Zypurium was never lost in the wild—it stowed away aboard the S.S. Horizon and has traveled beside you this entire time! All planetary databanks are complete, atmospheric flight engines are fully repaired, and launch trajectory is locked for UNF. Initiate liftoff whenever you are ready, Marine Biologist Scott.';
    default: {
      const def = CANONICAL_TRANSMISSIONS.find((t) => t.id === id);
      return def?.script || `${title}, S.S. Horizon holographic transmission standing by.`;
    }
  }
}
