import React, { useMemo, useState } from 'react';
import { Film, Lock, Play, Radio, Sparkles } from 'lucide-react';
import { useBlueVoice } from '../context/BlueVoiceContext';
import type { CloudAssetsMap } from '../lib/assetVaultSlots';
import { soundEngine } from '../lib/soundEngine';
import { stopBlueVoice } from '../services/blueVoice';
import {
  CANONICAL_TRANSMISSIONS,
  isCanonicalTransmissionUnlocked,
  type TransmissionId,
} from '../lib/transmissionsCatalog';
import type { VideoSlot } from '../lib/videoStore';
import type { Box2VaultState, HorizonShipState } from '../types/horizon';
import { CinematicTransmissionVideoPlayer } from './CinematicTransmissionVideoPlayer';
import { HolographicCinemaCanvas } from './HolographicTransmissionModal';

interface ShipTransmissionsProps {
  shipState: HorizonShipState;
  vaultAssets?: CloudAssetsMap;
  dividerBackups?: Record<string, string>;
  box2?: Box2VaultState;
  localOpeningVideoUrl?: string;
  localVideos?: Record<VideoSlot, string | null>;
  sanctumMode: boolean;
  onMarkOpeningWatched: () => void;
  onLaunchHologram?: (id: TransmissionId) => void;
}

function parseVideoSource(url: string): {
  kind: 'none' | 'mp4' | 'embed';
  src: string;
} {
  const clean = url.trim();
  if (!clean) return { kind: 'none', src: '' };

  if (
    clean.startsWith('blob:') ||
    clean.startsWith('data:video/') ||
    /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(clean)
  ) {
    return { kind: 'mp4', src: clean };
  }

  try {
    const u = new URL(clean);
    if (u.hostname.includes('youtube.com') && u.searchParams.get('v')) {
      return {
        kind: 'embed',
        src: `https://www.youtube.com/embed/${u.searchParams.get('v')}?rel=0`,
      };
    }
    if (u.hostname === 'youtu.be') {
      const id = u.pathname.replace('/', '');
      if (id) return { kind: 'embed', src: `https://www.youtube.com/embed/${id}?rel=0` };
    }
    if (u.hostname.includes('vimeo.com') && !u.pathname.includes('player')) {
      const id = u.pathname.split('/').filter(Boolean).pop();
      if (id) return { kind: 'embed', src: `https://player.vimeo.com/video/${id}` };
    }
  } catch {
    // Fall back to direct embed
  }

  return { kind: 'embed', src: clean };
}

export const ShipTransmissions: React.FC<ShipTransmissionsProps> = ({
  shipState,
  vaultAssets,
  dividerBackups,
  box2,
  localOpeningVideoUrl,
  localVideos,
  sanctumMode,
  onMarkOpeningWatched,
  onLaunchHologram,
}) => {
  const { selectedBlueVoice } = useBlueVoice();
  const [activeSlotId, setActiveSlotId] = useState<TransmissionId>('t00');
  const [playerActive, setPlayerActive] = useState(false);

  const activeSlot =
    CANONICAL_TRANSMISSIONS.find((s) => s.id === activeSlotId) ?? CANONICAL_TRANSMISSIONS[0];
  const activeUnlocked = isCanonicalTransmissionUnlocked(activeSlot.id, shipState);

  const resolveSlotUrl = (slotId: TransmissionId): string => {
    if (slotId === 't00') {
      return (
        localOpeningVideoUrl ||
        localVideos?.opening ||
        localVideos?.tx_video_00 ||
        shipState.openingVideoUrl ||
        shipState.transmissionUrls.t00 ||
        ''
      );
    }
    const txAlias = `tx_video_${slotId.slice(1)}` as VideoSlot;
    const localBlob = localVideos?.[slotId] || localVideos?.[txAlias] || '';
    if (slotId === 't09') {
      const localTx09 =
        typeof window !== 'undefined' ? window.localStorage.getItem('ss_horizon_tx09_url') || '' : '';
      return localBlob || localTx09 || '';
    }
    return localBlob || shipState.transmissionUrls[slotId] || '';
  };

  const rawUrl = resolveSlotUrl(activeSlotId);
  const parsed = useMemo(() => parseVideoSource(rawUrl), [rawUrl]);
  const panelClass = sanctumMode ? 'hud-panel-sanctum' : 'hud-panel';

  const heroPosterSrc = useMemo(() => {
    if (activeSlotId === 't00') {
      return (
        vaultAssets?.transmission_00 ||
        vaultAssets?.ss_horizon_exterior ||
        vaultAssets?.ss_horizon_scene_1 ||
        vaultAssets?.ss_horizon_divider ||
        dividerBackups?.ss_horizon_divider
      );
    }
    if (activeSlotId === 't01') {
      return (
        box2?.bookPages?.suit_1?.dataUrl ||
        vaultAssets?.ss_horizon_divider ||
        dividerBackups?.ss_horizon_divider
      );
    }
    if (activeSlotId === 't02') {
      return (
        box2?.bookPages?.ship_1?.dataUrl ||
        vaultAssets?.ss_horizon_divider ||
        dividerBackups?.ss_horizon_divider
      );
    }
    if (activeSlotId === 't03') {
      return (
        dividerBackups?.abyssal_divider ||
        vaultAssets?.abyssal_divider ||
        vaultAssets?.abyssal_scene_1 ||
        vaultAssets?.abyssal_biome
      );
    }
    if (activeSlotId === 't04') {
      return (
        dividerBackups?.archipelago_divider ||
        vaultAssets?.archipelago_divider ||
        vaultAssets?.archipelago_scene_1 ||
        vaultAssets?.archipelago_biome
      );
    }
    if (activeSlotId === 't05') {
      return (
        dividerBackups?.nova_gloom_divider ||
        vaultAssets?.nova_gloom_divider ||
        vaultAssets?.nova_gloom_scene_1 ||
        vaultAssets?.nova_gloom_biome
      );
    }
    if (activeSlotId === 't06') {
      return (
        box2?.bookPages?.relic_s01?.dataUrl ||
        vaultAssets?.nova_gloom_divider ||
        dividerBackups?.nova_gloom_divider
      );
    }
    if (activeSlotId === 't07') {
      return (
        dividerBackups?.lucent_geode_divider ||
        vaultAssets?.lucent_geode_divider ||
        vaultAssets?.lucent_geode_scene_1 ||
        vaultAssets?.lucent_geode_biome
      );
    }
    if (activeSlotId === 't08') {
      return (
        dividerBackups?.luminous_vault_divider ||
        vaultAssets?.luminous_vault_divider ||
        vaultAssets?.luminous_vault_scene_1 ||
        vaultAssets?.luminous_vault_biome
      );
    }
    if (activeSlotId === 't09') {
      return (
        box2?.creatures?.zypurium_final?.dataUrl ||
        dividerBackups?.ss_horizon_divider ||
        vaultAssets?.ss_horizon_divider ||
        dividerBackups?.luminous_vault_divider ||
        vaultAssets?.luminous_vault_divider
      );
    }
    return (
      vaultAssets?.transmission_00 ||
      vaultAssets?.ss_horizon_exterior ||
      vaultAssets?.ss_horizon_scene_1 ||
      vaultAssets?.ss_horizon_divider
    );
  }, [activeSlotId, box2, dividerBackups, vaultAssets]);

  const unlockedCount = CANONICAL_TRANSMISSIONS.filter((slot) =>
    isCanonicalTransmissionUnlocked(slot.id, shipState)
  ).length;

  return (
    <div className="space-y-6">
      <section
        data-tour="transmissions-theater"
        className={`${panelClass} rounded-2xl p-6`}
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-cyan-400">
              Aurelia Blue Media Bay · Live Holographic Relay
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-slate-50">
              Ship Transmissions Theater (00–09)
            </h2>
          </div>
          <span className="font-mono text-xs text-cyan-200 tabular-nums">
            {unlockedCount}/{CANONICAL_TRANSMISSIONS.length} MILESTONE CHANNELS ACTIVE
          </span>
        </div>

        {/* 16:9 Cinematic / Holographic Viewport */}
        <div className="mt-6 overflow-hidden rounded-xl border border-cyan-400/35 bg-slate-950">
          <div className="relative aspect-video w-full">
            {!activeUnlocked ? (
              <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_40%,rgba(244,63,94,0.16),rgba(6,12,24,0.96)_62%,#020611_100%)] p-6 text-center">
                <div
                  className="pointer-events-none absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(0deg, rgba(248,113,113,0.18) 0px, rgba(248,113,113,0.18) 1px, transparent 1px, transparent 14px)',
                  }}
                />
                <div className="relative z-10 max-w-xl rounded-2xl border border-rose-400/50 bg-slate-950/85 px-6 py-6 backdrop-blur-md shadow-[0_0_40px_rgba(244,63,94,0.2)]">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-rose-400/60 bg-rose-500/15 text-rose-300">
                    <Lock className="h-6 w-6" />
                  </div>
                  <p className="mt-3 inline-block rounded border border-rose-400/55 bg-rose-500/15 px-3 py-1 font-mono text-[11px] font-bold tracking-widest text-rose-200">
                    [ SIGNAL ENCRYPTED ]
                  </p>
                  <h3 className="mt-3 font-display text-xl font-bold text-slate-50">
                    TRANSMISSION {activeSlot.number} SEALED
                  </h3>
                  <p className="mt-2 font-mono text-xs leading-relaxed text-slate-300">
                    Encrypted Precursor Archive Spoiler Shield Active. Telemetry for Channel{' '}
                    {activeSlot.number} remains sealed until unlocked on expedition.
                  </p>
                </div>
              </div>
            ) : playerActive && parsed.kind === 'mp4' ? (
              <video
                key={parsed.src}
                src={parsed.src}
                controls
                autoPlay
                playsInline
                poster={heroPosterSrc}
                ref={(el) => {
                  if (el) {
                    el.volume = 1;
                    el.muted = soundEngine.isMuted();
                  }
                }}
                className="h-full w-full bg-black object-contain"
              />
            ) : playerActive && parsed.kind === 'embed' ? (
              <iframe
                key={parsed.src}
                src={parsed.src}
                title={activeSlot.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            ) : activeSlotId !== 't00' && parsed.kind === 'none' ? (
              <CinematicTransmissionVideoPlayer
                key={activeSlotId}
                transmissionId={activeSlotId}
                shipState={shipState}
                vaultAssets={vaultAssets}
                dividerBackups={dividerBackups}
                box2={box2}
                autoPlay={playerActive}
              />
            ) : (
              <>
                <div className="absolute inset-0 bg-[#030a18]">
                  <HolographicCinemaCanvas
                    artworkSrc={heroPosterSrc}
                    accentHex="#22D3EE"
                    altTitle={activeSlot.title}
                  />
                </div>
                <div className="pointer-events-none absolute inset-0 flex flex-col justify-end p-4 sm:p-6">
                  <div className="pointer-events-auto max-w-xl rounded-2xl border border-cyan-400/35 bg-slate-950/80 px-5 py-4 backdrop-blur-md shadow-2xl">
                    <p className="font-mono text-xs uppercase tracking-widest text-cyan-300">
                      Transmission {activeSlot.number}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-bold text-white sm:text-xl">
                      {activeSlot.title}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-slate-200">{activeSlot.subtitle}</p>

                    <div className="mt-4 flex flex-wrap items-center gap-2.5">
                      {parsed.kind !== 'none' && (
                        <button
                          type="button"
                          onClick={async () => {
                            const ctx = soundEngine.getAudioContext();
                            if (ctx && ctx.state === 'suspended') {
                              await ctx.resume().catch(() => {});
                            }
                            soundEngine.unlockAudioSync();
                            soundEngine.playSonarPing();
                            setPlayerActive(true);
                            if (activeSlotId === 't00' && !shipState.dayOneOpeningWatched) {
                              onMarkOpeningWatched();
                            }
                          }}
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-cyan-300/70 bg-cyan-500/25 px-4 py-2 font-display text-xs font-bold uppercase tracking-wider text-cyan-50 backdrop-blur-md transition-colors hover:bg-cyan-500/35"
                        >
                          <Play className="h-4 w-4" />
                          <span>Play Transmission Video</span>
                        </button>
                      )}

                      {onLaunchHologram && (
                        <button
                          type="button"
                          onClick={async () => {
                            const ctx = soundEngine.getAudioContext();
                            if (ctx && ctx.state === 'suspended') {
                              await ctx.resume().catch(() => {});
                            }
                            soundEngine.unlockAudioSync();
                            soundEngine.playSonarPing();
                            onLaunchHologram(activeSlot.id);
                          }}
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-emerald-400/65 bg-emerald-500/20 px-4 py-2 font-display text-xs font-bold uppercase tracking-wider text-emerald-50 backdrop-blur-md transition-colors hover:bg-emerald-500/30"
                        >
                          <Radio className="h-4 w-4" />
                          <span>{selectedBlueVoice} Holographic Replay</span>
                        </button>
                      )}

                      {parsed.kind === 'none' && activeSlotId === 't00' && (
                        <div className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/85 px-3 py-1.5 text-[11px] text-slate-200 backdrop-blur-md">
                          <Film className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
                          <span>
                            Optional MP4 video can be uploaded in Chief Engineer (2027).
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* All 10 Canonical Transmission Slots (00–09) */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CANONICAL_TRANSMISSIONS.map((slot) => {
            const unlocked = isCanonicalTransmissionUnlocked(slot.id, shipState);
            const isSelected = activeSlotId === slot.id;
            const slotUrl = resolveSlotUrl(slot.id);
            const isOverrideChannel =
              slot.id !== 't00' && slot.id !== 't01' && slot.id !== 't02';

            return (
              <button
                key={slot.id}
                type="button"
                onClick={async () => {
                  const ctx = soundEngine.getAudioContext();
                  if (ctx && ctx.state === 'suspended') {
                    await ctx.resume().catch(() => {});
                  }
                  soundEngine.unlockAudioSync();
                  stopBlueVoice();
                  soundEngine.stopSfxSequence();
                  soundEngine.playUiClick();
                  setActiveSlotId(slot.id);
                  setPlayerActive(
                    unlocked &&
                      slot.id !== 't00' &&
                      (isOverrideChannel || parseVideoSource(slotUrl).kind === 'none')
                  );
                }}
                className={`flex min-h-[100px] flex-col justify-between rounded-xl border p-4 text-left transition-colors ${
                  !unlocked
                    ? isSelected
                      ? 'border-rose-400/75 bg-rose-950/35 text-rose-100'
                      : 'border-slate-800 bg-slate-950/75 text-slate-400 hover:border-rose-400/45'
                    : isSelected
                    ? 'border-cyan-400 bg-cyan-500/15 text-cyan-50'
                    : 'border-slate-700/80 bg-slate-900/70 text-slate-200 hover:border-cyan-400/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                  <span
                    className={
                      unlocked ? 'text-cyan-300 font-bold' : 'text-rose-300 font-bold'
                    }
                  >
                    TRANSMISSION {slot.number}
                  </span>
                  {!unlocked ? (
                    <span className="inline-flex items-center gap-1 rounded border border-rose-400/40 bg-rose-500/10 px-1.5 py-0.5 text-[9px] text-rose-200">
                      <Lock className="h-3 w-3" />
                      <span>SEALED</span>
                    </span>
                  ) : slotUrl ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-teal-300">
                      <Film className="h-3 w-3" />
                      <span>VIDEO READY</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-cyan-300">
                      <Sparkles className="h-3 w-3" />
                      <span>CUTSCENE READY</span>
                    </span>
                  )}
                </div>
                {!unlocked ? (
                  <>
                    <p className="mt-2 font-mono text-xs font-bold tracking-wider text-slate-300">
                      [ SIGNAL ENCRYPTED ]
                    </p>
                    <p className="mt-1.5 font-mono text-[9px] font-bold tracking-wider text-rose-300">
                      TRANSMISSION {slot.number} SEALED
                    </p>
                  </>
                ) : (
                  <>
                    <p className="mt-2 line-clamp-2 text-xs font-semibold">{slot.title}</p>
                    <p className="mt-1.5 truncate font-mono text-[9px] text-slate-400">
                      {slot.shortTitle}
                    </p>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
