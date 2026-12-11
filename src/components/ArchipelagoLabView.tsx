import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Compass,
  Dna,
  Download,
  ExternalLink,
  FileText,
  Lock,
  Maximize2,
  Pause,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
import type { Box2VaultState, HorizonShipState } from '../types/horizon';
import {
  getLocationCarouselSlides,
  type CloudAssetsMap,
} from '../lib/assetVaultSlots';
import { downloadCardWithExactFilename } from '../lib/box2Vault';
import { playUiClick } from '../lib/soundEngine';

interface ArchipelagoLabViewProps {
  shipState: HorizonShipState;
  vaultAssets: CloudAssetsMap;
  archipelagoInsigniaSrc?: string;
  box2: Box2VaultState;
  sanctumMode: boolean;
  onReturnToMap: () => void;
  onOpenCreatureLab: () => void;
}

export const ArchipelagoLabView: React.FC<ArchipelagoLabViewProps> = ({
  shipState,
  vaultAssets,
  archipelagoInsigniaSrc,
  box2,
  sanctumMode,
  onReturnToMap,
  onOpenCreatureLab,
}) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [zoomImage, setZoomImage] = useState<{ src: string; title: string; fileName?: string } | null>(
    null
  );

  // Build 16:9 Environment Scan carousel: [archipelago_divider, archipelago_scene_1, archipelago_scene_2, archipelago_scene_3]
  const envSlides = useMemo(() => {
    const ordered = getLocationCarouselSlides('archipelago', vaultAssets);
    return ordered.map((s) => ({
      key: s.key,
      src: s.src,
      caption:
        s.kind === 'divider'
          ? 'The Aurelian Archipelago · Surface Sector Overview'
          : `Surface Research Station · ${s.label}`,
    }));
  }, [vaultAssets]);

  useEffect(() => {
    setSlideIdx(0);
  }, [envSlides.length]);

  useEffect(() => {
    if (envSlides.length <= 1 || carouselPaused) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % envSlides.length);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [envSlides.length, carouselPaused]);

  const activeSlide = envSlides[slideIdx % Math.max(1, envSlides.length)] ?? null;
  const zypuriumInitial = box2.creatures.zypurium_initial;

  const unlockedCreatureSet = useMemo(
    () => new Set(shipState.unlockedCreatureIds ?? []),
    [shipState.unlockedCreatureIds]
  );

  const authoredCreatures = useMemo(
    () =>
      Object.values(box2.creatures)
        .filter(
          (c) =>
            Boolean(c.lockedNoRevision) &&
            !c.isSpoilerZypurium &&
            unlockedCreatureSet.has(c.slug)
        )
        .sort((a, b) => a.zoneNumber - b.zoneNumber || a.creatureName.localeCompare(b.creatureName)),
    [box2.creatures, unlockedCreatureSet]
  );

  const primaryColor = '#F59E0B';
  const secondaryColor = '#5CE1E6';

  return (
    <div
      className={`hud-panel p-4 sm:p-6 transition-all duration-500 ${
        sanctumMode ? 'border-amber-400/50 shadow-[0_0_32px_rgba(245,158,11,0.16)]' : 'border-cyan-500/35'
      }`}
    >
      {/* Top Return Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-cyan-500/20">
        <button
          type="button"
          onClick={() => {
            playUiClick();
            onReturnToMap();
          }}
          className="px-3.5 py-2 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-cyan-500/35 text-cyan-200 font-mono text-xs uppercase tracking-wider flex items-center gap-2 transition-all"
        >
          <ArrowLeft className="w-4 h-4 text-[#5CE1E6]" />
          <span>Return to Aurelia Blue Map</span>
        </button>

        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-200">
          <Compass className="w-3.5 h-3.5 text-amber-300" />
          <span>4% Uncharted Landmass · Surface Research Station</span>
        </div>
      </div>

      {/* Archipelago Header with 1:1 Circular Insignia */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-5 border-b border-cyan-500/15">
        <div className="flex items-center gap-4">
          {archipelagoInsigniaSrc ? (
            <div
              className="h-16 w-16 sm:h-20 sm:w-20 rounded-full overflow-hidden border-2 bg-slate-950 shrink-0 shadow-[0_0_20px_rgba(245,158,11,0.35)]"
              style={{ borderColor: primaryColor }}
            >
              <img
                src={archipelagoInsigniaSrc}
                alt="The Aurelian Archipelago Insignia"
                className="h-full w-full rounded-full object-cover object-center"
              />
            </div>
          ) : (
            <div
              className="h-16 w-16 sm:h-20 sm:w-20 rounded-full border-2 bg-[#04141C] flex items-center justify-center shrink-0"
              style={{ borderColor: primaryColor }}
            >
              <Compass className="w-8 h-8 text-amber-300" />
            </div>
          )}

          <div>
            <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-amber-300">
              ACT 24/CLT 82 · SURFACE BIOLOGICAL ARCHIVE
            </p>
            <h2 className="font-mono text-xl sm:text-2xl font-bold uppercase tracking-wider text-white mt-0.5">
              THE AURELIAN ARCHIPELAGO
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              Isolated volcanic islands rising above Aurelia’s ocean crust. Houses an abandoned terrestrial research bench and direct Bio-Compendium authoring uplink.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            playUiClick();
            onOpenCreatureLab();
          }}
          className="px-4 py-3 rounded-xl bg-gradient-to-r from-amber-500/25 to-cyan-500/25 hover:from-amber-500/35 hover:to-cyan-500/35 border border-amber-400/70 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_22px_rgba(245,158,11,0.25)] transition-all shrink-0"
        >
          <Dna className="w-4 h-4 text-amber-300" />
          <span>Author New Species</span>
        </button>
      </div>

      {/* Main 2-Column Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-5">
        {/* Left: 16:9 Environment Scan Carousel (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-xl border border-cyan-500/30 bg-slate-950/75 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-cyan-500/20 flex items-center justify-between bg-[#04141C]">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#5CE1E6]">
                Environment Scan · Archipelago Surface
              </span>
              {envSlides.length > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCarouselPaused((p) => !p)}
                    className="p-1.5 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
                    title={carouselPaused ? 'Resume 8s scan rotation' : 'Pause scan rotation'}
                  >
                    {carouselPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSlideIdx((prev) => (prev - 1 + envSlides.length) % envSlides.length)
                    }
                    className="p-1.5 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
                    aria-label="Previous slide"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono text-[10px] text-slate-400 px-1">
                    {slideIdx + 1} / {envSlides.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSlideIdx((prev) => (prev + 1) % envSlides.length)}
                    className="p-1.5 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
                    aria-label="Next slide"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {activeSlide ? (
              <div className="relative aspect-video bg-black group">
                <img
                  key={activeSlide.key}
                  src={activeSlide.src}
                  alt={activeSlide.caption}
                  className="w-full h-full object-contain bg-slate-950 opacity-100 animate-fadeIn"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 sm:p-4 flex items-end justify-between gap-2">
                  <p className="pointer-events-auto rounded-full border border-slate-700/80 bg-slate-950/75 px-3.5 py-1.5 backdrop-blur-md font-mono text-xs text-cyan-100">
                    {activeSlide.caption}
                  </p>
                  {envSlides.length > 1 && (
                    <div className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-950/75 px-2.5 py-1.5 backdrop-blur-md">
                      {envSlides.map((s, idx) => (
                        <button
                          key={`arch_dot_${s.key}`}
                          type="button"
                          onClick={() => {
                            playUiClick();
                            setSlideIdx(idx);
                          }}
                          aria-label={`View slide ${idx + 1} of ${envSlides.length}`}
                          className={`h-2 rounded-full transition-all ${
                            idx === slideIdx % envSlides.length
                              ? 'w-5 bg-amber-300 shadow-[0_0_8px_rgba(245,158,11,0.75)]'
                              : 'w-2 bg-slate-500 hover:bg-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      playUiClick();
                      setZoomImage({ src: activeSlide.src, title: activeSlide.caption });
                    }}
                    className="pointer-events-auto p-2 rounded-full bg-slate-950/75 border border-cyan-500/40 text-cyan-200 hover:text-white backdrop-blur-md"
                    title="Inspect Fullscreen"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="aspect-video flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#061822] to-[#020A12]">
                <Compass className="w-10 h-10 text-amber-400/60 mb-2" />
                <p className="font-mono text-xs uppercase tracking-wider text-amber-200">
                  Archipelago Optical Feed Standby
                </p>
                <p className="text-xs text-slate-400 mt-1 max-w-sm">
                  Upload <span className="font-mono text-cyan-300">archipelago_divider</span> or{' '}
                  <span className="font-mono text-cyan-300">archipelago_scene_1</span>–<span className="font-mono text-cyan-300">3</span> in Chief Engineer Bay (PIN: 2027) to populate the 16:9 station scan.
                </p>
              </div>
            )}
          </div>

          {/* 4-Step Creature Authoring Terminal Callout */}
          <div className="rounded-xl border border-amber-400/40 bg-gradient-to-br from-amber-950/25 via-slate-950/80 to-cyan-950/25 p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-amber-300 font-mono text-[11px] uppercase tracking-[0.2em]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Research Bench Terminal · Online</span>
                </div>
                <h3 className="font-mono text-sm sm:text-base font-bold text-white uppercase tracking-wider mt-1">
                  4-Step Scientific Creature Authoring Sub-Terminal
                </h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  Combine {shipState.selectedTitle}’s hand-drawn field sketches or AI-rendered bio-scans with taxonomic records, composited cleanly onto official Zone Dossier Templates and sealed into the Field Compendium.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  playUiClick();
                  onOpenCreatureLab();
                }}
                className="px-4 py-3 rounded-xl bg-amber-500/25 hover:bg-amber-500/35 border border-amber-400 text-amber-100 font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shrink-0 transition-all"
              >
                <Dna className="w-4 h-4" />
                <span>Launch Creature Lab</span>
              </button>
            </div>
          </div>

          {/* Step 4 Reference: Master Archivist Canva Sync & Physical Preservation Rule */}
          <div className="rounded-xl border border-cyan-500/30 bg-slate-950/75 p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#5CE1E6]">
                Master Archivist Canva Sync &amp; Physical Preservation
              </span>
              {shipState.compendiumUrl ? (
                <a
                  href={shipState.compendiumUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/50 bg-cyan-500/15 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/25"
                >
                  <span>Open Master Canva Compendium</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ) : (
                <span className="font-mono text-[10px] text-slate-400">
                  Set Canva Compendium URL in Chief Engineer Bay (2027)
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Save locked creature cards to <span className="font-mono text-cyan-200">G:\</span> Drive first for permanent archival, then insert them onto the matching Zone Template page inside the Master Archivist Canva Compendium. <strong className="text-amber-200">Physical Preservation Rule:</strong> The physical Field Compendium book is printed only once full program completion is achieved.
            </p>
          </div>
        </div>

        {/* Right: Recovered Desk Research Note (zypurium_initial) & Logged Species (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-cyan-500/35 bg-slate-950/80 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-cyan-500/20 flex items-center justify-between bg-[#04141C]">
              <div className="flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-amber-300" />
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-amber-200">
                  Recovered Desk Note
                </span>
              </div>
              <span className="font-mono text-[9px] uppercase tracking-widest px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/40 text-amber-200">
                [ INCOMPLETE HISTORICAL FRAGMENT ]
              </span>
            </div>

            {zypuriumInitial ? (
              <div className="p-3.5 space-y-3">
                <div className="relative aspect-video rounded-lg overflow-hidden border border-cyan-500/35 bg-black">
                  <img
                    src={zypuriumInitial.dataUrl}
                    alt={zypuriumInitial.creatureName}
                    onClick={() => {
                      playUiClick();
                      setZoomImage({
                        src: zypuriumInitial.dataUrl,
                        title: zypuriumInitial.creatureName,
                        fileName: zypuriumInitial.fileName,
                      });
                    }}
                    className="w-full h-full object-contain cursor-zoom-in"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs font-bold text-white">
                      {zypuriumInitial.creatureName}
                    </p>
                    <p className="font-mono text-[10px] text-slate-400">
                      Archived on Lab Worktable · Preliminary Fragment
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playUiClick();
                      void downloadCardWithExactFilename(
                        zypuriumInitial.dataUrl,
                        zypuriumInitial.fileName
                      );
                    }}
                    className="px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/50 text-cyan-200 font-mono text-[10px] uppercase tracking-wider flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Save Card</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-5 text-center space-y-2">
                <Lock className="w-7 h-7 text-slate-500 mx-auto" />
                <p className="font-mono text-xs text-slate-300 uppercase tracking-wider">
                  Historical Desk Fragment Not Uploaded
                </p>
                <p className="text-[11px] text-slate-400">
                  Drop the <span className="font-mono text-cyan-300">Zypurium Initial Fragment</span> page into Box 2D (Chief Engineer Bay) to unlock it on this research bench.
                </p>
              </div>
            )}
          </div>

          {/* Authored Field Compendium Entries Preview (renders identically to discovered fauna) */}
          {authoredCreatures.length > 0 && (
            <div className="rounded-xl border border-cyan-500/30 bg-slate-950/80 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#5CE1E6]">
                  Cataloged Sector Dossiers ({authoredCreatures.length})
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {authoredCreatures.map((creature) => (
                  <button
                    key={creature.slug}
                    type="button"
                    onClick={() => {
                      playUiClick();
                      setZoomImage({
                        src: creature.dataUrl,
                        title: creature.creatureName,
                        fileName: creature.fileName,
                      });
                    }}
                    className="text-left rounded-lg overflow-hidden border border-cyan-500/30 hover:border-cyan-400/70 bg-slate-900/90 transition-all"
                  >
                    <div className="aspect-video bg-black overflow-hidden">
                      <img
                        src={creature.dataUrl}
                        alt={creature.creatureName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-2">
                      <p className="font-mono text-[11px] font-bold text-white truncate">
                        {creature.creatureName}
                      </p>
                      <p
                        className="font-mono text-[9px] uppercase tracking-wider"
                        style={{ color: secondaryColor }}
                      >
                        Zone {String(creature.zoneNumber).padStart(2, '0')} Dossier
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Zoom Modal */}
      {zoomImage && (
        <div
          className="fixed inset-0 z-[85] bg-black/92 backdrop-blur-md flex flex-col items-center justify-center p-4"
          onClick={() => setZoomImage(null)}
        >
          <div
            className="w-full max-w-5xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <p className="font-mono text-xs sm:text-sm uppercase tracking-wider text-[#5CE1E6]">
                {zoomImage.title}
              </p>
              <div className="flex items-center gap-2">
                {zoomImage.fileName && (
                  <button
                    type="button"
                    onClick={() => {
                      playUiClick();
                      void downloadCardWithExactFilename(zoomImage.src, zoomImage.fileName!);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-cyan-500/20 border border-cyan-400/60 text-cyan-200 font-mono text-xs uppercase flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Save Card</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setZoomImage(null)}
                  className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="rounded-xl overflow-hidden border border-cyan-500/40 bg-black">
              <img
                src={zoomImage.src}
                alt={zoomImage.title}
                className="w-full h-auto max-h-[82vh] object-contain mx-auto"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
