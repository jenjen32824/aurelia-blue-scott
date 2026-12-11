import React, { useEffect, useRef, useState } from 'react';
import { Check, Loader2, Square, Volume2, X } from 'lucide-react';
import { useBlueVoice } from '../context/BlueVoiceContext';
import {
  getLatestTtsStatus,
  subscribeLatestTtsStatus,
  type LiveTtsStatusInfo,
} from '../lib/activeBlueVoiceStore';
import { soundEngine } from '../lib/soundEngine';
import {
  getCachedVoicePreviewNames,
  previewBlueVoiceOption,
  stopBlueVoice,
} from '../services/blueVoice';
import {
  GEMINI_MALE_VOICES,
  getVoiceDisplayLabel,
  type GeminiVoiceName,
  type GeminiVoiceOption,
  type VoiceSpeedPreset,
} from '../types/horizon';

export interface TtsDiagnosticInfo {
  ok: boolean;
  label: string;
  updatedAt: string;
}

interface VocalSynthModalProps {
  open: boolean;
  sanctumMode: boolean;
  selectedVoice: GeminiVoiceName;
  selectedVoiceSpeed: VoiceSpeedPreset;
  onClose: () => void;
  onLockVoice: (voice: GeminiVoiceName) => Promise<void>;
  onChangeVoiceSpeed: (speed: VoiceSpeedPreset) => Promise<void>;
  onTtsDiagnostic: (info: TtsDiagnosticInfo) => void;
}

export const VocalSynthModal: React.FC<VocalSynthModalProps> = ({
  open,
  sanctumMode,
  selectedVoice,
  selectedVoiceSpeed,
  onClose,
  onLockVoice,
  onChangeVoiceSpeed,
  onTtsDiagnostic,
}) => {
  void selectedVoice;
  void selectedVoiceSpeed;
  void onChangeVoiceSpeed;
  const { selectedBlueVoice, activeGeminiVoice, setSelectedBlueVoice } = useBlueVoice();
  const [loadingVoice, setLoadingVoice] = useState<GeminiVoiceName | null>(null);
  const [playingVoice, setPlayingVoice] = useState<GeminiVoiceName | null>(null);
  const [lockingVoice, setLockingVoice] = useState<GeminiVoiceName | null>(null);
  const [cachedSet, setCachedSet] = useState<Set<GeminiVoiceName>>(new Set());
  const [liveStatus, setLiveStatus] = useState<LiveTtsStatusInfo | null>(() => getLatestTtsStatus());

  const previewRunIdRef = useRef(0);
  const modalOpenRef = useRef(open);
  modalOpenRef.current = open;

  // Load cached voice badges when Blue's Voice modal opens (never burn background TTS quota)
  useEffect(() => {
    if (!open) {
      previewRunIdRef.current += 1;
      setLoadingVoice(null);
      setPlayingVoice(null);
      return;
    }

    setLiveStatus(getLatestTtsStatus());
    const unsubStatus = subscribeLatestTtsStatus((next) => setLiveStatus(next));

    let cancelled = false;
    void getCachedVoicePreviewNames().then((cachedNames) => {
      if (!cancelled) {
        setCachedSet(new Set(cachedNames));
      }
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        previewRunIdRef.current += 1;
        stopBlueVoice();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      cancelled = true;
      unsubStatus();
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleHearVoice = async (voice: GeminiVoiceOption) => {
    if (playingVoice === voice.name || loadingVoice === voice.name) {
      previewRunIdRef.current += 1;
      stopBlueVoice();
      setPlayingVoice(null);
      setLoadingVoice(null);
      return;
    }

    const runId = ++previewRunIdRef.current;
    await soundEngine.resumeAudioContext();
    soundEngine.playUiClick();
    stopBlueVoice();

    setPlayingVoice(null);
    setLoadingVoice(voice.name);

    await previewBlueVoiceOption(voice.name, voice.testLine, {
      isCancelled: () => !modalOpenRef.current || previewRunIdRef.current !== runId,
      duckTransmissionSfx: false,
      onLoaded: ({ fromCache, modelUsed, voiceUsed }) => {
        if (!modalOpenRef.current || previewRunIdRef.current !== runId) return;
        setLoadingVoice((cur) => (cur === voice.name ? null : cur));
        setPlayingVoice(voice.name);
        setCachedSet((prev) => {
          if (prev.has(voice.name)) return prev;
          const next = new Set(prev);
          next.add(voice.name);
          return next;
        });
        onTtsDiagnostic({
          ok: true,
          label: `✅ Studio Audio Active: ${modelUsed} — ${getVoiceDisplayLabel(voiceUsed)} (${voiceUsed})${fromCache ? ' [Cached]' : ''}`,
          updatedAt: new Date().toLocaleTimeString(),
        });
      },
      onError: (errorMessage) => {
        if (previewRunIdRef.current !== runId) return;
        setLoadingVoice((cur) => (cur === voice.name ? null : cur));
        setPlayingVoice((cur) => (cur === voice.name ? null : cur));
        onTtsDiagnostic({
          ok: false,
          label: errorMessage,
          updatedAt: new Date().toLocaleTimeString(),
        });
      },
    });

    if (previewRunIdRef.current === runId) {
      setLoadingVoice((cur) => (cur === voice.name ? null : cur));
      setPlayingVoice((cur) => (cur === voice.name ? null : cur));
    }
  };

  const handleUseVoice = async (voice: GeminiVoiceName) => {
    await soundEngine.resumeAudioContext();
    soundEngine.playScannerSweep();
    setLockingVoice(voice);
    try {
      await setSelectedBlueVoice(voice);
      await onLockVoice(voice);
    } finally {
      setLockingVoice(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="blues-voice-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          previewRunIdRef.current += 1;
          stopBlueVoice();
          onClose();
        }
      }}
    >
      <div
        className={`flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border shadow-2xl ${
          sanctumMode
            ? 'border-emerald-400/40 bg-[#09171b]'
            : 'border-cyan-400/35 bg-[#0b1325]'
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-6 py-5">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/50 bg-cyan-500/15 text-cyan-300">
              <Volume2 className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="blues-voice-title"
                className="font-display text-lg font-bold tracking-wider text-slate-50 sm:text-xl"
              >
                Blue&apos;s Voice
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-300 sm:text-sm">
                Listen to the voice options below and pick the voice you like best for Blue.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              previewRunIdRef.current += 1;
              stopBlueVoice();
              onClose();
            }}
            aria-label="Close Blue's Voice"
            className="flex min-h-[42px] min-w-[42px] shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-900/80 text-slate-300 hover:border-cyan-400/50 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Clean 1.0x Audio Rate + Live Diagnostic Status */}
        <div className="border-b border-slate-800 bg-slate-950/65 px-6 py-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-cyan-200">
              Voice Profiles (Blue 1 – Blue 12)
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              Clean 1.0x Studio Audio (Gemini 3.8 TTS)
            </span>
          </div>
          <div
            aria-live="polite"
            className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-1.5 font-mono text-[11px] ${
              liveStatus === null
                ? 'border-slate-800 bg-slate-900/75 text-slate-300'
                : liveStatus.ok
                ? 'border-emerald-400/45 bg-emerald-950/30 text-emerald-200'
                : 'border-rose-400/50 bg-rose-950/35 text-rose-200'
            }`}
          >
            <span className="truncate">
              {liveStatus
                ? liveStatus.label
                : `Ready: gemini-3.8-flash-tts — ${selectedBlueVoice} (${activeGeminiVoice})`}
            </span>
            {liveStatus && (
              <span className="shrink-0 text-[10px] opacity-75">{liveStatus.updatedAt}</span>
            )}
          </div>
        </div>

        {/* Blue 1..Blue 12 Voices List */}
        <div className="flex-1 space-y-2.5 overflow-y-auto p-5 sm:p-6">
          {GEMINI_MALE_VOICES.map((voice, idx) => {
            const isActive = activeGeminiVoice === voice.name;
            const isLoading = loadingVoice === voice.name;
            const isPlaying = playingVoice === voice.name;
            const isLocking = lockingVoice === voice.name;
            const isCached = cachedSet.has(voice.name);

            return (
              <div
                key={voice.name}
                className={`flex flex-col justify-between gap-3 rounded-xl border p-4 transition-colors sm:flex-row sm:items-center ${
                  isActive
                    ? 'border-cyan-400/70 bg-cyan-500/12'
                    : 'border-slate-800 bg-slate-900/75 hover:border-slate-700'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span className="font-display text-base font-bold tracking-wide text-slate-50">
                      {voice.displayName}
                    </span>
                    {voice.isDefault && (
                      <span className="rounded border border-cyan-400/40 bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-200">
                        Default
                      </span>
                    )}
                    {isActive && (
                      <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                        · Active Voice
                      </span>
                    )}
                    {isCached && !isActive && (
                      <span className="font-mono text-[10px] text-teal-300/80">· Ready</span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-300 sm:pl-7">{voice.description}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleHearVoice(voice)}
                    className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border px-3.5 py-2 font-mono text-xs font-semibold tracking-wider transition-colors whitespace-nowrap ${
                      isPlaying
                        ? 'border-amber-300/80 bg-amber-500/20 text-amber-100'
                        : isLoading
                        ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200'
                        : 'border-slate-600 bg-slate-800/80 text-slate-100 hover:border-cyan-400/60 hover:text-cyan-100'
                    }`}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-300" />
                        <span>Loading...</span>
                      </>
                    ) : isPlaying ? (
                      <>
                        <Square className="h-3 w-3 fill-current" />
                        <span>Stop</span>
                      </>
                    ) : (
                      <span>▶ Preview</span>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={isActive || isLocking}
                    onClick={() => void handleUseVoice(voice.name)}
                    className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border px-3.5 py-2 font-mono text-xs font-bold tracking-wider transition-colors whitespace-nowrap ${
                      isActive
                        ? 'border-cyan-400/60 bg-cyan-500/25 text-cyan-100 cursor-default'
                        : 'border-teal-400/60 bg-teal-500/20 text-teal-100 hover:bg-teal-500/30 disabled:opacity-60'
                    }`}
                  >
                    {isActive ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-cyan-300" />
                        <span>Locked</span>
                      </>
                    ) : (
                      <span>{isLocking ? 'Saving...' : 'Select / Lock'}</span>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-4 border-t border-slate-800 bg-slate-950/80 px-6 py-3.5">
          <span className="font-mono text-xs text-slate-400">
            Current Voice:{' '}
            <strong className="text-cyan-300">{selectedBlueVoice}</strong>
          </span>
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              previewRunIdRef.current += 1;
              stopBlueVoice();
              onClose();
            }}
            className="min-h-[40px] rounded-lg border border-slate-700 bg-slate-900 px-4 text-xs font-semibold uppercase tracking-wider text-slate-200 hover:border-cyan-400/50"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
