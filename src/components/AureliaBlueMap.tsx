import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { CloudAssetsMap } from '../lib/assetVaultSlots';
import type { ExtractedInsigniasMap } from '../lib/insigniaExtractor';
import {
  clampHitboxSize,
  loadSubterraneanHitboxes,
  loadSurfaceHitboxes,
  MAP_COORDS_UPDATED_EVENT,
  type MapHitboxRect,
} from '../lib/mapCoordsStorage';
import { soundEngine } from '../lib/soundEngine';
import type {
  ActiveSectorSelection,
  HorizonShipState,
  SectorId,
  SubMapCoordsMap,
  SubterraneanZoneId,
} from '../types/horizon';
import { CanonImage } from './CanonImage';
import { SECTOR_META } from './HorizonEmblems';

export type MapDepthLayer = 'surface' | 'subterranean';

interface AureliaBlueMapProps {
  shipState: HorizonShipState;
  vaultAssets: CloudAssetsMap;
  extractedInsignias?: ExtractedInsigniasMap;
  customMapSrc?: string;
  stageLabel?: string;
  sanctumMode: boolean;
  engineerPreview?: boolean;
  allowLayerToggle?: boolean;
  activeLayer?: MapDepthLayer;
  subPreviewStage?: 1 | 2 | 3;
  onChangeLayer?: (layer: MapDepthLayer) => void;
  onSelectSector: (sectorId: ActiveSectorSelection) => void;
  calibrateMode?: boolean;
  calibrationTarget?: ActiveSectorSelection | null;
  onSelectCalibrationTarget?: (target: ActiveSectorSelection) => void;
  onUpdateSurfaceCoord?: (sectorId: SectorId, xPct: number, yPct: number) => void;
  onUpdateArchipelagoCoord?: (xPct: number, yPct: number) => void;
  onUpdateSubCoord?: (zoneId: SubterraneanZoneId, x: number, y: number) => void;
  onUpdateSurfaceHitbox?: (sectorId: SectorId | 'archipelago', rect: MapHitboxRect) => void;
  onUpdateSubHitbox?: (zoneId: SubterraneanZoneId, rect: MapHitboxRect) => void;
}

const CLICKABLE_SURFACE_SECTORS: SectorId[] = [
  'horizon',
  'glowfinLagoon',
  'verdantShoals',
  'crystalReef',
  'tidecallersSanctum',
  'shipyardSector',
  'liminalLabyrinth',
];

interface SubterraneanNodeSpec {
  id: SubterraneanZoneId;
  coordKey: keyof SubMapCoordsMap;
  zoneNumber: number;
  label: string;
  shortLabel: string;
}

const SUBTERRANEAN_CHAMBERS: SubterraneanNodeSpec[] = [
  {
    id: 'novaGloom',
    coordKey: 'nova_gloom',
    zoneNumber: 8,
    label: 'NOVA GLOOM',
    shortLabel: 'NOVA GLOOM',
  },
  {
    id: 'lucentGeode',
    coordKey: 'lucent_geode',
    zoneNumber: 9,
    label: 'THE LUCENT GEODE CAVERN',
    shortLabel: 'THE LUCENT GEODE CAVERN',
  },
  {
    id: 'luminousVault',
    coordKey: 'luminous_vault',
    zoneNumber: 10,
    label: 'LUMINOUS VAULT',
    shortLabel: 'LUMINOUS VAULT',
  },
];

function clampPinPct(val: number): number {
  return Math.max(2, Math.min(98, Math.round(val * 10) / 10));
}

export const AureliaBlueMap: React.FC<AureliaBlueMapProps> = ({
  shipState,
  vaultAssets,
  customMapSrc,
  stageLabel,
  sanctumMode,
  engineerPreview = false,
  allowLayerToggle = false,
  activeLayer,
  subPreviewStage,
  onChangeLayer,
  onSelectSector,
  calibrateMode = false,
  calibrationTarget = null,
  onSelectCalibrationTarget,
  onUpdateSurfaceCoord,
  onUpdateArchipelagoCoord,
  onUpdateSubCoord,
  onUpdateSurfaceHitbox,
  onUpdateSubHitbox,
}) => {
  const [internalLayer, setInternalLayer] = useState<MapDepthLayer>('surface');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [draggingId, setDraggingId] = useState<ActiveSectorSelection | null>(null);
  const [resizingId, setResizingId] = useState<ActiveSectorSelection | null>(null);
  const [coordsRevision, setCoordsRevision] = useState(0);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onCoordsUpdate = () => setCoordsRevision((n) => n + 1);
    window.addEventListener(MAP_COORDS_UPDATED_EVENT, onCoordsUpdate);
    return () => window.removeEventListener(MAP_COORDS_UPDATED_EVENT, onCoordsUpdate);
  }, []);

  const hasSubUnlock = Boolean(
    shipState.novaGloomUnlocked ||
      shipState.lucentGeodeUnlocked ||
      shipState.luminousVaultUnlocked
  );

  // Strict zero-spoiler firewall: Subterranean toggle button is hidden on Explorer Scott's console
  // until at least one subterranean chamber unlocks (or Engineer/Sandbox mode is active).
  const undergroundDescentUnlocked = Boolean(
    hasSubUnlock || engineerPreview || allowLayerToggle
  );

  const currentLayer: MapDepthLayer =
    undergroundDescentUnlocked && (activeLayer ?? internalLayer) === 'subterranean'
      ? 'subterranean'
      : 'surface';

  const setLayer = (next: MapDepthLayer) => {
    if (next === currentLayer) return;
    soundEngine.playMapBlip();
    setIsTransitioning(true);
    window.setTimeout(() => {
      setInternalLayer(next);
      onChangeLayer?.(next);
      window.setTimeout(() => setIsTransitioning(false), 120);
    }, 170);
  };

  const allSixMastered = Boolean(
    shipState.zones &&
      shipState.zones.glowfinLagoon >= 100 &&
      shipState.zones.verdantShoals >= 100 &&
      shipState.zones.crystalReef >= 100 &&
      shipState.zones.tidecallersSanctum >= 100 &&
      shipState.zones.shipyardSector >= 100 &&
      shipState.zones.liminalLabyrinth >= 100
  );

  const abyssalUnlocked = allowLayerToggle
    ? Boolean(shipState.abyssalVisible)
    : Boolean(shipState.abyssalVisible || allSixMastered);

  const effectiveAct24 = Boolean(
    shipState.act24Unlocked ||
      shipState.actScore >= 24 ||
      shipState.cltScore >= 82 ||
      (shipState as { archipelagoUnlocked?: boolean }).archipelagoUnlocked
  );

  // 4-State Surface Map resolution:
  // 1) Day One (neither unlocked) -> map_day_one
  // 2) Abyssal unlocked only -> map_stage_2_abyssal
  // 3) Archipelago unlocked (ACT 24/CLT 82) only -> map_surface_archipelago
  // 4) Both Abyssal & Archipelago unlocked -> map_surface_both (NEVER map_stage_2_abyssal)
  const surfaceDayOneSrc =
    vaultAssets.map_day_one || vaultAssets.aurelia_blue_map || customMapSrc;
  const surfaceArchipelagoSrc =
    vaultAssets.map_surface_archipelago || vaultAssets.aurelia_map_act24;
  const surfaceAbyssalSrc = vaultAssets.map_stage_2_abyssal;
  const surfaceBothSrc = vaultAssets.map_surface_both;

  const surfaceMapSrc =
    abyssalUnlocked && effectiveAct24
      ? surfaceBothSrc || surfaceArchipelagoSrc || surfaceDayOneSrc
      : effectiveAct24
      ? surfaceArchipelagoSrc || surfaceDayOneSrc
      : abyssalUnlocked
      ? surfaceAbyssalSrc || surfaceDayOneSrc
      : surfaceDayOneSrc;

  const driveMapId = shipState.driveImageIds?.aureliaMap ?? '';
  const hasRealSurfaceMap = Boolean(surfaceMapSrc || driveMapId);

  // Sequential Subterranean Stage resolution: Stage 1 is always active whenever Subterranean Map opens
  const activeSubStage: 1 | 2 | 3 =
    subPreviewStage ??
    (shipState.luminousVaultUnlocked
      ? 3
      : shipState.lucentGeodeUnlocked
      ? 2
      : 1);

  const activeSubterraneanMap = (() => {
    if (activeSubStage === 3) {
      return {
        slotKey: 'map_sub_3_vault' as const,
        src:
          vaultAssets.map_sub_3_vault ||
          vaultAssets.map_subterranean_lit ||
          vaultAssets.map_sub_2_geode ||
          vaultAssets.map_sub_1_nova ||
          vaultAssets.map_subterranean_locked,
        stageCaption: 'SUBTERRANEAN MAP 3 · LUMINOUS VAULT BREACHED',
      };
    }
    if (activeSubStage === 2) {
      return {
        slotKey: 'map_sub_2_geode' as const,
        src:
          vaultAssets.map_sub_2_geode ||
          vaultAssets.map_sub_1_nova ||
          vaultAssets.map_subterranean_locked,
        stageCaption: 'SUBTERRANEAN MAP 2 · LUCENT GEODE CAVERN ILLUMINATED',
      };
    }
    return {
      slotKey: 'map_sub_1_nova' as const,
      src:
        vaultAssets.map_sub_1_nova ||
        vaultAssets.map_subterranean_locked,
      stageCaption: 'SUBTERRANEAN MAP 1 · NOVA GLOOM UNLOCKED',
    };
  })();

  const isSubZoneUnlocked = (id: SubterraneanZoneId): boolean => {
    if (id === 'novaGloom') return activeSubStage >= 1;
    if (id === 'lucentGeode') return activeSubStage >= 2;
    return activeSubStage >= 3;
  };

  const unlockedSubCount = SUBTERRANEAN_CHAMBERS.filter((c) => isSubZoneUnlocked(c.id)).length;

  const subHitboxes = useMemo(
    () => loadSubterraneanHitboxes(shipState.subMapCoords),
    [coordsRevision, shipState.subMapCoords]
  );

  const surfaceHitboxes = useMemo(
    () => loadSurfaceHitboxes(shipState.mapHotspotOffsets, shipState.archipelagoPinPos),
    [coordsRevision, shipState.mapHotspotOffsets, shipState.archipelagoPinPos]
  );

  const getSubHitbox = (chamber: SubterraneanNodeSpec): MapHitboxRect => {
    const saved = subHitboxes[chamber.coordKey];
    return {
      x: Math.max(2, Math.min(98, saved.x)),
      y: Math.max(2, Math.min(98, saved.y)),
      w: saved.w,
      h: saved.h,
    };
  };

  const getSurfaceHitbox = (key: SectorId | 'archipelago'): MapHitboxRect => {
    const saved = surfaceHitboxes[key];
    return {
      x: Math.max(2, Math.min(98, saved.x)),
      y: Math.max(2, Math.min(98, saved.y)),
      w: saved.w,
      h: saved.h,
    };
  };

  const applyCalibrationCoords = (
    target: ActiveSectorSelection,
    clientX: number,
    clientY: number
  ) => {
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const xPct = clampPinPct(((clientX - rect.left) / rect.width) * 100);
    const yPct = clampPinPct(((clientY - rect.top) / rect.height) * 100);

    if (currentLayer === 'subterranean') {
      if (target === 'novaGloom' || target === 'lucentGeode' || target === 'luminousVault') {
        const key =
          target === 'novaGloom'
            ? 'nova_gloom'
            : target === 'lucentGeode'
            ? 'lucent_geode'
            : 'luminous_vault';
        const cur = subHitboxes[key];
        const nextRect = { ...cur, x: xPct, y: yPct };
        onUpdateSubHitbox?.(target, nextRect);
        onUpdateSubCoord?.(target, xPct, yPct);
      }
      return;
    }

    if (target === 'archipelago') {
      const cur = surfaceHitboxes.archipelago;
      const nextRect = { ...cur, x: xPct, y: yPct };
      onUpdateSurfaceHitbox?.('archipelago', nextRect);
      onUpdateArchipelagoCoord?.(xPct, yPct);
    } else if (
      target !== 'novaGloom' &&
      target !== 'lucentGeode' &&
      target !== 'luminousVault'
    ) {
      const cur = surfaceHitboxes[target];
      const nextRect = { ...cur, x: xPct, y: yPct };
      onUpdateSurfaceHitbox?.(target, nextRect);
      onUpdateSurfaceCoord?.(target, xPct, yPct);
    }
  };

  const applyResizeCoords = (
    target: ActiveSectorSelection,
    clientX: number,
    clientY: number
  ) => {
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const ptrXPct = ((clientX - rect.left) / rect.width) * 100;
    const ptrYPct = ((clientY - rect.top) / rect.height) * 100;

    if (currentLayer === 'subterranean') {
      if (target === 'novaGloom' || target === 'lucentGeode' || target === 'luminousVault') {
        const key =
          target === 'novaGloom'
            ? 'nova_gloom'
            : target === 'lucentGeode'
            ? 'lucent_geode'
            : 'luminous_vault';
        const cur = subHitboxes[key];
        const nextW = clampHitboxSize(Math.abs(ptrXPct - cur.x) * 2, cur.w);
        const nextH = clampHitboxSize(Math.abs(ptrYPct - cur.y) * 2, cur.h);
        onUpdateSubHitbox?.(target, { ...cur, w: nextW, h: nextH });
      }
      return;
    }

    if (target !== 'novaGloom' && target !== 'lucentGeode' && target !== 'luminousVault') {
      const cur = surfaceHitboxes[target];
      const nextW = clampHitboxSize(Math.abs(ptrXPct - cur.x) * 2, cur.w);
      const nextH = clampHitboxSize(Math.abs(ptrYPct - cur.y) * 2, cur.h);
      onUpdateSurfaceHitbox?.(target, { ...cur, w: nextW, h: nextH });
    }
  };

  const handlePinClick = (sectorId: ActiveSectorSelection) => {
    if (calibrateMode) {
      soundEngine.playUiClick();
      onSelectCalibrationTarget?.(sectorId);
      return;
    }
    soundEngine.playMapBlip();
    onSelectSector(sectorId);
  };

  const handlePinPointerDown = (
    e: React.PointerEvent<HTMLElement>,
    sectorId: ActiveSectorSelection
  ) => {
    if (!calibrateMode) return;
    e.stopPropagation();
    e.preventDefault();
    onSelectCalibrationTarget?.(sectorId);
    setDraggingId(sectorId);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic pointer events
    }
  };

  const handlePinPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!calibrateMode || !draggingId) return;
    e.stopPropagation();
    applyCalibrationCoords(draggingId, e.clientX, e.clientY);
  };

  const handlePinPointerUp = (e: React.PointerEvent<HTMLElement>) => {
    if (!calibrateMode || !draggingId) return;
    e.stopPropagation();
    setDraggingId(null);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
  };

  const handleResizePointerDown = (
    e: React.PointerEvent<HTMLElement>,
    sectorId: ActiveSectorSelection
  ) => {
    if (!calibrateMode) return;
    e.stopPropagation();
    e.preventDefault();
    onSelectCalibrationTarget?.(sectorId);
    setResizingId(sectorId);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  const handleResizePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!calibrateMode || !resizingId) return;
    e.stopPropagation();
    applyResizeCoords(resizingId, e.clientX, e.clientY);
  };

  const handleResizePointerUp = (e: React.PointerEvent<HTMLElement>) => {
    if (!calibrateMode || !resizingId) return;
    e.stopPropagation();
    setResizingId(null);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
  };

  const handleViewportClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!calibrateMode || !calibrationTarget) return;
    soundEngine.playMapBlip();
    applyCalibrationCoords(calibrationTarget, e.clientX, e.clientY);
  };

  const emptyChartFallback = (
    <div className="flex aspect-video w-full flex-col items-center justify-start bg-[radial-gradient(circle_at_50%_45%,rgba(14,58,83,0.45),#040a16_75%)] pt-4 px-6 text-center">
      <p className="font-mono text-[10px] uppercase tracking-widest text-cyan-400/75">
        HYDROPHONE BATHYMETRY ACTIVE · HOVER ZONE NAME TO INSPECT
      </p>
    </div>
  );

  const surfaceStageCaption =
    stageLabel ||
    (abyssalUnlocked && effectiveAct24
      ? 'SURFACE MAP 4 · ARCHIPELAGO & ABYSSAL UNLOCKED'
      : effectiveAct24
      ? 'SURFACE MAP 3 · AURELIAN ARCHIPELAGO UNLOCKED'
      : abyssalUnlocked
      ? 'SURFACE MAP 2 · ABYSSAL FRONTIER UNLOCKED'
      : 'SURFACE MAP 1 · DAY ONE CHART');

  return (
    <section
      data-tour="real-planetary-map"
      aria-label="Aurelia Blue Planetary Depth Map"
      className={`${
        sanctumMode ? 'hud-panel-sanctum' : 'hud-panel'
      } flex flex-col justify-between rounded-2xl p-5`}
    >
      {/* Top Map Header */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-cyan-300">
            {currentLayer === 'subterranean'
              ? activeSubterraneanMap.stageCaption
              : surfaceStageCaption}
          </p>
          <h2 className="font-display text-lg font-bold tracking-wider text-slate-50">
            {currentLayer === 'subterranean'
              ? 'SUBTERRANEAN DEEP DESCENT MAP'
              : 'AURELIA BLUE PLANETARY MAP'}
          </h2>
        </div>
        <span className="font-mono text-[11px] text-slate-400">
          {calibrateMode
            ? 'DRAG HITBOX, RESIZE CORNER, OR CLICK MAP'
            : currentLayer === 'subterranean'
            ? 'HOVER CHAMBER NAME TO INSPECT'
            : 'HOVER ZONE NAME TO INSPECT'}
        </span>
      </div>

      {/* Expandable Subterranean Layer Switcher — hidden on Scott's console until Zone 8+ unlocks */}
      {undergroundDescentUnlocked && (
        <div
          className="mt-3.5 flex flex-row items-center justify-center gap-3 flex-wrap sm:flex-nowrap"
          role="group"
          aria-label="Map Depth Layer Switcher"
        >
          <button
            type="button"
            onClick={() => setLayer('surface')}
            className={`inline-flex items-center justify-center gap-2 h-11 px-5 whitespace-nowrap text-xs font-bold uppercase tracking-wider leading-none text-center rounded-lg border transition-all ${
              currentLayer === 'surface'
                ? 'border-cyan-400 bg-cyan-500/25 text-white shadow-[0_0_20px_rgba(6,182,212,0.3)]'
                : 'border-cyan-400/40 bg-slate-950/75 text-cyan-200/80 hover:border-cyan-300 hover:text-white'
            }`}
          >
            <ChevronUp className="w-4 h-4 shrink-0 text-cyan-300" />
            <span>Surface Ocean Map</span>
          </button>

          <button
            type="button"
            onClick={() => setLayer('subterranean')}
            className={`inline-flex items-center justify-center gap-2 h-11 px-5 whitespace-nowrap text-xs font-bold uppercase tracking-wider leading-none text-center rounded-lg border transition-all ${
              currentLayer === 'subterranean'
                ? 'border-emerald-400 bg-gradient-to-r from-emerald-500/30 to-amber-500/20 text-white shadow-[0_0_24px_rgba(16,185,129,0.35)]'
                : 'border-emerald-400/45 bg-slate-950/75 text-emerald-200/85 hover:border-emerald-300 hover:text-white'
            }`}
          >
            <ChevronDown className="w-4 h-4 shrink-0 text-emerald-300" />
            <span>Subterranean Deep Descent Map</span>
          </button>
        </div>
      )}

      {/* Exact aspect-video Map Container: 100% unobscured at rest across all Surface (1-2) and Subterranean (1-3) renditions */}
      <div
        ref={viewportRef}
        onClick={handleViewportClick}
        className={`relative mt-4 w-full aspect-video overflow-hidden rounded-xl border ${
          calibrateMode ? 'cursor-crosshair ring-2 ring-amber-400/70' : ''
        } ${
          currentLayer === 'subterranean'
            ? 'border-emerald-400/35 bg-[#030712]'
            : 'border-cyan-400/25 bg-[#040a16]'
        }`}
      >
        <div
          className="relative w-full h-full transition-all duration-300 ease-out"
          style={{
            opacity: isTransitioning ? 0.18 : 1,
            transform: isTransitioning
              ? currentLayer === 'surface'
                ? 'translateY(-10px) scale(0.985)'
                : 'translateY(10px) scale(0.985)'
              : 'translateY(0) scale(1)',
          }}
        >
          {currentLayer === 'surface' ? (
            <div className="relative w-full aspect-video overflow-hidden">
              {hasRealSurfaceMap ? (
                <CanonImage
                  overrideSrc={surfaceMapSrc}
                  driveFileId={surfaceMapSrc ? '' : driveMapId}
                  alt="Aurelia Blue Planetary Depth Map"
                  draggable={false}
                  className="w-full h-full object-fill block select-none"
                  fallback={emptyChartFallback}
                />
              ) : (
                emptyChartFallback
              )}

              {/* Unified Surface Hotspot Overlay — invisible at rest, luminous highlight on cursor hover */}
              <div className="pointer-events-none absolute inset-0 z-10">
                {CLICKABLE_SURFACE_SECTORS.map((id) => {
                  const meta = SECTOR_META[id];
                  const box = getSurfaceHitbox(id);
                  const isCalSelected = calibrateMode && calibrationTarget === id;
                  const isHorizonPin = id === 'horizon';

                  return (
                    <button
                      key={id}
                      type="button"
                      aria-label={`Inspect ${meta.name}`}
                      onClick={(e) => {
                        if (calibrateMode) e.stopPropagation();
                        handlePinClick(id);
                      }}
                      onPointerDown={(e) => handlePinPointerDown(e, id)}
                      onPointerMove={handlePinPointerMove}
                      onPointerUp={handlePinPointerUp}
                      onPointerCancel={handlePinPointerUp}
                      style={{
                        left: `${box.x}%`,
                        top: `${box.y}%`,
                        width: `${box.w}%`,
                        height: `${box.h}%`,
                      }}
                      className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${
                        isHorizonPin ? 'z-30' : 'z-20'
                      } ${
                        calibrateMode
                          ? `touch-none cursor-grab active:cursor-grabbing rounded-md border border-dashed ${
                              isCalSelected
                                ? 'z-50 border-amber-300 bg-amber-400/15'
                                : 'border-cyan-300/80 bg-cyan-400/10'
                            }`
                          : 'bg-transparent border-0 shadow-none text-transparent cursor-pointer hover:bg-cyan-300/20 hover:shadow-[0_0_22px_rgba(34,211,238,0.7)] hover:ring-1 hover:ring-cyan-300/60 rounded-md mix-blend-screen transition-all duration-150 hover:z-40'
                      }`}
                    >
                      {calibrateMode && (
                        <>
                          <span
                            className={`px-1 font-mono text-[9px] font-semibold tracking-wider uppercase whitespace-nowrap drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] ${
                              isCalSelected ? 'text-amber-200' : 'text-cyan-100'
                            }`}
                          >
                            {meta.name}
                          </span>
                          {isCalSelected && (
                            <span
                              role="presentation"
                              title="Drag to resize hitbox"
                              onPointerDown={(e) => handleResizePointerDown(e, id)}
                              onPointerMove={handleResizePointerMove}
                              onPointerUp={handleResizePointerUp}
                              onPointerCancel={handleResizePointerUp}
                              className="absolute -bottom-1.5 -right-1.5 h-3 w-3 rounded-xs border border-slate-950 bg-amber-300 cursor-nwse-resize touch-none shadow"
                            />
                          )}
                        </>
                      )}
                    </button>
                  );
                })}

                {/* Zone 7: ABYSSAL FRONTIER — null on Surface Stage 1; crimson glow on Surface Stage 2 */}
                {(abyssalUnlocked || calibrateMode) && (() => {
                  const abyssal = SECTOR_META.abyssalFrontier;
                  const box = getSurfaceHitbox('abyssalFrontier');
                  const isCalSelected = calibrateMode && calibrationTarget === 'abyssalFrontier';

                  return (
                    <button
                      key="abyssalFrontier"
                      type="button"
                      aria-label={`Inspect ${abyssal.name}`}
                      onClick={(e) => {
                        if (calibrateMode) e.stopPropagation();
                        handlePinClick('abyssalFrontier');
                      }}
                      onPointerDown={(e) => handlePinPointerDown(e, 'abyssalFrontier')}
                      onPointerMove={handlePinPointerMove}
                      onPointerUp={handlePinPointerUp}
                      onPointerCancel={handlePinPointerUp}
                      style={{
                        left: `${box.x}%`,
                        top: `${box.y}%`,
                        width: `${box.w}%`,
                        height: `${box.h}%`,
                      }}
                      className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400 z-[25] ${
                        calibrateMode
                          ? `touch-none cursor-grab active:cursor-grabbing rounded-md border border-dashed ${
                              isCalSelected
                                ? 'z-50 border-amber-300 bg-amber-400/15'
                                : 'border-red-300/80 bg-red-400/10'
                            }`
                          : 'bg-transparent border-0 shadow-none text-transparent cursor-pointer hover:bg-red-400/25 hover:shadow-[0_0_22px_rgba(248,113,113,0.75)] hover:ring-1 hover:ring-red-400/60 rounded-md mix-blend-screen transition-all duration-150 hover:z-40'
                      }`}
                    >
                      {calibrateMode && (
                        <>
                          <span
                            className={`px-1 font-mono text-[9px] font-semibold tracking-wider uppercase whitespace-nowrap drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] ${
                              isCalSelected ? 'text-amber-200' : 'text-red-100'
                            }`}
                          >
                            {abyssal.name}
                          </span>
                          {isCalSelected && (
                            <span
                              role="presentation"
                              title="Drag to resize hitbox"
                              onPointerDown={(e) => handleResizePointerDown(e, 'abyssalFrontier')}
                              onPointerMove={handleResizePointerMove}
                              onPointerUp={handleResizePointerUp}
                              onPointerCancel={handleResizePointerUp}
                              className="absolute -bottom-1.5 -right-1.5 h-3 w-3 rounded-xs border border-slate-950 bg-amber-300 cursor-nwse-resize touch-none shadow"
                            />
                          )}
                        </>
                      )}
                    </button>
                  );
                })()}

                {/* 4% Landmass / Aurelian Archipelago — null when locked; 100% transparent at rest when unlocked; golden-cyan glow + label ONLY on hover */}
                {(effectiveAct24 || calibrateMode) && (() => {
                  const box = getSurfaceHitbox('archipelago');
                  const isCalSelected = calibrateMode && calibrationTarget === 'archipelago';

                  return (
                    <button
                      type="button"
                      aria-label="Inspect The Aurelian Archipelago"
                      onClick={(e) => {
                        if (calibrateMode) e.stopPropagation();
                        handlePinClick('archipelago');
                      }}
                      onPointerDown={(e) => handlePinPointerDown(e, 'archipelago')}
                      onPointerMove={handlePinPointerMove}
                      onPointerUp={handlePinPointerUp}
                      onPointerCancel={handlePinPointerUp}
                      style={{
                        left: `${box.x}%`,
                        top: `${box.y}%`,
                        width: `${box.w}%`,
                        height: `${box.h}%`,
                      }}
                      className={`pointer-events-auto group absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 z-30 ${
                        calibrateMode
                          ? `touch-none cursor-grab active:cursor-grabbing rounded-md border border-dashed ${
                              isCalSelected
                                ? 'z-50 border-amber-300 bg-amber-400/15'
                                : 'border-amber-300/80 bg-amber-400/10'
                            }`
                          : 'bg-transparent border-0 shadow-none cursor-pointer hover:bg-amber-300/20 hover:shadow-[0_0_22px_rgba(251,191,36,0.7),0_0_16px_rgba(34,211,238,0.65)] hover:ring-1 hover:ring-amber-300/60 rounded-md mix-blend-screen transition-all duration-150 hover:z-40'
                      }`}
                    >
                      {calibrateMode ? (
                        <>
                          <span
                            className={`px-1 font-mono text-[9px] font-semibold tracking-wider uppercase whitespace-nowrap drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] ${
                              isCalSelected ? 'text-amber-200' : 'text-amber-100'
                            }`}
                          >
                            AURELIAN ARCHIPELAGO
                          </span>
                          {isCalSelected && (
                            <span
                              role="presentation"
                              title="Drag to resize hitbox"
                              onPointerDown={(e) => handleResizePointerDown(e, 'archipelago')}
                              onPointerMove={handleResizePointerMove}
                              onPointerUp={handleResizePointerUp}
                              onPointerCancel={handleResizePointerUp}
                              className="absolute -bottom-1.5 -right-1.5 h-3 w-3 rounded-xs border border-slate-950 bg-amber-300 cursor-nwse-resize touch-none shadow"
                            />
                          )}
                        </>
                      ) : (
                        <span className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 whitespace-nowrap font-display text-[9px] md:text-[10px] font-semibold tracking-wider uppercase text-amber-100 drop-shadow-[0_0_10px_rgba(34,211,238,0.95)] transition-opacity duration-150">
                          AURELIAN ARCHIPELAGO
                        </span>
                      )}
                    </button>
                  );
                })()}
              </div>
            </div>
          ) : (
            /* SUBTERRANEAN DEEP DESCENT LAYER — 100% transparent at rest across Stages 1, 2, and 3; zero text/insignias/boxes */
            <div className="relative w-full aspect-video overflow-hidden bg-[#030712]">
              {activeSubterraneanMap.src ? (
                <img
                  src={activeSubterraneanMap.src}
                  alt={activeSubterraneanMap.stageCaption}
                  draggable={false}
                  className="w-full h-full object-fill block select-none pointer-events-none"
                />
              ) : (
                <div className="flex w-full h-full flex-col items-center justify-start bg-[radial-gradient(ellipse_at_50%_55%,rgba(16,185,129,0.16),#030712_78%)] pt-4 px-6 text-center pointer-events-none">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-emerald-300/80">
                    SUBTERRANEAN CAVERN SONAR · CHANNELS 8–10
                  </p>
                </div>
              )}

              {/* Unified Subterranean Hotspot Overlay — renders ONLY unlocked chambers for the active stage; null for locked chambers */}
              <div className="pointer-events-none absolute inset-0 z-20">
                {SUBTERRANEAN_CHAMBERS.map((chamber) => {
                  const unlocked = isSubZoneUnlocked(chamber.id);
                  if (!unlocked && !calibrateMode) {
                    return null;
                  }

                  const box = getSubHitbox(chamber);
                  const isCalSelected = calibrateMode && calibrationTarget === chamber.id;
                  const chamberHoverClass =
                    chamber.id === 'novaGloom'
                      ? 'hover:bg-emerald-300/25 hover:shadow-[0_0_20px_rgba(110,231,183,0.8)] hover:ring-1 hover:ring-amber-200/70 rounded-md mix-blend-screen transition-all duration-150'
                      : chamber.id === 'lucentGeode'
                      ? 'hover:bg-cyan-300/25 hover:shadow-[0_0_20px_rgba(34,211,238,0.85)] hover:ring-1 hover:ring-cyan-200/75 rounded-md mix-blend-screen transition-all duration-150'
                      : 'hover:bg-amber-300/25 hover:shadow-[0_0_20px_rgba(251,191,36,0.85)] hover:ring-1 hover:ring-amber-200/80 rounded-md mix-blend-screen transition-all duration-150';

                  return (
                    <button
                      key={chamber.id}
                      type="button"
                      aria-label={`Inspect ${chamber.label}`}
                      onClick={(e) => {
                        if (calibrateMode) e.stopPropagation();
                        handlePinClick(chamber.id);
                      }}
                      onPointerDown={(e) => handlePinPointerDown(e, chamber.id)}
                      onPointerMove={handlePinPointerMove}
                      onPointerUp={handlePinPointerUp}
                      onPointerCancel={handlePinPointerUp}
                      style={{
                        left: `${box.x}%`,
                        top: `${box.y}%`,
                        width: `${box.w}%`,
                        height: `${box.h}%`,
                      }}
                      className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 z-30 flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${
                        calibrateMode
                          ? `touch-none cursor-grab active:cursor-grabbing rounded-md border border-dashed ${
                              isCalSelected
                                ? 'z-50 border-amber-300 bg-amber-400/15'
                                : 'border-cyan-300/80 bg-cyan-400/10'
                            }`
                          : `bg-transparent border-0 ring-0 shadow-none text-transparent cursor-pointer ${chamberHoverClass} hover:z-40`
                      }`}
                    >
                      {calibrateMode && (
                        <>
                          <span
                            className={`px-1 font-mono text-[9px] font-semibold tracking-wider uppercase whitespace-nowrap drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] ${
                              isCalSelected ? 'text-amber-200' : 'text-cyan-100'
                            }`}
                          >
                            {chamber.shortLabel}
                          </span>
                          {isCalSelected && (
                            <span
                              role="presentation"
                              title="Drag to resize hitbox"
                              onPointerDown={(e) => handleResizePointerDown(e, chamber.id)}
                              onPointerMove={handleResizePointerMove}
                              onPointerUp={handleResizePointerUp}
                              onPointerCancel={handleResizePointerUp}
                              className="absolute -bottom-1.5 -right-1.5 h-3 w-3 rounded-xs border border-slate-950 bg-amber-300 cursor-nwse-resize touch-none shadow"
                            />
                          )}
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Zero-Spoiler Clean Map Key */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
        {currentLayer === 'subterranean' ? (
          <>
            <span>
              {unlockedSubCount >= 3
                ? '3 Subterranean Chambers · 2,400–6,500 ft'
                : 'Subterranean Depth Telemetry'}
            </span>
            <span className="text-emerald-300 tabular-nums">
              {`${unlockedSubCount}/3 Chambers Illuminated`}
            </span>
          </>
        ) : (
          <>
            <span>S.S. Horizon Surface Chart · Shelf to 890 ft</span>
            <span>
              {abyssalUnlocked
                ? 'Zone 7 Abyssal Trench Unlocked (900–2000 ft)'
                : 'Surface Sectors 1–6 Active'}
            </span>
          </>
        )}
      </div>
    </section>
  );
};
