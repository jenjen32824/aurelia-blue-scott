import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useBlueVoice } from '../context/BlueVoiceContext';
import type { CloudAssetsMap } from '../lib/assetVaultSlots';
import { getUpgradeBookSlotKey } from '../lib/box2Vault';
import { soundEngine } from '../lib/soundEngine';
import { SubterraneanRelicSvg, getRelicById } from '../lib/subterraneanRelics';
import {
  CANONICAL_TRANSMISSIONS,
  getTransmissionBlueBriefing,
  getTransmissionDurationSec,
  resolveBlueprintForTransmission,
  type TransmissionId,
} from '../lib/transmissionsCatalog';
import { speakAsBlue, stopBlueVoice } from '../services/blueVoice';
import {
  type Box2VaultState,
  type HorizonShipState,
} from '../types/horizon';
import { HologramSchematicSvg } from './SuitShipUpgradesBay';
import type { TtsDiagnosticInfo } from './VocalSynthModal';

export interface CinematicTransmissionVideoPlayerProps {
  transmissionId: Exclude<TransmissionId, 't00'>;
  shipState: HorizonShipState;
  vaultAssets?: CloudAssetsMap;
  dividerBackups?: Record<string, string>;
  box2?: Box2VaultState;
  overrideUpgradeId?: string;
  overrideRelicId?: string;
  isPreview?: boolean;
  autoPlay?: boolean;
  muted?: boolean;
  /** When true, parent modal drives Orus TTS & opening fanfare; player fires SFX only on explicit restart */
  externalVoiceManaged?: boolean;
  onRequestVoiceReplay?: () => void;
  onTtsDiagnostic?: (info: TtsDiagnosticInfo) => void;
  onEnded?: () => void;
  onOpenRelicVault?: () => void;
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export const CinematicTransmissionVideoPlayer: React.FC<CinematicTransmissionVideoPlayerProps> = ({
  transmissionId,
  shipState,
  vaultAssets,
  dividerBackups,
  box2,
  overrideUpgradeId,
  overrideRelicId,
  isPreview = false,
  autoPlay = false,
  muted: propMuted = false,
  externalVoiceManaged = false,
  onRequestVoiceReplay,
  onTtsDiagnostic,
  onEnded,
  onOpenRelicVault,
}) => {
  const durationSec = useMemo(
    () => getTransmissionDurationSec(transmissionId),
    [transmissionId]
  );

  const def = useMemo(
    () =>
      CANONICAL_TRANSMISSIONS.find((t) => t.id === transmissionId) ?? CANONICAL_TRANSMISSIONS[1],
    [transmissionId]
  );

  const { selectedBlueVoice } = useBlueVoice();
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [currentTime, setCurrentTime] = useState(0);
  const [localMuted, setLocalMuted] = useState(propMuted);
  const [voiceStatus, setVoiceStatus] = useState<'idle' | 'loading' | 'speaking' | 'error'>('idle');
  const [voiceErrorText, setVoiceErrorText] = useState<string>('');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timeRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);
  const endedFiredRef = useRef(false);
  const voiceRunIdRef = useRef(0);
  const prevChannelRef = useRef<string | null>(null);
  const autoPlayedForChannelRef = useRef<string | null>(null);

  const effectiveMuted = propMuted || localMuted || soundEngine.isMuted();

  const activeBlueprint = useMemo(() => {
    if (transmissionId !== 't01' && transmissionId !== 't02') return null;
    const earnedCodes =
      transmissionId === 't01' ? shipState.earnedSuitUpgrades : shipState.earnedShipUpgrades;
    return resolveBlueprintForTransmission(
      transmissionId,
      shipState.unlockedUpgradeIds ?? shipState.unlockedUpgrades,
      overrideUpgradeId,
      earnedCodes
    );
  }, [
    transmissionId,
    shipState.unlockedUpgradeIds,
    shipState.unlockedUpgrades,
    shipState.earnedSuitUpgrades,
    shipState.earnedShipUpgrades,
    overrideUpgradeId,
  ]);

  const activeRelic = useMemo(() => {
    if (transmissionId !== 't06') return null;
    const relics = shipState.unlockedRelicIds ?? shipState.unlockedRelics ?? [];
    const lastId = relics[relics.length - 1] ?? 'S01';
    return getRelicById(overrideRelicId || lastId) ?? getRelicById('S01') ?? null;
  }, [transmissionId, shipState.unlockedRelicIds, shipState.unlockedRelics, overrideRelicId]);

  const briefingText = useMemo(() => {
    const text = getTransmissionBlueBriefing(transmissionId, shipState, {
      upgradeId: overrideUpgradeId,
      relicId: overrideRelicId,
      isPreview,
    });
    return text?.trim() ? text : def.script;
  }, [transmissionId, shipState, overrideUpgradeId, overrideRelicId, isPreview, def.script]);

  // Original Zone Divider Sheet priority (keeps Zone Name text + circular insignia sharp & uncropped)
  const stage2ArtworkSrc = useMemo(() => {
    if (activeBlueprint) {
      const slotKey = getUpgradeBookSlotKey(activeBlueprint.id);
      return (slotKey ? box2?.bookPages?.[slotKey]?.dataUrl : undefined) || '';
    }
    if (activeRelic) {
      return (
        box2?.bookPages?.[activeRelic.bookSlotKey]?.dataUrl ||
        box2?.bookPages?.relic_s01?.dataUrl ||
        vaultAssets?.nova_gloom_divider ||
        dividerBackups?.nova_gloom_divider ||
        ''
      );
    }
    if (transmissionId === 't01') {
      return (
        box2?.bookPages?.suit_1?.dataUrl ||
        vaultAssets?.ss_horizon_divider ||
        dividerBackups?.ss_horizon_divider ||
        ''
      );
    }
    if (transmissionId === 't02') {
      return (
        box2?.bookPages?.ship_1?.dataUrl ||
        vaultAssets?.ss_horizon_divider ||
        dividerBackups?.ss_horizon_divider ||
        ''
      );
    }
    if (transmissionId === 't03') {
      return (
        dividerBackups?.abyssal_divider ||
        vaultAssets?.abyssal_divider ||
        vaultAssets?.abyssal_scene_1 ||
        vaultAssets?.abyssal_biome ||
        ''
      );
    }
    if (transmissionId === 't04') {
      return (
        dividerBackups?.archipelago_divider ||
        vaultAssets?.archipelago_divider ||
        vaultAssets?.archipelago_scene_1 ||
        vaultAssets?.archipelago_biome ||
        ''
      );
    }
    if (transmissionId === 't05') {
      return (
        dividerBackups?.nova_gloom_divider ||
        vaultAssets?.nova_gloom_divider ||
        vaultAssets?.nova_gloom_scene_1 ||
        vaultAssets?.nova_gloom_biome ||
        ''
      );
    }
    if (transmissionId === 't07') {
      return (
        dividerBackups?.lucent_geode_divider ||
        vaultAssets?.lucent_geode_divider ||
        vaultAssets?.lucent_geode_scene_1 ||
        vaultAssets?.lucent_geode_biome ||
        ''
      );
    }
    if (transmissionId === 't08') {
      return (
        dividerBackups?.luminous_vault_divider ||
        vaultAssets?.luminous_vault_divider ||
        vaultAssets?.luminous_vault_scene_1 ||
        vaultAssets?.luminous_vault_biome ||
        ''
      );
    }
    if (transmissionId === 't09') {
      return (
        box2?.creatures?.zypurium_final?.dataUrl ||
        dividerBackups?.ss_horizon_divider ||
        vaultAssets?.ss_horizon_divider ||
        dividerBackups?.luminous_vault_divider ||
        vaultAssets?.luminous_vault_divider ||
        ''
      );
    }
    return '';
  }, [activeBlueprint, activeRelic, box2, dividerBackups, transmissionId, vaultAssets]);

  const act1HorizonSrc = useMemo(
    () =>
      vaultAssets?.ss_horizon_exterior ||
      dividerBackups?.ss_horizon_divider ||
      vaultAssets?.ss_horizon_divider ||
      vaultAssets?.transmission_00 ||
      vaultAssets?.ss_horizon_scene_1 ||
      '',
    [dividerBackups, vaultAssets]
  );

  const act3BiomeScenes = useMemo(() => {
    let raw: Array<string | undefined> = [];
    switch (transmissionId) {
      case 't03':
        raw = [
          vaultAssets?.abyssal_scene_1,
          vaultAssets?.abyssal_scene_2,
          vaultAssets?.abyssal_scene_3,
          vaultAssets?.abyssal_biome,
        ];
        break;
      case 't04':
        raw = [
          vaultAssets?.archipelago_scene_1,
          vaultAssets?.archipelago_scene_2,
          vaultAssets?.archipelago_scene_3,
          vaultAssets?.archipelago_biome,
        ];
        break;
      case 't05':
        raw = [
          vaultAssets?.nova_gloom_scene_1,
          vaultAssets?.nova_gloom_scene_2,
          vaultAssets?.nova_gloom_scene_3,
          vaultAssets?.nova_gloom_biome,
        ];
        break;
      case 't06':
        raw = [
          activeRelic ? box2?.bookPages?.[activeRelic.bookSlotKey]?.dataUrl : undefined,
          vaultAssets?.nova_gloom_scene_1,
          vaultAssets?.lucent_geode_scene_1,
          vaultAssets?.luminous_vault_scene_1,
        ];
        break;
      case 't07':
        raw = [
          vaultAssets?.lucent_geode_scene_1,
          vaultAssets?.lucent_geode_scene_2,
          vaultAssets?.lucent_geode_scene_3,
          vaultAssets?.lucent_geode_biome,
        ];
        break;
      case 't08':
        raw = [
          vaultAssets?.luminous_vault_scene_1,
          vaultAssets?.luminous_vault_scene_2,
          vaultAssets?.luminous_vault_scene_3,
          vaultAssets?.luminous_vault_biome,
        ];
        break;
      case 't09':
        raw = [
          box2?.creatures?.zypurium_final?.dataUrl,
          vaultAssets?.ss_horizon_scene_1,
          vaultAssets?.ss_horizon_scene_2,
          vaultAssets?.ss_horizon_exterior,
          vaultAssets?.luminous_vault_scene_1,
        ];
        break;
      default:
        raw = [];
    }
    const filtered = raw.filter((s): s is string => Boolean(s && s.trim()));
    if (filtered.length > 0) return filtered;
    return stage2ArtworkSrc ? [stage2ArtworkSrc] : [];
  }, [activeRelic, box2, stage2ArtworkSrc, transmissionId, vaultAssets]);

  const palette = useMemo(() => {
    switch (transmissionId) {
      case 't01':
        return { accent: '#00F0FF', secondary: '#F59E0B', label: 'FABRICATOR CUTSCENE' };
      case 't02':
        return { accent: '#34D399', secondary: '#00F0FF', label: 'DRYDOCK TELEMETRY' };
      case 't03':
        return { accent: '#F43F5E', secondary: '#FB7185', label: 'ABYSSAL FRONTIER BREACH' };
      case 't04':
        return { accent: '#38BDF8', secondary: '#FBBF24', label: 'SURFACE ARCHIPELAGO BREACH' };
      case 't05':
        return { accent: '#A3E635', secondary: '#10B981', label: '2,500 FT NOVA GLOOM BREACH' };
      case 't06':
        return { accent: '#F59E0B', secondary: '#FDE047', label: 'DEEP RELIC RECOVERY' };
      case 't07':
        return { accent: '#22D3EE', secondary: '#A855F7', label: '4,000 FT LUCENT GEODE CAVERN' };
      case 't08':
        return { accent: '#FBBF24', secondary: '#F59E0B', label: '6,000 FT LUMINOUS VAULT' };
      case 't09':
        return { accent: '#FBBF24', secondary: '#38BDF8', label: 'GRAND FINALE · UNF LAUNCH' };
      default:
        return { accent: '#22D3EE', secondary: '#38BDF8', label: 'HOLOGRAPHIC FEED' };
    }
  }, [transmissionId]);

  const triggerAudioSequence = useCallback(
    async (playVoice: boolean) => {
      if (effectiveMuted) return;
      const ctx = soundEngine.unlockAudioSync();
      if (ctx && ctx.state === 'suspended') {
        await ctx.resume().catch(() => {});
      }

      if (externalVoiceManaged) {
        if (playVoice) {
          onRequestVoiceReplay?.();
        }
        return;
      }

      // Frame 1: Immediately trigger Web Audio SFX isolated in try/catch
      try {
        soundEngine.playTransmissionSfx(transmissionId);
      } catch (err) {
        console.warn('Transmission SFX failed:', err);
      }

      if (!playVoice) return;

      const runId = ++voiceRunIdRef.current;
      stopBlueVoice();
      setVoiceStatus('loading');
      setVoiceErrorText('');

      try {
        const res = await speakAsBlue(briefingText, {
          isCancelled: () => runId !== voiceRunIdRef.current,
          duckTransmissionSfx: true,
          onLoaded: ({ modelUsed, voiceUsed, voiceLabel: loadedLabel }) => {
            if (runId !== voiceRunIdRef.current) return;
            setVoiceStatus('speaking');
            setVoiceErrorText('');
            onTtsDiagnostic?.({
              ok: true,
              label: `✅ Studio Audio Active: ${modelUsed} — ${loadedLabel} (${voiceUsed})`,
              updatedAt: new Date().toLocaleTimeString(),
            });
          },
          onError: (errorMessage) => {
            if (runId !== voiceRunIdRef.current) return;
            setVoiceStatus('error');
            setVoiceErrorText(errorMessage);
            onTtsDiagnostic?.({
              ok: false,
              label: errorMessage,
              updatedAt: new Date().toLocaleTimeString(),
            });
          },
        });
        if (runId !== voiceRunIdRef.current) return;
        if (!res.ok) {
          const errLabel = res.error || '❌ Voice uplink unavailable';
          setVoiceStatus('error');
          setVoiceErrorText(errLabel);
          onTtsDiagnostic?.({
            ok: false,
            label: errLabel,
            updatedAt: new Date().toLocaleTimeString(),
          });
          return;
        }
        setVoiceStatus('idle');
        if (transmissionId !== 't01' && transmissionId !== 't02') {
          soundEngine.playTransmissionFinaleSwell(transmissionId);
        }
      } catch (err) {
        if (runId === voiceRunIdRef.current) {
          const errMsg = err instanceof Error ? err.message : String(err);
          const formatted = `❌ ${errMsg}`;
          setVoiceStatus('error');
          setVoiceErrorText(formatted);
        }
      }
    },
    [
      briefingText,
      effectiveMuted,
      externalVoiceManaged,
      onRequestVoiceReplay,
      onTtsDiagnostic,
      transmissionId,
    ]
  );

  const triggerRef = useRef(triggerAudioSequence);
  triggerRef.current = triggerAudioSequence;

  // Reset timeline cleanly when switching channels (no voice stop on initial mount / re-renders)
  useEffect(() => {
    const channelKey = `${transmissionId}:${overrideUpgradeId ?? ''}:${overrideRelicId ?? ''}`;
    const prevChannel = prevChannelRef.current;
    prevChannelRef.current = channelKey;

    if (prevChannel !== null && prevChannel !== channelKey) {
      timeRef.current = 0;
      setCurrentTime(0);
      endedFiredRef.current = false;
      lastFrameRef.current = null;
      autoPlayedForChannelRef.current = null;
      setIsPlaying(autoPlay);
      setVoiceStatus('idle');
      setVoiceErrorText('');
      voiceRunIdRef.current += 1;
      if (!externalVoiceManaged) {
        stopBlueVoice();
        soundEngine.stopSfxSequence();
      }
    }
  }, [transmissionId, overrideUpgradeId, overrideRelicId, autoPlay, externalVoiceManaged]);

  // Trigger voice immediately when standalone player mounts/switches with autoPlay=true
  useEffect(() => {
    const channelKey = `${transmissionId}:${overrideUpgradeId ?? ''}:${overrideRelicId ?? ''}`;
    if (
      autoPlay &&
      !effectiveMuted &&
      !externalVoiceManaged &&
      autoPlayedForChannelRef.current !== channelKey
    ) {
      autoPlayedForChannelRef.current = channelKey;
      setIsPlaying(true);
      void triggerRef.current(true);
    }
  }, [autoPlay, effectiveMuted, externalVoiceManaged, transmissionId, overrideUpgradeId, overrideRelicId]);

  // 60fps timeline + crisp transparent particle / reticle overlay loop (zero cropping or blurring of artwork)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;

    const motes = Array.from({ length: 40 }, (_, idx) => ({
      x: (idx * 0.173) % 1,
      y: (idx * 0.291) % 1,
      vy: 0.016 + (idx % 5) * 0.008,
      size: 1.4 + (idx % 4) * 0.7,
      alpha: 0.3 + (idx % 6) * 0.08,
      phase: idx * 0.7,
      isSecondary: idx % 3 === 0,
    }));

    let rafId = 0;

    const renderFrame = (nowMs: number) => {
      if (cancelled) return;

      if (isPlaying) {
        if (lastFrameRef.current !== null) {
          const dt = Math.min(0.1, (nowMs - lastFrameRef.current) / 1000);
          timeRef.current = Math.min(durationSec, timeRef.current + dt);
          setCurrentTime(timeRef.current);
          if (timeRef.current >= durationSec) {
            setIsPlaying(false);
            if (!endedFiredRef.current) {
              endedFiredRef.current = true;
              onEnded?.();
            }
          }
        }
        lastFrameRef.current = nowMs;
      } else {
        lastFrameRef.current = null;
      }

      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(480, Math.round(rect.width * dpr));
      const targetH = Math.max(270, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const w = canvas.width;
      const h = canvas.height;
      const t = timeRef.current;

      // Clear completely transparent so DOM-rendered <img> / wireframe stays 100% sharp and unblurred
      ctx.clearRect(0, 0, w, h);

      // Channel-specific radar / resonance rings for t04, t06, t08, t09
      if (
        transmissionId === 't04' ||
        transmissionId === 't06' ||
        transmissionId === 't08' ||
        transmissionId === 't09'
      ) {
        const ringCount = transmissionId === 't08' || transmissionId === 't09' ? 3 : 2;
        for (let r = 0; r < ringCount; r++) {
          const phase = ((t * 0.26 + r / ringCount) % 1 + 1) % 1;
          const radius = Math.max(0.5, phase * Math.min(w, h) * 0.46);
          ctx.beginPath();
          ctx.arc(w * 0.5, h * 0.46, radius, 0, Math.PI * 2);
          ctx.strokeStyle =
            r % 2 === 0 ? palette.accent : palette.secondary;
          ctx.globalAlpha = (1 - phase) * (transmissionId === 't08' || transmissionId === 't09' ? 0.34 : 0.24);
          ctx.lineWidth = Math.max(1.5, dpr * 1.5);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // Per-zone bioluminescent / ember / spore / starlight motes
      motes.forEach((m, idx) => {
        const driftRate = transmissionId === 't03' ? m.vy * 1.35 : m.vy;
        const my = ((m.y - t * driftRate) % 1 + 1) % 1;
        const swayAmp = transmissionId === 't05' ? 0.022 : 0.014;
        const mx = m.x + Math.sin(t * 1.5 + m.phase) * swayAmp;
        const px = mx * w;
        const py = my * h;
        const radius = Math.max(0.5, m.size * dpr);

        ctx.fillStyle = m.isSecondary ? palette.secondary : palette.accent;
        ctx.globalAlpha = m.alpha * (transmissionId === 't07' || transmissionId === 't08' || transmissionId === 't09' ? 0.85 : 0.72);
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();

        // Crisp 4-point star glints for Lucent Geode (t07), Relic (t06), Vault (t08), Finale (t09)
        if (
          (transmissionId === 't07' ||
            transmissionId === 't06' ||
            transmissionId === 't08' ||
            transmissionId === 't09') &&
          idx % 4 === 0
        ) {
          const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(t * 2.4 + m.phase));
          const arm = radius * 2.6 * twinkle;
          ctx.globalAlpha = twinkle * 0.7;
          ctx.strokeStyle = palette.secondary;
          ctx.lineWidth = Math.max(1, dpr * 0.9);
          ctx.beginPath();
          ctx.moveTo(px - arm, py);
          ctx.lineTo(px + arm, py);
          ctx.moveTo(px, py - arm);
          ctx.lineTo(px, py + arm);
          ctx.stroke();
        }
      });
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [durationSec, isPlaying, onEnded, palette, transmissionId]);

  const handleTogglePlay = async () => {
    const ctx = soundEngine.getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }
    soundEngine.unlockAudioSync();
    soundEngine.playUiClick();
    if (isPlaying) {
      setIsPlaying(false);
      if (!externalVoiceManaged) {
        voiceRunIdRef.current += 1;
        setVoiceStatus('idle');
        stopBlueVoice();
        soundEngine.stopSfxSequence();
      }
      return;
    }
    if (timeRef.current >= durationSec - 0.1) {
      timeRef.current = 0;
      setCurrentTime(0);
      endedFiredRef.current = false;
    }
    setIsPlaying(true);
    if (timeRef.current < 0.25 || voiceStatus === 'error') {
      void triggerAudioSequence(!externalVoiceManaged || voiceStatus === 'error');
    }
  };

  const handleRestart = async () => {
    const ctx = soundEngine.getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }
    soundEngine.unlockAudioSync();
    soundEngine.playUiClick();
    timeRef.current = 0;
    setCurrentTime(0);
    endedFiredRef.current = false;
    setIsPlaying(true);
    void triggerAudioSequence(true);
  };

  const handleReplayVoice = async () => {
    const ctx = soundEngine.getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }
    soundEngine.unlockAudioSync();
    soundEngine.playUiClick();
    void triggerAudioSequence(true);
  };

  const handleSeek = (nextSec: number) => {
    const clamped = Math.max(0, Math.min(durationSec, nextSec));
    timeRef.current = clamped;
    setCurrentTime(clamped);
    endedFiredRef.current = clamped >= durationSec;
  };

  const handleToggleMute = () => {
    const nextMuted = !localMuted;
    setLocalMuted(nextMuted);
    if (nextMuted && !externalVoiceManaged) {
      voiceRunIdRef.current += 1;
      setVoiceStatus('idle');
      stopBlueVoice();
      soundEngine.stopSfxSequence();
    }
  };

  const isUpgradeChannel = transmissionId === 't01' || transmissionId === 't02';
  const isMultiActTheaterChannel =
    transmissionId === 't03' ||
    transmissionId === 't04' ||
    transmissionId === 't05' ||
    transmissionId === 't06' ||
    transmissionId === 't07' ||
    transmissionId === 't08' ||
    transmissionId === 't09';

  // Phase timings for Transmissions 2 & 3 (t01 / t02):
  // Phase 1 (0.0s - 3.5s): Cyan #00F0FF Wireframe SVG + glowing vertical fabrication scan bar
  // Flash bloom window (~3.3s - 4.1s) -> Phase 2 (3.5s+): Crisp object-contain earned Box 2 image
  const upgradeRevealed = currentTime >= 3.5;
  const upgradeFlashIntensity =
    isUpgradeChannel && currentTime >= 3.2 && currentTime <= 4.15
      ? Math.sin(((currentTime - 3.2) / 0.95) * Math.PI)
      : 0;
  const scanXFrac = Math.min(1, currentTime / 3.5);

  // 3-Act Cutscene Timings for Transmissions 03-09:
  // Act 1 (0.0s - 3.5s): Submarine HUD lock-on + camera shake rumble + S.S. Horizon Exterior push-in
  // Act 2 (3.5s - 10.0s): Flash-dissolve to razor-sharp Zone Divider / Relic / Zypurium reveal (object-contain)
  // Act 3 (10.0s - end): Smooth crossfade + slow Ken Burns pan/zoom across uploaded 16:9 biome scenes
  const theaterAct: 1 | 2 | 3 = currentTime < 3.5 ? 1 : currentTime < 10.0 ? 2 : 3;
  const act1Progress = Math.min(1, Math.max(0, currentTime / 3.5));
  const act1Scale = 1.0 + act1Progress * 0.11;
  const act1ShakeActive = isMultiActTheaterChannel && isPlaying && currentTime < 1.7;
  const act1ShakeX = act1ShakeActive ? Math.sin(currentTime * 42) * 3.5 : 0;
  const act1ShakeY = act1ShakeActive ? Math.cos(currentTime * 57) * 2.5 : 0;

  const act2FlashIntensity =
    isMultiActTheaterChannel && currentTime >= 3.25 && currentTime <= 4.15
      ? Math.sin(((currentTime - 3.25) / 0.9) * Math.PI)
      : currentTime <= 0.65 && isMultiActTheaterChannel
        ? (1 - currentTime / 0.65) * 0.45
        : 0;

  const act2Scale = 1 + Math.min(1, Math.max(0, (currentTime - 3.5) / 6.5)) * 0.02;

  const act3Duration = Math.max(2, durationSec - 10);
  const act3Elapsed = Math.max(0, currentTime - 10.0);
  const act3SliceLen = act3Duration / Math.max(1, act3BiomeScenes.length);
  const act3SceneIndex = Math.min(
    act3BiomeScenes.length - 1,
    Math.floor(act3Elapsed / Math.max(0.5, act3SliceLen))
  );
  const act3SceneProgress = Math.min(
    1,
    Math.max(0, (act3Elapsed - act3SceneIndex * act3SliceLen) / Math.max(0.5, act3SliceLen))
  );
  const act3KenBurnsScale = 1.02 + act3SceneProgress * 0.09;
  const act3KenBurnsX = (act3SceneIndex % 2 === 0 ? 1 : -1) * (act3SceneProgress - 0.5) * 2.4;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#020813] select-none">
      {/* Dark Engineering Grid Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 48%, rgba(0,240,255,0.09) 0%, #020813 72%), linear-gradient(rgba(0,240,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(0,240,255,0.06) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 36px 36px, 36px 36px',
        }}
      />

      {/* TRANSMISSIONS 2 & 3 (EXO-SUIT & SHIP UPGRADES): Phase 1 Glowing Cyan Wireframe -> Phase 2 Earned Box 2 Image */}
      {isUpgradeChannel && activeBlueprint && (
        <div className="absolute inset-0 flex items-center justify-center px-6 pt-10 pb-20">
          {/* Phase 1: Cyan #00F0FF Monoline Wireframe Schematic + Laser Fabrication Scan Bar */}
          <div
            className={`absolute inset-0 flex flex-col items-center justify-center px-8 pt-10 pb-20 transition-opacity duration-700 ${
              upgradeRevealed ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
          >
            <div className="relative h-full max-h-64 w-full max-w-xl overflow-hidden rounded-xl border border-[#00F0FF]/40 bg-[#020916]/90 p-5 shadow-[0_0_32px_rgba(0,240,255,0.18)]">
              <HologramSchematicSvg
                kind={activeBlueprint.svgKind}
                unlocked
                brightCyanWireframe
              />
              {/* Animated Vertical Laser-Fabrication Scan Bar */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-1.5 bg-[#00F0FF] shadow-[0_0_24px_#00F0FF,0_0_48px_#00F0FF]"
                style={{ left: `${(scanXFrac * 100).toFixed(1)}%` }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 bg-gradient-to-r from-[#00F0FF]/12 to-transparent"
                style={{ width: `${(scanXFrac * 100).toFixed(1)}%` }}
              />
            </div>
            <p className="mt-2 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#00F0FF]">
              FABRICATING SCHEMATIC · {activeBlueprint.code} ({activeBlueprint.name})
            </p>
          </div>

          {/* Phase 2: Earned Full-Color Box 2 Artwork (100% crisp object-contain, zero blur) */}
          <div
            className={`relative flex h-full w-full items-center justify-center transition-opacity duration-700 ${
              upgradeRevealed ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            {stage2ArtworkSrc ? (
              <img
                src={stage2ArtworkSrc}
                alt={`${activeBlueprint.code} ${activeBlueprint.name}`}
                className="h-full w-full object-contain bg-[#020813]"
              />
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-cyan-400/50 bg-slate-950/90 px-8 py-6 text-center shadow-[0_0_36px_rgba(34,211,238,0.22)]">
                <div className="h-44 w-72">
                  <HologramSchematicSvg kind={activeBlueprint.svgKind} unlocked />
                </div>
                <span className="mt-2 font-mono text-xs font-bold uppercase tracking-widest text-amber-300">
                  {activeBlueprint.code} ONLINE
                </span>
              </div>
            )}
          </div>

          {/* Golden-Cyan Materialization Light Bloom Flash at 3.5s */}
          {upgradeFlashIntensity > 0.02 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                opacity: upgradeFlashIntensity * 0.72,
                background:
                  'radial-gradient(circle at 50% 48%, rgba(253, 224, 71, 0.9) 0%, rgba(0, 240, 255, 0.65) 38%, transparent 74%)',
              }}
            />
          )}
        </div>
      )}

      {/* TRANSMISSIONS 03-09: MULTI-SCENE 3-ACT CINEMATIC CUTSCENE ENGINE */}
      {isMultiActTheaterChannel && (
        <div
          className="absolute inset-0 bg-[#020813]"
          style={{
            transform: `translate3d(${act1ShakeX.toFixed(2)}px, ${act1ShakeY.toFixed(2)}px, 0)`,
          }}
        >
          {/* ACT 1 (0.0s - 3.5s): Submarine HUD Lock-On + Camera Rumble + S.S. Horizon Exterior Push-In */}
          <div
            className={`absolute inset-0 flex items-center justify-center overflow-hidden bg-[#020813] transition-opacity duration-500 ${
              theaterAct === 1 ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            {act1HorizonSrc ? (
              <img
                src={act1HorizonSrc}
                alt="S.S. Horizon Exterior Sensor Lock"
                className={`h-full w-full ${
                  transmissionId === 't06' ? 'object-cover opacity-35' : 'object-cover opacity-85'
                }`}
                style={{
                  transform: `scale(${act1Scale.toFixed(4)})`,
                }}
              />
            ) : null}
            {transmissionId === 't06' && activeRelic && (
              <div className="absolute inset-0 flex items-center justify-center px-8 pt-10 pb-20">
                <div
                  className="h-full max-h-56 w-full max-w-sm rounded-2xl border border-amber-400/60 bg-slate-950/75 p-4 shadow-[0_0_40px_rgba(245,158,11,0.3)]"
                  style={{ transform: `scale(${act1Scale.toFixed(4)})` }}
                >
                  <SubterraneanRelicSvg relic={activeRelic} unlocked />
                </div>
              </div>
            )}

            {/* Submarine HUD Lock-On Targeting Reticle Overlay */}
            <div className="pointer-events-none absolute inset-6 sm:inset-10 border border-cyan-400/35 rounded-xl">
              <div className="absolute -top-px -left-px h-5 w-5 border-t-2 border-l-2" style={{ borderColor: palette.accent }} />
              <div className="absolute -top-px -right-px h-5 w-5 border-t-2 border-r-2" style={{ borderColor: palette.accent }} />
              <div className="absolute -bottom-px -left-px h-5 w-5 border-b-2 border-l-2" style={{ borderColor: palette.accent }} />
              <div className="absolute -bottom-px -right-px h-5 w-5 border-b-2 border-r-2" style={{ borderColor: palette.accent }} />
              <div className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed opacity-55" style={{ borderColor: palette.accent }} />
              <div
                className="absolute bottom-3 left-3 rounded border bg-slate-950/85 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest"
                style={{ borderColor: `${palette.accent}88`, color: palette.accent }}
              >
                ACT I · TELEMETRY LOCK · BREACH DETECTED
              </div>
            </div>
          </div>

          {/* ACT 2 (3.5s - 10.0s): Flash-Dissolve to Razor-Sharp Full-Frame Zone Divider / Relic / Zypurium Reveal */}
          <div
            className={`absolute inset-0 flex items-center justify-center bg-[#020813] p-2 sm:p-3 pb-16 transition-opacity duration-700 ${
              theaterAct === 2 ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            {transmissionId === 't06' && activeRelic && !stage2ArtworkSrc ? (
              <div className="h-full max-h-64 w-full max-w-md pt-6">
                <SubterraneanRelicSvg relic={activeRelic} unlocked />
              </div>
            ) : stage2ArtworkSrc ? (
              <img
                src={stage2ArtworkSrc}
                alt={def.title}
                className="h-full w-full object-contain bg-[#020813] transition-transform duration-700 ease-out"
                style={{ transform: `scale(${act2Scale.toFixed(4)})` }}
              />
            ) : null}
          </div>

          {/* ACT 3 (10.0s - end): Smooth Crossfade + Slow Ken Burns Motion Across Zone 16:9 Biome Scenes */}
          <div
            className={`absolute inset-0 overflow-hidden bg-[#020813] transition-opacity duration-1000 ${
              theaterAct === 3 ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            {act3BiomeScenes.map((sceneSrc, idx) => {
              const isCurrent = idx === act3SceneIndex;
              return (
                <img
                  key={`${transmissionId}-act3-${idx}`}
                  src={sceneSrc}
                  alt={`${def.shortTitle} Biome Scene ${idx + 1}`}
                  className={`absolute inset-0 h-full w-full ${
                    transmissionId === 't06' || transmissionId === 't09'
                      ? 'object-contain bg-[#020813]'
                      : 'object-cover'
                  } transition-opacity duration-1000`}
                  style={{
                    opacity: isCurrent ? 1 : 0,
                    transform: isCurrent
                      ? `scale(${act3KenBurnsScale.toFixed(4)}) translate3d(${act3KenBurnsX.toFixed(2)}%, 0, 0)`
                      : 'scale(1.02)',
                  }}
                />
              );
            })}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-slate-950/35" />
          </div>

          {/* Flash Flare / Dissolve Bloom Overlay */}
          {act2FlashIntensity > 0.02 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                opacity: Math.min(0.85, act2FlashIntensity),
                background: `radial-gradient(circle at 50% 48%, #ffffff 0%, ${palette.accent}bb 34%, transparent 76%)`,
              }}
            />
          )}
        </div>
      )}

      {/* Transparent Bioluminescent Particle Canvas Overlay (Zero blur / zero dimming of Zone Divider) */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 block h-full w-full"
        aria-label={def.title}
      />

      {/* Top HUD Bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-center justify-between gap-2 p-3 sm:p-4">
        <div className="flex items-center gap-2 rounded-lg border border-cyan-400/45 bg-slate-950/85 px-2.5 py-1">
          <span
            className={`h-2 w-2 rounded-full ${isPlaying ? 'animate-pulse' : ''}`}
            style={{ backgroundColor: palette.accent }}
          />
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-cyan-200">
            TX-{def.number} · {palette.label}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {!externalVoiceManaged && !effectiveMuted && voiceStatus !== 'idle' && (
            <span
              aria-live="polite"
              className={`inline-flex max-w-[260px] sm:max-w-sm items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-[10px] font-bold ${
                voiceStatus === 'error'
                  ? 'border-rose-400/75 bg-rose-950/90 text-rose-100'
                  : voiceStatus === 'loading'
                  ? 'border-amber-400/60 bg-slate-950/90 text-amber-200'
                  : 'border-cyan-400/70 bg-slate-950/90 text-cyan-200'
              }`}
            >
              {voiceStatus === 'loading' && <span>🔊 Generating Blue Voice...</span>}
              {voiceStatus === 'speaking' && (
                <>
                  <Sparkles className="h-3 w-3 text-cyan-300 shrink-0" />
                  <span>🔊 Speaking ({selectedBlueVoice})</span>
                </>
              )}
              {voiceStatus === 'error' && (
                <span className="truncate">{voiceErrorText || '❌ Voice uplink unavailable'}</span>
              )}
            </span>
          )}
          <span className="rounded-lg border border-slate-700/80 bg-slate-950/85 px-2.5 py-1 font-mono text-[10px] font-bold text-slate-200 tabular-nums">
            {formatClock(currentTime)} / {formatClock(durationSec)}
          </span>
        </div>
      </div>

      {/* Bottom Caption + Interactive Video Transport Bar */}
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent px-3 pt-5 pb-2.5 sm:px-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-xs sm:text-sm font-bold text-white">
              {activeBlueprint
                ? `${activeBlueprint.code} · ${activeBlueprint.name}`
                : activeRelic
                ? `${activeRelic.code} · ${activeRelic.name}`
                : def.title}
            </p>
            <p className="line-clamp-1 font-mono text-[10px] text-cyan-100/90">
              {briefingText}
            </p>
          </div>
          {activeRelic && onOpenRelicVault && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                if (!externalVoiceManaged) {
                  stopBlueVoice();
                  soundEngine.stopSfxSequence();
                }
                onOpenRelicVault();
              }}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-amber-400/65 bg-amber-500/20 px-2.5 py-1 font-mono text-[10px] font-bold text-amber-100 hover:bg-amber-500/35"
            >
              <BookOpen className="h-3 w-3" />
              <span>Open Relic Vault</span>
            </button>
          )}
        </div>

        {/* Play/Pause, Scrubber, Replay Voice, Mute */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleTogglePlay()}
            aria-label={isPlaying ? 'Pause cutscene' : 'Play cutscene'}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-cyan-400/60 bg-cyan-500/25 text-cyan-50 hover:bg-cyan-500/40"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => void handleRestart()}
            aria-label="Restart cutscene"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-900/90 text-slate-200 hover:border-cyan-400/60 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => void handleReplayVoice()}
            aria-label="Replay Voice"
            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-cyan-400/55 bg-cyan-500/15 px-2.5 font-mono text-[10px] font-bold text-cyan-100 hover:bg-cyan-500/30"
          >
            <span>🔊 Replay Voice</span>
          </button>

          <input
            type="range"
            min={0}
            max={durationSec}
            step={0.1}
            value={currentTime}
            aria-label="Cutscene timeline scrubber"
            onChange={(e) => handleSeek(Number(e.target.value))}
            className="h-1.5 flex-1 cursor-pointer accent-cyan-400"
          />

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={effectiveMuted ? 'Unmute cutscene' : 'Mute cutscene'}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-900/90 text-slate-200 hover:border-cyan-400/60 hover:text-white"
          >
            {effectiveMuted ? (
              <VolumeX className="h-3.5 w-3.5 text-amber-300" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-cyan-300" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
