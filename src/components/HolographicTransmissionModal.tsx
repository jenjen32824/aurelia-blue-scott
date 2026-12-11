import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Film,
  Play,
  Radio,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useBlueVoice } from '../context/BlueVoiceContext';
import type { CloudAssetsMap } from '../lib/assetVaultSlots';
import { soundEngine } from '../lib/soundEngine';
import {
  CANONICAL_TRANSMISSIONS,
  getTransmissionBlueBriefing,
  type TransmissionId,
} from '../lib/transmissionsCatalog';
import { speakAsBlue, stopBlueVoice } from '../services/blueVoice';
import {
  type Box2VaultState,
  type HorizonShipState,
} from '../types/horizon';
import { CinematicTransmissionVideoPlayer } from './CinematicTransmissionVideoPlayer';
import type { TtsDiagnosticInfo } from './VocalSynthModal';

interface HolographicTransmissionModalProps {
  open: boolean;
  transmissionId: TransmissionId;
  shipState: HorizonShipState;
  vaultAssets: CloudAssetsMap;
  dividerBackups?: Record<string, string>;
  box2: Box2VaultState;
  localOpeningVideoUrl?: string;
  localTransmissionVideoUrl?: string;
  overrideUpgradeId?: string;
  overrideRelicId?: string;
  isPreview?: boolean;
  muted?: boolean;
  onClose: () => void;
  onMarkOpeningWatched?: () => void;
  onOpenRelicVault?: () => void;
  onTtsDiagnostic?: (info: TtsDiagnosticInfo) => void;
}

function parseTransmissionMedia(url: string): {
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
        src: `https://www.youtube.com/embed/${u.searchParams.get('v')}?rel=0&autoplay=1`,
      };
    }
    if (u.hostname === 'youtu.be') {
      const id = u.pathname.replace('/', '');
      if (id) {
        return { kind: 'embed', src: `https://www.youtube.com/embed/${id}?rel=0&autoplay=1` };
      }
    }
    if (u.hostname.includes('vimeo.com') && !u.pathname.includes('player')) {
      const id = u.pathname.split('/').filter(Boolean).pop();
      if (id) {
        return { kind: 'embed', src: `https://player.vimeo.com/video/${id}?autoplay=1` };
      }
    }
  } catch {
    // Fall back to direct embed URL
  }

  return { kind: 'embed', src: clean };
}

const WAVEFORM_HEIGHTS = [38, 66, 88, 52, 95, 72, 44, 84, 62, 90, 48, 76, 58, 86];

interface HolographicCinemaCanvasProps {
  artworkSrc?: string;
  accentHex?: string;
  altTitle: string;
}

export const HolographicCinemaCanvas: React.FC<HolographicCinemaCanvasProps> = ({
  artworkSrc,
  accentHex = '#22D3EE',
  altTitle,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let loadedImg: HTMLImageElement | null = null;
    let cancelled = false;

    if (artworkSrc) {
      const img = new Image();
      if (!artworkSrc.startsWith('data:')) {
        img.crossOrigin = 'anonymous';
      }
      img.onload = () => {
        if (!cancelled) loadedImg = img;
      };
      img.src = artworkSrc;
    }

    const motes = Array.from({ length: 42 }, (_, idx) => ({
      x: Math.random(),
      y: Math.random(),
      vy: 0.015 + Math.random() * 0.035,
      size: 1.4 + Math.random() * 2.6,
      alpha: 0.35 + Math.random() * 0.55,
      isGold: idx % 4 === 0,
      phase: Math.random() * Math.PI * 2,
    }));

    const startTime = performance.now();
    let rafId = 0;

    const draw = (now: number) => {
      if (cancelled) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(320, Math.round(rect.width * dpr));
      const targetH = Math.max(180, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const w = canvas.width;
      const h = canvas.height;
      const t = Math.max(0, (now - startTime) / 1000);

      ctx.fillStyle = '#030a18';
      ctx.fillRect(0, 0, w, h);

      if (loadedImg && loadedImg.naturalWidth > 0 && loadedImg.naturalHeight > 0) {
        // Gentle 60fps atmospheric float using crisp contain framing so Zone Divider text & circular insignia are 100% uncropped & sharp
        const zoom = 1.0 + 0.02 * (0.5 + 0.5 * Math.sin(t * 0.35));
        const imgAspect = loadedImg.naturalWidth / loadedImg.naturalHeight;
        const viewAspect = w / h;
        let drawW = w;
        let drawH = h;
        if (imgAspect > viewAspect) {
          drawW = w * zoom;
          drawH = drawW / imgAspect;
        } else {
          drawH = h * zoom;
          drawW = drawH * imgAspect;
        }
        const dx = (w - drawW) / 2;
        const dy = (h - drawH) / 2;
        ctx.drawImage(loadedImg, dx, dy, drawW, drawH);
      } else {
        const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.44, w * 0.04, w * 0.5, h * 0.5, w * 0.58);
        bgGrad.addColorStop(0, `${accentHex}29`);
        bgGrad.addColorStop(0.55, 'rgba(6, 22, 42, 0.72)');
        bgGrad.addColorStop(1, 'rgba(2, 8, 19, 0.98)');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);

        // Clean dark cyan S.S. Horizon telemetry grid while cloud assets hydrate
        const gridStep = Math.max(28, Math.round(Math.min(w, h) * 0.065));
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.075)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let gx = 0; gx <= w; gx += gridStep) {
          ctx.moveTo(gx + 0.5, 0);
          ctx.lineTo(gx + 0.5, h);
        }
        for (let gy = 0; gy <= h; gy += gridStep) {
          ctx.moveTo(0, gy + 0.5);
          ctx.lineTo(w, gy + 0.5);
        }
        ctx.stroke();
      }

      // Subtle dark vignette at top & bottom for HUD pill legibility
      const vig = ctx.createLinearGradient(0, 0, 0, h);
      vig.addColorStop(0, 'rgba(2, 8, 20, 0.45)');
      vig.addColorStop(0.24, 'rgba(2, 8, 20, 0)');
      vig.addColorStop(0.72, 'rgba(2, 8, 20, 0)');
      vig.addColorStop(1, 'rgba(2, 8, 20, 0.72)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      // Pulsing holographic sonar rings
      for (let r = 0; r < 2; r++) {
        const phase = ((t * 0.28 + r * 0.5) % 1 + 1) % 1;
        const radius = Math.max(0.5, phase * Math.min(w, h) * 0.48);
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.48, radius, 0, Math.PI * 2);
        ctx.strokeStyle = r === 0 ? `rgba(92, 225, 230, ${(1 - phase) * 0.28})` : `rgba(251, 191, 36, ${(1 - phase) * 0.22})`;
        ctx.lineWidth = Math.max(1.5, dpr * 1.4);
        ctx.stroke();
      }

      // Floating bioluminescent particles
      motes.forEach((m) => {
        const my = ((m.y - t * m.vy) % 1 + 1) % 1;
        const mx = m.x + Math.sin(t * 1.4 + m.phase) * 0.015;
        ctx.beginPath();
        ctx.arc(mx * w, my * h, Math.max(0.5, m.size * dpr), 0, Math.PI * 2);
        ctx.fillStyle = m.isGold
          ? `rgba(253, 224, 71, ${m.alpha})`
          : `rgba(92, 225, 230, ${m.alpha})`;
        ctx.fill();
      });

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [artworkSrc, accentHex]);

  return (
    <canvas
      ref={canvasRef}
      aria-label={altTitle}
      className="h-full w-full block"
    />
  );
};

export const HolographicTransmissionModal: React.FC<HolographicTransmissionModalProps> = ({
  open,
  transmissionId,
  shipState,
  vaultAssets,
  dividerBackups,
  box2,
  localOpeningVideoUrl,
  localTransmissionVideoUrl,
  overrideUpgradeId,
  overrideRelicId,
  isPreview = false,
  muted = false,
  onClose,
  onMarkOpeningWatched,
  onOpenRelicVault,
  onTtsDiagnostic,
}) => {
  const { selectedBlueVoice } = useBlueVoice();
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [voiceState, setVoiceState] = useState<'idle' | 'loading' | 'speaking' | 'error'>('idle');
  const [voiceNote, setVoiceNote] = useState<string>('');
  const runIdRef = useRef(0);
  const prevOpenRef = useRef(false);
  const prevTriggerKeyRef = useRef<string>('');
  const videoElRef = useRef<HTMLVideoElement | null>(null);

  const def = useMemo(
    () =>
      CANONICAL_TRANSMISSIONS.find((t) => t.id === transmissionId) ?? CANONICAL_TRANSMISSIONS[0],
    [transmissionId]
  );

  const briefingText = useMemo(() => {
    const text = getTransmissionBlueBriefing(transmissionId, shipState, {
      upgradeId: overrideUpgradeId,
      relicId: overrideRelicId,
      isPreview,
    });
    return text?.trim() ? text : def.script;
  }, [transmissionId, shipState, overrideUpgradeId, overrideRelicId, isPreview, def.script]);

  const rawVideoUrl = useMemo(() => {
    if (transmissionId === 't00') {
      return localOpeningVideoUrl || shipState.openingVideoUrl || shipState.transmissionUrls.t00 || '';
    }
    if (transmissionId === 't09') {
      const localTx09 =
        typeof window !== 'undefined' ? window.localStorage.getItem('ss_horizon_tx09_url') || '' : '';
      return localTransmissionVideoUrl || localTx09 || '';
    }
    return localTransmissionVideoUrl || shipState.transmissionUrls[transmissionId] || '';
  }, [
    transmissionId,
    localOpeningVideoUrl,
    localTransmissionVideoUrl,
    shipState.openingVideoUrl,
    shipState.transmissionUrls,
  ]);

  const parsedMedia = useMemo(() => parseTransmissionMedia(rawVideoUrl), [rawVideoUrl]);
  const isCustomMp4Channel =
    transmissionId !== 't00' && transmissionId !== 't01' && transmissionId !== 't02';
  const hasCustomOverrideVideo = isCustomMp4Channel && parsedMedia.kind !== 'none';

  const heroPosterSrc = useMemo(() => {
    if (transmissionId === 't00') {
      return (
        vaultAssets?.transmission_00 ||
        vaultAssets?.ss_horizon_exterior ||
        vaultAssets?.ss_horizon_scene_1 ||
        vaultAssets?.ss_horizon_divider ||
        dividerBackups?.ss_horizon_divider
      );
    }
    if (transmissionId === 't01') {
      return (
        box2?.bookPages?.suit_1?.dataUrl ||
        vaultAssets?.ss_horizon_divider ||
        dividerBackups?.ss_horizon_divider
      );
    }
    if (transmissionId === 't02') {
      return (
        box2?.bookPages?.ship_1?.dataUrl ||
        vaultAssets?.ss_horizon_divider ||
        dividerBackups?.ss_horizon_divider
      );
    }
    if (transmissionId === 't03') {
      return (
        dividerBackups?.abyssal_divider ||
        vaultAssets?.abyssal_divider ||
        vaultAssets?.abyssal_scene_1 ||
        vaultAssets?.abyssal_biome
      );
    }
    if (transmissionId === 't04') {
      return (
        dividerBackups?.archipelago_divider ||
        vaultAssets?.archipelago_divider ||
        vaultAssets?.archipelago_scene_1 ||
        vaultAssets?.archipelago_biome
      );
    }
    if (transmissionId === 't05') {
      return (
        dividerBackups?.nova_gloom_divider ||
        vaultAssets?.nova_gloom_divider ||
        vaultAssets?.nova_gloom_scene_1 ||
        vaultAssets?.nova_gloom_biome
      );
    }
    if (transmissionId === 't06') {
      return (
        box2?.bookPages?.relic_s01?.dataUrl ||
        vaultAssets?.nova_gloom_divider ||
        dividerBackups?.nova_gloom_divider
      );
    }
    if (transmissionId === 't07') {
      return (
        dividerBackups?.lucent_geode_divider ||
        vaultAssets?.lucent_geode_divider ||
        vaultAssets?.lucent_geode_scene_1 ||
        vaultAssets?.lucent_geode_biome
      );
    }
    if (transmissionId === 't08') {
      return (
        dividerBackups?.luminous_vault_divider ||
        vaultAssets?.luminous_vault_divider ||
        vaultAssets?.luminous_vault_scene_1 ||
        vaultAssets?.luminous_vault_biome
      );
    }
    if (transmissionId === 't09') {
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
  }, [box2, dividerBackups, transmissionId, vaultAssets]);

  const speakActiveBlue = useCallback(async () => {
    const runId = ++runIdRef.current;
    stopBlueVoice();

    if (muted || soundEngine.isMuted()) {
      setVoiceState('idle');
      setVoiceNote(`Ship audio muted — reading ${selectedBlueVoice} transcript.`);
      return;
    }

    const ctx = soundEngine.unlockAudioSync();
    if (ctx && ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }
    if (runId !== runIdRef.current) return;

    setVoiceState('loading');
    setVoiceNote(`Generating ${selectedBlueVoice} voice...`);

    try {
      const res = await speakAsBlue(briefingText, {
        isCancelled: () => runId !== runIdRef.current,
        duckTransmissionSfx: true,
        onLoaded: ({ modelUsed, voiceUsed, voiceLabel }) => {
          if (runId !== runIdRef.current) return;
          setVoiceState('speaking');
          const statusLabel = `✅ Studio Audio Active: ${modelUsed} — ${voiceLabel} (${voiceUsed})`;
          setVoiceNote(statusLabel);
          onTtsDiagnostic?.({
            ok: true,
            label: statusLabel,
            updatedAt: new Date().toLocaleTimeString(),
          });
        },
        onError: (errorMessage) => {
          if (runId !== runIdRef.current) return;
          setVoiceState('error');
          setVoiceNote(errorMessage);
          onTtsDiagnostic?.({
            ok: false,
            label: errorMessage,
            updatedAt: new Date().toLocaleTimeString(),
          });
        },
      });
      if (runId !== runIdRef.current) return;

      if (!res.ok) {
        const errMsg = res.error || '❌ Voice uplink unavailable';
        setVoiceState('error');
        setVoiceNote(errMsg);
        return;
      }

      setVoiceState('idle');
      if (transmissionId !== 't00' && transmissionId !== 't01' && transmissionId !== 't02') {
        soundEngine.playTransmissionFinaleSwell(transmissionId);
      }
    } catch (err) {
      if (runId !== runIdRef.current) return;
      const msg = err instanceof Error ? err.message : String(err);
      setVoiceState('error');
      setVoiceNote(`❌ ${selectedBlueVoice} relay interrupted: ${msg.slice(0, 90)}`);
    }
  }, [briefingText, muted, onTtsDiagnostic, selectedBlueVoice, transmissionId]);

  const startTransmissionSfxAndVoice = useCallback(() => {
    if (hasCustomOverrideVideo) {
      runIdRef.current += 1;
      stopBlueVoice();
      soundEngine.stopSfxSequence();
      setVoiceState('idle');
      setVoiceNote(
        'Custom .mp4 override active — playing uploaded transmission video at full audio volume (TTS & chimes muted).'
      );
      return;
    }

    const ctx = soundEngine.unlockAudioSync();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    // Frame 1: Immediately fire Web Audio SFX isolated in try/catch so SFX always plays
    if (!muted && !soundEngine.isMuted()) {
      try {
        if (transmissionId === 't00') {
          soundEngine.playBootChime();
        } else {
          soundEngine.playTransmissionSfx(transmissionId);
        }
      } catch (err) {
        console.warn('Transmission SFX failed:', err);
      }
    }

    // Trigger voice immediately without setTimeout so user-gesture autoplay permission is preserved
    if (transmissionId === 't00' && parsedMedia.kind !== 'none') {
      setVoiceNote(`Tap "Play Video" or "🔊 Replay Voice" below.`);
      return;
    }
    void speakActiveBlue();
  }, [hasCustomOverrideVideo, muted, parsedMedia.kind, speakActiveBlue, transmissionId]);

  const startRef = useRef(startTransmissionSfxAndVoice);
  startRef.current = startTransmissionSfxAndVoice;
  const hasCustomOverrideVideoRef = useRef(hasCustomOverrideVideo);
  hasCustomOverrideVideoRef.current = hasCustomOverrideVideo;

  // Trigger only when modal transitions open or channel changes while open;
  // NEVER cancel active voice on unrelated re-renders or StrictMode effect cleanups.
  useEffect(() => {
    const triggerKey = `${transmissionId}:${overrideUpgradeId ?? ''}:${overrideRelicId ?? ''}`;
    const wasOpen = prevOpenRef.current;
    const prevKey = prevTriggerKeyRef.current;
    prevOpenRef.current = open;
    prevTriggerKeyRef.current = triggerKey;

    if (!open) {
      if (wasOpen) {
        runIdRef.current += 1;
        stopBlueVoice();
        soundEngine.stopSfxSequence();
        setVideoPlaying(false);
        setVoiceState('idle');
        setVoiceNote('');
      }
      return;
    }

    if (!wasOpen || prevKey !== triggerKey) {
      setVideoPlaying(hasCustomOverrideVideoRef.current);
      startRef.current();
    }
  }, [open, transmissionId, overrideUpgradeId, overrideRelicId]);

  useEffect(() => {
    if (!open || !videoPlaying || parsedMedia.kind !== 'mp4') return;
    const el = videoElRef.current;
    if (!el) return;
    el.volume = 1;
    el.muted = Boolean(muted || soundEngine.isMuted());
    void el.play().catch(() => {
      // Browser autoplay policy may require user interaction if triggered asynchronously
    });
  }, [open, videoPlaying, parsedMedia.kind, parsedMedia.src, muted]);

  const handleExplicitClose = useCallback(() => {
    runIdRef.current += 1;
    stopBlueVoice();
    soundEngine.stopSfxSequence();
    setVoiceState('idle');
    onClose();
  }, [onClose]);

  if (!open) return null;

  const cornerStatusPill =
    voiceState === 'loading'
      ? {
          text: '🔊 Generating Blue Voice...',
          cls: 'border-amber-400/60 bg-slate-950/90 text-amber-200',
        }
      : voiceState === 'speaking'
      ? {
          text: `🔊 Speaking (${selectedBlueVoice})`,
          cls: 'border-cyan-400/70 bg-slate-950/90 text-cyan-200',
        }
      : voiceState === 'error'
      ? {
          text: voiceNote || '❌ Voice uplink unavailable',
          cls: 'border-rose-400/75 bg-rose-950/90 text-rose-100 max-w-xs truncate',
        }
      : null;

  return (
    <div
      className="fixed inset-0 z-[72] flex items-center justify-center bg-slate-950/92 p-3 sm:p-6 backdrop-blur-lg"
      role="dialog"
      aria-modal="true"
      aria-label={def.title}
      onClick={handleExplicitClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-cyan-400/55 bg-[#060f22] shadow-[0_0_64px_rgba(34,211,238,0.28)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Holographic Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyan-500/30 bg-slate-950/90 px-5 py-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-400/55 bg-cyan-500/20 text-cyan-200">
              <Radio className="h-4 w-4 animate-pulse" />
            </span>
            <div className="min-w-0">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-300">
                Incoming S.S. Horizon Holographic Transmission · Slot {def.number}
              </p>
              <h2 className="truncate font-display text-base sm:text-lg font-bold text-slate-50">
                {def.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              handleExplicitClose();
            }}
            aria-label="Close Holographic Transmission"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-xs font-bold text-slate-200 hover:border-cyan-400 hover:text-white"
          >
            <X className="h-4 w-4" />
            <span>Close</span>
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {/* 16:9 Holographic Visual Stage */}
          <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-cyan-400/45 bg-[#030916] shadow-[inset_0_0_40px_rgba(34,211,238,0.16)]">
            {videoPlaying && parsedMedia.kind === 'mp4' ? (
              <video
                ref={videoElRef}
                key={parsedMedia.src}
                src={parsedMedia.src}
                controls
                autoPlay
                playsInline
                poster={heroPosterSrc}
                onLoadedMetadata={(e) => {
                  e.currentTarget.volume = 1;
                  e.currentTarget.muted = Boolean(muted || soundEngine.isMuted());
                }}
                className="h-full w-full bg-black object-contain"
              />
            ) : videoPlaying && parsedMedia.kind === 'embed' ? (
              <iframe
                key={parsedMedia.src}
                src={parsedMedia.src}
                title={def.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            ) : transmissionId !== 't00' && parsedMedia.kind === 'none' ? (
              <CinematicTransmissionVideoPlayer
                key={`${transmissionId}-${overrideUpgradeId ?? ''}-${overrideRelicId ?? ''}`}
                transmissionId={transmissionId}
                shipState={shipState}
                vaultAssets={vaultAssets}
                dividerBackups={dividerBackups}
                box2={box2}
                overrideUpgradeId={overrideUpgradeId}
                overrideRelicId={overrideRelicId}
                isPreview={isPreview}
                autoPlay={true}
                muted={muted}
                externalVoiceManaged={true}
                onRequestVoiceReplay={() => startTransmissionSfxAndVoice()}
                onOpenRelicVault={onOpenRelicVault}
              />
            ) : (
              <div className="relative h-full w-full bg-[#030a18]">
                <HolographicCinemaCanvas
                  artworkSrc={heroPosterSrc}
                  accentHex="#22D3EE"
                  altTitle={def.title}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-slate-950/40" />
                <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-4 sm:p-6">
                  <div className="rounded-xl border border-cyan-400/40 bg-slate-950/80 px-4 py-3 backdrop-blur-md max-w-xl">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                      {def.subtitle}
                    </p>
                    <h3 className="mt-1 font-display text-base sm:text-xl font-bold text-white">
                      {def.title}
                    </h3>
                  </div>

                  {parsedMedia.kind !== 'none' && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playSonarPing();
                        runIdRef.current += 1;
                        stopBlueVoice();
                        setVideoPlaying(true);
                        if (transmissionId === 't00' && !shipState.dayOneOpeningWatched) {
                          onMarkOpeningWatched?.();
                        }
                      }}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-cyan-300/75 bg-cyan-500/30 px-5 py-2 font-display text-xs font-bold uppercase tracking-wider text-white backdrop-blur-md shadow-[0_0_24px_rgba(34,211,238,0.35)] hover:bg-cyan-500/45"
                    >
                      <Play className="h-4 w-4" />
                      <span>Play Transmission Video</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Subtle Voice Audio Status Pill in Corner */}
            {cornerStatusPill && (
              <div
                aria-live="polite"
                className={`pointer-events-none absolute top-3 right-3 z-20 rounded-lg border px-2.5 py-1 font-mono text-[10px] font-bold shadow-lg backdrop-blur-md ${cornerStatusPill.cls}`}
              >
                {cornerStatusPill.text}
              </div>
            )}

            {/* Holographic Cyan Sonar Scanline Overlay */}
            {!videoPlaying && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(0deg, rgba(56,189,248,0.22) 0px, rgba(56,189,248,0.22) 1px, transparent 1px, transparent 8px)',
                }}
              />
            )}
          </div>

          {/* Animated Blue Waveform & Subtitle / Transcript Relay */}
          <div className="rounded-xl border border-cyan-400/35 bg-slate-950/85 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-400/50 bg-cyan-500/15 text-cyan-300">
                  {voiceState === 'speaking' ? (
                    <Volume2 className="h-4 w-4 animate-pulse" />
                  ) : muted ? (
                    <VolumeX className="h-4 w-4 text-slate-400" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                </span>
                <div>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-200">
                    {selectedBlueVoice} (1.0x) Holographic Audio Feed
                  </p>
                  <p
                    className={`font-mono text-[10px] ${
                      voiceState === 'error' ? 'font-bold text-rose-300' : 'text-slate-400'
                    }`}
                  >
                    {voiceNote || `Ready for ${selectedBlueVoice} vocal telemetry.`}
                  </p>
                </div>
              </div>

              {/* Animated Waveform Bars */}
              <div className="flex items-end gap-1 h-7 px-2" aria-hidden="true">
                {WAVEFORM_HEIGHTS.map((pct, i) => (
                  <span
                    key={i}
                    className={`w-1 rounded-full transition-all duration-300 ${
                      voiceState === 'speaking'
                        ? 'bg-cyan-300 animate-pulse shadow-[0_0_8px_rgba(34,211,238,0.8)]'
                        : voiceState === 'loading'
                        ? 'bg-amber-300 animate-pulse'
                        : 'bg-cyan-500/40'
                    }`}
                    style={{
                      height: voiceState === 'speaking' ? `${pct}%` : '28%',
                      animationDelay: `${i * 75}ms`,
                    }}
                  />
                ))}
              </div>
            </div>

            <blockquote className="rounded-lg border border-slate-800 bg-slate-900/75 px-4 py-3 text-sm leading-relaxed text-cyan-50">
              &ldquo;{briefingText}&rdquo;
            </blockquote>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                {hasCustomOverrideVideo && videoPlaying ? (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      const el = videoElRef.current;
                      if (el) {
                        el.currentTime = 0;
                        el.volume = 1;
                        el.muted = Boolean(muted || soundEngine.isMuted());
                        void el.play().catch(() => {});
                      }
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-3.5 py-1.5 font-mono text-xs font-bold text-cyan-100 hover:bg-cyan-500/30"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>▶ Restart Uploaded Video</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={async () => {
                      const ctx = soundEngine.getAudioContext();
                      if (ctx && ctx.state === 'suspended') {
                        await ctx.resume().catch(() => {});
                      }
                      soundEngine.unlockAudioSync();
                      soundEngine.playUiClick();
                      setVideoPlaying(false);
                      void speakActiveBlue();
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-3.5 py-1.5 font-mono text-xs font-bold text-cyan-100 hover:bg-cyan-500/30"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>🔊 Replay Voice</span>
                  </button>
                )}

                {parsedMedia.kind !== 'none' && !videoPlaying && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playSonarPing();
                      runIdRef.current += 1;
                      stopBlueVoice();
                      soundEngine.stopSfxSequence();
                      setVideoPlaying(true);
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-emerald-400/55 bg-emerald-500/15 px-3.5 py-1.5 font-mono text-xs font-bold text-emerald-100 hover:bg-emerald-500/25"
                  >
                    <Film className="h-3.5 w-3.5" />
                    <span>Watch Attached Video</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  handleExplicitClose();
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-4 py-1.5 font-mono text-xs font-bold text-slate-200 hover:border-cyan-400/60 hover:text-white"
              >
                <span>Dismiss Transmission</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
