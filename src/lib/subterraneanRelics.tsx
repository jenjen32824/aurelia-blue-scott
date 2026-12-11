import React from 'react';
import type { BookPageSlotKey, SubterraneanZoneId } from '../types/horizon';

export type RelicCategory =
  | 'Fossil'
  | 'Shell'
  | 'Sunken Treasure'
  | 'Crystal'
  | 'Gem'
  | 'Geode'
  | 'Precursor Artifact';

export interface SubterraneanRelicDef {
  id: string; // 'S01'..'S18'
  code: string; // '#S01'..'#S18'
  order: number; // 1..18
  name: string;
  zoneId: SubterraneanZoneId;
  zoneNumber: 8 | 9 | 10;
  zoneTitle: string;
  depthLabel: string;
  category: RelicCategory;
  composition: string;
  rarityLabel: string;
  fieldNotes: string;
  blueDiscoveryLine: string;
  bookSlotKey: BookPageSlotKey;
  primaryColor: string;
  secondaryColor: string;
  glowColor: string;
}

export const SUBTERRANEAN_RELIC_ZONES: Array<{
  zoneId: SubterraneanZoneId;
  zoneNumber: 8 | 9 | 10;
  title: string;
  subtitle: string;
  depthLabel: string;
  primaryColor: string;
  accentColor: string;
}> = [
  {
    zoneId: 'novaGloom',
    zoneNumber: 8,
    title: 'Zone 8 · Nova Gloom',
    subtitle: 'Fossils, Shells & Sunken Treasure',
    depthLabel: '2,500 ft',
    primaryColor: '#10B981',
    accentColor: '#EAB308',
  },
  {
    zoneId: 'lucentGeode',
    zoneNumber: 9,
    title: 'Zone 9 · The Lucent Geode Cavern',
    subtitle: 'Crystals, Gems & Harmonic Geodes',
    depthLabel: '4,000 ft',
    primaryColor: '#A855F7',
    accentColor: '#38BDF8',
  },
  {
    zoneId: 'luminousVault',
    zoneNumber: 10,
    title: 'Zone 10 · The Luminous Vault',
    subtitle: 'Ancient Alien Precursor Artifacts',
    depthLabel: '6,000 ft',
    primaryColor: '#F59E0B',
    accentColor: '#5CE1E6',
  },
];

export const SUBTERRANEAN_RELICS: SubterraneanRelicDef[] = [
  // ZONE 8 · NOVA GLOOM (2,500 ft) — #S01 to #S06
  {
    id: 'S01',
    code: '#S01',
    order: 1,
    name: 'Ammonite of the Gloaming',
    zoneId: 'novaGloom',
    zoneNumber: 8,
    zoneTitle: 'Nova Gloom',
    depthLabel: '2,500 ft',
    category: 'Fossil',
    composition: 'Calcified Aragonia & Emerald Bio-Silica',
    rarityLabel: 'Nova Specimen',
    fieldNotes:
      'A spiraled Paleozoic cephalopod shell infused over millennia with emerald thermal-vent silicates. Faint bioluminescent filaments still trace its golden suture chambers.',
    blueDiscoveryLine:
      'Sensors lock onto an Ammonite of the Gloaming at 2,500 feet—fossilized spiral chambers glowing bright emerald!',
    bookSlotKey: 'relic_s01',
    primaryColor: '#10B981',
    secondaryColor: '#FACC15',
    glowColor: 'rgba(16, 185, 129, 0.45)',
  },
  {
    id: 'S02',
    code: '#S02',
    order: 2,
    name: 'Petrified Leviathan Tooth',
    zoneId: 'novaGloom',
    zoneNumber: 8,
    zoneTitle: 'Nova Gloom',
    depthLabel: '2,500 ft',
    category: 'Fossil',
    composition: 'Obsidian-Dentin Mineralization',
    rarityLabel: 'Nova Apex Fossil',
    fieldNotes:
      'A nine-inch serrated enamel crown shed by an ancient deep-trench leviathan before tectonic subduction sealed the Nova Gloom basin.',
    blueDiscoveryLine:
      'Whoa—that sonar return is a Petrified Leviathan Tooth! Good thing its former owner left the sector a few million years ago.',
    bookSlotKey: 'relic_s02',
    primaryColor: '#34D399',
    secondaryColor: '#FDE68A',
    glowColor: 'rgba(52, 211, 153, 0.4)',
  },
  {
    id: 'S03',
    code: '#S03',
    order: 3,
    name: 'Vent-Forged Pyrite Nautilus',
    zoneId: 'novaGloom',
    zoneNumber: 8,
    zoneTitle: 'Nova Gloom',
    depthLabel: '2,500 ft',
    category: 'Shell',
    composition: 'Iron Sulfide Crystal & Mother-of-Pearl',
    rarityLabel: 'Hydrothermal Rare',
    fieldNotes:
      'Superheated black-smoker plumes replaced every microscopic septum of this nautilus shell with gleaming brass pyrite cubes.',
    blueDiscoveryLine:
      'Hydrothermal alchemy complete! We recovered a Vent-Forged Pyrite Nautilus lined with shimmering brass crystal.',
    bookSlotKey: 'relic_s03',
    primaryColor: '#F59E0B',
    secondaryColor: '#10B981',
    glowColor: 'rgba(245, 158, 11, 0.45)',
  },
  {
    id: 'S04',
    code: '#S04',
    order: 4,
    name: 'Echo-Glass Conch',
    zoneId: 'novaGloom',
    zoneNumber: 8,
    zoneTitle: 'Nova Gloom',
    depthLabel: '2,500 ft',
    category: 'Shell',
    composition: 'Translucent Silica Nacre',
    rarityLabel: 'Acoustic Curio',
    fieldNotes:
      'Blowing a sonar pulse across its flared lip sustains a pure 528 Hz standing wave through volcanic kelp forests.',
    blueDiscoveryLine:
      'Acoustic array calibrated! That Echo-Glass Conch rings like an underwater cathedral bell across the hull.',
    bookSlotKey: 'relic_s04',
    primaryColor: '#2DD4BF',
    secondaryColor: '#A7F3D0',
    glowColor: 'rgba(45, 212, 191, 0.45)',
  },
  {
    id: 'S05',
    code: '#S05',
    order: 5,
    name: 'Fossilized Sea-Lily Crown',
    zoneId: 'novaGloom',
    zoneNumber: 8,
    zoneTitle: 'Nova Gloom',
    depthLabel: '2,500 ft',
    category: 'Fossil',
    composition: 'Jade Crinoid Calcite Matrix',
    rarityLabel: 'Plume Specimen',
    fieldNotes:
      'Delicate feathery arms of an ancient crinoid preserved mid-bloom inside a slab of deep-basin greenstone.',
    blueDiscoveryLine:
      'Specimen logged—a Fossilized Sea-Lily Crown frozen mid-bloom in emerald stone inside Nova Gloom.',
    bookSlotKey: 'relic_s05',
    primaryColor: '#22C55E',
    secondaryColor: '#67E8F9',
    glowColor: 'rgba(34, 197, 94, 0.4)',
  },
  {
    id: 'S06',
    code: '#S06',
    order: 6,
    name: "Sunken Navigator's Astrolabe",
    zoneId: 'novaGloom',
    zoneNumber: 8,
    zoneTitle: 'Nova Gloom',
    depthLabel: '2,500 ft',
    category: 'Sunken Treasure',
    composition: 'Orichalcum Bronze & Luminous Emerald Lens',
    rarityLabel: 'Sunken Relic',
    fieldNotes:
      'An antique bathymetric sighting ring bearing twin concentric star-charts and a self-righting gimbal etched with pre-Horizon depth glyphs.',
    blueDiscoveryLine:
      'Incredible find! Sensors uncovered a Sunken Navigator Astrolabe resting beside the jade obelisks.',
    bookSlotKey: 'relic_s06',
    primaryColor: '#EAB308',
    secondaryColor: '#10B981',
    glowColor: 'rgba(234, 179, 8, 0.45)',
  },

  // ZONE 9 · THE LUCENT GEODE CAVERN (4,000 ft) — #S07 to #S12
  {
    id: 'S07',
    code: '#S07',
    order: 7,
    name: 'Heart of the Geode',
    zoneId: 'lucentGeode',
    zoneNumber: 9,
    zoneTitle: 'The Lucent Geode Cavern',
    depthLabel: '4,000 ft',
    category: 'Geode',
    composition: 'Amethystine Vug & Cyan Quartz Core',
    rarityLabel: 'Cavern Heart',
    fieldNotes:
      'A spherical basalt nodule split open to reveal razor-sharp violet amethyst points cradling a suspended icy-blue crystal nucleus.',
    blueDiscoveryLine:
      'Crystal resonance peaked at 4,000 feet! Explorer Scott just secured the Heart of the Geode.',
    bookSlotKey: 'relic_s07',
    primaryColor: '#A855F7',
    secondaryColor: '#38BDF8',
    glowColor: 'rgba(168, 85, 247, 0.5)',
  },
  {
    id: 'S08',
    code: '#S08',
    order: 8,
    name: 'Starlight Fluorite Octahedron',
    zoneId: 'lucentGeode',
    zoneNumber: 9,
    zoneTitle: 'The Lucent Geode Cavern',
    depthLabel: '4,000 ft',
    category: 'Crystal',
    composition: 'Zoned UV-Luminescent Calcium Fluoride',
    rarityLabel: 'Geometric Gem',
    fieldNotes:
      'A naturally cleaved eight-sided crystal displaying concentric phantoms of magenta, teal, and indigo under the Exo-Suit floodlight.',
    blueDiscoveryLine:
      'Geometric perfection archived! That Starlight Fluorite Octahedron glows like a miniature lighthouse under UV sonar.',
    bookSlotKey: 'relic_s08',
    primaryColor: '#C084FC',
    secondaryColor: '#22D3EE',
    glowColor: 'rgba(192, 132, 252, 0.45)',
  },
  {
    id: 'S09',
    code: '#S09',
    order: 9,
    name: 'Prismatic Abyssal Opal',
    zoneId: 'lucentGeode',
    zoneNumber: 9,
    zoneTitle: 'The Lucent Geode Cavern',
    depthLabel: '4,000 ft',
    category: 'Gem',
    composition: 'Hydrous Amorphous Silica Play-of-Color',
    rarityLabel: 'Cavern Ultra Gem',
    fieldNotes:
      'Formed under extreme cavern hydrostatic pressure, microscopic silica spheres diffract cyan, violet, and solar-gold fire across every facet.',
    blueDiscoveryLine:
      'Spectrometer readings are off the charts—we recovered a Prismatic Abyssal Opal from the crystal ledge.',
    bookSlotKey: 'relic_s09',
    primaryColor: '#38BDF8',
    secondaryColor: '#F472B6',
    glowColor: 'rgba(56, 189, 248, 0.5)',
  },
  {
    id: 'S10',
    code: '#S10',
    order: 10,
    name: 'Twin-Spire Celestite Cluster',
    zoneId: 'lucentGeode',
    zoneNumber: 9,
    zoneTitle: 'The Lucent Geode Cavern',
    depthLabel: '4,000 ft',
    category: 'Crystal',
    composition: 'Orthorhombic Strontium Sulfate',
    rarityLabel: 'Sky-Stone Cluster',
    fieldNotes:
      'Two needle-clear sky-blue tabular towers fused in harmonic symmetry above a bed of frosty silver druzy crystal.',
    blueDiscoveryLine:
      'Twin-Spire Celestite Cluster extracted cleanly—zero crystal fractures detected by the manipulator claw.',
    bookSlotKey: 'relic_s10',
    primaryColor: '#60A5FA',
    secondaryColor: '#E0F2FE',
    glowColor: 'rgba(96, 165, 250, 0.45)',
  },
  {
    id: 'S11',
    code: '#S11',
    order: 11,
    name: 'Imperial Topaz Core',
    zoneId: 'lucentGeode',
    zoneNumber: 9,
    zoneTitle: 'The Lucent Geode Cavern',
    depthLabel: '4,000 ft',
    category: 'Gem',
    composition: 'Honey-Amber Aluminum Fluorosilicate',
    rarityLabel: 'Thermal Gem',
    fieldNotes:
      'Translucent amber prism radiating warm optical refraction even in the cold darkness 4,000 feet beneath Aurelia.',
    blueDiscoveryLine:
      'An Imperial Topaz Core! Looks like someone trapped a ray of surface sunlight inside violet cavern stone.',
    bookSlotKey: 'relic_s11',
    primaryColor: '#F59E0B',
    secondaryColor: '#A855F7',
    glowColor: 'rgba(245, 158, 11, 0.45)',
  },
  {
    id: 'S12',
    code: '#S12',
    order: 12,
    name: 'Singing Quartz Tuning Shard',
    zoneId: 'lucentGeode',
    zoneNumber: 9,
    zoneTitle: 'The Lucent Geode Cavern',
    depthLabel: '4,000 ft',
    category: 'Crystal',
    composition: 'Piezo-Electric Titanium Quartz',
    rarityLabel: 'Harmonic Crystal',
    fieldNotes:
      'Generates sympathetic acoustic vibrations whenever S.S. Horizon sonar sweeps the Lucent Geode cathedral.',
    blueDiscoveryLine:
      'Hear that harmonic ring? Our Singing Quartz Tuning Shard locks right onto the S.S. Horizon compass frequency.',
    bookSlotKey: 'relic_s12',
    primaryColor: '#818CF8',
    secondaryColor: '#5CE1E6',
    glowColor: 'rgba(129, 140, 248, 0.5)',
  },

  // ZONE 10 · THE LUMINOUS VAULT (6,000 ft) — #S13 to #S18
  {
    id: 'S13',
    code: '#S13',
    order: 13,
    name: 'Precursor Data Tablet',
    zoneId: 'luminousVault',
    zoneNumber: 10,
    zoneTitle: 'The Luminous Vault',
    depthLabel: '6,000 ft',
    category: 'Precursor Artifact',
    composition: 'Carved Alien Onyx & Hard-Light Ion Matrix',
    rarityLabel: 'Precursor Archive',
    fieldNotes:
      'A crystalline obsidian slab etched with interlocking cyan circuit glyphs that awaken upon bio-scanner proximity.',
    blueDiscoveryLine:
      'Ancient Alien Precursor data matrix verified! Decoding the Precursor Data Tablet at 6,000 feet now.',
    bookSlotKey: 'relic_s13',
    primaryColor: '#5CE1E6',
    secondaryColor: '#F59E0B',
    glowColor: 'rgba(92, 225, 230, 0.5)',
  },
  {
    id: 'S14',
    code: '#S14',
    order: 14,
    name: 'Aurelian Gravity Sphere',
    zoneId: 'luminousVault',
    zoneNumber: 10,
    zoneTitle: 'The Luminous Vault',
    depthLabel: '6,000 ft',
    category: 'Precursor Artifact',
    composition: 'Levitating Neutronium-Alloy Gyroscope',
    rarityLabel: 'Precursor Core',
    fieldNotes:
      'Two counter-rotating golden rings orbit a miniature cyan plasma orb inside zero-friction magnetic suspension.',
    blueDiscoveryLine:
      'Gravity anomaly stabilized! Scott just retrieved an Aurelian Gravity Sphere hovering inches above the vault pedestal.',
    bookSlotKey: 'relic_s14',
    primaryColor: '#F59E0B',
    secondaryColor: '#38BDF8',
    glowColor: 'rgba(245, 158, 11, 0.55)',
  },
  {
    id: 'S15',
    code: '#S15',
    order: 15,
    name: "Architect's Resonance Key",
    zoneId: 'luminousVault',
    zoneNumber: 10,
    zoneTitle: 'The Luminous Vault',
    depthLabel: '6,000 ft',
    category: 'Precursor Artifact',
    composition: 'Gilded Phase-Crystalline Tuning Conduit',
    rarityLabel: 'Master Conduit',
    fieldNotes:
      'An elongated ceremonial trident-key designed to open locked vault bulkheads across Aurelia deep sectors.',
    blueDiscoveryLine:
      'Vault interlock unlocked—Scott recovered the Architect Resonance Key from the golden sanctuary.',
    bookSlotKey: 'relic_s15',
    primaryColor: '#FBBF24',
    secondaryColor: '#5CE1E6',
    glowColor: 'rgba(251, 191, 36, 0.5)',
  },
  {
    id: 'S16',
    code: '#S16',
    order: 16,
    name: 'Star-Map Hologram Disc',
    zoneId: 'luminousVault',
    zoneNumber: 10,
    zoneTitle: 'The Luminous Vault',
    depthLabel: '6,000 ft',
    category: 'Precursor Artifact',
    composition: 'Refractive Gold-Glass Constellation Projector',
    rarityLabel: 'Astrogation Artifact',
    fieldNotes:
      'Projects a rotating 3D celestial chart linking Aurelia Blue coordinates back across interstellar corridors toward Earth.',
    blueDiscoveryLine:
      'Astrogation breakthrough! That Star-Map Hologram Disc plots the exact trajectory corridor home from Aurelia Blue.',
    bookSlotKey: 'relic_s16',
    primaryColor: '#38BDF8',
    secondaryColor: '#F59E0B',
    glowColor: 'rgba(56, 189, 248, 0.5)',
  },
  {
    id: 'S17',
    code: '#S17',
    order: 17,
    name: 'Chrono-Stasis Vial',
    zoneId: 'luminousVault',
    zoneNumber: 10,
    zoneTitle: 'The Luminous Vault',
    depthLabel: '6,000 ft',
    category: 'Precursor Artifact',
    composition: 'Suspended Golden Ion-Plasma Ampoule',
    rarityLabel: 'Temporal Relic',
    fieldNotes:
      'A double-capped crystalline cylinder holding a weightless droplet of ancient golden vault energy that refuses to ripple under motion.',
    blueDiscoveryLine:
      'Telemetry check: the plasma inside this Chrono-Stasis Vial is holding perfectly motionless inside zero-time stasis!',
    bookSlotKey: 'relic_s17',
    primaryColor: '#F59E0B',
    secondaryColor: '#A7F3D0',
    glowColor: 'rgba(245, 158, 11, 0.5)',
  },
  {
    id: 'S18',
    code: '#S18',
    order: 18,
    name: 'Crown of the Luminous Vault',
    zoneId: 'luminousVault',
    zoneNumber: 10,
    zoneTitle: 'The Luminous Vault',
    depthLabel: '6,000 ft',
    category: 'Precursor Artifact',
    composition: 'Sovereign Precursor Electrum & Cyan Ion Prism',
    rarityLabel: 'Vault Crown Apex',
    fieldNotes:
      'The supreme artifact of the 6,000-foot Luminous Vault—a radiant multi-spired crest harmonizing all three subterranean chambers.',
    blueDiscoveryLine:
      'All vault harmonics aligned! Explorer Scott has claimed the Crown of the Luminous Vault—all 18 Subterranean Relics await mastery!',
    bookSlotKey: 'relic_s18',
    primaryColor: '#FBBF24',
    secondaryColor: '#5CE1E6',
    glowColor: 'rgba(251, 191, 36, 0.6)',
  },
];

export function getRelicById(relicId: string): SubterraneanRelicDef | undefined {
  return SUBTERRANEAN_RELICS.find((r) => r.id === relicId);
}

export function getRelicsByZone(zoneId: SubterraneanZoneId): SubterraneanRelicDef[] {
  return SUBTERRANEAN_RELICS.filter((r) => r.zoneId === zoneId);
}

export function pickNextLockedRelic(
  unlockedRelics: string[] = [],
  preferredZone?: SubterraneanZoneId
): SubterraneanRelicDef | null {
  const unlockedSet = new Set(unlockedRelics);
  if (preferredZone) {
    const zoneMatch = SUBTERRANEAN_RELICS.find(
      (r) => r.zoneId === preferredZone && !unlockedSet.has(r.id)
    );
    if (zoneMatch) return zoneMatch;
  }
  return SUBTERRANEAN_RELICS.find((r) => !unlockedSet.has(r.id)) ?? null;
}

/** High-resolution built-in SVG plate for each of the 18 Subterranean Relics (#S01-#S18) */
export const SubterraneanRelicSvg: React.FC<{
  relic: SubterraneanRelicDef;
  className?: string;
  unlocked?: boolean;
  lockedSilhouette?: boolean;
}> = ({ relic, className = 'h-full w-full', unlocked, lockedSilhouette = false }) => {
  const isLocked = unlocked === false || lockedSilhouette;
  const p = isLocked ? '#334155' : relic.primaryColor;
  const s = isLocked ? '#475569' : relic.secondaryColor;
  const gradId = `relic_grad_${relic.id}`;
  const bgId = `relic_bg_${relic.id}`;

  return (
    <svg
      viewBox="0 0 640 360"
      className={className}
      aria-label={isLocked ? `Sealed Relic ${relic.code}` : relic.name}
    >
      <defs>
        <radialGradient id={bgId} cx="50%" cy="46%" r="60%">
          <stop offset="0%" stopColor={p} stopOpacity={isLocked ? 0.14 : 0.38} />
          <stop offset="48%" stopColor="#12141d" stopOpacity="0.97" />
          <stop offset="100%" stopColor="#090a0f" stopOpacity="1" />
        </radialGradient>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={p} />
          <stop offset="45%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor={s} />
        </linearGradient>
        <radialGradient id={`${bgId}_spec`} cx="45%" cy="35%" r="48%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={isLocked ? 0.04 : 0.35} />
          <stop offset="60%" stopColor={s} stopOpacity={isLocked ? 0.03 : 0.18} />
          <stop offset="100%" stopColor="#090a0f" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="640" height="360" fill={`url(#${bgId})`} />
      <rect width="640" height="360" fill={`url(#${bgId}_spec)`} />

      {/* Antique Bronze-Gold Outer Filigree Border */}
      <rect
        x="14"
        y="14"
        width="612"
        height="332"
        rx="10"
        fill="none"
        stroke={isLocked ? '#334155' : '#D97706'}
        strokeOpacity={isLocked ? 0.3 : 0.55}
        strokeWidth="1.5"
      />

      {/* Ancient Precursor Rune Matrix */}
      <g stroke={isLocked ? '#475569' : '#22D3EE'} strokeOpacity={isLocked ? 0.1 : 0.2} strokeWidth="1">
        <circle cx="320" cy="180" r="76" fill="none" strokeDasharray="4 6" />
        <circle cx="320" cy="180" r="118" fill="none" stroke="#F59E0B" strokeOpacity={isLocked ? 0.08 : 0.24} />
        <circle cx="320" cy="180" r="158" fill="none" strokeDasharray="2 8" />
        <polygon points="320,38 450,180 320,322 190,180" fill="none" strokeOpacity={isLocked ? 0.06 : 0.14} />
        <line x1="110" y1="180" x2="530" y2="180" />
        <line x1="320" y1="30" x2="320" y2="330" />
      </g>

      {/* Bronze & Cyan Corner Rune Brackets */}
      <g stroke={isLocked ? '#475569' : '#F59E0B'} strokeOpacity={isLocked ? 0.35 : 0.72} strokeWidth="2.5" fill="none">
        <path d="M28 56 V28 H60 M36 36 H48 V48" />
        <path d="M580 28 H612 V56 M592 36 H604 V48" />
        <path d="M28 304 V332 H60 M36 324 H48 V312" />
        <path d="M580 332 H612 V304 M592 324 H604 V312" />
      </g>

      {/* Obsidian Stone Pedestal & Caustic Specular Glow */}
      <ellipse cx="320" cy="274" rx="116" ry="18" fill="#18141c" stroke={isLocked ? '#334155' : '#D97706'} strokeOpacity="0.45" />
      <ellipse cx="320" cy="272" rx="92" ry="13" fill={p} fillOpacity={isLocked ? 0.12 : 0.28} />
      <ellipse cx="320" cy="271" rx="54" ry="7" fill={s} fillOpacity={isLocked ? 0.1 : 0.45} />

      {/* Individual Relic Silhouette / Multi-Layered Vector Specimen */}
      <g
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={isLocked ? 0.38 : 1}
      >
        {relic.id === 'S01' && (
          <g>
            {/* Ammonite spiral with chambers */}
            <path
              d="M320 180 m-8 0 a8 8 0 1 1 16 0 a16 16 0 1 1 -32 0 a26 26 0 1 1 52 0 a40 40 0 1 1 -80 0 a58 58 0 1 1 116 0 a78 78 0 1 1 -156 0"
              fill={p}
              fillOpacity="0.18"
            />
            <line x1="320" y1="102" x2="320" y2="180" stroke={s} strokeOpacity="0.65" />
            <line x1="398" y1="180" x2="320" y2="180" stroke={s} strokeOpacity="0.65" />
            <line x1="320" y1="258" x2="320" y2="180" stroke={s} strokeOpacity="0.65" />
            <line x1="255" y1="140" x2="320" y2="180" stroke={s} strokeOpacity="0.55" />
            <line x1="372" y1="126" x2="320" y2="180" stroke={s} strokeOpacity="0.55" />
            <circle cx="320" cy="180" r="6" fill={s} />
          </g>
        )}

        {relic.id === 'S02' && (
          <g>
            {/* Giant serrated Leviathan Tooth */}
            <path
              d="M275 88 Q330 82 374 108 Q364 180 318 258 Q284 192 275 88 Z"
              fill={p}
              fillOpacity="0.24"
            />
            <path d="M278 106 L370 124" stroke={s} strokeWidth="2.5" />
            <path d="M294 148 Q322 146 346 162" stroke={s} strokeWidth="2" strokeOpacity="0.7" />
            <path d="M304 188 Q322 186 334 198" stroke={s} strokeWidth="2" strokeOpacity="0.7" />
            <path d="M272 128 L266 135 L275 142 L270 150 L280 158 L276 166" stroke={s} strokeWidth="2" />
          </g>
        )}

        {relic.id === 'S03' && (
          <g>
            {/* Pyrite Nautilus + geometric pyrite crystals */}
            <path
              d="M242 204 C242 124 316 86 382 114 C422 132 426 196 382 228 C346 254 276 244 242 204 Z"
              fill={p}
              fillOpacity="0.22"
            />
            <rect x="304" y="142" width="26" height="26" rx="2" fill={s} fillOpacity="0.35" />
            <rect x="326" y="156" width="20" height="20" rx="2" fill={p} fillOpacity="0.45" />
            <path d="M350 112 L334 176 M382 144 L334 176 M382 198 L334 176" stroke={s} strokeWidth="2" />
          </g>
        )}

        {relic.id === 'S04' && (
          <g>
            {/* Echo-Glass Conch + sound ripples */}
            <path
              d="M250 226 L318 92 L396 184 Q404 226 352 246 Q284 252 250 226 Z"
              fill={p}
              fillOpacity="0.22"
            />
            <path d="M292 144 Q332 132 364 162" stroke={s} />
            <path d="M276 178 Q328 164 378 198" stroke={s} />
            <path d="M412 140 Q432 162 418 192" stroke={s} strokeOpacity="0.8" />
            <path d="M432 126 Q458 160 438 206" stroke={s} strokeOpacity="0.5" />
          </g>
        )}

        {relic.id === 'S05' && (
          <g>
            {/* Sea-Lily Crinoid Crown in stone */}
            <polygon points="236,106 404,96 426,242 222,250" fill={p} fillOpacity="0.14" />
            <path d="M320 238 V178" stroke={s} strokeWidth="4" />
            <path d="M320 178 Q284 148 264 114 M320 178 Q304 136 296 106 M320 178 V104 M320 178 Q336 136 346 106 M320 178 Q356 148 378 114" stroke={s} />
            <circle cx="320" cy="178" r="10" fill={p} fillOpacity="0.45" />
          </g>
        )}

        {relic.id === 'S06' && (
          <g>
            {/* Sunken Navigator's Astrolabe */}
            <circle cx="320" cy="176" r="76" fill={p} fillOpacity="0.15" />
            <circle cx="320" cy="176" r="56" stroke={s} />
            <circle cx="320" cy="100" r="10" />
            <line x1="258" y1="212" x2="382" y2="140" stroke={s} strokeWidth="4" />
            <line x1="268" y1="146" x2="372" y2="206" stroke={p} strokeOpacity="0.7" />
            <circle cx="320" cy="176" r="16" fill={s} fillOpacity="0.4" />
          </g>
        )}

        {relic.id === 'S07' && (
          <g>
            {/* Heart of the Geode */}
            <path
              d="M236 184 Q236 104 320 96 Q406 104 404 184 Q396 254 320 258 Q244 254 236 184 Z"
              fill={p}
              fillOpacity="0.22"
            />
            <polygon points="320,126 350,174 320,224 290,174" fill={s} fillOpacity="0.55" />
            <polygon points="274,154 298,176 276,204 260,178" fill={p} fillOpacity="0.5" />
            <polygon points="366,154 380,178 364,204 342,176" fill={p} fillOpacity="0.5" />
          </g>
        )}

        {relic.id === 'S08' && (
          <g>
            {/* Starlight Fluorite Octahedron */}
            <polygon points="320,86 402,176 320,262 238,176" fill={p} fillOpacity="0.26" />
            <polygon points="320,114 374,176 320,234 266,176" stroke={s} fill={s} fillOpacity="0.2" />
            <line x1="320" y1="86" x2="320" y2="262" stroke={s} />
            <line x1="238" y1="176" x2="402" y2="176" stroke={s} />
          </g>
        )}

        {relic.id === 'S09' && (
          <g>
            {/* Prismatic Abyssal Opal */}
            <polygon points="278,108 364,104 404,166 376,238 272,244 236,176" fill={p} fillOpacity="0.24" />
            <polygon points="292,130 350,126 374,174 348,216 286,216 264,174" fill={s} fillOpacity="0.32" />
            <path d="M278 108 L320 174 L404 166 M320 174 L272 244 M320 174 L376 238" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.8" />
          </g>
        )}

        {relic.id === 'S10' && (
          <g>
            {/* Twin-Spire Celestite Cluster */}
            <polygon points="274,238 270,120 296,94 316,124 314,238" fill={p} fillOpacity="0.32" />
            <polygon points="324,238 330,104 354,84 374,116 364,238" fill={s} fillOpacity="0.35" />
            <polygon points="242,242 250,166 268,154 276,242" fill={p} fillOpacity="0.24" />
            <polygon points="366,242 378,156 396,170 392,242" fill={s} fillOpacity="0.24" />
            <line x1="234" y1="242" x2="406" y2="242" stroke={s} strokeWidth="4" />
          </g>
        )}

        {relic.id === 'S11' && (
          <g>
            {/* Imperial Topaz Core */}
            <polygon points="320,90 368,124 368,224 320,258 272,224 272,124" fill={p} fillOpacity="0.3" />
            <polygon points="320,118 348,140 348,208 320,230 292,208 292,140" fill={s} fillOpacity="0.24" />
            <line x1="272" y1="124" x2="368" y2="224" stroke="#FEF3C7" strokeOpacity="0.4" strokeWidth="2" />
          </g>
        )}

        {relic.id === 'S12' && (
          <g>
            {/* Singing Quartz Tuning Shard */}
            <polygon points="320,82 356,142 346,256 294,256 284,142" fill={p} fillOpacity="0.26" />
            <line x1="320" y1="82" x2="320" y2="256" stroke={s} />
            <path d="M254 148 Q240 176 254 204 M236 132 Q216 176 236 220" stroke={s} />
            <path d="M386 148 Q400 176 386 204 M404 132 Q424 176 404 220" stroke={s} />
          </g>
        )}

        {relic.id === 'S13' && (
          <g>
            {/* Precursor Data Tablet */}
            <rect x="242" y="96" width="156" height="164" rx="14" fill={p} fillOpacity="0.16" />
            <rect x="260" y="114" width="120" height="128" rx="8" stroke={s} fillOpacity="0.1" />
            <path d="M282 142 H358 M282 170 H336 M282 198 H358 M320 142 V222" stroke={p} strokeWidth="3" />
            <circle cx="320" cy="170" r="16" fill={s} fillOpacity="0.35" />
          </g>
        )}

        {relic.id === 'S14' && (
          <g>
            {/* Aurelian Gravity Sphere */}
            <ellipse cx="320" cy="176" rx="84" ry="30" transform="rotate(-24 320 176)" stroke={p} />
            <ellipse cx="320" cy="176" rx="84" ry="30" transform="rotate(24 320 176)" stroke={s} />
            <circle cx="320" cy="176" r="34" fill={p} fillOpacity="0.4" />
            <circle cx="320" cy="176" r="14" fill="#FFFFFF" fillOpacity="0.7" />
          </g>
        )}

        {relic.id === 'S15' && (
          <g>
            {/* Architect's Resonance Key */}
            <circle cx="320" cy="118" r="30" fill={p} fillOpacity="0.25" />
            <circle cx="320" cy="118" r="12" fill={s} fillOpacity="0.55" />
            <line x1="320" y1="148" x2="320" y2="262" stroke={s} strokeWidth="5" />
            <path d="M320 206 H356 M320 232 H346 M294 186 H320" stroke={p} strokeWidth="4" />
          </g>
        )}

        {relic.id === 'S16' && (
          <g>
            {/* Star-Map Hologram Disc */}
            <ellipse cx="320" cy="222" rx="92" ry="22" fill={p} fillOpacity="0.26" />
            <circle cx="320" cy="148" r="56" stroke={s} strokeDasharray="5 5" />
            <line x1="254" y1="216" x2="320" y2="148" stroke={s} strokeOpacity="0.45" />
            <line x1="386" y1="216" x2="320" y2="148" stroke={s} strokeOpacity="0.45" />
            <circle cx="296" cy="134" r="5" fill={s} />
            <circle cx="344" cy="140" r="6" fill={p} />
            <circle cx="318" cy="168" r="7" fill="#FFFFFF" />
            <path d="M296 134 L344 140 L318 168 Z" stroke={s} strokeWidth="1.5" />
          </g>
        )}

        {relic.id === 'S17' && (
          <g>
            {/* Chrono-Stasis Vial */}
            <rect x="286" y="88" width="68" height="22" rx="6" fill={p} fillOpacity="0.38" />
            <rect x="286" y="242" width="68" height="22" rx="6" fill={p} fillOpacity="0.38" />
            <rect x="294" y="110" width="52" height="132" rx="8" stroke={s} fill={s} fillOpacity="0.1" />
            <circle cx="320" cy="176" r="18" fill={p} fillOpacity="0.7" />
            <circle cx="320" cy="176" r="8" fill="#FEF3C7" />
          </g>
        )}

        {relic.id === 'S18' && (
          <g>
            {/* Crown of the Luminous Vault */}
            <path
              d="M236 226 L248 134 L288 168 L320 92 L352 168 L392 134 L404 226 Z"
              fill={p}
              fillOpacity="0.3"
            />
            <rect x="242" y="218" width="156" height="20" rx="6" fill={s} fillOpacity="0.35" />
            <polygon points="320,126 336,162 320,192 304,162" fill={s} fillOpacity="0.75" />
            <circle cx="278" cy="186" r="6" fill={s} />
            <circle cx="362" cy="186" r="6" fill={s} />
          </g>
        )}
      </g>

      {/* Bottom Corner Telemetry Readout */}
      <text
        x="36"
        y="324"
        fill={p}
        fontSize="12"
        fontFamily="monospace"
        fontWeight="700"
        opacity="0.85"
      >
        {relic.code} · {relic.depthLabel.toUpperCase()} · {relic.category.toUpperCase()}
      </text>
    </svg>
  );
};

export const RelicVaultCoverSvg: React.FC<{ className?: string }> = ({
  className = 'h-full w-full',
}) => (
  <svg viewBox="0 0 960 540" className={className} aria-label="Subterranean Relic & Artifact Vault Cover">
    <defs>
      <radialGradient id="rv_cover_bg" cx="50%" cy="44%" r="60%">
        <stop offset="0%" stopColor="#1b1628" />
        <stop offset="48%" stopColor="#12141d" />
        <stop offset="100%" stopColor="#090a0f" />
      </radialGradient>
      <linearGradient id="rv_gold_cyan" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#F59E0B" />
        <stop offset="50%" stopColor="#38BDF8" />
        <stop offset="100%" stopColor="#FBBF24" />
      </linearGradient>
    </defs>
    <rect width="960" height="540" fill="url(#rv_cover_bg)" />
    <rect x="28" y="24" width="904" height="492" rx="14" fill="none" stroke="#D97706" strokeOpacity="0.6" strokeWidth="2.5" />
    <rect x="38" y="34" width="884" height="472" rx="10" fill="none" stroke="#22D3EE" strokeOpacity="0.28" strokeWidth="1.2" />
    <circle cx="480" cy="252" r="165" fill="none" stroke="#F59E0B" strokeOpacity="0.42" strokeWidth="2" strokeDasharray="6 8" />
    <circle cx="480" cy="252" r="132" fill="none" stroke="#38BDF8" strokeOpacity="0.5" strokeWidth="2.5" />
    <circle cx="480" cy="252" r="96" fill="#0d0e15" stroke="#D97706" strokeOpacity="0.65" strokeWidth="2" />
    <polygon points="480,176 520,252 480,324 440,252" fill="#38BDF8" fillOpacity="0.34" stroke="#F59E0B" strokeWidth="3" />
    <path d="M424 274 L440 218 L480 242 L520 218 L536 274 Z" fill="none" stroke="#FBBF24" strokeWidth="3" />
    <text x="480" y="96" textAnchor="middle" fill="#FBBF24" fontSize="15" fontFamily="monospace" fontWeight="700" letterSpacing="6">
      BOOK 3 · ANCIENT DEEP-CRUST VAULT
    </text>
    <text x="480" y="424" textAnchor="middle" fill="url(#rv_gold_cyan)" fontSize="34" fontFamily="Georgia, serif" fontWeight="800" letterSpacing="3">
      SUBTERRANEAN RELIC &amp; ARTIFACT VAULT
    </text>
    <text x="480" y="462" textAnchor="middle" fill="#CBD5E1" fontSize="14" fontFamily="monospace" letterSpacing="2">
      18 DEEP-CRUST FOSSILS, GEODES &amp; ANCIENT ALIEN ARTIFACTS · 2,500 TO 6,000 FT
    </text>
  </svg>
);

export const RelicVaultIntroSvg: React.FC<{
  unlockedCount: number;
  className?: string;
}> = ({ unlockedCount, className = 'h-full w-full' }) => (
  <svg viewBox="0 0 960 540" className={className} aria-label="Archaeological Intro Page">
    <defs>
      <linearGradient id="rv_intro_bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#12141d" />
        <stop offset="100%" stopColor="#090a0f" />
      </linearGradient>
    </defs>
    <rect width="960" height="540" fill="url(#rv_intro_bg)" />
    <rect x="40" y="36" width="880" height="468" rx="18" fill="#0d0f17" fillOpacity="0.92" stroke="#D97706" strokeOpacity="0.55" strokeWidth="2" />
    <text x="80" y="88" fill="#FBBF24" fontSize="14" fontFamily="monospace" fontWeight="700" letterSpacing="4">
      ANCIENT PRECURSOR GEOLOGICAL &amp; ARCHAEOLOGICAL BRIEFING
    </text>
    <text x="80" y="128" fill="#F8FAFC" fontSize="28" fontFamily="Georgia, serif" fontWeight="800">
      EXPEDITION DEPTH TIERS &amp; CLASSIFICATION
    </text>

    {/* 3 Tiers */}
    <rect x="80" y="164" width="800" height="84" rx="12" fill="#042f2e" fillOpacity="0.45" stroke="#10B981" strokeOpacity="0.55" />
    <text x="104" y="198" fill="#34D399" fontSize="17" fontFamily="Georgia, serif" fontWeight="700">
      TIER I · ZONE 8: NOVA GLOOM (2,500 FT) · RELICS #S01 – #S06
    </text>
    <text x="104" y="226" fill="#CBD5E1" fontSize="14" fontFamily="monospace">
      Paleozoic Fossils, Hydrothermal Pyrite Shells &amp; Sunken Navigator Treasures
    </text>

    <rect x="80" y="268" width="800" height="84" rx="12" fill="#2e1065" fillOpacity="0.45" stroke="#A855F7" strokeOpacity="0.55" />
    <text x="104" y="302" fill="#C084FC" fontSize="17" fontFamily="Georgia, serif" fontWeight="700">
      TIER II · ZONE 9: THE LUCENT GEODE CAVERN (4,000 FT) · RELICS #S07 – #S12
    </text>
    <text x="104" y="330" fill="#CBD5E1" fontSize="14" fontFamily="monospace">
      Resonant Quartz, Zoned Fluorite Octahedra, Abyssal Opals &amp; Singing Geodes
    </text>

    <rect x="80" y="372" width="800" height="84" rx="12" fill="#451a03" fillOpacity="0.48" stroke="#F59E0B" strokeOpacity="0.62" />
    <text x="104" y="406" fill="#FBBF24" fontSize="17" fontFamily="Georgia, serif" fontWeight="700">
      TIER III · ZONE 10: THE LUMINOUS VAULT (6,000 FT) · RELICS #S13 – #S18
    </text>
    <text x="104" y="434" fill="#CBD5E1" fontSize="14" fontFamily="monospace">
      Ancient Alien Precursor Tablets, Gravity Spheres &amp; Crown of the Vault
    </text>

    <text x="880" y="484" textAnchor="end" fill="#5CE1E6" fontSize="14" fontFamily="monospace" fontWeight="700">
      RECOVERED SPECIMENS: {String(unlockedCount).padStart(2, '0')} / 18
    </text>
  </svg>
);

export const RelicVaultBackCoverSvg: React.FC<{
  unlockedCount: number;
  className?: string;
}> = ({ unlockedCount, className = 'h-full w-full' }) => (
  <svg viewBox="0 0 960 540" className={className} aria-label="Subterranean Relic Vault Back Seal">
    <defs>
      <radialGradient id="rv_back_bg" cx="50%" cy="50%" r="60%">
        <stop offset="0%" stopColor="#161423" />
        <stop offset="55%" stopColor="#0d0f17" />
        <stop offset="100%" stopColor="#07090e" />
      </radialGradient>
    </defs>
    <rect width="960" height="540" fill="url(#rv_back_bg)" />
    <rect x="30" y="26" width="900" height="488" rx="14" fill="none" stroke="#B45309" strokeOpacity="0.65" strokeWidth="2.5" />
    <rect x="42" y="38" width="876" height="464" rx="10" fill="none" stroke="#38BDF8" strokeOpacity="0.3" strokeWidth="1.2" />
    <circle cx="480" cy="248" r="142" fill="none" stroke="#D97706" strokeOpacity="0.5" strokeWidth="2" strokeDasharray="8 6" />
    <circle cx="480" cy="248" r="104" fill="#090a0f" stroke="#22D3EE" strokeOpacity="0.45" strokeWidth="2" />
    <polygon points="480,178 524,248 480,318 436,248" fill="#F59E0B" fillOpacity="0.22" stroke="#FBBF24" strokeWidth="2.5" />
    <circle cx="480" cy="248" r="24" fill="#22D3EE" fillOpacity="0.35" stroke="#38BDF8" strokeWidth="2" />
    <text x="480" y="76" textAnchor="middle" fill="#F59E0B" fontSize="14" fontFamily="monospace" fontWeight="700" letterSpacing="5">
      PRECURSOR DEEP-CRUST ARCHIVE SEAL
    </text>
    <text x="480" y="428" textAnchor="middle" fill="#FEF3C7" fontSize="24" fontFamily="Georgia, serif" fontWeight="800" letterSpacing="3">
      CATALOG SEALED · {String(unlockedCount).padStart(2, '0')} / 18 RELICS RECOVERED
    </text>
    <text x="480" y="462" textAnchor="middle" fill="#94A3B8" fontSize="13" fontFamily="monospace" letterSpacing="2">
      S.S. HORIZON · CHIEF ENGINEER EXPEDITION VAULT
    </text>
  </svg>
);
