import React, { useEffect, useState } from 'react';
import { CanonImage } from './CanonImage';
import type { ProtocolId, SectorId } from '../types/horizon';

export type { SectorId };

let cloudInsigniasReadyState = false;
const cloudInsigniaListeners = new Set<(ready: boolean) => void>();

export function setCloudInsigniasReady(ready: boolean): void {
  if (cloudInsigniasReadyState === ready) return;
  cloudInsigniasReadyState = ready;
  cloudInsigniaListeners.forEach((fn) => fn(ready));
}

function useCloudInsigniasReady(): boolean {
  const [ready, setReady] = useState<boolean>(cloudInsigniasReadyState);
  useEffect(() => {
    setReady(cloudInsigniasReadyState);
    const listener = (next: boolean) => setReady(next);
    cloudInsigniaListeners.add(listener);
    return () => {
      cloudInsigniaListeners.delete(listener);
    };
  }, []);
  return ready;
}

export interface SectorMeta {
  id: SectorId;
  name: string;
  tierRating: string;
  tierLabel: string;
  xPct: number;
  yPct: number;
  primaryColor: string;
  secondaryColor: string;
  depthLabel: string;
  summary: string;
  linkedProtocols: ProtocolId[];
}

export const SECTOR_META: Record<SectorId, SectorMeta> = {
  horizon: {
    id: 'horizon',
    name: 'S.S. HORIZON',
    tierRating: 'COMMAND HUB',
    tierLabel: 'Primary Bridge Vessel',
    xPct: 37.5,
    yPct: 21.5,
    primaryColor: '#00F0FF',
    secondaryColor: '#0F172A',
    depthLabel: '0–45 ft Shelf',
    summary: 'Mobile aquatic safe base anchoring Morning Launch, Capsules, and Nightly Lockdown.',
    linkedProtocols: ['A', 'C', 'D', 'E'],
  },
  glowfinLagoon: {
    id: 'glowfinLagoon',
    name: 'GLOWFIN LAGOON',
    tierRating: '◆■■■■',
    tierLabel: 'Tier 1 · Shallows',
    xPct: 43.2,
    yPct: 29.0,
    primaryColor: '#14B8A6',
    secondaryColor: '#EAB308',
    depthLabel: '15–90 ft',
    summary:
      'Bioluminescent shallow basin governing 7:30 AM Wake-Up, Morning Launch, 10-Min Shower, and PM Hygiene.',
    linkedProtocols: ['A', 'C', 'D', 'E'],
  },
  verdantShoals: {
    id: 'verdantShoals',
    name: 'VERDANT SHOALS',
    tierRating: '◆◆■■■',
    tierLabel: 'Tier 2 · Kelp Ridge',
    xPct: 59.3,
    yPct: 34.0,
    primaryColor: '#3A7A44',
    secondaryColor: '#D4AF37',
    depthLabel: '90–220 ft',
    summary: 'Sunlit kelp forests powering Exercise, Nutrition, Cooking Safety, and Suit Fuel.',
    linkedProtocols: ['A'],
  },
  crystalReef: {
    id: 'crystalReef',
    name: 'CRYSTAL REEF',
    tierRating: '◆◆■■■',
    tierLabel: 'Tier 2 · Silica Beds',
    xPct: 56.5,
    yPct: 44.5,
    primaryColor: '#38BDF8',
    secondaryColor: '#D946EF',
    depthLabel: '180–340 ft',
    summary:
      'Refractive crystal spires for FLVS Spanish, ACT 24/CLT 82 Prep, Vocabulary, and Classroom Focus.',
    linkedProtocols: ['B'],
  },
  tidecallersSanctum: {
    id: 'tidecallersSanctum',
    name: "TIDECALLER'S SANCTUM",
    tierRating: '◆◆◆■■',
    tierLabel: 'Tier 3 · Deep Sanctuary',
    xPct: 53.6,
    yPct: 55.2,
    primaryColor: '#2B6659',
    secondaryColor: '#E7D8B1',
    depthLabel: '350–620 ft',
    summary:
      'Sea-green precursor sanctuary for Sanctum Resonance, Friend Sonar Pings, and Easy Onset Speech.',
    linkedProtocols: ['E'],
  },
  shipyardSector: {
    id: 'shipyardSector',
    name: 'SHIPYARD SECTOR',
    tierRating: '◆◆◆■■',
    tierLabel: 'Tier 3 · Drydock',
    xPct: 49.6,
    yPct: 74.8,
    primaryColor: '#0C8A9A',
    secondaryColor: '#F59E0B',
    depthLabel: '480–780 ft',
    summary: 'Underwater salvage dock powering Laundry, Vacuuming, Dishes, and Habitat Tidiness.',
    linkedProtocols: ['B', 'A'],
  },
  liminalLabyrinth: {
    id: 'liminalLabyrinth',
    name: 'LIMINAL LABYRINTH',
    tierRating: '◆◆◆◆■',
    tierLabel: 'Tier 4 · Calibration Maze',
    xPct: 60.2,
    yPct: 86.2,
    primaryColor: '#84CC16',
    secondaryColor: '#991B1B',
    depthLabel: '650–890 ft',
    summary: 'Precision calibration corridors for Shower Clock, 8:05 AM Departure, and 3-Second Pauses.',
    linkedProtocols: ['C', 'B'],
  },
  abyssalFrontier: {
    id: 'abyssalFrontier',
    name: 'ABYSSAL FRONTIER',
    tierRating: '◆◆◆◆◆',
    tierLabel: 'Tier 5 · Deep Trench',
    xPct: 41.6,
    yPct: 57.8,
    primaryColor: '#DC2626',
    secondaryColor: '#991B1B',
    depthLabel: '900–2000 ft',
    summary: 'Deep-water autonomy sector for advanced independent expeditions.',
    linkedProtocols: ['B'],
  },
};

// Canonical S.S. Horizon Circular Insignia (prefers auto-extracted circular PNG, falls back to upward delta SVG)
export const HorizonInsignia: React.FC<{
  className?: string;
  croppedInsigniaSrc?: string;
  customSrc?: string;
  driveFileId?: string;
}> = ({ className = 'h-10 w-10', croppedInsigniaSrc, customSrc, driveFileId }) => {
  const cloudReady = useCloudInsigniasReady();
  const vectorFallback = (
    <svg viewBox="0 0 64 64" fill="none" className="h-full w-full" aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="#090F1D" stroke="#00F0FF" strokeWidth="1.6" />
      <circle
        cx="32"
        cy="32"
        r="24.5"
        stroke="#00F0FF"
        strokeOpacity="0.6"
        strokeWidth="1"
      />
      <path
        d="M32 11 L44 37 L36.5 34.5 L32 39 L27.5 34.5 L20 37 Z"
        fill="#0F172A"
        stroke="#00F0FF"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M32 17 L36 30 L32 28 L28 30 Z" fill="#00F0FF" />
      <line x1="27.5" y1="41" x2="27.5" y2="50" stroke="#00F0FF" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="32" y1="42" x2="32" y2="52" stroke="#00F0FF" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="36.5" y1="41" x2="36.5" y2="50" stroke="#00F0FF" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );

  if (croppedInsigniaSrc) {
    return (
      <div
        className={`overflow-hidden rounded-full border border-cyan-400/75 bg-slate-950 shrink-0 shadow-[0_0_12px_rgba(0,240,255,0.28)] ${className}`}
      >
        <img
          src={croppedInsigniaSrc}
          alt="S.S. Horizon Insignia"
          className="h-full w-full rounded-full object-cover object-center"
        />
      </div>
    );
  }

  if (customSrc || driveFileId) {
    return (
      <div
        className={`overflow-hidden rounded-full border border-cyan-400/70 bg-slate-950 shrink-0 ${className}`}
      >
        <CanonImage
          overrideSrc={customSrc}
          driveFileId={driveFileId}
          alt="S.S. Horizon Insignia"
          className="h-full w-full rounded-full object-cover object-center"
          fallback={vectorFallback}
        />
      </div>
    );
  }

  if (!cloudReady) {
    return (
      <div
        className={`rounded-full border border-cyan-400/40 bg-slate-950/90 animate-pulse shrink-0 ${className}`}
        aria-hidden="true"
      />
    );
  }

  return <div className={`shrink-0 ${className}`}>{vectorFallback}</div>;
};

// Canonical Circular Sector Emblem Badges (prefers auto-extracted circular PNG from Template/Divider, falls back to flat 2D vector)
export const SectorEmblemBadge: React.FC<{
  sectorId: SectorId;
  primaryColor: string;
  secondaryColor: string;
  croppedInsigniaSrc?: string;
  customSrc?: string;
  driveFileId?: string;
  className?: string;
}> = ({
  sectorId,
  primaryColor,
  secondaryColor,
  croppedInsigniaSrc,
  customSrc,
  driveFileId,
  className = 'h-16 w-16',
}) => {
  const cloudReady = useCloudInsigniasReady();
  if (sectorId === 'horizon') {
    return (
      <HorizonInsignia
        className={className}
        croppedInsigniaSrc={croppedInsigniaSrc}
        customSrc={customSrc}
        driveFileId={driveFileId}
      />
    );
  }

  if (croppedInsigniaSrc) {
    return (
      <div
        className={`overflow-hidden rounded-full border-2 bg-slate-950 shrink-0 ${className}`}
        style={{
          borderColor: primaryColor,
          boxShadow: `0 0 12px ${primaryColor}45`,
        }}
      >
        <img
          src={croppedInsigniaSrc}
          alt={`${SECTOR_META[sectorId].name} insignia`}
          className="h-full w-full rounded-full object-cover object-center"
        />
      </div>
    );
  }

  const renderVectorGlyph = () => {
    switch (sectorId) {
      case 'glowfinLagoon':
        // Swirling aquatic sprout / wave
        return (
          <>
            <path
              d="M18 40 C22 29, 34 25, 45 27 C39 34, 30 35, 24 41"
              stroke={primaryColor}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M27 36 C25 26, 30 18, 38 15 C39 23, 35 30, 29 33"
              fill={primaryColor}
              fillOpacity="0.22"
              stroke={secondaryColor}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M17 45 Q24.5 41 32 45 T47 45"
              stroke={primaryColor}
              strokeWidth="2"
              strokeLinecap="round"
            />
          </>
        );
      case 'verdantShoals':
        // Three-leaf aquatic flora emblem
        return (
          <>
            <path
              d="M32 48 L32 28"
              stroke={secondaryColor}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M32 29 C27 21, 28 14, 32 11 C36 14, 37 21, 32 29 Z"
              fill={primaryColor}
              fillOpacity="0.35"
              stroke={primaryColor}
              strokeWidth="2"
            />
            <path
              d="M32 37 C23 36, 17 31, 16 25 C22 24, 28 28, 32 37 Z"
              fill={primaryColor}
              fillOpacity="0.28"
              stroke={primaryColor}
              strokeWidth="2"
            />
            <path
              d="M32 37 C41 36, 47 31, 48 25 C42 24, 36 28, 32 37 Z"
              fill={primaryColor}
              fillOpacity="0.28"
              stroke={secondaryColor}
              strokeWidth="2"
            />
          </>
        );
      case 'crystalReef':
        // Geometric crystal cluster
        return (
          <>
            <polygon
              points="32,12 39,25 36,47 28,47 25,25"
              fill={primaryColor}
              fillOpacity="0.25"
              stroke={primaryColor}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <polygon
              points="21,23 26,31 25,47 17,47 16,32"
              fill={secondaryColor}
              fillOpacity="0.2"
              stroke={primaryColor}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <polygon
              points="43,21 48,30 46,47 38,47 39,30"
              fill={secondaryColor}
              fillOpacity="0.22"
              stroke={secondaryColor}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </>
        );
      case 'tidecallersSanctum':
        // Minimalist precursor trident
        return (
          <>
            <line x1="32" y1="13" x2="32" y2="50" stroke={secondaryColor} strokeWidth="2.2" strokeLinecap="round" />
            <path
              d="M21 18 L21 29 C21 34, 43 34, 43 29 L43 18"
              stroke={primaryColor}
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polygon points="32,10 35,17 29,17" fill={secondaryColor} />
            <circle cx="21" cy="17" r="2" fill={primaryColor} />
            <circle cx="43" cy="17" r="2" fill={primaryColor} />
          </>
        );
      case 'shipyardSector':
        // Bold maritime anchor interlaced with toothed industrial gear (distinct from Sanctum trident)
        return (
          <>
            {/* Industrial 8-tooth gear */}
            <path
              d="M32 16 L35 16 L36 19.2 L38.8 20.4 L41.5 18.6 L43.6 20.7 L41.8 23.4 L43 26.2 L46.2 27.2 L46.2 30.2 L43 31.2 L41.8 34 L43.6 36.7 L41.5 38.8 L38.8 37 L36 38.2 L35 41.4 L32 41.4 L31 38.2 L28.2 37 L25.5 38.8 L23.4 36.7 L25.2 34 L24 31.2 L20.8 30.2 L20.8 27.2 L24 26.2 L25.2 23.4 L23.4 20.7 L25.5 18.6 L28.2 20.4 L31 19.2 Z"
              fill={secondaryColor}
              fillOpacity="0.18"
              stroke={secondaryColor}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <circle cx="33.5" cy="28.7" r="4.5" stroke={secondaryColor} strokeWidth="1.6" />
            {/* Maritime anchor */}
            <circle cx="32" cy="14" r="2.7" stroke={primaryColor} strokeWidth="2.1" />
            <line x1="32" y1="17" x2="32" y2="48" stroke={primaryColor} strokeWidth="2.8" strokeLinecap="round" />
            <line x1="24" y1="22.5" x2="40" y2="22.5" stroke={primaryColor} strokeWidth="2.6" strokeLinecap="round" />
            <path
              d="M17.5 38.5 C19.5 46.5, 26.5 49.5, 32 49.5 C37.5 49.5, 44.5 46.5, 46.5 38.5"
              stroke={primaryColor}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <polyline points="15,41 17.5,37.5 21,39.5" stroke={primaryColor} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="43,39.5 46.5,37.5 49,41" stroke={primaryColor} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
      case 'liminalLabyrinth':
        // Interlocking geometric square labyrinth
        return (
          <>
            <path
              d="M16 16 H48 V48 H22 V22 H42 V42 H28 V28 H36 V36"
              stroke={primaryColor}
              strokeWidth="2.2"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
            <rect x="28" y="28" width="8" height="8" stroke={secondaryColor} strokeWidth="1.6" />
          </>
        );
      default:
        // Abyssal Frontier kraken/squid emblem
        return (
          <>
            <path
              d="M32 12 C25 18, 25 27, 29 31 L35 31 C39 27, 39 18, 32 12 Z"
              fill={primaryColor}
              fillOpacity="0.25"
              stroke={primaryColor}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <circle cx="29.5" cy="24" r="1.4" fill={secondaryColor} />
            <circle cx="34.5" cy="24" r="1.4" fill={secondaryColor} />
            <path
              d="M27 31 C22 36, 20 43, 18 47 M30 31 C28 38, 27 44, 26 49 M34 31 C36 38, 37 44, 38 49 M37 31 C42 36, 44 43, 46 47"
              stroke={primaryColor}
              strokeWidth="2"
              strokeLinecap="round"
            />
          </>
        );
    }
  };

  const vectorBadge = (
    <svg viewBox="0 0 64 64" fill="none" className="h-full w-full" aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="#090F1D" stroke={primaryColor} strokeWidth="1.8" />
      <circle
        cx="32"
        cy="32"
        r="24.5"
        stroke={secondaryColor}
        strokeOpacity="0.55"
        strokeWidth="1"
      />
      {renderVectorGlyph()}
    </svg>
  );

  if (customSrc || driveFileId) {
    return (
      <div
        className={`overflow-hidden rounded-full border-2 bg-slate-950 shrink-0 ${className}`}
        style={{ borderColor: primaryColor }}
      >
        <CanonImage
          overrideSrc={customSrc}
          driveFileId={driveFileId}
          alt={`${SECTOR_META[sectorId].name} emblem`}
          className="h-full w-full rounded-full object-cover object-center"
          fallback={vectorBadge}
        />
      </div>
    );
  }

  if (!cloudReady) {
    return (
      <div
        className={`rounded-full border-2 bg-slate-950/90 animate-pulse shrink-0 ${className}`}
        style={{ borderColor: `${primaryColor}66` }}
        aria-hidden="true"
      />
    );
  }

  return <div className={`shrink-0 ${className}`}>{vectorBadge}</div>;
};
