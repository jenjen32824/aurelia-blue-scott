import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  Lock,
  Maximize2,
  Pause,
  Play,
  Radar,
  Sparkles,
  X,
} from 'lucide-react';
import {
  SubterraneanRelicSvg,
  getRelicsByZone,
  pickNextLockedRelic,
} from '../lib/subterraneanRelics';
import {
  getLocationCarouselSlides,
  type Box1LocationPrefix,
  type CloudAssetsMap,
} from '../lib/assetVaultSlots';
import { downloadCardWithExactFilename } from '../lib/box2Vault';
import type { ExtractedInsigniasMap } from '../lib/insigniaExtractor';
import { soundEngine } from '../lib/soundEngine';
import type {
  Box2VaultState,
  CreatureDossierDoc,
  HorizonShipState,
  SubterraneanZoneId,
} from '../types/horizon';
import { SectorEmblemBadge } from './HorizonEmblems';

interface SubterraneanZoneProfile {
  id: SubterraneanZoneId;
  prefix: Box1LocationPrefix;
  zoneNumber: number;
  title: string;
  tierBadge: string;
  independenceTier: string;
  depthLabel: string;
  primaryColor: string;
  accentColor: string;
  theme: string;
  atmosphere: string;
  missions: string[];
}

export const SUBTERRANEAN_ZONE_PROFILES: Record<SubterraneanZoneId, SubterraneanZoneProfile> = {
  novaGloom: {
    id: 'novaGloom',
    prefix: 'nova_gloom',
    zoneNumber: 8,
    title: '8. NOVA GLOOM',
    tierBadge: 'Subterranean Chamber I · 80–90% Independence',
    independenceTier: '80–90% Independence',
    depthLabel: '2,400–3,600 ft · Sunken Jade Plaza',
    primaryColor: '#10B981',
    accentColor: '#EAB308',
    theme: 'Sunken Emerald Temple Sanctuaries & Bioluminescent Kelp Ruins',
    atmosphere:
      'Carved jade obelisks, chartreuse-gold runic braziers, and radiant emerald water caustics suspended beneath the abyssal crust.',
    missions: [
      'Permit-Phase Driving',
      'HRT Therapy',
      'Beacon College Navigator Prep (Intro to AI / Microsoft)',
    ],
  },
  lucentGeode: {
    id: 'lucentGeode',
    prefix: 'lucent_geode',
    zoneNumber: 9,
    title: '9. THE LUCENT GEODE CAVERN',
    tierBadge: 'Subterranean Chamber II · 90–100% Independence',
    independenceTier: '90–100% Independence',
    depthLabel: '3,600–5,100 ft · Prismatic Hollow',
    primaryColor: '#A855F7',
    accentColor: '#38BDF8',
    theme: 'Resonant Quartz Cathedral & Harmonic Crystal Conduits',
    atmosphere:
      'Towering violet amethyst and cyan prism formations singing with harmonic mineral resonance in deep subterranean stillness.',
    missions: [
      'Autonomous Checking/ABLE Bank Management (Unprompted)',
      'Personal Finances',
      'Journaling Inner Purpose & Self-Worth',
    ],
  },
  luminousVault: {
    id: 'luminousVault',
    prefix: 'luminous_vault',
    zoneNumber: 10,
    title: '10. THE LUMINOUS VAULT',
    tierBadge: 'Subterranean Chamber III · 100% Independence',
    independenceTier: '100% Independence',
    depthLabel: '5,100–6,500 ft · Precursor Core',
    primaryColor: '#F59E0B',
    accentColor: '#5CE1E6',
    theme: 'Ancient Horizon Sanctuary & Golden Core Archive',
    atmosphere:
      'A radiant precursor vault of warm amber light beams, suspended geometric conduits, and the deepest planetary archive chamber.',
    missions: [
      'Memory & Reason',
      'Autonomous Launch Protocol Alarms',
      "Driver's Test Completion",
      'College Transition Completion',
    ],
  },
};

interface SubterraneanZoneViewProps {
  zoneId: SubterraneanZoneId;
  shipState: HorizonShipState;
  vaultAssets: CloudAssetsMap;
  extractedInsignias: ExtractedInsigniasMap;
  box2: Box2VaultState;
  sanctumMode: boolean;
  onReturnToMap: () => void;
  onOpenBioScanReveal?: (payload: {
    zoneTitle: string;
    biomeImageSrc?: string;
    primaryColor?: string;
    creature?: CreatureDossierDoc | null;
  }) => void;
  onDiscoverZoneRelic?: (zoneId: SubterraneanZoneId) => void;
  onOpenRelicVault?: () => void;
}

export const SubterraneanZoneView: React.FC<SubterraneanZoneViewProps> = ({
  zoneId,
  shipState,
  vaultAssets,
  extractedInsignias,
  box2,
  sanctumMode,
  onReturnToMap,
  onOpenBioScanReveal,
  onDiscoverZoneRelic,
  onOpenRelicVault,
}) => {
  const profile = SUBTERRANEAN_ZONE_PROFILES[zoneId];
  const croppedInsigniaSrc = extractedInsignias[zoneId] ?? vaultAssets[`${profile.prefix}_insignia`];

  const [slideIndex, setSlideIndex] = useState(0);
  const [slideshowPaused, setSlideshowPaused] = useState(false);
  const [zoomImage, setZoomImage] = useState<{ src: string; title: string; fileName?: string } | null>(
    null
  );

  const slides = useMemo(
    () => getLocationCarouselSlides(profile.prefix, vaultAssets),
    [profile.prefix, vaultAssets]
  );

  useEffect(() => {
    setSlideIndex(0);
    setSlideshowPaused(false);
    setZoomImage(null);
  }, [zoneId]);

  useEffect(() => {
    if (slides.length <= 1 || slideshowPaused || zoomImage) return;
    const id = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, 8000);
    return () => window.clearInterval(id);
  }, [slides.length, slideshowPaused, zoomImage]);

  const safeIdx = slides.length > 0 ? slideIndex % slides.length : 0;
  const activeSlide = slides[safeIdx] ?? null;

  const unlockedCreatureSet = useMemo(
    () => new Set(shipState.unlockedCreatureIds ?? []),
    [shipState.unlockedCreatureIds]
  );

  const effectiveFinale = Boolean(shipState.programMasteryComplete || shipState.finaleUnlocked);

  const allChamberCreatures = useMemo(
    () =>
      Object.values(box2.creatures)
        .filter(
          (c) =>
            (c.zoneKey === zoneId || c.zoneNumber === profile.zoneNumber) &&
            (!c.isSpoilerZypurium || effectiveFinale)
        )
        .sort((a, b) => a.creatureName.localeCompare(b.creatureName)),
    [box2.creatures, zoneId, profile.zoneNumber, effectiveFinale]
  );

  const zoneCreatures = useMemo(
    () => allChamberCreatures.filter((c) => unlockedCreatureSet.has(c.slug)),
    [allChamberCreatures, unlockedCreatureSet]
  );

  const chamberRelics = useMemo(() => getRelicsByZone(zoneId), [zoneId]);
  const unlockedRelicIds = shipState.unlockedRelicIds ?? shipState.unlockedRelics ?? [];
  const nextLockedRelic = useMemo(
    () => pickNextLockedRelic(unlockedRelicIds, zoneId),
    [unlockedRelicIds, zoneId]
  );
  const discoveredChamberRelics = useMemo(
    () => chamberRelics.filter((r) => unlockedRelicIds.includes(r.id)),
    [chamberRelics, unlockedRelicIds]
  );

  return (
    <div className="space-y-6">
      {/* Return Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            soundEngine.playMapBlip();
            onReturnToMap();
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-cyan-400/60 bg-cyan-500/15 px-5 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-cyan-100 transition-colors hover:bg-cyan-500/25"
        >
          <ArrowLeft className="h-4 w-4 text-cyan-300" />
          <span>RETURN TO SUBTERRANEAN DEEP DESCENT MAP</span>
        </button>

        <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
          <span>DEPTH: {profile.depthLabel}</span>
        </div>
      </div>

      {/* Main Subterranean Dossier Panel */}
      <section
        className={`${sanctumMode ? 'hud-panel-sanctum' : 'hud-panel'} overflow-hidden rounded-2xl`}
        style={{
          borderColor: `${profile.primaryColor}48`,
          boxShadow: `0 0 36px ${profile.primaryColor}18`,
        }}
      >
        {/* 16:9 Chamber Carousel */}
        <div className="relative aspect-video w-full overflow-hidden border-b border-slate-700/70 bg-[#040915]">
          {slides.length > 0 ? (
            <div className="relative h-full w-full">
              {slides.map((slide, idx) => (
                <img
                  key={slide.key}
                  src={slide.src}
                  alt={`${profile.title} — ${slide.label}`}
                  className={`absolute inset-0 h-full w-full object-contain bg-slate-950 transition-opacity duration-700 ${
                    idx === safeIdx ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              ))}
            </div>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center">
              <SectorEmblemBadge
                sectorId="abyssalFrontier"
                primaryColor={profile.primaryColor}
                secondaryColor={profile.accentColor}
                croppedInsigniaSrc={croppedInsigniaSrc}
                className="h-20 w-20"
              />
              <p
                className="mt-3 font-mono text-xs font-semibold uppercase tracking-widest"
                style={{ color: profile.primaryColor }}
              >
                {profile.title} · Illuminated Scan Ready
              </p>
              <p className="mt-1 max-w-md text-xs text-slate-400">
                Upload Divider &amp; Scene 1–3 artwork for {profile.title} in Chief Engineer (2027) → Box 1 to display 16:9 chamber visuals here.
              </p>
            </div>
          )}

          {/* Top Controls Overlay */}
          <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-center justify-between gap-2 p-4 sm:p-5">
            <div className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-slate-700/90 bg-slate-950/75 px-3 py-1.5 font-mono text-[11px] font-semibold text-cyan-100 backdrop-blur-md">
              <Eye className="h-3.5 w-3.5 text-cyan-300" />
              <span>Subterranean Scan</span>
              {activeSlide && <span className="text-slate-300">· {activeSlide.label}</span>}
            </div>

            <div className="pointer-events-auto flex items-center gap-2">
              {slides.length > 1 && (
                <div className="inline-flex items-center gap-1 rounded-full border border-slate-700/90 bg-slate-950/75 p-1 backdrop-blur-md">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
                    }}
                    aria-label="Previous slide"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-slate-300 hover:bg-slate-800 hover:text-white"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setSlideshowPaused((p) => !p);
                    }}
                    aria-label={slideshowPaused ? 'Resume slideshow' : 'Pause slideshow'}
                    className="inline-flex h-8 items-center gap-1 rounded-full px-2 font-mono text-[11px] font-semibold text-cyan-200 hover:bg-slate-800"
                  >
                    {slideshowPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                    <span className="tabular-nums">
                      {safeIdx + 1}/{slides.length}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setSlideIndex((prev) => (prev + 1) % slides.length);
                    }}
                    aria-label="Next slide"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-slate-300 hover:bg-slate-800 hover:text-white"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}

              {onOpenBioScanReveal && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playSonarPing();
                    const sceneSrc =
                      vaultAssets[`${profile.prefix}_scene_1`] ||
                      activeSlide?.src ||
                      vaultAssets[`${profile.prefix}_divider`];
                    const targetCreature =
                      allChamberCreatures.find((c) => !unlockedCreatureSet.has(c.slug)) ??
                      allChamberCreatures[0] ??
                      null;
                    onOpenBioScanReveal({
                      zoneTitle: profile.title,
                      biomeImageSrc: sceneSrc,
                      primaryColor: profile.primaryColor,
                      creature: targetCreature,
                    });
                  }}
                  aria-label="Run Scuba Visor Bio-Scan Reveal"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-emerald-400/75 bg-emerald-950/80 px-3.5 py-1.5 font-mono text-[11px] font-bold text-emerald-100 backdrop-blur-md shadow-[0_0_16px_rgba(16,185,129,0.28)] hover:bg-emerald-900/85"
                >
                  <Radar className="h-3.5 w-3.5 text-emerald-300" />
                  <span>Bio-Scan Reveal</span>
                </button>
              )}

              {activeSlide && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setZoomImage({
                      src: activeSlide.src,
                      title: `${profile.title} · ${activeSlide.label}`,
                    });
                  }}
                  aria-label="Open full-screen view"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-slate-700/90 bg-slate-950/75 px-3.5 py-1.5 font-mono text-[11px] font-semibold text-slate-100 backdrop-blur-md hover:border-cyan-400/60"
                >
                  <Maximize2 className="h-3.5 w-3.5 text-cyan-300" />
                  <span className="hidden sm:inline">Full-Screen View</span>
                </button>
              )}
            </div>
          </div>

          {/* Bottom Chamber Header */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-4 sm:p-5">
            <div className="pointer-events-auto flex items-center gap-3.5 rounded-2xl border border-slate-700/75 bg-slate-950/80 px-3.5 py-2.5 backdrop-blur-md">
              <SectorEmblemBadge
                sectorId="abyssalFrontier"
                primaryColor={profile.primaryColor}
                secondaryColor={profile.accentColor}
                croppedInsigniaSrc={croppedInsigniaSrc}
                className="h-12 w-12 sm:h-14 sm:w-14 shrink-0"
              />
              <div>
                <p className="font-mono text-xs font-bold" style={{ color: profile.primaryColor }}>
                  {profile.tierBadge}
                </p>
                <h1 className="mt-0.5 font-display text-xl font-bold tracking-wide text-slate-50 sm:text-2xl">
                  {profile.title}
                </h1>
              </div>
            </div>
          </div>
        </div>

        {/* Profile & Chamber Fauna */}
        <div className="grid grid-cols-1 gap-5 p-6 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-950/75 p-5 space-y-4">
            <div className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-wider text-cyan-300">
              <Compass className="h-4 w-4" style={{ color: profile.primaryColor }} />
              <span>Chamber Survey Profile</span>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">Theme</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-100">{profile.theme}</p>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Subterranean Atmosphere
              </p>
              <p className="mt-0.5 text-sm leading-relaxed text-slate-300">{profile.atmosphere}</p>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                Autonomy Missions ({profile.independenceTier})
              </p>
              <ul className="mt-1.5 space-y-1.5 text-xs text-slate-200">
                {profile.missions.map((m) => (
                  <li key={m} className="flex items-start gap-2">
                    <span
                      className="mt-1.5 h-1.5 w-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: profile.primaryColor }}
                    />
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-950/75 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-wider text-cyan-300">
                <Radar className="h-4 w-4" style={{ color: profile.primaryColor }} />
                <span>Chamber Biological Dossiers</span>
              </div>
              <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                {zoneCreatures.length} Logged
              </span>
            </div>

            {!(shipState.compendiumUnlocked && shipState.streakDays >= 7) ? (
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-5 text-center space-y-2">
                <Lock className="h-6 w-6 text-slate-500 mx-auto" />
                <p className="font-mono text-xs font-bold tracking-wider text-slate-400 uppercase">
                  [ UNSCANNED SIGNAL ]
                </p>
              </div>
            ) : allChamberCreatures.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 text-center">
                <p className="font-mono text-xs text-slate-400">
                  No biological signals logged for this sector yet.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {allChamberCreatures.map((creature) => {
                  const isUnlocked = unlockedCreatureSet.has(creature.slug);
                  if (!isUnlocked) {
                    return (
                      <div
                        key={creature.slug}
                        className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-950/90 p-5 text-center aspect-video"
                      >
                        <Lock className="h-5 w-5 text-slate-600" />
                        <span className="font-mono text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                          UNSCANNED SIGNAL
                        </span>
                      </div>
                    );
                  }
                  return (
                    <button
                      key={creature.slug}
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        setZoomImage({
                          src: creature.dataUrl,
                          title: creature.creatureName,
                          fileName: creature.fileName,
                        });
                      }}
                      className="overflow-hidden rounded-xl border border-slate-700/80 bg-slate-900/85 text-left transition-colors hover:border-cyan-400/60"
                    >
                      <div className="aspect-video w-full bg-black">
                        <img
                          src={creature.dataUrl}
                          alt={creature.creatureName}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="p-2.5">
                        <p className="truncate font-mono text-xs font-bold text-slate-100">
                          {creature.creatureName}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Subterranean Chamber Relic Scanner & Excavation (Book 3 Rewards) */}
        <div className="border-t border-slate-800/80 p-6 space-y-4 bg-slate-950/55">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 font-display text-xs font-bold uppercase tracking-wider text-amber-300">
                <Sparkles className="h-4 w-4" />
                <span>
                  Chamber Relic Scanner · {discoveredChamberRelics.length}/{chamberRelics.length} Recovered
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-400">
                Deep-crust sonar scan for fossils, shells, crystals, gems, sunken treasure, and
                ancient precursor artifacts ({profile.depthLabel}).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onDiscoverZoneRelic && nextLockedRelic ? (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playSonarPing();
                    onDiscoverZoneRelic(zoneId);
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-amber-400/75 bg-amber-500/20 px-4 py-2 font-display text-xs font-bold uppercase tracking-wider text-amber-50 shadow-[0_0_20px_rgba(245,158,11,0.25)] hover:bg-amber-500/35"
                >
                  <Radar className="h-4 w-4 text-amber-300" />
                  <span>Scan &amp; Excavate Next Relic</span>
                </button>
              ) : (
                <span className="rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-3 py-1.5 font-mono text-[11px] font-bold text-emerald-200">
                  ALL {chamberRelics.length} CHAMBER RELICS RECOVERED
                </span>
              )}

              {onOpenRelicVault && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    onOpenRelicVault();
                  }}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-cyan-400/55 bg-cyan-500/15 px-3.5 py-2 font-mono text-xs font-bold text-cyan-100 hover:bg-cyan-500/25"
                >
                  <span>Open Book 3 Vault</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {chamberRelics.map((relic) => {
              const isRecovered = unlockedRelicIds.includes(relic.id);
              const customArt = box2.bookPages[relic.bookSlotKey]?.dataUrl;
              return (
                <div
                  key={relic.id}
                  className={`rounded-xl border p-2.5 transition-colors ${
                    isRecovered
                      ? 'border-amber-400/55 bg-amber-950/25'
                      : 'border-slate-800 bg-slate-900/60 opacity-75'
                  }`}
                >
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#040915] flex items-center justify-center">
                    {isRecovered && customArt ? (
                      <img
                        src={customArt}
                        alt={relic.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <SubterraneanRelicSvg relic={relic} unlocked={isRecovered} />
                    )}
                  </div>
                  <p className="mt-2 truncate font-mono text-[10px] font-bold text-amber-200">
                    {relic.code}
                  </p>
                  <p className="truncate text-[11px] font-semibold text-slate-100">
                    {isRecovered ? relic.name : '[ Unexcavated Relic ]'}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {zoomImage && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/95 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          onClick={() => setZoomImage(null)}
        >
          <div className="mb-3 flex w-full max-w-6xl items-center justify-between gap-4">
            <span className="font-display text-sm font-bold tracking-wider text-slate-100">
              {zoomImage.title}
            </span>
            <div className="flex items-center gap-2">
              {zoomImage.fileName && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    soundEngine.playUiClick();
                    void downloadCardWithExactFilename(zoomImage.src, zoomImage.fileName!);
                  }}
                  className="rounded-xl border border-cyan-400/60 bg-cyan-500/20 px-3 py-2 font-mono text-xs font-bold text-cyan-100 hover:bg-cyan-500/30"
                >
                  Save Card
                </button>
              )}
              <button
                type="button"
                onClick={() => setZoomImage(null)}
                aria-label="Close Full-Screen View"
                className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
          <div
            className="relative aspect-video w-full max-w-6xl overflow-hidden rounded-2xl border border-cyan-400/35 bg-black shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={zoomImage.src}
              alt={zoomImage.title}
              className="h-full w-full object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
