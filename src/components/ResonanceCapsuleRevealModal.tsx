import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FastForward, Sparkles, Volume2 } from 'lucide-react';
import { playRewardFanfare, playUiClick, soundEngine } from '../lib/soundEngine';
import type { RewardCardDoc } from '../types/horizon';

interface ResonanceCapsuleRevealModalProps {
  open: boolean;
  capsulePodDataUrl?: string;
  clippedOpeningVideoUrl?: string;
  openingSourceVideoUrl?: string;
  customDreamChimeAudioUrl?: string;
  muteOriginalVideoAudio?: boolean;
  playOriginalVideoAudio?: boolean;
  topMaskHeightPct?: number;
  capsuleHeaderText?: string;
  explosionTriggerFromEnd?: number;
  explosionTimestampSec?: number;
  clipStartSec?: number;
  clipEndSec?: number;
  unlockedRewards?: RewardCardDoc[];
  sourceLabel: string;
  capsulesCount: number;
  onComplete: () => void;
  onSkip: () => void;
}

interface RisingParticle {
  x: number;
  y: number;
  vy: number;
  size: number;
  alpha: number;
  isGold: boolean;
  phase: number;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  isGold: boolean;
}

interface SonarRing {
  radius: number;
  maxRadius: number;
  isGold: boolean;
}

const SPLIT_TIME_SEC = 2.4;
const REVEAL_HOLD_SEC = 3.25;
const EXPLOSION_TOTAL_MS = 720;
const EXPLOSION_PEAK_MS = 440;
const EXPLOSION_PARTICLE_COUNT = 36;

interface ShockwaveParticle {
  angle: number;
  speedPxPerSec: number;
  size: number;
  isWhiteCore: boolean;
  decayPower: number;
}

const FallbackCapsuleSvg: React.FC = () => (
  <svg
    viewBox="0 0 260 320"
    className="w-44 sm:w-52 h-auto drop-shadow-[0_0_28px_rgba(92,225,230,0.75)]"
    aria-label="Glowing Resonance Capsule"
  >
    <defs>
      <linearGradient id="capShellTwist" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#1c4e68" />
        <stop offset="45%" stopColor="#0b2234" />
        <stop offset="100%" stopColor="#163f56" />
      </linearGradient>
      <radialGradient id="capCoreTwist" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="35%" stopColor="#5ce1e6" />
        <stop offset="75%" stopColor="#fbbf24" stopOpacity="0.65" />
        <stop offset="100%" stopColor="#020b12" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="capGoldTwist" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#5ce1e6" />
        <stop offset="50%" stopColor="#fbbf24" />
        <stop offset="100%" stopColor="#5ce1e6" />
      </linearGradient>
    </defs>
    <ellipse cx="130" cy="160" rx="108" ry="134" fill="url(#capCoreTwist)" opacity="0.45" />
    <path
      d="M130 26 C188 26 218 82 218 160 C218 238 188 294 130 294 C72 294 42 238 42 160 C42 82 72 26 130 26 Z"
      fill="url(#capShellTwist)"
      stroke="#5ce1e6"
      strokeWidth="3.5"
    />
    <ellipse cx="130" cy="160" rx="52" ry="128" fill="none" stroke="#5ce1e6" strokeOpacity="0.45" strokeWidth="1.8" />
    <ellipse cx="130" cy="160" rx="20" ry="132" fill="none" stroke="#fbbf24" strokeOpacity="0.45" strokeWidth="1.5" />
    <circle cx="130" cy="160" r="36" fill="#051320" stroke="url(#capGoldTwist)" strokeWidth="3.5" />
    <circle cx="130" cy="160" r="24" fill="url(#capCoreTwist)" />
    <ellipse cx="130" cy="154" rx="92" ry="11" fill="none" stroke="#5ce1e6" strokeWidth="3" />
    <ellipse cx="130" cy="176" rx="92" ry="11" fill="none" stroke="#fbbf24" strokeWidth="2.5" />
  </svg>
);

export const ResonanceCapsuleRevealModal: React.FC<ResonanceCapsuleRevealModalProps> = ({
  open,
  capsulePodDataUrl,
  clippedOpeningVideoUrl,
  openingSourceVideoUrl,
  customDreamChimeAudioUrl,
  muteOriginalVideoAudio = false,
  playOriginalVideoAudio = true,
  topMaskHeightPct = 34,
  capsuleHeaderText = 'You Earned a Resonance Capsule Reward!',
  explosionTriggerFromEnd = 0.45,
  clipStartSec = 0,
  clipEndSec = 5,
  unlockedRewards = [],
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const topHalfCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const bottomHalfCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fallbackTopRef = useRef<HTMLDivElement | null>(null);
  const fallbackBottomRef = useRef<HTMLDivElement | null>(null);
  const flashOverlayRef = useRef<HTMLDivElement | null>(null);
  const bloomTransitionRef = useRef<HTMLDivElement | null>(null);
  const explosionCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const clipVideoRef = useRef<HTMLVideoElement | null>(null);
  const customAudioRef = useRef<HTMLAudioElement | null>(null);
  const dreamChimeHandleRef = useRef<{
    stop: (fadeSec?: number) => void;
    triggerExplosionBurst: () => void;
  } | null>(null);

  const skipRequestedRef = useRef(false);
  const explosionTriggeredRef = useRef(false);
  const bloomRafRef = useRef<number>(0);
  const audioStartedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const [phase, setPhase] = useState<'twisting' | 'opening' | 'revealed'>('twisting');
  const [eggReady, setEggReady] = useState(false);
  const [autoplayMuted, setAutoplayMuted] = useState(false);
  const [bloomActive, setBloomActive] = useState(false);
  const [revealFlashOpacity, setRevealFlashOpacity] = useState<'opacity-90' | 'opacity-0'>('opacity-0');
  const [rewardImgScale, setRewardImgScale] = useState<'scale-90' | 'scale-100'>('scale-90');
  const fanfareFiredRef = useRef(false);

  const primaryCard = unlockedRewards[0];

  // Background preload reward card image while capsule video/animation plays so there is zero blank frame
  useEffect(() => {
    if (!open || !primaryCard?.dataUrl) return;
    const preloader = new Image();
    preloader.decoding = 'sync';
    preloader.src = primaryCard.dataUrl;
  }, [open, primaryCard?.dataUrl]);

  // Reset fanfare + flash states when modal closes or restarts
  useEffect(() => {
    if (!open) {
      fanfareFiredRef.current = false;
      setRevealFlashOpacity('opacity-0');
      setRewardImgScale('scale-90');
    }
  }, [open]);

  // Trigger golden-cyan light burst (opacity-90 -> 0 over 400ms) + card scale-90 -> scale-100 + trumpet fanfare on reveal
  useEffect(() => {
    if (!open || phase !== 'revealed') return;
    if (!fanfareFiredRef.current) {
      fanfareFiredRef.current = true;
      playRewardFanfare();
    }
    setRevealFlashOpacity('opacity-90');
    setRewardImgScale('scale-90');

    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setRevealFlashOpacity('opacity-0');
        setRewardImgScale('scale-100');
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, [open, phase]);

  // Default: playOriginalVideoAudio = TRUE (muted={false}, volume=1.0) so baked-in Canva Dream Chime plays
  const useOriginalVideoAudio = playOriginalVideoAudio && !muteOriginalVideoAudio;
  const shouldMuteForSynthReplacement = !useOriginalVideoAudio;

  // Priority 1: Standalone capsule opening video (capsule_opening_video_clip)
  // Priority 2: In-app spliced timestamp window from Transmission 00 (tx_video_00 / opening)
  // Priority 3: Built-in canvas twist-open fallback
  const videoMode: 'clipped' | 'spliced' | 'fallback_canvas' = clippedOpeningVideoUrl
    ? 'clipped'
    : openingSourceVideoUrl
      ? 'spliced'
      : 'fallback_canvas';

  const activeVideoSrc =
    videoMode === 'clipped'
      ? clippedOpeningVideoUrl
      : videoMode === 'spliced'
        ? openingSourceVideoUrl
        : undefined;

  const safeStartSec = Math.max(0, Number.isFinite(clipStartSec) ? clipStartSec : 0);
  const safeEndSec = Math.max(
    safeStartSec + 0.3,
    Number.isFinite(clipEndSec) && clipEndSec > safeStartSec ? clipEndSec : safeStartSec + 5
  );
  const safeTriggerFromEnd = Math.max(
    0,
    Math.min(2, Number.isFinite(explosionTriggerFromEnd) ? explosionTriggerFromEnd : 0.45)
  );
  const safeTopMaskPct = Math.max(
    20,
    Math.min(45, Number.isFinite(topMaskHeightPct) ? topMaskHeightPct : 34)
  );
  const resolvedHeaderText =
    typeof capsuleHeaderText === 'string' && capsuleHeaderText.trim().length > 0
      ? capsuleHeaderText.trim()
      : 'You Earned a Resonance Capsule Reward!';

  const stopReplacementAudio = useCallback((fadeSec = 0.25) => {
    if (dreamChimeHandleRef.current) {
      dreamChimeHandleRef.current.stop(fadeSec);
      dreamChimeHandleRef.current = null;
    }
    const audioEl = customAudioRef.current;
    if (audioEl) {
      try {
        audioEl.pause();
        audioEl.currentTime = 0;
      } catch {
        // ignore audio stop error
      }
    }
    audioStartedRef.current = false;
  }, []);

  const startReplacementAudio = useCallback(
    (estimatedDurationSec: number, estimatedExplosionOffsetSec: number) => {
      if (!shouldMuteForSynthReplacement || audioStartedRef.current || soundEngine.isMuted()) {
        return;
      }
      audioStartedRef.current = true;

      if (customDreamChimeAudioUrl && customAudioRef.current) {
        const audioEl = customAudioRef.current;
        audioEl.currentTime = 0;
        audioEl.volume = Math.max(0.15, Math.min(1, soundEngine.getVolume() || 0.9));
        void audioEl.play().catch(() => {
          setAutoplayMuted(true);
        });
      } else {
        dreamChimeHandleRef.current = soundEngine.playLongDreamChime({
          durationSec: estimatedDurationSec,
          explosionAtSec: estimatedExplosionOffsetSec,
        });
      }
    },
    [shouldMuteForSynthReplacement, customDreamChimeAudioUrl]
  );

  // 550ms Cyan Resonance Explosion: expanding radial #ffffff -> #38bdf8 -> transparent shockwave ring
  // + 36 glowing cyan particles radiating from capsule center, swapping at 280ms peak into 3-row Reward Reveal
  const triggerExplosionFlashToReward = useCallback(
    (immediateSkip = false) => {
      if (explosionTriggeredRef.current) return;
      explosionTriggeredRef.current = true;

      const vid = clipVideoRef.current;
      if (immediateSkip) {
        if (vid) {
          try {
            vid.pause();
          } catch {
            // ignore pause failure
          }
        }
        stopReplacementAudio(0.15);
        if (!fanfareFiredRef.current) {
          fanfareFiredRef.current = true;
          playRewardFanfare();
        }
        setBloomActive(false);
        setPhase('revealed');
        return;
      }

      if (shouldMuteForSynthReplacement) {
        dreamChimeHandleRef.current?.triggerExplosionBurst();
      }

      const w = window.innerWidth;
      const h = window.innerHeight;
      const maxDiag = Math.hypot(w / 2, h / 2) * 1.05;
      const particles: ShockwaveParticle[] = Array.from(
        { length: EXPLOSION_PARTICLE_COUNT },
        (_, idx) => {
          const baseAngle = (idx / EXPLOSION_PARTICLE_COUNT) * Math.PI * 2;
          const jitter = ((idx % 3) - 1) * 0.08 + (Math.random() - 0.5) * 0.07;
          return {
            angle: baseAngle + jitter,
            speedPxPerSec: Math.max(360, maxDiag * (1.25 + (idx % 4) * 0.28)),
            size: idx % 3 === 0 ? 5.5 : idx % 2 === 0 ? 4.2 : 3.0,
            isWhiteCore: idx % 3 === 0,
            decayPower: 1.2 + (idx % 3) * 0.25,
          };
        }
      );

      setBloomActive(true);
      const expCanvas = explosionCanvasRef.current;
      if (expCanvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        expCanvas.width = Math.floor(w * dpr);
        expCanvas.height = Math.floor(h * dpr);
        expCanvas.style.width = `${w}px`;
        expCanvas.style.height = `${h}px`;
        const eCtx = expCanvas.getContext('2d');
        if (eCtx) {
          eCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
      }

      const bloomStart = performance.now();
      let swapped = false;

      const stepExplosion = (now: number) => {
        const elapsed = now - bloomStart;
        const tSec = elapsed / 1000;
        const progress = Math.min(1, elapsed / EXPLOSION_TOTAL_MS);
        const overlay = bloomTransitionRef.current;

        // Glow swells smoothly up to 280ms peak, then dissolves out through 550ms
        if (elapsed < EXPLOSION_PEAK_MS) {
          const up = Math.min(1, elapsed / EXPLOSION_PEAK_MS);
          const easedUp = 1 - Math.pow(1 - up, 2.2);
          if (overlay) {
            overlay.style.opacity = easedUp.toFixed(3);
          }
        } else {
          if (!swapped) {
            swapped = true;
            if (!fanfareFiredRef.current) {
              fanfareFiredRef.current = true;
              playRewardFanfare();
            }
            setPhase('revealed');
            if (vid) {
              try {
                vid.pause();
              } catch {
                // ignore pause failure
              }
            }
          }
          const downFrac = Math.min(
            1,
            (elapsed - EXPLOSION_PEAK_MS) / Math.max(1, EXPLOSION_TOTAL_MS - EXPLOSION_PEAK_MS)
          );
          const easedOut = Math.pow(1 - downFrac, 1.45);
          if (overlay) {
            overlay.style.opacity = easedOut.toFixed(3);
          }
        }

        // Render expanding radial #ffffff -> #38bdf8 -> transparent shockwave ring + 36 glowing cyan particles
        if (expCanvas) {
          const eCtx = expCanvas.getContext('2d');
          if (eCtx) {
            const cw = window.innerWidth;
            const ch = window.innerHeight;
            const cx = cw / 2;
            const cy = ch / 2;
            const maxRingRadius = Math.hypot(cx, cy) * 1.05;

            eCtx.clearRect(0, 0, cw, ch);

            // Expanding radial shockwave ring
            const ringEase = 1 - Math.pow(1 - progress, 2.2);
            const ringRadius = 24 + ringEase * maxRingRadius;
            const ringInner = Math.max(0, ringRadius - (48 + ringEase * 44));
            const ringOuter = ringRadius + (26 + ringEase * 32);
            const ringAlpha = Math.max(0, 1 - Math.pow(progress, 1.35));

            const shockGrad = eCtx.createRadialGradient(cx, cy, ringInner, cx, cy, ringOuter);
            shockGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
            shockGrad.addColorStop(0.42, `rgba(56, 189, 248, ${(0.88 * ringAlpha).toFixed(3)})`);
            shockGrad.addColorStop(0.68, `rgba(255, 255, 255, ${(0.98 * ringAlpha).toFixed(3)})`);
            shockGrad.addColorStop(0.86, `rgba(56, 189, 248, ${(0.72 * ringAlpha).toFixed(3)})`);
            shockGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');

            eCtx.beginPath();
            eCtx.arc(cx, cy, ringOuter, 0, Math.PI * 2);
            eCtx.fillStyle = shockGrad;
            eCtx.fill();

            // Crisp bright shockwave leading edge
            eCtx.beginPath();
            eCtx.arc(cx, cy, ringRadius, 0, Math.PI * 2);
            eCtx.strokeStyle = `rgba(255, 255, 255, ${(0.9 * ringAlpha).toFixed(3)})`;
            eCtx.lineWidth = Math.max(1.5, 4.5 * (1 - progress));
            eCtx.shadowColor = '#38bdf8';
            eCtx.shadowBlur = 22;
            eCtx.stroke();
            eCtx.shadowBlur = 0;

            // 36 radiating glowing cyan particles
            particles.forEach((p) => {
              const dist = p.speedPxPerSec * tSec * (1 - progress * 0.25);
              const px = cx + Math.cos(p.angle) * dist;
              const py = cy + Math.sin(p.angle) * dist;
              const pAlpha = Math.max(0, 1 - Math.pow(progress, p.decayPower));
              const radius = Math.max(1.2, p.size * (1 - progress * 0.35));

              eCtx.beginPath();
              eCtx.arc(px, py, radius * 2.2, 0, Math.PI * 2);
              eCtx.fillStyle = `rgba(56, 189, 248, ${(0.38 * pAlpha).toFixed(3)})`;
              eCtx.fill();

              eCtx.beginPath();
              eCtx.arc(px, py, radius, 0, Math.PI * 2);
              eCtx.fillStyle = p.isWhiteCore
                ? `rgba(255, 255, 255, ${pAlpha.toFixed(3)})`
                : `rgba(125, 211, 252, ${pAlpha.toFixed(3)})`;
              eCtx.shadowColor = '#38bdf8';
              eCtx.shadowBlur = 14;
              eCtx.fill();
              eCtx.shadowBlur = 0;
            });
          }
        }

        if (elapsed < EXPLOSION_TOTAL_MS) {
          bloomRafRef.current = window.requestAnimationFrame(stepExplosion);
        } else {
          if (overlay) overlay.style.opacity = '0';
          setBloomActive(false);
        }
      };

      bloomRafRef.current = window.requestAnimationFrame(stepExplosion);
    },
    [shouldMuteForSynthReplacement, stopReplacementAudio]
  );

  // Real <video> player (original audio ON by default at 1.0, or synth chime when opted in)
  // + requestAnimationFrame explosionTriggerFromEnd & onEnded monitor
  useEffect(() => {
    if (!open || videoMode === 'fallback_canvas' || !activeVideoSrc) return;

    explosionTriggeredRef.current = false;
    skipRequestedRef.current = false;
    audioStartedRef.current = false;
    setAutoplayMuted(false);
    setBloomActive(false);
    setPhase('twisting');

    const vid = clipVideoRef.current;
    if (!vid) return;

    let cancelled = false;
    let rafId = 0;
    let metadataAudioStarted = false;

    const computeClipTiming = () => {
      const hasDuration = Boolean(vid.duration && Number.isFinite(vid.duration) && vid.duration > 0);
      if (videoMode === 'spliced') {
        const clipSpan = Math.max(0.5, safeEndSec - safeStartSec);
        const offsetFromEnd = safeTriggerFromEnd > 0 ? safeTriggerFromEnd : 0.04;
        const target = Math.max(safeStartSec + 0.15, safeEndSec - offsetFromEnd);
        return {
          durationSec: clipSpan,
          explosionOffsetSec: Math.max(0.3, target - safeStartSec),
          targetVideoTimeSec: target,
          hardEndVideoTimeSec: safeEndSec,
        };
      }
      const dur = hasDuration ? vid.duration : 6.0;
      const offsetFromEnd = safeTriggerFromEnd > 0 ? safeTriggerFromEnd : 0.04;
      const target = hasDuration
        ? Math.max(0.15, dur - offsetFromEnd)
        : Number.POSITIVE_INFINITY;
      return {
        durationSec: dur,
        explosionOffsetSec: Number.isFinite(target) ? target : Math.max(1.2, dur - offsetFromEnd),
        targetVideoTimeSec: target,
        hardEndVideoTimeSec: hasDuration ? dur : Number.POSITIVE_INFINITY,
      };
    };

    const ensureAudioSynced = () => {
      if (cancelled || metadataAudioStarted || !shouldMuteForSynthReplacement) return;
      metadataAudioStarted = true;
      const timing = computeClipTiming();
      startReplacementAudio(timing.durationSec, timing.explosionOffsetSec);
    };

    const startPlayback = async () => {
      if (cancelled) return;
      if (videoMode === 'spliced') {
        try {
          vid.currentTime = safeStartSec;
        } catch {
          // Will seek again on loadedmetadata
        }
      } else {
        try {
          vid.currentTime = 0;
        } catch {
          // ignore
        }
      }

      // Default playOriginalVideoAudio = TRUE => muted={false}, volume=1.0
      const muteVideo = shouldMuteForSynthReplacement || soundEngine.isMuted();
      vid.muted = muteVideo;
      vid.volume = shouldMuteForSynthReplacement ? 0 : 1.0;

      try {
        await vid.play();
        if (vid.readyState >= 1) {
          ensureAudioSynced();
        }
      } catch {
        if (cancelled) return;
        vid.muted = true;
        if (!shouldMuteForSynthReplacement) {
          setAutoplayMuted(true);
        }
        try {
          await vid.play();
          if (vid.readyState >= 1) {
            ensureAudioSynced();
          }
        } catch {
          // Cleanly fallback if autoplay completely blocked
        }
      }
    };

    const handleLoadedMetadata = () => {
      if (cancelled) return;
      if (videoMode === 'spliced') {
        const clampedStart =
          vid.duration && Number.isFinite(vid.duration)
            ? Math.min(safeStartSec, Math.max(0, vid.duration - 0.3))
            : safeStartSec;
        try {
          vid.currentTime = clampedStart;
        } catch {
          // ignore
        }
      }
      ensureAudioSynced();
    };

    const checkExplosionBoundary = () => {
      if (cancelled || explosionTriggeredRef.current) return;
      const timing = computeClipTiming();
      const cur = vid.currentTime;
      if (
        (Number.isFinite(timing.targetVideoTimeSec) && cur >= timing.targetVideoTimeSec) ||
        (videoMode === 'spliced' && cur >= timing.hardEndVideoTimeSec)
      ) {
        triggerExplosionFlashToReward(false);
      }
    };

    const pollRaf = () => {
      if (cancelled || explosionTriggeredRef.current) return;
      checkExplosionBoundary();
      if (!explosionTriggeredRef.current) {
        rafId = window.requestAnimationFrame(pollRaf);
      }
    };

    const handleEnded = () => {
      if (cancelled) return;
      triggerExplosionFlashToReward(true);
    };

    const fallbackAudioTimer = window.setTimeout(() => {
      if (!cancelled && !metadataAudioStarted) {
        ensureAudioSynced();
      }
    }, 160);

    vid.addEventListener('loadedmetadata', handleLoadedMetadata);
    vid.addEventListener('timeupdate', checkExplosionBoundary);
    vid.addEventListener('ended', handleEnded);
    rafId = window.requestAnimationFrame(pollRaf);

    void startPlayback();

    return () => {
      cancelled = true;
      window.clearTimeout(fallbackAudioTimer);
      window.cancelAnimationFrame(rafId);
      window.cancelAnimationFrame(bloomRafRef.current);
      vid.removeEventListener('loadedmetadata', handleLoadedMetadata);
      vid.removeEventListener('timeupdate', checkExplosionBoundary);
      vid.removeEventListener('ended', handleEnded);
      stopReplacementAudio(0.15);
      try {
        vid.pause();
      } catch {
        // ignore
      }
    };
  }, [
    open,
    videoMode,
    activeVideoSrc,
    safeStartSec,
    safeEndSec,
    safeTriggerFromEnd,
    shouldMuteForSynthReplacement,
    startReplacementAudio,
    stopReplacementAudio,
    triggerExplosionFlashToReward,
  ]);

  // Direct HTML5 2-Canvas Egg Extractor (used only in fallback_canvas mode when no video clip is set)
  useEffect(() => {
    if (!open || videoMode !== 'fallback_canvas' || !capsulePodDataUrl) {
      setEggReady(false);
      return;
    }

    let cancelled = false;
    setEggReady(false);
    const img = new Image();
    if (/^https?:/i.test(capsulePodDataUrl)) {
      img.crossOrigin = 'anonymous';
    }

    img.onload = () => {
      if (cancelled) return;
      const iw = img.naturalWidth || img.width || 1280;
      const ih = img.naturalHeight || img.height || 720;

      const sx = iw * 0.36;
      const sy = ih * 0.36;
      const sw = iw * 0.28;
      const sh = ih * 0.57;

      if (sw <= 1 || sh <= 1) {
        setEggReady(false);
        return;
      }

      const displayW = Math.max(220, Math.min(340, Math.round(sw)));
      const displayH = Math.max(280, Math.round((sh / sw) * displayW));
      const srcTopH = sh * 0.53;
      const srcBotH = Math.max(1, sh - srcTopH);
      const dstTopH = Math.round(displayH * 0.53);
      const dstBotH = Math.max(1, displayH - dstTopH);

      const topCanvas = topHalfCanvasRef.current;
      const botCanvas = bottomHalfCanvasRef.current;
      if (!topCanvas || !botCanvas) return;

      topCanvas.width = displayW;
      topCanvas.height = dstTopH;
      const topCtx = topCanvas.getContext('2d');

      botCanvas.width = displayW;
      botCanvas.height = dstBotH;
      const botCtx = botCanvas.getContext('2d');

      if (!topCtx || !botCtx) return;

      topCtx.clearRect(0, 0, displayW, dstTopH);
      topCtx.imageSmoothingEnabled = true;
      topCtx.imageSmoothingQuality = 'high';
      topCtx.drawImage(img, sx, sy, sw, srcTopH, 0, 0, displayW, dstTopH);

      botCtx.clearRect(0, 0, displayW, dstBotH);
      botCtx.imageSmoothingEnabled = true;
      botCtx.imageSmoothingQuality = 'high';
      botCtx.drawImage(img, sx, sy + srcTopH, sw, srcBotH, 0, 0, displayW, dstBotH);

      setEggReady(true);
    };

    img.onerror = () => {
      if (!cancelled) setEggReady(false);
    };

    img.src = capsulePodDataUrl;
    return () => {
      cancelled = true;
    };
  }, [open, videoMode, capsulePodDataUrl]);

  // Canvas fallback animation loop (only runs when no video clip is set)
  useEffect(() => {
    if (!open || videoMode !== 'fallback_canvas') {
      if (!open) {
        setPhase('twisting');
        setBloomActive(false);
        stopReplacementAudio(0.1);
      }
      return;
    }
    explosionTriggeredRef.current = false;
    skipRequestedRef.current = false;
    setPhase('twisting');

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const audioCleanupNodes: Array<{ stop: () => void }> = [];
    let openAudioTimer = 0;

    if (!soundEngine.isMuted()) {
      soundEngine.playSonarPing();
      const audioCtx = soundEngine.getUnlockedContext();
      if (audioCtx) {
        const vol = Math.max(0.05, soundEngine.getVolume());
        const now = audioCtx.currentTime;

        const humGain = audioCtx.createGain();
        humGain.gain.setValueAtTime(0.0001, now);
        humGain.gain.exponentialRampToValueAtTime(0.24 * vol, now + 0.35);
        humGain.gain.exponentialRampToValueAtTime(0.32 * vol, now + 2.35);
        humGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.65);
        humGain.connect(audioCtx.destination);

        const subHum = audioCtx.createOscillator();
        subHum.type = 'sine';
        subHum.frequency.setValueAtTime(58, now);
        subHum.frequency.exponentialRampToValueAtTime(116, now + SPLIT_TIME_SEC);

        const twistHarmonic = audioCtx.createOscillator();
        twistHarmonic.type = 'triangle';
        twistHarmonic.frequency.setValueAtTime(116, now);
        twistHarmonic.frequency.exponentialRampToValueAtTime(232, now + SPLIT_TIME_SEC);

        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(360, now);
        filter.frequency.exponentialRampToValueAtTime(1400, now + SPLIT_TIME_SEC);

        subHum.connect(filter);
        twistHarmonic.connect(filter);
        filter.connect(humGain);
        subHum.start(now);
        twistHarmonic.start(now);
        subHum.stop(now + 2.7);
        twistHarmonic.stop(now + 2.7);
        audioCleanupNodes.push(subHum, twistHarmonic);

        openAudioTimer = window.setTimeout(() => {
          if (soundEngine.isMuted()) return;
          soundEngine.playCapsuleCelebrationBlast();
          soundEngine.playCapsuleChime();
        }, SPLIT_TIME_SEC * 1000);
      }
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const risingParticles: RisingParticle[] = Array.from({ length: 84 }, (_, idx) => ({
      x: (Math.random() - 0.5) * Math.min(window.innerWidth * 0.85, 680),
      y: (Math.random() - 0.5) * window.innerHeight * 0.85,
      vy: -1.0 - Math.random() * 1.9,
      size: 1.5 + Math.random() * 3.5,
      alpha: 0.4 + Math.random() * 0.6,
      isGold: idx % 4 === 0,
      phase: Math.random() * Math.PI * 2,
    }));

    const burstParticles: BurstParticle[] = Array.from({ length: 130 }, (_, idx) => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4.5 + Math.random() * 17;
      return {
        x: 0,
        y: 0,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2.2 + Math.random() * 5.0,
        alpha: 0.96,
        isGold: idx % 5 === 0,
      };
    });

    const sonarRings: SonarRing[] = [
      { radius: 40, maxRadius: 420, isGold: false },
      { radius: 165, maxRadius: 420, isGold: true },
      { radius: 295, maxRadius: 420, isGold: false },
    ];

    const startTime = performance.now();
    let rafId = 0;
    let switchedToOpen = false;
    let switchedToRevealed = false;

    const renderFrame = (now: number) => {
      const elapsed = skipRequestedRef.current
        ? REVEAL_HOLD_SEC * 1000 + 200
        : now - startTime;
      const tSec = elapsed / 1000;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w / 2;
      const cy = h / 2;
      const maxRing = Math.min(w, h) * 0.48;

      if (tSec >= SPLIT_TIME_SEC && !switchedToOpen) {
        switchedToOpen = true;
        setPhase('opening');
      }
      if (tSec >= REVEAL_HOLD_SEC && !switchedToRevealed) {
        switchedToRevealed = true;
        explosionTriggeredRef.current = true;
        setPhase('revealed');
        return;
      }

      ctx.fillStyle = '#020b12';
      ctx.fillRect(0, 0, w, h);

      const oceanGlow = ctx.createRadialGradient(cx, cy, 18, cx, cy, Math.max(w, h) * 0.56);
      oceanGlow.addColorStop(
        0,
        tSec >= SPLIT_TIME_SEC ? 'rgba(92, 225, 230, 0.34)' : 'rgba(14, 116, 144, 0.25)'
      );
      oceanGlow.addColorStop(0.45, 'rgba(6, 40, 68, 0.22)');
      oceanGlow.addColorStop(1, 'rgba(2, 11, 18, 0)');
      ctx.fillStyle = oceanGlow;
      ctx.fillRect(0, 0, w, h);

      const pPre = Math.min(1, tSec / SPLIT_TIME_SEC);
      sonarRings.forEach((ring) => {
        ring.maxRadius = maxRing * 1.05;
        ring.radius += 1.9 + pPre * 3.0;
        if (ring.radius > ring.maxRadius) {
          ring.radius = 40;
          ring.isGold = !ring.isGold;
        }
        const frac = ring.radius / ring.maxRadius;
        const alpha = (1 - frac) * (0.42 + pPre * 0.35);
        ctx.beginPath();
        ctx.arc(cx, cy, ring.radius, 0, Math.PI * 2);
        ctx.strokeStyle = ring.isGold
          ? `rgba(251, 191, 36, ${alpha})`
          : `rgba(92, 225, 230, ${alpha})`;
        ctx.lineWidth = 2.0 + (1 - frac) * 2.2;
        ctx.shadowColor = ring.isGold ? '#FBBF24' : '#5CE1E6';
        ctx.shadowBlur = 14;
        ctx.stroke();
        ctx.shadowBlur = 0;
      });

      risingParticles.forEach((p) => {
        p.y += p.vy * (1 + pPre * 2.0);
        p.x += Math.sin(tSec * 2.6 + p.phase) * 0.45;
        if (p.y < -h * 0.52) {
          p.y = h * 0.48;
          p.x = (Math.random() - 0.5) * Math.min(w * 0.85, 680);
        }
        ctx.beginPath();
        ctx.arc(cx + p.x, cy + p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.isGold
          ? `rgba(253, 224, 71, ${p.alpha})`
          : `rgba(92, 225, 230, ${p.alpha})`;
        ctx.shadowColor = p.isGold ? '#FBBF24' : '#5CE1E6';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      if (tSec < SPLIT_TIME_SEC) {
        const vibIntensity = 1.2 + Math.pow(pPre, 1.5) * 4.8;
        const vx = Math.sin(tSec * 58) * vibIntensity;
        const vy = Math.cos(tSec * 47) * vibIntensity * 0.7;
        const microTilt = Math.sin(tSec * 36) * (0.8 + pPre * 2.0);
        const pulseScale = 1 + Math.sin(tSec * 12) * 0.025 * (0.4 + pPre);
        const sharedTx = `translate3d(${vx.toFixed(2)}px, ${vy.toFixed(2)}px, 0) rotate(${microTilt.toFixed(2)}deg) scale(${pulseScale.toFixed(3)})`;

        [topHalfCanvasRef.current, fallbackTopRef.current].forEach((el) => {
          if (el) {
            el.style.opacity = '1';
            el.style.transform = sharedTx;
          }
        });
        [bottomHalfCanvasRef.current, fallbackBottomRef.current].forEach((el) => {
          if (el) {
            el.style.opacity = '1';
            el.style.transform = sharedTx;
          }
        });
        if (flashOverlayRef.current) {
          flashOverlayRef.current.style.opacity = '0';
        }
      } else {
        const postSec = tSec - SPLIT_TIME_SEC;
        const splitFrac = Math.min(1, postSec / 0.35);
        const eased = 1 - Math.pow(1 - splitFrac, 3);
        const halfFade = Math.max(0, 1 - Math.max(0, postSec - 0.42) / 0.48);

        const topRot = (-18 * eased).toFixed(2);
        const topY = (-42 * eased).toFixed(2);
        const botRot = (18 * eased).toFixed(2);
        const botY = (42 * eased).toFixed(2);

        [topHalfCanvasRef.current, fallbackTopRef.current].forEach((el) => {
          if (el) {
            el.style.opacity = halfFade.toFixed(3);
            el.style.transform = `translate3d(0, ${topY}px, 0) rotate(${topRot}deg)`;
          }
        });
        [bottomHalfCanvasRef.current, fallbackBottomRef.current].forEach((el) => {
          if (el) {
            el.style.opacity = halfFade.toFixed(3);
            el.style.transform = `translate3d(0, ${botY}px, 0) rotate(${botRot}deg)`;
          }
        });

        if (flashOverlayRef.current) {
          const bloomAlpha =
            postSec < 0.08
              ? (postSec / 0.08) * 0.92
              : Math.max(0, 0.92 * Math.pow(1 - Math.min(1, (postSec - 0.08) / 0.65), 1.7));
          flashOverlayRef.current.style.opacity = bloomAlpha.toFixed(3);
        }

        const pPost = Math.min(1, postSec / 0.85);
        burstParticles.forEach((bp) => {
          bp.x += bp.vx * (1.05 + (1 - pPost) * 0.9);
          bp.y += bp.vy * (1.05 + (1 - pPost) * 0.9);
          const bpAlpha = Math.max(0, 1 - pPost * 0.92);
          ctx.beginPath();
          ctx.arc(cx + bp.x, cy + bp.y, bp.size * (1 - pPost * 0.4), 0, Math.PI * 2);
          ctx.fillStyle = bp.isGold
            ? `rgba(253, 224, 71, ${bpAlpha})`
            : `rgba(103, 232, 249, ${bpAlpha})`;
          ctx.shadowColor = bp.isGold ? '#FBBF24' : '#5CE1E6';
          ctx.shadowBlur = 12;
          ctx.fill();
          ctx.shadowBlur = 0;
        });
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.clearTimeout(openAudioTimer);
      audioCleanupNodes.forEach((node) => {
        try {
          node.stop();
        } catch {
          // Ignore already stopped oscillator
        }
      });
    };
  }, [open, videoMode, stopReplacementAudio]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[82] bg-[#020b12] overflow-hidden select-none"
      role="dialog"
      aria-modal="true"
      aria-label={phase === 'revealed' ? 'You Earned a Reward!' : 'Decrypting Resonance Capsule'}
    >
      {/* Preload reward card <img> invisibly while capsule animation/video plays */}
      {primaryCard?.dataUrl && phase !== 'revealed' && (
        <img
          src={primaryCard.dataUrl}
          alt=""
          aria-hidden="true"
          decoding="sync"
          className="pointer-events-none fixed left-0 top-0 h-px w-px opacity-0"
        />
      )}

      {customDreamChimeAudioUrl && (
        <audio
          ref={customAudioRef}
          src={customDreamChimeAudioUrl}
          preload="auto"
          className="hidden"
        />
      )}

      {phase === 'revealed' ? (
        /* Strict 3-Row Non-Overlapping Revealed Screen: Top Heading -> Center Full Card -> Bottom Button */
        <div className="relative z-20 flex h-screen w-screen flex-col items-center justify-between bg-slate-950/95 px-6 py-6 backdrop-blur-xl">
          {/* Full-modal golden-cyan light burst overlay (flashes opacity-90 -> fades to opacity-0 over 400ms) */}
          <div
            aria-hidden="true"
            className={`pointer-events-none fixed inset-0 z-[105] bg-gradient-to-tr from-cyan-300 via-white to-amber-200 transition-opacity duration-[400ms] ease-out ${revealFlashOpacity}`}
          />

          <div className="mb-4 shrink-0 text-center">
            <h2
              className="font-display text-2xl font-extrabold tracking-[0.06em] text-transparent bg-clip-text bg-gradient-to-r from-[#5CE1E6] via-amber-200 to-[#5CE1E6] sm:text-4xl"
              style={{
                filter: 'drop-shadow(0 0 20px rgba(92,225,230,0.65))',
              }}
            >
              You Earned a Reward!
            </h2>
          </div>

          <div className="reward-entering flex min-h-0 w-full flex-1 items-center justify-center">
            {primaryCard?.dataUrl ? (
              <img
                src={primaryCard.dataUrl}
                alt={primaryCard.title || 'Resonance Capsule Reward'}
                className={`max-h-[66vh] max-w-[88vw] w-auto h-auto rounded-lg object-contain shadow-2xl transition-transform duration-500 ease-out ${rewardImgScale}`}
              />
            ) : (
              <div
                className={`flex flex-col items-center justify-center gap-3 px-6 text-center transition-transform duration-500 ease-out ${rewardImgScale}`}
              >
                <Sparkles className="h-12 w-12 text-amber-300" />
                <p className="font-display text-2xl font-bold text-white">
                  {primaryCard?.title || 'Reward Ready for Resonance Ledger'}
                </p>
              </div>
            )}
          </div>

          <div className="mt-4 flex shrink-0 items-center justify-center">
            <button
              type="button"
              onClick={() => {
                playUiClick();
                stopReplacementAudio(0.25);
                onCompleteRef.current();
              }}
              className="inline-flex min-h-[50px] items-center justify-center rounded-xl border-2 border-[#5CE1E6]/85 bg-cyan-500/25 px-8 py-3 font-display text-sm font-bold tracking-wider text-white shadow-[0_0_28px_rgba(92,225,230,0.45)] transition-all hover:bg-cyan-500/35 sm:text-base"
            >
              Add to Resonance Ledger
            </button>
          </div>
        </div>
      ) : videoMode !== 'fallback_canvas' && activeVideoSrc ? (
        /* Real Canva .mp4 Video Player + Seamless Top-Text Gradient Mask + Glowing Cyan Header */
        <div className="relative flex h-full w-full flex-col items-center justify-center px-4 sm:px-8">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(56,189,248,0.14),rgba(2,11,18,0.98)_70%)]" />

          {autoplayMuted && (
            <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-30">
              <button
                type="button"
                onClick={() => {
                  setAutoplayMuted(false);
                  if (shouldMuteForSynthReplacement) {
                    if (customDreamChimeAudioUrl && customAudioRef.current) {
                      customAudioRef.current.volume = Math.max(
                        0.2,
                        soundEngine.getVolume() || 0.9
                      );
                      void customAudioRef.current.play();
                    } else {
                      soundEngine.getUnlockedContext();
                      audioStartedRef.current = false;
                      const dur =
                        clipVideoRef.current?.duration &&
                        Number.isFinite(clipVideoRef.current.duration)
                          ? clipVideoRef.current.duration
                          : 6;
                      startReplacementAudio(
                        dur,
                        Math.max(0.8, dur - (safeTriggerFromEnd > 0 ? safeTriggerFromEnd : 0.45))
                      );
                    }
                  } else if (clipVideoRef.current) {
                    clipVideoRef.current.muted = false;
                    clipVideoRef.current.volume = 1.0;
                  }
                }}
                className="flex items-center gap-1.5 rounded-lg border border-amber-400/60 bg-[#020b12]/90 px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-amber-200 backdrop-blur-md"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Tap for Sound</span>
              </button>
            </div>
          )}

          <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-30">
            <button
              type="button"
              onClick={() => {
                playUiClick();
                skipRequestedRef.current = true;
                triggerExplosionFlashToReward(true);
              }}
              className="flex items-center gap-1.5 rounded-lg border border-[#5CE1E6]/45 bg-[#020b12]/85 px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-[#5CE1E6] backdrop-blur-md transition-all hover:bg-slate-900"
            >
              <span>Skip</span>
              <FastForward className="h-3.5 w-3.5" />
            </button>
          </div>

          <div
            className={`relative z-20 aspect-video w-full max-w-5xl max-h-[82vh] overflow-hidden rounded-2xl border border-[#5CE1E6]/45 bg-[#020b12] shadow-[0_0_60px_rgba(56,189,248,0.28)] ${
              bloomActive ? 'capsule-exiting' : ''
            }`}
          >
            <video
              ref={clipVideoRef}
              src={activeVideoSrc}
              muted={!useOriginalVideoAudio}
              playsInline
              autoPlay
              preload="auto"
              className="h-full w-full bg-[#020b12] object-contain"
            />
            {/* Seamless Top-Text Gradient Mask + Crisp Glowing Cyan Header */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-center px-6 pb-4 text-center"
              style={{
                height: `${safeTopMaskPct}%`,
                background:
                  'linear-gradient(to bottom, #020b12 0%, #020b12 82%, rgba(2,11,18,0) 100%)',
              }}
            >
              <h2
                className="font-display text-lg font-extrabold tracking-[0.06em] text-cyan-200 sm:text-3xl md:text-4xl"
                style={{
                  textShadow:
                    '0 0 24px rgba(56, 189, 248, 0.88), 0 0 10px rgba(255, 255, 255, 0.5)',
                }}
              >
                {resolvedHeaderText}
              </h2>
            </div>
          </div>
        </div>
      ) : (
        /* Fallback Canvas Egg Animation (only shown when no video clip is set) */
        <div className="relative h-full w-full">
          <canvas ref={canvasRef} className="block h-full w-full" />

          <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-30">
            <button
              type="button"
              onClick={() => {
                playUiClick();
                skipRequestedRef.current = true;
                soundEngine.playCapsuleChime();
                setPhase('revealed');
              }}
              className="flex items-center gap-1.5 rounded-lg border border-[#5CE1E6]/45 bg-[#020b12]/85 px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-[#5CE1E6] backdrop-blur-md transition-all hover:bg-slate-900"
            >
              <span>Skip</span>
              <FastForward className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-4">
            <div
              className={`relative flex flex-col items-center justify-center ${
                bloomActive ? 'capsule-exiting' : ''
              }`}
            >
              <div className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 animate-pulse rounded-full border border-[#5CE1E6]/45 shadow-[0_0_60px_rgba(92,225,230,0.45)]" />

              <div
                className={
                  eggReady
                    ? 'relative flex flex-col items-center drop-shadow-[0_0_28px_rgba(92,225,230,0.65)]'
                    : 'hidden'
                }
              >
                <canvas
                  ref={topHalfCanvasRef}
                  aria-label="Resonance Capsule Upper Half"
                  className="block h-auto w-[220px] origin-center will-change-transform sm:w-[270px]"
                />
                <canvas
                  ref={bottomHalfCanvasRef}
                  aria-label="Resonance Capsule Lower Half"
                  className="block -mt-[1px] h-auto w-[220px] origin-center will-change-transform sm:w-[270px]"
                />
              </div>

              {!eggReady && (
                <div className="relative flex flex-col items-center">
                  <div
                    ref={fallbackTopRef}
                    className="relative will-change-transform"
                    style={{ clipPath: 'inset(0 0 47% 0)' }}
                  >
                    <FallbackCapsuleSvg />
                  </div>
                  <div
                    ref={fallbackBottomRef}
                    className="absolute inset-0 flex items-center justify-center will-change-transform"
                    style={{ clipPath: 'inset(53% 0 0 0)' }}
                  >
                    <FallbackCapsuleSvg />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div
            ref={flashOverlayRef}
            style={{
              opacity: 0,
              background:
                'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.96) 0%, rgba(103,232,249,0.85) 35%, rgba(92,225,230,0.62) 62%, rgba(2,11,18,0) 100%)',
            }}
            className="pointer-events-none absolute inset-0 z-30"
          />
        </div>
      )}

      {/* 550ms Cyan Resonance Explosion Overlay: radial #ffffff -> #38bdf8 -> transparent shockwave + 36 cyan particles */}
      <div
        className="pointer-events-none fixed inset-0 z-[95]"
        style={{ display: bloomActive ? 'block' : 'none' }}
      >
        <div
          ref={bloomTransitionRef}
          style={{
            opacity: 0,
            background:
              'radial-gradient(circle at 50% 50%, #ffffff 0%, #38bdf8 34%, rgba(56,189,248,0.28) 65%, transparent 88%)',
          }}
          className="absolute inset-0"
        />
        <canvas ref={explosionCanvasRef} className="absolute inset-0 block h-full w-full" />
      </div>
    </div>
  );
};
