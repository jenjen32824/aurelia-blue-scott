import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Droplets,
  HelpCircle,
  Mic,
  MicOff,
  Moon,
  Pill,
  Play,
  Radio,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Sun,
  Timer,
  Volume2,
  X,
} from 'lucide-react';
import {
  getQuotaSaverVaultMode,
  type BlueVoiceVaultCategory,
  type RoutineStepKey,
} from '../data/blueVoiceVault';
import {
  ROUTINE_BEAT_META,
  SHOWER_COPILOT_PHASES,
  STAGE0_COPILOT_SCRIPTS,
  STAGE2_CLUSTER_QUICK_COMMS,
  TARGET_ROUTINE_LABELS,
} from '../data/routineCommsBeats';
import { logChronometerCalibration } from '../lib/execTelemetryStore';
import { SCAFFOLDING_STAGE_META } from '../lib/curriculumGoals';
import { PROTOCOLS, ZONE_TELEMETRY_WEIGHTS, getSmartTimeRecommendation } from '../lib/protocols';
import { soundEngine } from '../lib/soundEngine';
import {
  formatCalmWindowSummary,
  getRushGateKeyForStep,
  resolveTargetRoutineForProtocol,
  saveDailySyncContext,
  SILENT_RUSH_MIN_SECONDS,
} from '../services/aureliaCanonEngine';
import {
  playAirlockLaunch,
  playBioScannerAlarm,
  playNightlyPowerDown,
  playSonarPing as playCanonSonarPing,
  playStepScanComplete,
} from '../services/shipSfx';
import type { HorizonShipState, ProtocolId, TargetRoutineId, ZoneKey } from '../types/horizon';
import type { BlueVaultSpeakRequest } from './BlueIntercomOrb';

export interface SyncFlags {
  designation: boolean;
  date: boolean;
  time: boolean;
  weather: boolean;
  schedule: boolean;
}

export interface MissionBridgeContext {
  activeProtocol: ProtocolId | null;
  activePhase: 'select' | 'gate' | 'steps' | 'complete';
  currentStepInstruction: string | null;
  pendingSyncItems: string[];
}

interface GuidedMissionsProps {
  shipState: HorizonShipState;
  sanctumMode: boolean;
  requestedProtocol: ProtocolId | null;
  onClearRequestedProtocol: () => void;
  onActiveRoutineChange: (active: boolean) => void;
  onMissionContextChange: (ctx: MissionBridgeContext) => void;
  voiceSyncPulse: { id: number; flags: Partial<SyncFlags> } | null;
  voiceAdvanceStepPulse: number;
  onCompleteProtocol: (payload: {
    protocolId: ProtocolId;
    summary: string;
    capsulesEarned: number;
    toOvernightContainment: boolean;
    durationSeconds: number;
    zoneDeltas: Partial<Record<ZoneKey, number>>;
  }) => Promise<void>;
  onReleaseContainment: () => Promise<number>;
  onLogGateSync: (protocolId: ProtocolId, summary: string) => Promise<void>;
  onSyncContextReported?: (partial: { weather?: string; schedule?: string }) => void;
  onOpenPillRefill?: () => void;
  onDownshiftToStage1?: (pid: ProtocolId) => void;
  onHonestMissReport?: (pid: ProtocolId) => void;
  onHelpShiftToStage0?: (routineId: TargetRoutineId) => void;
  onRecordRoutinePass?: (routineId: TargetRoutineId) => void;
  onRecordRoutineMiss?: (routineId: TargetRoutineId) => void;
  onSpeakVault?: (req: BlueVaultSpeakRequest) => void;
  onSpeakText?: (text: string) => void;
  onReplyLiveToBlue?: (replyText: string) => void;
}

function formatClockMMSS(totalSeconds: number): string {
  const abs = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(abs / 60);
  const secs = abs % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const DEFAULT_SYNC_FLAGS: SyncFlags = {
  designation: false,
  date: false,
  time: false,
  weather: false,
  schedule: false,
};

function getProtocolGateVaultCategory(pid: ProtocolId): BlueVoiceVaultCategory {
  if (pid === 'A') return 'morning_greetings';
  if (pid === 'B') return 'afternoon_greetings';
  return 'evening_greetings';
}

export const GuidedMissions: React.FC<GuidedMissionsProps> = ({
  shipState,
  sanctumMode,
  requestedProtocol,
  onClearRequestedProtocol,
  onActiveRoutineChange,
  onMissionContextChange,
  voiceSyncPulse,
  voiceAdvanceStepPulse,
  onCompleteProtocol,
  onReleaseContainment,
  onLogGateSync,
  onSyncContextReported,
  onOpenPillRefill,
  onDownshiftToStage1,
  onHonestMissReport,
  onHelpShiftToStage0,
  onRecordRoutinePass,
  onRecordRoutineMiss,
  onSpeakVault,
  onSpeakText,
  onReplyLiveToBlue,
}) => {
  const [selectedProtocol, setSelectedProtocol] = useState<ProtocolId | null>(null);
  const [phase, setPhase] = useState<'select' | 'gate' | 'steps' | 'complete'>('select');
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [completedClusterSteps, setCompletedClusterSteps] = useState<Record<string, boolean>>({});
  const [qualityGateVerified, setQualityGateVerified] = useState(false);
  const [honestMissNoted, setHonestMissNoted] = useState(false);
  const [routineStartedAtMs, setRoutineStartedAtMs] = useState<number>(Date.now());
  const [releasedPodsCount, setReleasedPodsCount] = useState<number>(0);

  // Stage 0 Body-Doubling Co-Pilot, Calm Clock, Silent Rush Gate, & Proactive 150s Stall Watchdog
  const [calmClockNowMs, setCalmClockNowMs] = useState<number>(() => Date.now());
  const stepEnteredAtMsRef = useRef<number>(Date.now());
  const lastActivityAtMsRef = useRef<number>(Date.now());
  const [rushCatchMessage, setRushCatchMessage] = useState<string | null>(null);
  const [abSelectionMap, setAbSelectionMap] = useState<Record<string, 'A' | 'B'>>({});
  const [abAckBanner, setAbAckBanner] = useState<string | null>(null);
  const [twoMinStarterVisible, setTwoMinStarterVisible] = useState<boolean>(false);
  const [stallPromptVisible, setStallPromptVisible] = useState<boolean>(false);
  const [stallSnoozedUntilMs, setStallSnoozedUntilMs] = useState<number>(0);

  // Two-way inline reply bar + stutter-safe mic state
  const [inlineReplyDraft, setInlineReplyDraft] = useState('');
  const [inlineListening, setInlineListening] = useState(false);
  const [inlineInterimText, setInlineInterimText] = useState('');
  const [inlineReplyNotice, setInlineReplyNotice] = useState<string | null>(null);
  const [inlineMicSupported, setInlineMicSupported] = useState(true);
  const inlineRecRef = useRef<{
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    onresult: ((ev: { resultIndex: number; results: { length: number; [idx: number]: { isFinal: boolean; [0]: { transcript: string } } } }) => void) | null;
    onerror: ((ev: { error: string }) => void) | null;
    onend: (() => void) | null;
    start: () => void;
    stop: () => void;
  } | null>(null);
  const inlineAccFinalRef = useRef('');
  const inlineLatestInterimRef = useRef('');
  const inlineCancelledRef = useRef(false);

  // Hands-free Bathroom Counter Co-Pilot mode for Protocol C (Stage 1 & Stage 2)
  const [showerCopilotMode, setShowerCopilotMode] = useState<'copilot' | 'manual'>('copilot');
  const [showerCopilotEntered, setShowerCopilotEntered] = useState(false);
  const triggeredCopilotPhasesRef = useRef<Set<string>>(new Set());
  const copilotHalfwayFiredRef = useRef(false);
  const copilotExitReadyFiredRef = useRef(false);

  // Voice-First Synchronization Gate state (NO manual typing boxes by default)
  const [syncFlags, setSyncFlags] = useState<SyncFlags>(DEFAULT_SYNC_FLAGS);
  const [showTextSyncFallback, setShowTextSyncFallback] = useState(false);
  const [fallbackDate, setFallbackDate] = useState('');
  const [fallbackTime, setFallbackTime] = useState('');
  const [fallbackWeather, setFallbackWeather] = useState('');
  const [fallbackSchedule, setFallbackSchedule] = useState('');
  const gateSubmittedRef = useRef(false);

  // Protocol B interactive debrief states
  const [crystalFocusRating, setCrystalFocusRating] = useState<number | null>(null);
  const [pauseCalibrated, setPauseCalibrated] = useState<string | null>(null);
  const [situationalNote, setSituationalNote] = useState('');
  const [speedrunMinutes, setSpeedrunMinutes] = useState<number>(15);
  const [speedrunTask, setSpeedrunTask] = useState<string>('Put Away / Start Laundry Load');
  const [speedrunCustomMin, setSpeedrunCustomMin] = useState<string>('');
  const [speedrunStartMs, setSpeedrunStartMs] = useState<number | null>(null);
  const [speedrunPausedAccMs, setSpeedrunPausedAccMs] = useState<number>(0);
  const [speedrunElapsedSec, setSpeedrunElapsedSec] = useState<number>(0);
  const [speedrunResult, setSpeedrunResult] = useState<{
    task: string;
    estimatedMin: number;
    actualMin: number;
    actualSec: number;
  } | null>(null);

  // Protocol E interactive states
  const [finalLogOffSent, setFinalLogOffSent] = useState(false);
  const [step7IfThenOpen, setStep7IfThenOpen] = useState(false);
  const [step7Countermeasure, setStep7Countermeasure] = useState('');
  const [step7SavedNote, setStep7SavedNote] = useState<string | null>(null);

  // Completion summary state
  const [completionInfo, setCompletionInfo] = useState<{
    protocolId: ProtocolId;
    capsulesAwarded: number;
    contained: boolean;
    durationSeconds: number;
  } | null>(null);

  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);

  // Date.now()-anchored primary routine timer
  const [primaryTimerRunning, setPrimaryTimerRunning] = useState(false);
  const [primaryTargetEndMs, setPrimaryTargetEndMs] = useState<number | null>(null);
  const [primaryPausedRemMs, setPrimaryPausedRemMs] = useState<number | null>(null);
  const [primaryDurationSec, setPrimaryDurationSec] = useState<number>(600);
  const [primaryRemainingSec, setPrimaryRemainingSec] = useState<number>(600);
  const [primaryElapsedSec, setPrimaryElapsedSec] = useState<number>(0);
  const lastSonarMinuteRef = useRef<number>(0);
  const twoMinWarnFiredRef = useRef<boolean>(false);

  // Secondary micro-timer
  const [microTimerRunning, setMicroTimerRunning] = useState(false);
  const [microTargetEndMs, setMicroTargetEndMs] = useState<number | null>(null);
  const [microPausedRemMs, setMicroPausedRemMs] = useState<number | null>(null);
  const [microRemainingSec, setMicroRemainingSec] = useState<number>(120);
  const [, setMicroTotalSec] = useState<number>(120);
  const microCompleteFiredRef = useRef<boolean>(false);

  const lastSyncPulseIdRef = useRef(0);
  const lastAdvancePulseRef = useRef(0);

  useEffect(() => {
    const win = window as unknown as {
      SpeechRecognition?: unknown;
      webkitSpeechRecognition?: unknown;
    };
    setInlineMicSupported(Boolean(win.SpeechRecognition || win.webkitSpeechRecognition));
    return () => {
      try {
        inlineRecRef.current?.stop();
      } catch {
        // Ignore cleanup stop errors
      }
    };
  }, []);

  // Sync Distraction Shield with active routine state
  useEffect(() => {
    const active = phase === 'gate' || phase === 'steps';
    onActiveRoutineChange(active);
  }, [phase, onActiveRoutineChange]);

  const markMissionActivity = useCallback(() => {
    lastActivityAtMsRef.current = Date.now();
    setStallPromptVisible(false);
  }, []);

  // Track step entry timestamp silently for biological minimum rush checks & update calm wall clock every 10s
  useEffect(() => {
    stepEnteredAtMsRef.current = Date.now();
    lastActivityAtMsRef.current = Date.now();
    setRushCatchMessage(null);
  }, [selectedProtocol, phase, currentStepIdx]);

  useEffect(() => {
    if (phase !== 'steps') return;
    setCalmClockNowMs(Date.now());
    const id = window.setInterval(() => setCalmClockNowMs(Date.now()), 10000);
    return () => window.clearInterval(id);
  }, [phase]);

  // Proactive 150-second (2.5m) Stall Radar (zero harsh alarms; paused during Sanctum or live counter shower)
  useEffect(() => {
    if (
      phase !== 'steps' ||
      !selectedProtocol ||
      sanctumMode ||
      (selectedProtocol === 'C' && showerCopilotMode === 'copilot' && showerCopilotEntered) ||
      microTimerRunning ||
      speedrunStartMs !== null
    ) {
      return;
    }

    const id = window.setInterval(() => {
      const now = Date.now();
      if (now < stallSnoozedUntilMs) return;
      if (now - lastActivityAtMsRef.current >= 150 * 1000 && !stallPromptVisible) {
        setStallPromptVisible(true);
        if (getQuotaSaverVaultMode()) {
          onSpeakVault?.({ category: 'stall_checkin_prompt' });
        }
      }
    }, 10000);

    return () => window.clearInterval(id);
  }, [
    phase,
    selectedProtocol,
    sanctumMode,
    showerCopilotMode,
    showerCopilotEntered,
    microTimerRunning,
    speedrunStartMs,
    stallSnoozedUntilMs,
    stallPromptVisible,
    onSpeakVault,
  ]);

  // Compute pending sync items for Blue context
  const pendingSyncItems = useMemo(() => {
    if (phase !== 'gate' || !selectedProtocol) return [];
    const proto = PROTOCOLS[selectedProtocol];
    const missing: string[] = [];
    if (!syncFlags.designation) missing.push('Designation');
    if (!syncFlags.date) missing.push('Day & Date');
    if (!syncFlags.time) missing.push('Current Time');
    if (proto.gateType === 'full_morning') {
      if (!syncFlags.weather) missing.push('Local Weather');
      if (!syncFlags.schedule) missing.push("Today's Calendar Schedule");
    }
    return missing;
  }, [phase, selectedProtocol, syncFlags]);

  // Report live mission context up to App / BlueIntercomOrb
  useEffect(() => {
    const proto = selectedProtocol ? PROTOCOLS[selectedProtocol] : null;
    const step =
      phase === 'steps' && proto ? proto.steps[currentStepIdx]?.instruction ?? null : null;
    onMissionContextChange({
      activeProtocol: selectedProtocol,
      activePhase: phase,
      currentStepInstruction: step,
      pendingSyncItems,
    });
  }, [selectedProtocol, phase, currentStepIdx, pendingSyncItems, onMissionContextChange]);

  const resetTimers = useCallback(() => {
    setPrimaryTimerRunning(false);
    setPrimaryTargetEndMs(null);
    setPrimaryPausedRemMs(null);
    setPrimaryElapsedSec(0);
    lastSonarMinuteRef.current = 0;
    twoMinWarnFiredRef.current = false;

    setMicroTimerRunning(false);
    setMicroTargetEndMs(null);
    setMicroPausedRemMs(null);
    microCompleteFiredRef.current = false;
  }, []);

  const acquireWakeLock = async () => {
    try {
      const nav = navigator as unknown as {
        wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
      };
      if (nav.wakeLock) {
        wakeLockRef.current = await nav.wakeLock.request('screen');
      }
    } catch {
      // Date.now() target timestamp still guarantees zero drift
    }
  };

  const releaseWakeLock = async () => {
    try {
      if (wakeLockRef.current) {
        await wakeLockRef.current.release();
        wakeLockRef.current = null;
      }
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    const onVisibilityChange = () => {
      if (
        document.visibilityState === 'visible' &&
        selectedProtocol === 'C' &&
        phase === 'steps'
      ) {
        void acquireWakeLock();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      void releaseWakeLock();
    };
  }, [selectedProtocol, phase]);

  const completeGateAndEnterSteps = useCallback(
    async (viaTextFallback = false, speakOpener = false) => {
      if (!selectedProtocol || gateSubmittedRef.current) return;
      gateSubmittedRef.current = true;
      soundEngine.playScannerSweep();

      if (selectedProtocol === 'A' || selectedProtocol === 'B') {
        playAirlockLaunch({ sanctumMode });
      } else if (selectedProtocol === 'E') {
        playNightlyPowerDown({ sanctumMode });
      }

      const trimmedWeather = fallbackWeather.trim();
      const trimmedSchedule = fallbackSchedule.trim();
      if (trimmedWeather || trimmedSchedule || viaTextFallback) {
        saveDailySyncContext({
          designation: shipState.selectedTitle,
          dateLabel: fallbackDate.trim(),
          timeLabel: fallbackTime.trim(),
          ...(trimmedWeather ? { weather: trimmedWeather } : {}),
          ...(trimmedSchedule ? { schedule: trimmedSchedule } : {}),
        });
        onSyncContextReported?.({
          ...(trimmedWeather ? { weather: trimmedWeather } : {}),
          ...(trimmedSchedule ? { schedule: trimmedSchedule } : {}),
        });
      }

      if (selectedProtocol === 'A') {
        const released = await onReleaseContainment();
        setReleasedPodsCount(released);
        const detail = viaTextFallback
          ? `Morning Sync (Text-Only) by ${shipState.selectedTitle} · Weather: ${trimmedWeather} · Schedule: ${trimmedSchedule}`
          : `Voice Morning Sync verified with Blue by ${shipState.selectedTitle}${
              released > 0 ? ` · Released ${released} Overnight Capsule(s)` : ''
            }`;
        await onLogGateSync('A', detail);
      } else if (selectedProtocol === 'B') {
        await onLogGateSync('B', `Voice Afternoon Sync verified with Blue by ${shipState.selectedTitle}`);
      } else if (selectedProtocol === 'E') {
        await onLogGateSync('E', `Voice Night Sync verified with Blue by ${shipState.selectedTitle}`);
        setPrimaryDurationSec(600);
        setPrimaryRemainingSec(600);
        setPrimaryTargetEndMs(Date.now() + 600 * 1000);
        setPrimaryTimerRunning(true);
        setMicroTotalSec(720);
        setMicroRemainingSec(720);
      }

      setPhase('steps');

      if (speakOpener && getQuotaSaverVaultMode()) {
        onSpeakVault?.({
          category: 'routine_openers',
          stepKey: selectedProtocol,
          playComedyCategories:
            selectedProtocol === 'A'
              ? ['Food', 'Task Start']
              : selectedProtocol === 'E'
                ? ['Sleep']
                : ['Task Start', 'Keep Going'],
          followUpVault: {
            category: 'routine_steps',
            stepKey: `${selectedProtocol}1` as RoutineStepKey,
          },
        });
      }
    },
    [
      selectedProtocol,
      sanctumMode,
      shipState.selectedTitle,
      fallbackDate,
      fallbackTime,
      fallbackWeather,
      fallbackSchedule,
      onReleaseContainment,
      onLogGateSync,
      onSyncContextReported,
      onSpeakVault,
    ]
  );

  // Merge voice sync detections from Blue
  useEffect(() => {
    if (!voiceSyncPulse || voiceSyncPulse.id === lastSyncPulseIdRef.current) return;
    lastSyncPulseIdRef.current = voiceSyncPulse.id;
    if (phase !== 'gate') return;

    setSyncFlags((prev) => ({
      designation: prev.designation || Boolean(voiceSyncPulse.flags.designation),
      date: prev.date || Boolean(voiceSyncPulse.flags.date),
      time: prev.time || Boolean(voiceSyncPulse.flags.time),
      weather: prev.weather || Boolean(voiceSyncPulse.flags.weather),
      schedule: prev.schedule || Boolean(voiceSyncPulse.flags.schedule),
    }));
  }, [voiceSyncPulse, phase]);

  // Auto-open Step 1 as soon as all required synchronization indicators light up!
  useEffect(() => {
    if (phase !== 'gate' || !selectedProtocol || gateSubmittedRef.current) return;
    const proto = PROTOCOLS[selectedProtocol];
    const baseReady = syncFlags.designation && syncFlags.date && syncFlags.time;
    const fullReady =
      proto.gateType === 'full_morning'
        ? baseReady && syncFlags.weather && syncFlags.schedule
        : baseReady;

    if (fullReady) {
      const t = window.setTimeout(() => {
        void completeGateAndEnterSteps(false);
      }, 650);
      return () => window.clearTimeout(t);
    }
  }, [phase, selectedProtocol, syncFlags, completeGateAndEnterSteps]);

  const startProtocol = useCallback(
    (pid: ProtocolId) => {
      const proto = PROTOCOLS[pid];
      resetTimers();
      gateSubmittedRef.current = false;
      setSelectedProtocol(pid);
      setCurrentStepIdx(0);
      setCompletedClusterSteps({});
      setQualityGateVerified(false);
      setHonestMissNoted(false);
      setInlineReplyDraft('');
      setInlineReplyNotice(null);
      setInlineInterimText('');
      setShowerCopilotMode('copilot');
      setShowerCopilotEntered(false);
      triggeredCopilotPhasesRef.current = new Set();
      copilotHalfwayFiredRef.current = false;
      copilotExitReadyFiredRef.current = false;
      setSyncFlags(DEFAULT_SYNC_FLAGS);
      setShowTextSyncFallback(false);
      setCrystalFocusRating(null);
      setPauseCalibrated(null);
      setSituationalNote('');
      setSpeedrunStartMs(null);
      setSpeedrunPausedAccMs(0);
      setSpeedrunElapsedSec(0);
      setSpeedrunResult(null);
      setFinalLogOffSent(false);
      setStep7IfThenOpen(false);
      setStep7Countermeasure('');
      setStep7SavedNote(null);
      setCompletionInfo(null);
      setReleasedPodsCount(0);
      setRoutineStartedAtMs(Date.now());
      stepEnteredAtMsRef.current = Date.now();
      lastActivityAtMsRef.current = Date.now();
      setRushCatchMessage(null);
      setAbSelectionMap({});
      setAbAckBanner(null);
      setTwoMinStarterVisible(false);
      setStallPromptVisible(false);
      setStallSnoozedUntilMs(0);

      const now = new Date();
      setFallbackDate(
        now.toLocaleDateString([], {
          weekday: 'long',
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })
      );
      setFallbackTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      setFallbackWeather('');
      setFallbackSchedule('');

      if (proto.gateType === 'none') {
        playBioScannerAlarm({ sanctumMode });
        setPhase('steps');
        if (pid === 'C') {
          // Wait to start the 10:00 counter clock until Scott taps "Explorer Scott Entering Decontamination"
          setPrimaryDurationSec(600);
          setPrimaryRemainingSec(600);
          setPrimaryTargetEndMs(null);
          setPrimaryTimerRunning(false);
          setMicroTotalSec(120);
          setMicroRemainingSec(120);
        } else if (pid === 'D') {
          const dur = 600;
          setPrimaryDurationSec(dur);
          setPrimaryRemainingSec(dur);
          setPrimaryTargetEndMs(Date.now() + dur * 1000);
          setPrimaryTimerRunning(true);
        }
      } else {
        setPhase('gate');
      }
    },
    [resetTimers, sanctumMode]
  );

  useEffect(() => {
    if (requestedProtocol) {
      startProtocol(requestedProtocol);
      onClearRequestedProtocol();
    }
  }, [requestedProtocol, startProtocol, onClearRequestedProtocol]);

  // Pause / resume Date.now() timers automatically during Sanctum Resonance Mode
  useEffect(() => {
    if (sanctumMode) {
      if (primaryTimerRunning && primaryTargetEndMs !== null) {
        setPrimaryPausedRemMs(primaryTargetEndMs - Date.now());
        setPrimaryTimerRunning(false);
      }
      if (microTimerRunning && microTargetEndMs !== null) {
        setMicroPausedRemMs(Math.max(0, microTargetEndMs - Date.now()));
        setMicroTimerRunning(false);
      }
    } else {
      if (!primaryTimerRunning && primaryPausedRemMs !== null && phase === 'steps') {
        setPrimaryTargetEndMs(Date.now() + primaryPausedRemMs);
        setPrimaryPausedRemMs(null);
        setPrimaryTimerRunning(true);
      }
      if (
        !microTimerRunning &&
        microPausedRemMs !== null &&
        microPausedRemMs > 0 &&
        phase === 'steps'
      ) {
        setMicroTargetEndMs(Date.now() + microPausedRemMs);
        setMicroPausedRemMs(null);
        setMicroTimerRunning(true);
      }
    }
  }, [
    sanctumMode,
    primaryTimerRunning,
    primaryTargetEndMs,
    primaryPausedRemMs,
    microTimerRunning,
    microTargetEndMs,
    microPausedRemMs,
    phase,
  ]);

  // Primary timer tick
  useEffect(() => {
    if (!primaryTimerRunning || primaryTargetEndMs === null || sanctumMode) return;

    const tick = () => {
      const remMs = primaryTargetEndMs - Date.now();
      const remSec = Math.ceil(remMs / 1000);
      const elapsedSec = Math.max(0, primaryDurationSec - remSec);
      setPrimaryRemainingSec(remSec);
      setPrimaryElapsedSec(elapsedSec);

      if (selectedProtocol === 'C') {
        const elapsedMinutes = Math.floor(elapsedSec / 60);
        if (elapsedMinutes > lastSonarMinuteRef.current && elapsedSec > 0 && elapsedSec <= 720) {
          lastSonarMinuteRef.current = elapsedMinutes;
          soundEngine.playSonarPing();
        }
        if (remSec <= 120 && remSec > 117 && !twoMinWarnFiredRef.current) {
          twoMinWarnFiredRef.current = true;
          soundEngine.playTwoMinWarning();
        }
      }
    };

    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [primaryTimerRunning, primaryTargetEndMs, primaryDurationSec, selectedProtocol, sanctumMode]);

  // Micro-timer tick
  useEffect(() => {
    if (!microTimerRunning || microTargetEndMs === null || sanctumMode) return;

    const tick = () => {
      const remMs = Math.max(0, microTargetEndMs - Date.now());
      const remSec = Math.ceil(remMs / 1000);
      setMicroRemainingSec(remSec);
      if (remSec <= 0 && !microCompleteFiredRef.current) {
        microCompleteFiredRef.current = true;
        setMicroTimerRunning(false);
        setMicroTargetEndMs(null);
        playStepScanComplete({ sanctumMode });
        if (selectedProtocol === 'C') {
          soundEngine.playTwoMinWarning();
        }
      }
    };

    tick();
    const id = window.setInterval(tick, 400);
    return () => window.clearInterval(id);
  }, [microTimerRunning, microTargetEndMs, selectedProtocol, sanctumMode]);

  // Call Your Shot elapsed chronometer tick (pauses during Sanctum Mode)
  useEffect(() => {
    if (speedrunStartMs === null || sanctumMode) return;
    const tick = () => {
      const elapsedMs = speedrunPausedAccMs + (Date.now() - speedrunStartMs);
      setSpeedrunElapsedSec(Math.max(0, Math.floor(elapsedMs / 1000)));
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [speedrunStartMs, speedrunPausedAccMs, sanctumMode]);

  useEffect(() => {
    if (sanctumMode && speedrunStartMs !== null) {
      setSpeedrunPausedAccMs((acc) => acc + (Date.now() - speedrunStartMs));
      setSpeedrunStartMs(null);
    }
  }, [sanctumMode, speedrunStartMs]);

  const startMicroTimer = (seconds: number) => {
    soundEngine.playUiClick();
    microCompleteFiredRef.current = false;
    setMicroTotalSec(seconds);
    setMicroRemainingSec(seconds);
    setMicroPausedRemMs(null);
    setMicroTargetEndMs(Date.now() + seconds * 1000);
    setMicroTimerRunning(true);
  };

  const finishActiveProtocol = useCallback(async () => {
    if (!selectedProtocol) return;
    const proto = PROTOCOLS[selectedProtocol];
    const totalDurationSec = Math.max(1, Math.round((Date.now() - routineStartedAtMs) / 1000));

    let capsulesAwarded = 0;
    let contained = false;
    const zoneDeltas: Partial<Record<ZoneKey, number>> = {};

    playStepScanComplete({ sanctumMode });
    if (selectedProtocol === 'C') {
      await releaseWakeLock();
      const withinWindow = primaryElapsedSec <= 720;
      zoneDeltas.glowfinLagoon = ZONE_TELEMETRY_WEIGHTS.glowfinLagoon.showerThoroughness;
      if (primaryElapsedSec <= 600) {
        zoneDeltas.liminalLabyrinth = ZONE_TELEMETRY_WEIGHTS.liminalLabyrinth.beatingShowerClock;
      }
      if (withinWindow) {
        capsulesAwarded = 1;
        contained = shipState.overnightContainmentEnabled;
        soundEngine.playCapsuleChime();
      } else {
        soundEngine.playScannerSweep();
      }
    } else if (selectedProtocol === 'E') {
      playNightlyPowerDown({ sanctumMode });
      zoneDeltas.glowfinLagoon = ZONE_TELEMETRY_WEIGHTS.glowfinLagoon.nightlyLockdown;
    } else {
      soundEngine.playScannerSweep();
      if (selectedProtocol === 'A') {
        zoneDeltas.glowfinLagoon = ZONE_TELEMETRY_WEIGHTS.glowfinLagoon.morningLaunch;
        const now = new Date();
        const minsFromMidnight = now.getHours() * 60 + now.getMinutes();
        if (minsFromMidnight <= 8 * 60 + 10) {
          zoneDeltas.liminalLabyrinth = ZONE_TELEMETRY_WEIGHTS.liminalLabyrinth.onTimeDeparture;
        }
      }
      if (selectedProtocol === 'B') {
        zoneDeltas.crystalReef = ZONE_TELEMETRY_WEIGHTS.crystalReef.classroomFocusCheck;
        if (pauseCalibrated === 'Yes') {
          zoneDeltas.liminalLabyrinth =
            ZONE_TELEMETRY_WEIGHTS.liminalLabyrinth.afternoonPauseAwareness;
        }
      }
      if (selectedProtocol === 'D') {
        zoneDeltas.glowfinLagoon = ZONE_TELEMETRY_WEIGHTS.glowfinLagoon.pmHygiene;
      }
    }

    const summaryParts: string[] = [
      `Completed ${proto.shortName} (${totalDurationSec}s). 100% Quality Gate verified.`,
    ];
    if (selectedProtocol === 'B') {
      if (crystalFocusRating !== null) summaryParts.push(`Crystal Reef Focus: ${crystalFocusRating}/5.`);
      if (pauseCalibrated) summaryParts.push(`3s Pause & Voice Calibration: ${pauseCalibrated}.`);
      if (situationalNote.trim()) summaryParts.push(`Field Note: ${situationalNote.trim()}`);
      if (speedrunResult) {
        summaryParts.push(
          `Call Your Shot (${speedrunResult.task}): Called ${speedrunResult.estimatedMin}m | Actual ${speedrunResult.actualMin}m.`
        );
      }
    }
    if (selectedProtocol === 'E' && step7SavedNote) {
      summaryParts.push(`Step 7 Horizon Plan: ${step7SavedNote}`);
    }
    if (selectedProtocol === 'C') {
      summaryParts.push(
        capsulesAwarded > 0
          ? `Shower completed in ${formatClockMMSS(primaryElapsedSec)} (within 12:00 ceiling). +1 Resonance Capsule.`
          : `Shower completed in ${formatClockMMSS(primaryElapsedSec)}.`
      );
    }

    resetTimers();
    setCompletionInfo({
      protocolId: selectedProtocol,
      capsulesAwarded,
      contained,
      durationSeconds: totalDurationSec,
    });
    setPhase('complete');

    const completedTargetRoutine = resolveTargetRoutineForProtocol(selectedProtocol);
    if (completedTargetRoutine) {
      onRecordRoutinePass?.(completedTargetRoutine);
    }
    if (selectedProtocol === 'A') {
      onRecordRoutinePass?.('amHygiene');
    }

    await onCompleteProtocol({
      protocolId: selectedProtocol,
      summary: summaryParts.join(' '),
      capsulesEarned: capsulesAwarded,
      toOvernightContainment: contained,
      durationSeconds: totalDurationSec,
      zoneDeltas,
    });
  }, [
    selectedProtocol,
    sanctumMode,
    routineStartedAtMs,
    primaryElapsedSec,
    shipState.overnightContainmentEnabled,
    crystalFocusRating,
    pauseCalibrated,
    situationalNote,
    speedrunResult,
    step7SavedNote,
    resetTimers,
    onRecordRoutinePass,
    onCompleteProtocol,
  ]);

  const advanceSingleStep = useCallback(
    (shouldSpeak: boolean) => {
      if (!selectedProtocol) return;
      markMissionActivity();
      const proto = PROTOCOLS[selectedProtocol];
      const activeStep = proto.steps[currentStepIdx];
      const rushKey = activeStep ? getRushGateKeyForStep(activeStep.id) : null;

      if (shouldSpeak && rushKey) {
        const minSec = SILENT_RUSH_MIN_SECONDS[rushKey];
        const elapsedStepSec = (Date.now() - stepEnteredAtMsRef.current) / 1000;
        if (elapsedStepSec < minSec) {
          // Strict Differential Reinforcement: ZERO shipSfx, ZERO comedy .mp3, hold step open
          setRushCatchMessage(
            `Chronometer spotted warp speed on "${activeStep.title}". Take a calm genuine breath and finish full quality coverage first—no SFX or step unlock on rushes.`
          );
          if (getQuotaSaverVaultMode()) {
            onSpeakVault?.({
              category: 'rush_catch_mild_wit',
              suppressSfx: true,
            });
          }
          const missRoutine =
            activeStep.id === 'A6' || activeStep.id === 'A7'
              ? 'amHygiene'
              : resolveTargetRoutineForProtocol(selectedProtocol);
          if (missRoutine) {
            onRecordRoutineMiss?.(missRoutine);
          }
          return;
        }
      }

      setRushCatchMessage(null);
      playStepScanComplete({ sanctumMode });

      const stepComedyCategories =
        selectedProtocol === 'C'
          ? (['Shower', 'Hygiene', 'Celebrations', 'Completion'] as const)
          : selectedProtocol === 'D'
            ? (['Hygiene', 'Bathroom', 'Complements', 'Completion'] as const)
            : selectedProtocol === 'E'
              ? (['Brushing Teeth', 'Sleep', 'Salutations', 'Completion'] as const)
              : selectedProtocol === 'A'
                ? (['Food', 'Hygiene', 'Chores', 'Keep Going', 'Completion'] as const)
                : (['Focus', 'Chores', 'Keep Going', 'Completion'] as const);

      if (currentStepIdx + 1 < proto.steps.length) {
        soundEngine.playUiClick();
        const nextIdx = currentStepIdx + 1;
        const nextStep = proto.steps[nextIdx];
        setCurrentStepIdx(nextIdx);
        if (shouldSpeak && getQuotaSaverVaultMode() && nextStep) {
          onSpeakVault?.({
            category: 'step_confirmations',
            playComedyCategories:
              currentStepIdx % 2 === 0 ? [...stepComedyCategories] : undefined,
            followUpVault: {
              category: 'routine_steps',
              stepKey: nextStep.id as RoutineStepKey,
            },
          });
        }
      } else {
        if (shouldSpeak && getQuotaSaverVaultMode()) {
          onSpeakVault?.({
            category: 'step_confirmations',
            playComedyCategories: ['Completion', 'Celebrations', 'Complements'],
          });
        }
        void finishActiveProtocol();
      }
    },
    [
      selectedProtocol,
      sanctumMode,
      currentStepIdx,
      finishActiveProtocol,
      markMissionActivity,
      onRecordRoutineMiss,
      onSpeakVault,
    ]
  );

  // Hands-free Bathroom Counter Co-Pilot timed audio schedule (Date.now()-anchored via primaryElapsedSec)
  useEffect(() => {
    if (
      selectedProtocol !== 'C' ||
      phase !== 'steps' ||
      showerCopilotMode !== 'copilot' ||
      !showerCopilotEntered ||
      !primaryTimerRunning ||
      sanctumMode
    ) {
      return;
    }

    const elapsed = primaryElapsedSec;
    const activePhaseObj =
      SHOWER_COPILOT_PHASES.find((p) => elapsed >= p.startSec && elapsed < p.endSec) ?? null;

    if (activePhaseObj && !triggeredCopilotPhasesRef.current.has(activePhaseObj.id)) {
      triggeredCopilotPhasesRef.current.add(activePhaseObj.id);
      if (activePhaseObj.id === 'warmup_rinse') {
        // Intro audio was fired on entry click; keep step index aligned cleanly
        setCurrentStepIdx(1);
      } else {
        soundEngine.playSonarPing();
        const idxMatch = PROTOCOLS.C.steps.findIndex((s) => s.id === activePhaseObj.stepKey);
        if (idxMatch >= 0) setCurrentStepIdx(idxMatch);
        if (activePhaseObj.stepKey === 'C5') {
          startMicroTimer(120);
        }
        onSpeakVault?.({
          category: 'routine_steps',
          stepKey: activePhaseObj.stepKey,
          playComedyCategories:
            activePhaseObj.stepKey === 'C3' || activePhaseObj.stepKey === 'C7'
              ? ['Shower', 'Hygiene']
              : undefined,
        });
      }
    }

    // Halfway encouragement + comedy clip at 60s into 2-Min Scalp Scrub (180s elapsed)
    if (elapsed >= 180 && elapsed < 240 && !copilotHalfwayFiredRef.current) {
      copilotHalfwayFiredRef.current = true;
      soundEngine.playCapsuleChime();
      onSpeakVault?.({
        category: 'shower_copilot_scalp_halfway',
        playComedyCategories: ['Keep Going', 'Shower'],
      });
    }

    // Exit-ready prompt after inside dry-off window finishes (465s)
    if (elapsed >= 465 && !copilotExitReadyFiredRef.current) {
      copilotExitReadyFiredRef.current = true;
      setCurrentStepIdx(10);
      playStepScanComplete({ sanctumMode });
      onSpeakVault?.({
        category: 'shower_copilot_exit_ready',
        playComedyCategories: ['Completion', 'Celebrations', 'Complements'],
      });
    }
  }, [
    selectedProtocol,
    phase,
    showerCopilotMode,
    showerCopilotEntered,
    primaryTimerRunning,
    primaryElapsedSec,
    sanctumMode,
    onSpeakVault,
  ]);

  const enterShowerCopilot = useCallback(() => {
    void soundEngine.resumeAudioContext();
    markMissionActivity();
    playBioScannerAlarm({ sanctumMode });
    setShowerCopilotMode('copilot');
    setShowerCopilotEntered(true);
    triggeredCopilotPhasesRef.current = new Set(['warmup_rinse']);
    copilotHalfwayFiredRef.current = false;
    copilotExitReadyFiredRef.current = false;
    setRoutineStartedAtMs(Date.now());
    setPrimaryDurationSec(600);
    setPrimaryRemainingSec(600);
    setPrimaryElapsedSec(0);
    setPrimaryTargetEndMs(Date.now() + 600 * 1000);
    setPrimaryTimerRunning(true);
    setMicroTotalSec(120);
    setMicroRemainingSec(120);
    setCurrentStepIdx(1);
    void acquireWakeLock();
    onSpeakVault?.({
      category: 'shower_copilot_intro',
      playComedyCategories: ['Shower', 'Hygiene'],
    });
  }, [sanctumMode, onSpeakVault]);

  // Listen for Blue voice-commanded step advancement (UI only; sendToBlue already spoke)
  useEffect(() => {
    if (voiceAdvanceStepPulse > 0 && voiceAdvanceStepPulse !== lastAdvancePulseRef.current) {
      lastAdvancePulseRef.current = voiceAdvanceStepPulse;
      if (phase === 'steps') {
        if (selectedProtocol === 'C' && showerCopilotMode === 'copilot' && showerCopilotEntered) {
          setQualityGateVerified(true);
          void finishActiveProtocol();
        } else {
          advanceSingleStep(false);
        }
      }
    }
  }, [
    voiceAdvanceStepPulse,
    phase,
    selectedProtocol,
    showerCopilotMode,
    showerCopilotEntered,
    finishActiveProtocol,
    advanceSingleStep,
  ]);

  const sendLiveReplyToBlue = useCallback(
    (rawText: string) => {
      const clean = rawText.trim();
      if (!clean) return;
      markMissionActivity();
      void soundEngine.resumeAudioContext();
      soundEngine.playIntercomAcknowledge();
      setInlineReplyNotice(`Sent to Blue: "${clean}"`);

      if (
        selectedProtocol === 'C' &&
        showerCopilotMode === 'copilot' &&
        showerCopilotEntered &&
        /\b(decontamination\s*complete|shower\s*done|all\s*dry|finished\s*shower|done\s*showering)\b/i.test(
          clean
        )
      ) {
        setQualityGateVerified(true);
        if (getQuotaSaverVaultMode()) {
          onSpeakVault?.({
            category: 'step_confirmations',
            playComedyCategories: ['Completion', 'Celebrations', 'Complements'],
          });
        }
        void finishActiveProtocol();
        return;
      }

      onReplyLiveToBlue?.(clean);
    },
    [
      selectedProtocol,
      showerCopilotMode,
      showerCopilotEntered,
      onSpeakVault,
      finishActiveProtocol,
      onReplyLiveToBlue,
    ]
  );

  const startInlineListening = () => {
    markMissionActivity();
    void soundEngine.resumeAudioContext();
    soundEngine.playUiClick();

    const win = window as unknown as {
      SpeechRecognition?: new () => NonNullable<typeof inlineRecRef.current>;
      webkitSpeechRecognition?: new () => NonNullable<typeof inlineRecRef.current>;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setInlineMicSupported(false);
      setInlineReplyNotice('Voice mic unavailable on this browser — type a quick reply below.');
      return;
    }

    inlineAccFinalRef.current = '';
    inlineLatestInterimRef.current = '';
    inlineCancelledRef.current = false;
    setInlineInterimText('');

    const rec = new SpeechRec();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-US';

    rec.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const piece = event.results[i][0]?.transcript ?? '';
        if (event.results[i].isFinal) {
          inlineAccFinalRef.current = `${inlineAccFinalRef.current} ${piece}`.trim();
        } else {
          interim += piece;
        }
      }
      inlineLatestInterimRef.current = interim.trim();
      setInlineInterimText(`${inlineAccFinalRef.current} ${inlineLatestInterimRef.current}`.trim());
    };

    rec.onerror = (ev) => {
      if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
        setInlineMicSupported(false);
        setInlineListening(false);
        setInlineReplyNotice('Microphone blocked — use the text bar below to talk with Blue.');
      }
    };

    rec.onend = () => {
      setInlineListening(false);
      if (inlineCancelledRef.current) {
        setInlineInterimText('');
        return;
      }
      const combined = `${inlineAccFinalRef.current} ${inlineLatestInterimRef.current}`.trim();
      setInlineInterimText('');
      if (combined) {
        sendLiveReplyToBlue(combined);
      }
    };

    inlineRecRef.current = rec;
    setInlineListening(true);
    try {
      rec.start();
    } catch {
      setInlineListening(false);
      setInlineMicSupported(false);
    }
  };

  const stopAndSendInlineListening = () => {
    soundEngine.playUiClick();
    inlineCancelledRef.current = false;
    try {
      inlineRecRef.current?.stop();
    } catch {
      setInlineListening(false);
      const combined = `${inlineAccFinalRef.current} ${inlineLatestInterimRef.current}`.trim();
      setInlineInterimText('');
      if (combined) sendLiveReplyToBlue(combined);
    }
  };

  const cancelInlineListening = () => {
    soundEngine.playUiClick();
    inlineCancelledRef.current = true;
    inlineAccFinalRef.current = '';
    inlineLatestInterimRef.current = '';
    setInlineInterimText('');
    try {
      inlineRecRef.current?.stop();
    } catch {
      // Ignore
    }
    setInlineListening(false);
  };

  const exitMission = () => {
    soundEngine.playUiClick();
    cancelInlineListening();
    resetTimers();
    setQualityGateVerified(false);
    setHonestMissNoted(false);
    setShowerCopilotEntered(false);
    void releaseWakeLock();
    setPhase('select');
    setSelectedProtocol(null);
  };

  const smartRec = useMemo(() => getSmartTimeRecommendation(new Date().getHours()), []);
  const panelClass = sanctumMode ? 'hud-panel-sanctum' : 'hud-panel';

  // View 1: Protocol Selection Grid
  if (phase === 'select' || !selectedProtocol) {
    return (
      <div className="space-y-6">
        <section className={`${panelClass} rounded-2xl p-6`}>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-cyan-400">
                Executive Functioning Engine
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-50">
                Guided Ship Protocols
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-mono text-xs text-slate-400">
                Active Window: <span className="text-teal-300">{smartRec.windowName}</span>
              </p>
              {onOpenPillRefill && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    onOpenPillRefill();
                  }}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-cyan-400/55 bg-cyan-500/15 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/25"
                >
                  <Pill className="h-3.5 w-3.5 text-cyan-300" />
                  <span>Nutrient Refill Sheet</span>
                </button>
              )}
            </div>
          </div>

          <div
            data-tour="missions-grid"
            className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
          >
            {(['A', 'B', 'C', 'D', 'E'] as ProtocolId[]).map((pid) => {
              const p = PROTOCOLS[pid];
              const isRec =
                pid === smartRec.primaryProtocol || pid === smartRec.secondaryProtocol;
              const stage = shipState.protocolStages[pid] ?? 1;

              return (
                <div
                  key={pid}
                  data-tour={`mission-card-${pid}`}
                  className={`flex flex-col justify-between rounded-xl border p-5 transition-colors ${
                    isRec
                      ? 'border-cyan-400/50 bg-cyan-950/20'
                      : 'border-slate-700/80 bg-slate-900/75'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold tracking-wider text-cyan-300">
                        {p.codeName}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">
                        Stage {stage} · {p.steps.length} steps
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-lg font-semibold text-slate-100">
                      {p.shortName}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">{p.subtitle}</p>
                    <p className="mt-3 font-mono text-[11px] text-teal-300/90">{p.windowLabel}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playSonarPing();
                      startProtocol(pid);
                      if (getQuotaSaverVaultMode()) {
                        if (p.gateType === 'none') {
                          onSpeakVault?.(
                            pid === 'C'
                              ? {
                                  category: 'routine_openers',
                                  stepKey: pid,
                                  playComedyCategories: ['Shower', 'Hygiene'],
                                }
                              : {
                                  category: 'routine_openers',
                                  stepKey: pid,
                                  playComedyCategories: ['Hygiene', 'Bathroom'],
                                  followUpVault: {
                                    category: 'routine_steps',
                                    stepKey: `${pid}1` as RoutineStepKey,
                                  },
                                }
                          );
                        } else {
                          onSpeakVault?.({
                            category: getProtocolGateVaultCategory(pid),
                          });
                        }
                      }
                    }}
                    className={`mt-5 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-bold tracking-wider uppercase transition-colors ${
                      isRec
                        ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-100 hover:bg-cyan-500/30'
                        : 'border-slate-600 bg-slate-800/80 text-slate-100 hover:border-cyan-400/50 hover:text-cyan-100'
                    }`}
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Start {p.shortName}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  const activeProto = PROTOCOLS[selectedProtocol];
  const currentStepForStage = activeProto.steps[currentStepIdx];
  const activeTargetRoutineForMission: TargetRoutineId =
    selectedProtocol === 'C'
      ? 'shower'
      : selectedProtocol === 'D'
        ? 'pmHygiene'
        : selectedProtocol === 'A' &&
            currentStepForStage &&
            ['A6', 'A7', 'A8', 'A9', 'A10', 'A11'].includes(currentStepForStage.id)
          ? 'amHygiene'
          : resolveTargetRoutineForProtocol(selectedProtocol) ?? 'amHygiene';

  const resolvedProtocolStage = shipState.protocolStages[selectedProtocol] ?? 1;
  const resolvedTargetStage = shipState.targetRoutineStages?.[activeTargetRoutineForMission];
  const stageMode =
    resolvedProtocolStage === 0 || resolvedTargetStage === 0 ? 0 : resolvedProtocolStage;

  // View 2: Voice-First Synchronization Gate (NO typing forms by default!)
  if (phase === 'gate') {
    const isFullMorning = activeProto.gateType === 'full_morning';
    const syncIndicators: Array<{ key: keyof SyncFlags; label: string }> = isFullMorning
      ? [
          { key: 'designation', label: 'Title & Name' },
          { key: 'date', label: 'Day & Date' },
          { key: 'time', label: 'Time' },
          { key: 'weather', label: 'Weather' },
          { key: 'schedule', label: 'Daily Calendar' },
        ]
      : [
          { key: 'designation', label: 'Title & Name' },
          { key: 'date', label: 'Date' },
          { key: 'time', label: 'Time' },
        ];

    const allVerified = syncIndicators.every((item) => syncFlags[item.key]);

    return (
      <section className={`${panelClass} mx-auto max-w-3xl rounded-2xl p-6 sm:p-8`}>
        <div className="flex items-start justify-between gap-4 border-b border-slate-700/70 pb-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-cyan-400">
              {activeProto.shortName} · Voice-First Check-In
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-slate-50">
              {isFullMorning
                ? 'Morning Synchronization with Blue'
                : 'Abbreviated Bridge Synchronization'}
            </h2>
          </div>
          <button
            type="button"
            onClick={exitMission}
            aria-label="Abort mission"
            className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-lg border border-slate-700 bg-slate-900/80 text-slate-300 hover:border-slate-500 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {selectedProtocol === 'A' && shipState.overnightContainmentPod > 0 && (
          <div className="mt-4 rounded-xl border border-teal-400/40 bg-teal-500/10 p-3.5 text-xs text-teal-100">
            <strong>Overnight Containment Detected:</strong> {shipState.overnightContainmentPod}{' '}
            Resonance Capsule(s) ready for morning decryption upon synchronization.
          </div>
        )}

        <div className="mt-5 rounded-xl border border-cyan-400/25 bg-slate-950/70 p-5">
          <div className="flex items-center gap-2 font-mono text-xs text-cyan-300">
            <Mic className="h-4 w-4" />
            <span>SPEAK YOUR CHECK-IN ALOUD TO BLUE ABOVE</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-200">
            {isFullMorning
              ? 'Check your real phone, then tap Speak on Blue’s Intercom above and state your authorized designation, day and date, current time, local weather report, and today’s calendar schedule.'
              : 'Check your real phone, then tap Speak on Blue’s Intercom above and state your authorized designation, date, and current time.'}
          </p>

          {/* Visual Synchronization Status Pills */}
          <div className="mt-5 flex flex-wrap gap-3">
            {syncIndicators.map((ind) => {
              const lit = syncFlags[ind.key];
              return (
                <button
                  key={ind.key}
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setSyncFlags((prev) => ({ ...prev, [ind.key]: !prev[ind.key] }));
                  }}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-4 py-2 font-mono text-xs font-semibold tracking-wider uppercase transition-all ${
                    lit
                      ? 'border-cyan-300 bg-cyan-500/25 text-cyan-100 shadow-[0_0_16px_rgba(0,240,255,0.28)]'
                      : 'border-slate-700 bg-slate-900/90 text-slate-400 hover:border-slate-500'
                  }`}
                >
                  {lit ? (
                    <Check className="h-3.5 w-3.5 text-cyan-300" />
                  ) : (
                    <span className="h-2 w-2 rounded-full bg-slate-600" />
                  )}
                  <span>{ind.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              const nextOpen = !showTextSyncFallback;
              setShowTextSyncFallback(nextOpen);
              if (nextOpen && getQuotaSaverVaultMode()) {
                onSpeakVault?.({
                  category: 'system_and_modes',
                  stepKey: 'text_only',
                });
              }
            }}
            className="font-mono text-[10px] uppercase tracking-wider text-slate-500 hover:text-slate-300"
          >
            {showTextSyncFallback ? 'Hide Text-Only Protocol' : 'Text-Only Protocol'}
          </button>

          <button
            type="button"
            onClick={() => {
              setSyncFlags({
                designation: true,
                date: true,
                time: true,
                weather: true,
                schedule: true,
              });
              void completeGateAndEnterSteps(false, true);
            }}
            className={`inline-flex min-h-[48px] items-center gap-2 rounded-xl border px-5 py-2.5 font-display text-xs font-bold uppercase tracking-wider transition-colors ${
              allVerified
                ? 'border-cyan-300 bg-cyan-500/25 text-cyan-100'
                : 'border-slate-600 bg-slate-800/80 text-slate-200 hover:border-cyan-400/50'
            }`}
          >
            <ShieldCheck className="h-4 w-4 text-cyan-300" />
            <span>
              {allVerified
                ? 'Sync Verified — Opening Bridge Comms...'
                : `Confirm Check-In & Start ${activeProto.shortName}`}
            </span>
          </button>
        </div>

        {/* Tiny tucked Text-Only Protocol backup */}
        {showTextSyncFallback && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void completeGateAndEnterSteps(true, true);
            }}
            className="mt-5 space-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-4"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={fallbackDate}
                onChange={(e) => setFallbackDate(e.target.value)}
                placeholder="Day & Date"
                className="min-h-[40px] rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs text-slate-100"
              />
              <input
                type="text"
                required
                value={fallbackTime}
                onChange={(e) => setFallbackTime(e.target.value)}
                placeholder="Current Time"
                className="min-h-[40px] rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs text-slate-100"
              />
            </div>
            {isFullMorning && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={fallbackWeather}
                  onChange={(e) => setFallbackWeather(e.target.value)}
                  placeholder="Local Weather Report"
                  className="min-h-[40px] rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs text-slate-100"
                />
                <input
                  type="text"
                  required
                  value={fallbackSchedule}
                  onChange={(e) => setFallbackSchedule(e.target.value)}
                  placeholder="Today's Schedule"
                  className="min-h-[40px] rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs text-slate-100"
                />
              </div>
            )}
            <button
              type="submit"
              className="min-h-[40px] rounded-lg border border-cyan-400/50 bg-cyan-500/20 px-4 text-xs font-semibold text-cyan-100"
            >
              Submit Text-Only Sync
            </button>
          </form>
        )}
      </section>
    );
  }

  // View 3: Completion Summary
  if (phase === 'complete' && completionInfo) {
    return (
      <section className={`${panelClass} mx-auto max-w-2xl rounded-2xl p-6 text-center sm:p-8`}>
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-teal-400/40 bg-teal-500/15 text-teal-300">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <p className="mt-4 font-mono text-xs uppercase tracking-widest text-teal-300">
          {activeProto.codeName} · Telemetry Logged
        </p>
        <h2 className="mt-1 font-display text-2xl font-bold text-slate-50">
          {activeProto.shortName} Complete
        </h2>
        <p className="mt-2 font-mono text-xs text-slate-400 tabular-nums">
          Elapsed Time: {formatClockMMSS(completionInfo.durationSeconds)}
        </p>

        {completionInfo.capsulesAwarded > 0 && (
          <div className="mt-5 rounded-xl border border-cyan-400/40 bg-cyan-500/15 p-4 text-sm text-cyan-100">
            <div className="flex items-center justify-center gap-2 font-semibold">
              <Sparkles className="h-4 w-4 text-cyan-300" />
              <span>+1 Resonance Capsule Earned</span>
            </div>
            <p className="mt-1 text-xs text-slate-300">
              {completionInfo.contained
                ? 'Safely secured in Overnight Containment Pod until 07:30 AM Morning Check-In.'
                : 'Decrypted and added directly to your Ship Telemetry Ledger.'}
            </p>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          {completionInfo.protocolId === 'C' && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playSonarPing();
                startProtocol('D');
                if (getQuotaSaverVaultMode()) {
                  onSpeakVault?.({
                    category: 'routine_openers',
                    stepKey: 'D',
                    playComedyCategories: ['Hygiene', 'Bathroom'],
                    followUpVault: {
                      category: 'routine_steps',
                      stepKey: 'D1',
                    },
                  });
                }
              }}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-cyan-400/70 bg-cyan-500/20 px-5 py-3 font-display text-xs font-bold tracking-wider uppercase text-cyan-100 hover:bg-cyan-500/30"
            >
              <span>Start Post-Shower PM Hygiene</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={exitMission}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-600 bg-slate-800/80 px-5 py-3 text-xs font-semibold tracking-wider uppercase text-slate-200 hover:border-slate-500"
          >
            <span>Return to Mission Deck</span>
          </button>
        </div>
      </section>
    );
  }

  // View 4: Active Steps (Stage 1 Single-Step Micro-Scaffolding OR Stage 2 Tactical Cluster Mode)
  const currentStep = activeProto.steps[currentStepIdx];
  const isShower = selectedProtocol === 'C';

  const showerTargetSec = 600;
  const showerGraceSec = 720;
  const inGraceWindow = isShower && primaryRemainingSec < 0;
  const graceSecondsUsed = inGraceWindow ? Math.abs(primaryRemainingSec) : 0;
  const ringRadius = 64;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringFraction = isShower
    ? Math.max(0, Math.min(1, primaryElapsedSec / showerTargetSec))
    : 0;
  const ringOffset = ringCircumference * (1 - ringFraction);

  const clusters: { label: string; steps: { step: (typeof activeProto.steps)[number]; idx: number }[] }[] = [];
  activeProto.steps.forEach((s, idx) => {
    const existing = clusters.find((c) => c.label === s.clusterLabel);
    if (existing) existing.steps.push({ step: s, idx });
    else clusters.push({ label: s.clusterLabel, steps: [{ step: s, idx }] });
  });

  const renderInteractiveStepWidget = (step: (typeof activeProto.steps)[number]) => {
    if (step.interactiveType === 'rating_1_5') {
      return (
        <div className="mt-5">
          <p className="font-mono text-xs uppercase tracking-wider text-slate-400">
            Classroom Focus & Raising Hand Rating
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setCrystalFocusRating(n);
                }}
                className={`min-h-[48px] min-w-[52px] rounded-xl border font-mono text-base font-bold transition-colors ${
                  crystalFocusRating === n
                    ? 'border-cyan-400 bg-cyan-500/25 text-cyan-100'
                    : 'border-slate-700 bg-slate-900/80 text-slate-300 hover:border-cyan-400/40'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (step.interactiveType === 'pause_calibration') {
      return (
        <div className="mt-5 flex flex-wrap gap-3">
          {['Yes', 'Working On It'].map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                setPauseCalibrated(opt);
              }}
              className={`min-h-[48px] rounded-xl border px-5 py-2.5 text-sm font-semibold transition-colors ${
                pauseCalibrated === opt
                  ? 'border-teal-400 bg-teal-500/25 text-teal-100'
                  : 'border-slate-700 bg-slate-900/80 text-slate-300 hover:border-teal-400/40'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      );
    }

    if (step.interactiveType === 'situational_note') {
      const quickTags = ['Workout', 'Friend Text', 'Spanish Prep', 'ACT/CLT Prep', 'Spontaneous Win'];
      return (
        <div className="mt-5 space-y-3">
          <div className="flex flex-wrap gap-2">
            {quickTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setSituationalNote((prev) =>
                    prev.includes(tag) ? prev : prev ? `${prev}, ${tag}` : tag
                  );
                }}
                className="min-h-[40px] rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/50"
              >
                + {tag}
              </button>
            ))}
          </div>
          <input
            type="text"
            placeholder="Optional quick log (or tell Blue on intercom)..."
            value={situationalNote}
            onChange={(e) => setSituationalNote(e.target.value)}
            className="w-full min-h-[44px] rounded-lg border border-slate-700 bg-slate-900/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-cyan-400"
          />
        </div>
      );
    }

    if (step.interactiveType === 'speedrun_timer') {
      const chorePresets = [
        'Put Away / Start Laundry Load',
        'Daily Chore (Dishes / Vacuum / Trash / Yard)',
        'Pack Lunch for Tomorrow (After Dinner)',
        'Bedroom / Bathroom Tidy',
      ];
      const timerActive = speedrunStartMs !== null;
      return (
        <div className="mt-5 rounded-xl border border-amber-400/35 bg-slate-950/80 p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-amber-300">
                Shipyard &ldquo;Call Your Shot&rdquo; Chronometer
              </span>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Pick a chore, call your target minutes, and verify 100% Quality Gate on completion (zero penalty).
              </p>
            </div>
            <div className="text-right">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-400">
                {timerActive ? `Called: ${speedrunMinutes}m` : 'Elapsed Clock'}
              </span>
              <span className="font-mono text-2xl font-bold tabular-nums text-cyan-200">
                {formatClockMMSS(speedrunElapsedSec)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {chorePresets.map((preset) => (
              <button
                key={preset}
                type="button"
                disabled={timerActive}
                onClick={() => {
                  soundEngine.playUiClick();
                  setSpeedrunTask(preset);
                }}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-60 ${
                  speedrunTask === preset
                    ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-400/40'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[10, 15, 20, 30, 45].map((m) => (
              <button
                key={m}
                type="button"
                disabled={timerActive}
                onClick={() => {
                  soundEngine.playUiClick();
                  setSpeedrunMinutes(m);
                  setSpeedrunCustomMin('');
                }}
                className={`min-h-[40px] rounded-lg border px-3 text-xs font-mono font-bold transition-colors disabled:opacity-60 ${
                  speedrunMinutes === m && !speedrunCustomMin
                    ? 'border-cyan-400 bg-cyan-500/25 text-cyan-100'
                    : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400/50'
                }`}
              >
                {m}m
              </button>
            ))}
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={1}
                max={180}
                disabled={timerActive}
                value={speedrunCustomMin}
                onChange={(e) => {
                  const val = e.target.value;
                  setSpeedrunCustomMin(val);
                  const num = parseInt(val, 10);
                  if (Number.isFinite(num) && num >= 1) {
                    setSpeedrunMinutes(Math.min(180, num));
                  }
                }}
                placeholder="Custom min"
                className="w-24 min-h-[40px] rounded-lg border border-slate-700 bg-slate-900 px-2.5 font-mono text-xs text-slate-100 placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!timerActive ? (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playSonarPing();
                  setSpeedrunResult(null);
                  setSpeedrunPausedAccMs(0);
                  setSpeedrunElapsedSec(0);
                  setSpeedrunStartMs(Date.now());
                }}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/30"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Start Called Shot ({speedrunMinutes}m)</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playCapsuleChime();
                    playStepScanComplete({ sanctumMode });
                    const totalSec = Math.max(
                      1,
                      Math.round(
                        (speedrunPausedAccMs + (Date.now() - (speedrunStartMs ?? Date.now()))) / 1000
                      )
                    );
                    const actualMin = Math.max(1, Math.round((totalSec / 60) * 10) / 10);
                    setSpeedrunStartMs(null);
                    setSpeedrunPausedAccMs(0);
                    setSpeedrunElapsedSec(totalSec);
                    const res = {
                      task: speedrunTask,
                      estimatedMin: speedrunMinutes,
                      actualMin,
                      actualSec: totalSec,
                    };
                    setSpeedrunResult(res);
                    logChronometerCalibration({
                      sector: 'guidedMission',
                      task: speedrunTask,
                      estimatedMin: speedrunMinutes,
                      actualMin,
                      actualSeconds: totalSec,
                    });
                    if (getQuotaSaverVaultMode()) {
                      onSpeakVault?.({ category: 'call_your_shot_complete' });
                    }
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-emerald-400/70 bg-emerald-500/20 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-emerald-100 hover:bg-emerald-500/30"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Complete &amp; Verify 100% Quality Gate</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setSpeedrunStartMs(null);
                    setSpeedrunPausedAccMs(0);
                    setSpeedrunElapsedSec(0);
                  }}
                  aria-label="Reset Call Your Shot timer"
                  className="min-h-[42px] rounded-lg border border-slate-700 px-3 text-xs text-slate-400 hover:text-slate-200"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </>
            )}

            {!timerActive && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onSpeakVault?.({ category: 'call_your_shot_prompt' });
                }}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-[11px] text-cyan-200 hover:border-cyan-400/50"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Prompt Shot</span>
              </button>
            )}
          </div>

          {speedrunResult && (
            <div className="rounded-lg border border-emerald-400/50 bg-emerald-950/30 px-3.5 py-2.5 text-xs text-emerald-100">
              <p className="font-mono font-bold">
                Called: {speedrunResult.estimatedMin} min | Actual: {speedrunResult.actualMin} min — Chronometer Calibration Logged!
              </p>
              <p className="mt-0.5 text-[11px] text-emerald-200/85">
                {speedrunResult.task} · Elapsed {formatClockMMSS(speedrunResult.actualSec)} · Zero-penalty telemetry recorded.
              </p>
            </div>
          )}
        </div>
      );
    }

    if (step.interactiveType === 'scalp_micro_timer') {
      return (
        <div className="mt-5 rounded-xl border border-teal-400/40 bg-teal-950/25 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-teal-300">
                2:00 Scalp Scrubbing Micro-Timer
              </p>
              <p className="mt-0.5 text-xs text-slate-300">
                Vigorously scrub scalp for full 120 seconds
              </p>
            </div>
            <span className="font-mono text-2xl font-bold tabular-nums text-teal-200">
              {formatClockMMSS(microRemainingSec)}
            </span>
          </div>
          <div className="mt-3 flex gap-2.5">
            <button
              type="button"
              onClick={() => startMicroTimer(120)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-teal-400/60 bg-teal-500/20 px-4 py-2 text-xs font-bold uppercase tracking-wider text-teal-100 hover:bg-teal-500/30"
            >
              <Timer className="h-4 w-4" />
              <span>{microTimerRunning ? 'Restart 2:00 Scrub' : 'Start 2:00 Scalp Timer'}</span>
            </button>
          </div>
        </div>
      );
    }

    if (step.interactiveType === 'final_logoff') {
      const logOffPhrase = `This is ${shipState.selectedTitle} logging off for the day. Bedtime routine done.`;
      return (
        <div className="mt-5 rounded-xl border border-cyan-400/35 bg-slate-950/75 p-4">
          <p className="font-mono text-sm italic text-cyan-200">“{logOffPhrase}”</p>
          <button
            type="button"
            onClick={() => {
              soundEngine.playScannerSweep();
              setFinalLogOffSent(true);
            }}
            className={`mt-3.5 inline-flex min-h-[46px] items-center gap-2 rounded-lg border px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${
              finalLogOffSent
                ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-100'
                : 'border-cyan-400/60 bg-cyan-500/20 text-cyan-100 hover:bg-cyan-500/30'
            }`}
          >
            <Radio className="h-4 w-4" />
            <span>{finalLogOffSent ? 'Log-Off Transmitted' : 'Transmit Final Log-Off'}</span>
          </button>
        </div>
      );
    }

    if (step.interactiveType === 'meditation_timer') {
      return (
        <div className="mt-5 rounded-xl border border-violet-400/35 bg-slate-950/75 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-mono text-violet-200">
              <Moon className="h-4 w-4" />
              <span>Silent 12:00 Meditation Visual Countdown</span>
            </div>
            <span className="font-mono text-2xl font-bold tabular-nums text-violet-200">
              {formatClockMMSS(microRemainingSec)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => startMicroTimer(720)}
            className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-violet-400/50 bg-violet-500/15 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-violet-100 hover:bg-violet-500/25"
          >
            <Clock className="h-4 w-4" />
            <span>{microTimerRunning ? 'Restart 12:00 Silent Timer' : 'Start 12:00 Silent Countdown'}</span>
          </button>
        </div>
      );
    }

    if (step.interactiveType === 'bedtime_horizon_scan') {
      const quickCountermeasures = [
        'Set 10m earlier wake-up backup',
        'Stage school gear & bag tonight',
        'Take 3s brake before first block',
        'Review morning anchor step first',
      ];
      return (
        <div className="mt-5 rounded-xl border border-cyan-400/35 bg-slate-950/80 p-4 space-y-3">
          <p className="font-mono text-xs uppercase tracking-wider text-cyan-300">
            Next-Day Horizon Obstacle Radar
          </p>
          <p className="text-xs text-slate-300">
            After checking tomorrow&apos;s schedule on your phone, tap whether tomorrow is a standard routine day or has an exam / schedule shift:
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                setStep7IfThenOpen(false);
                setStep7SavedNote('Standard Routine Day');
                if (stageMode === 1 && currentStep?.id === 'E7') {
                  advanceSingleStep(true);
                } else {
                  setCompletedClusterSteps((prev) => ({ ...prev, E7: true }));
                }
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-emerald-400/60 bg-emerald-500/20 px-4 py-2 text-xs font-bold uppercase tracking-wider text-emerald-100 hover:bg-emerald-500/30"
            >
              <span>✅ Standard Routine Day &rarr; Dock Phone</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                setStep7IfThenOpen(true);
                if (getQuotaSaverVaultMode()) {
                  onSpeakVault?.({ category: 'bedtime_step7_ifthen' });
                } else {
                  onSpeakText?.(
                    'Quick ten-second radar sweep, Commander. If that schedule shift hits friction tomorrow, what is your automatic countermeasure?'
                  );
                }
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-amber-400/60 bg-amber-500/20 px-4 py-2 text-xs font-bold uppercase tracking-wider text-amber-100 hover:bg-amber-500/30"
            >
              <span>⚠️ Exam / Schedule Shift Tomorrow &rarr; 10s If/Then Radar</span>
            </button>
          </div>

          {step7IfThenOpen && (
            <div className="mt-2 rounded-xl border border-amber-400/40 bg-amber-950/20 p-3.5 space-y-2.5">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-200">
                10-Second If/Then Countermeasure:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {quickCountermeasures.map((cm) => (
                  <button
                    key={cm}
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setStep7Countermeasure(cm);
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-xs transition-colors ${
                      step7Countermeasure === cm
                        ? 'border-amber-300 bg-amber-500/25 text-amber-100'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-400/50'
                    }`}
                  >
                    {cm}
                  </button>
                ))}
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={step7Countermeasure}
                  onChange={(e) => setStep7Countermeasure(e.target.value)}
                  placeholder="If tomorrow hits friction, then I will..."
                  className="flex-1 min-h-[40px] rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playScannerSweep();
                    setStep7SavedNote(
                      step7Countermeasure.trim() || 'Exam / Schedule Shift Countermeasure Locked'
                    );
                    setStep7IfThenOpen(false);
                    if (stageMode === 1 && currentStep?.id === 'E7') {
                      advanceSingleStep(true);
                    } else {
                      setCompletedClusterSteps((prev) => ({ ...prev, E7: true }));
                    }
                  }}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-4 text-xs font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/30"
                >
                  <span>Lock In &amp; Dock Phone &rarr;</span>
                </button>
              </div>
            </div>
          )}

          {step7SavedNote && !step7IfThenOpen && (
            <p className="font-mono text-[11px] text-emerald-300">
              ✓ Horizon Check Logged: {step7SavedNote}
            </p>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <div className="space-y-6">
      <section className={`${panelClass} rounded-2xl p-5 sm:p-6`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-cyan-300">
              <span>{activeProto.codeName}</span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span>
                {SCAFFOLDING_STAGE_META[stageMode]?.title.toUpperCase() ??
                  `STAGE ${stageMode}: GUIDED MODE`}
              </span>
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-slate-50 sm:text-2xl">
              {activeProto.shortName}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {(() => {
              const targetMeta = TARGET_ROUTINE_LABELS[activeTargetRoutineForMission];
              const fallbackMin =
                selectedProtocol === 'A'
                  ? 20
                  : selectedProtocol === 'B'
                    ? 15
                    : selectedProtocol === 'C'
                      ? 10
                      : selectedProtocol === 'D'
                        ? 6
                        : 25;
              const winMin =
                targetMeta && (selectedProtocol === 'C' || selectedProtocol === 'D')
                  ? targetMeta.targetWindowMinutes
                  : fallbackMin;
              const { currentClock, targetWindowClock } = formatCalmWindowSummary(
                routineStartedAtMs,
                winMin
              );
              void calmClockNowMs;
              return (
                <div className="rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-2 font-mono text-xs tabular-nums text-teal-200">
                  🕒 Current Clock: {currentClock}{' '}
                  <span className="text-slate-500" aria-hidden="true">
                    |
                  </span>{' '}
                  🎯 Target Window: {targetWindowClock}
                </div>
              );
            })()}

            <button
              type="button"
              onClick={() => {
                playCanonSonarPing({ sanctumMode });
                markMissionActivity();
                onHelpShiftToStage0?.(activeTargetRoutineForMission);
                setTwoMinStarterVisible(true);
                if (getQuotaSaverVaultMode()) {
                  onSpeakVault?.({ category: 'help_copilot_engage' });
                }
              }}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-3.5 py-2 text-xs font-bold text-cyan-100 hover:bg-cyan-500/30"
            >
              <HelpCircle className="h-4 w-4 text-cyan-300" />
              <span>🛟 Ask Blue: Walk Me Through This</span>
            </button>

            <button
              type="button"
              onClick={exitMission}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-3.5 py-2 text-xs font-medium text-slate-300 hover:border-slate-500 hover:text-white"
            >
              <X className="h-4 w-4" />
              <span>Exit</span>
            </button>
          </div>
        </div>

        {releasedPodsCount > 0 && (
          <div className="mt-4 rounded-xl border border-teal-400/40 bg-teal-500/10 px-4 py-2.5 text-xs text-teal-100">
            Morning Sync decrypted {releasedPodsCount} Resonance Capsule(s) from Overnight
            Containment.
          </div>
        )}

        {rushCatchMessage && (
          <div className="mt-4 rounded-xl border border-amber-400/50 bg-amber-950/35 px-4 py-3 text-xs text-amber-100">
            <p className="font-mono font-bold uppercase tracking-wider text-amber-300">
              Differential Gate · Step Held Open (SFX &amp; Reward Muted)
            </p>
            <p className="mt-1 text-slate-200">{rushCatchMessage}</p>
          </div>
        )}

        {stallPromptVisible && (
          <div className="mt-4 rounded-xl border border-cyan-400/55 bg-slate-950/90 p-4 space-y-3">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                ⏳ Calm Sonar Check-In · Timer Rolling
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">
                Noticed things are quiet on deck—zero stress and zero streak penalty. Want Blue to walk through Piece 1 together, shrink it smaller, or snooze so you can keep working offline?
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  playCanonSonarPing({ sanctumMode });
                  markMissionActivity();
                  onHelpShiftToStage0?.(activeTargetRoutineForMission);
                  setTwoMinStarterVisible(true);
                  if (getQuotaSaverVaultMode()) {
                    onSpeakVault?.({ category: 'help_copilot_engage' });
                  }
                }}
                className="min-h-[38px] rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-3 py-1.5 text-xs font-bold text-cyan-100 hover:bg-cyan-500/30"
              >
                🤝 Yes — Walk Me Through Piece 1 (Co-Pilot)
              </button>
              <button
                type="button"
                onClick={() => {
                  playCanonSonarPing({ sanctumMode });
                  markMissionActivity();
                  setTwoMinStarterVisible(true);
                  if (getQuotaSaverVaultMode()) {
                    onSpeakVault?.({ category: 'stall_shrink_2m' });
                  }
                }}
                className="min-h-[38px] rounded-lg border border-teal-400/60 bg-teal-500/20 px-3 py-1.5 text-xs font-bold text-teal-100 hover:bg-teal-500/30"
              >
                🧩 Shrink It to a 2-Minute Starter
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setStallSnoozedUntilMs(Date.now() + 10 * 60 * 1000);
                  markMissionActivity();
                  if (getQuotaSaverVaultMode()) {
                    onSpeakVault?.({ category: 'stall_snooze_ack' });
                  }
                }}
                className="min-h-[38px] rounded-lg border border-slate-600 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-400"
              >
                👍 I&apos;m Working Offline — Snooze Check-In (10m)
              </button>
            </div>
          </div>
        )}

        {twoMinStarterVisible && (
          <div className="mt-4 flex flex-wrap items-start justify-between gap-3 rounded-xl border border-teal-400/50 bg-teal-950/30 px-4 py-3 text-xs text-teal-100">
            <div className="space-y-1 flex-1 min-w-[220px]">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-teal-300">
                🧩 2-Minute Micro-Starter · {STAGE0_COPILOT_SCRIPTS[activeTargetRoutineForMission].label}
              </p>
              <p className="text-slate-100 leading-relaxed">
                {STAGE0_COPILOT_SCRIPTS[activeTargetRoutineForMission].twoMinStarterInstruction}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTwoMinStarterVisible(false)}
              className="rounded-lg border border-teal-500/40 bg-slate-900/80 px-2.5 py-1 font-mono text-[10px] uppercase text-teal-200 hover:bg-slate-800"
            >
              Hide
            </button>
          </div>
        )}

        {abAckBanner && (
          <div className="mt-3 rounded-xl border border-cyan-400/45 bg-cyan-950/30 px-4 py-2.5 text-xs text-cyan-100">
            <span className="font-mono font-bold text-cyan-300 mr-1.5">🧭 Route Locked:</span>
            {abAckBanner}
          </div>
        )}

        {stageMode >= 2 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/30 bg-slate-950/75 px-4 py-2.5 text-xs">
            <span className="text-slate-300">
              {SCAFFOLDING_STAGE_META[stageMode]?.title ?? `Stage ${stageMode}`} Active — need a quick cue or calmer step-by-step pace?
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playCanonSonarPing({ sanctumMode });
                  markMissionActivity();
                  onSpeakVault?.({
                    category: stageMode >= 3 ? 'stage3_single_cue' : 'stage2_self_cue',
                  });
                }}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-cyan-400/50 bg-cyan-500/15 px-3 font-mono text-[11px] font-semibold text-cyan-100 hover:bg-cyan-500/25"
              >
                <Volume2 className="h-3.5 w-3.5 text-cyan-300" />
                <span>{stageMode >= 3 ? 'Stage 3 Single-Cue Ping' : 'Self-Cue Prompt'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playCanonSonarPing({ sanctumMode });
                  markMissionActivity();
                  setHonestMissNoted(true);
                  if (onHonestMissReport) {
                    onHonestMissReport(selectedProtocol);
                  } else {
                    onDownshiftToStage1?.(selectedProtocol);
                  }
                  onSpeakVault?.({ category: 'stage1_downshift' });
                }}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-teal-400/50 bg-teal-500/15 px-3 font-mono text-[11px] font-semibold text-teal-100 hover:bg-teal-500/25"
              >
                <span>Honest Check: Switch to Stage 1 Step-by-Step</span>
              </button>
            </div>
          </div>
        )}

        {honestMissNoted && (
          <div className="mt-3 rounded-xl border border-teal-400/45 bg-teal-500/10 px-4 py-2.5 text-xs text-teal-100">
            <strong>Zero-Shame Calibration Logged:</strong> System Honesty Streak stays 100% safe while Blue walks beside you cleanly.
          </div>
        )}
      </section>

      {isShower && (
        <section className={`${panelClass} rounded-2xl p-6 space-y-5`}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
            <div className="flex items-center gap-2 font-mono text-xs text-teal-300">
              <Droplets className="h-4 w-4" />
              <span>GLOWFIN DECONTAMINATION CHRONOMETER</span>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setShowerCopilotMode('copilot');
                }}
                className={`min-h-[38px] rounded-lg border px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors ${
                  showerCopilotMode === 'copilot'
                    ? 'border-cyan-400 bg-cyan-500/25 text-cyan-100'
                    : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
                }`}
              >
                🚿 Hands-Free Counter Co-Pilot
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setShowerCopilotMode('manual');
                  if (!primaryTimerRunning) {
                    setPrimaryDurationSec(600);
                    setPrimaryRemainingSec(600);
                    setPrimaryTargetEndMs(Date.now() + 600 * 1000);
                    setPrimaryTimerRunning(true);
                    void acquireWakeLock();
                  }
                }}
                className={`min-h-[38px] rounded-lg border px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors ${
                  showerCopilotMode === 'manual'
                    ? 'border-cyan-400 bg-cyan-500/25 text-cyan-100'
                    : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
                }`}
              >
                🎙️ Manual Two-Way Comms
              </button>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div className="flex items-center gap-6">
              <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
                <svg className="h-40 w-40 -rotate-90" viewBox="0 0 160 160" aria-hidden="true">
                  <circle
                    cx="80"
                    cy="80"
                    r={ringRadius}
                    fill="none"
                    stroke="rgba(51, 65, 85, 0.55)"
                    strokeWidth="10"
                  />
                  <circle
                    cx="80"
                    cy="80"
                    r={ringRadius}
                    fill="none"
                    stroke={
                      primaryElapsedSec > showerGraceSec
                        ? '#F59E0B'
                        : inGraceWindow
                        ? '#EAB308'
                        : '#00F0FF'
                    }
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-300"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-mono text-2xl font-bold tabular-nums text-slate-50">
                    {inGraceWindow
                      ? `+${formatClockMMSS(graceSecondsUsed)}`
                      : formatClockMMSS(primaryRemainingSec)}
                  </span>
                  <span className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-cyan-300">
                    {primaryElapsedSec > showerGraceSec
                      ? 'Over 12:00 Max'
                      : inGraceWindow
                      ? 'Grace Window'
                      : '10:00 Target'}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-sm text-slate-200">
                  60-second sonar pings active · Gentle pulse at 2:00 remaining · 12:00 grace ceiling
                </p>
                <p className="mt-1 font-mono text-xs text-slate-400 tabular-nums">
                  Elapsed: {formatClockMMSS(primaryElapsedSec)} / 12:00 max
                  {sanctumMode ? ' · PAUSED (SANCTUM)' : ''}
                </p>
              </div>
            </div>

            {showerCopilotMode === 'manual' && (
              <div className="w-full rounded-xl border border-teal-400/35 bg-slate-900/80 p-4 sm:w-auto sm:min-w-[230px]">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs text-teal-300">2:00 SCALP SCRUB</span>
                  <span className="font-mono text-lg font-bold tabular-nums text-slate-100">
                    {formatClockMMSS(microRemainingSec)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => startMicroTimer(120)}
                  className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-teal-400/50 bg-teal-500/20 px-3 py-2 text-xs font-bold uppercase tracking-wider text-teal-100 hover:bg-teal-500/30"
                >
                  <Timer className="h-3.5 w-3.5" />
                  <span>{microTimerRunning ? 'Reset 2:00' : 'Start 2:00 Scrub'}</span>
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* HANDS-FREE BATHROOM COUNTER CO-PILOT VIEW (Protocol C Stage 0, Stage 1 & Stage 2) */}
      {isShower &&
      showerCopilotMode === 'copilot' &&
      (stageMode === 0 || stageMode === 1 || stageMode === 2) ? (
        (() => {
          const activeCopilotPhase =
            SHOWER_COPILOT_PHASES.find(
              (p) => primaryElapsedSec >= p.startSec && primaryElapsedSec < p.endSec
            ) ?? SHOWER_COPILOT_PHASES[SHOWER_COPILOT_PHASES.length - 1];
          const phaseRemainingSec = Math.max(0, activeCopilotPhase.endSec - primaryElapsedSec);
          const allPhasesDone = primaryElapsedSec >= 465;

          return (
            <section className={`${panelClass} mx-auto max-w-3xl rounded-2xl p-6 sm:p-8 space-y-6`}>
              {!showerCopilotEntered ? (
                <div className="space-y-5 text-center py-4">
                  <p className="font-mono text-xs uppercase tracking-widest text-cyan-300">
                    Live Bridge Intercom · Hands-Free Bathroom Counter Mode
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-50">
                    Set Device on Counter &amp; Check In Once
                  </h3>
                  <p className="mx-auto max-w-xl text-sm leading-relaxed text-slate-300">
                    Zero wet-hand taps needed! Tap once right before stepping into the shower and
                    Blue will talk you through every phase hands-free from the counter, including
                    the full 2-minute Cranial-Kelp scalp scrub.
                  </p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={enterShowerCopilot}
                      className="inline-flex min-h-[60px] items-center justify-center gap-3 rounded-2xl border border-cyan-300/80 bg-cyan-500/25 px-8 py-4 font-display text-base font-bold uppercase tracking-wider text-cyan-50 shadow-[0_0_28px_rgba(0,240,255,0.28)] hover:bg-cyan-500/35"
                    >
                      <Droplets className="h-5 w-5 text-cyan-300" />
                      <span>Explorer Scott Entering Decontamination</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="rounded-2xl border border-cyan-400/40 bg-slate-950/85 p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold uppercase tracking-widest text-cyan-300">
                        {allPhasesDone
                          ? 'Dry-Off & Airlock Exit Ready'
                          : 'Counter Co-Pilot Active Audio Phase'}
                      </span>
                      <span className="font-mono text-lg font-bold tabular-nums text-teal-200">
                        {allPhasesDone ? 'Ready' : `Next cue in ${formatClockMMSS(phaseRemainingSec)}`}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-slate-50">
                      {allPhasesDone
                        ? 'Step Out Dry & Seal Decontamination'
                        : activeCopilotPhase.title}
                    </h3>
                    <p className="mt-2 text-base leading-relaxed text-slate-200">
                      {allPhasesDone
                        ? 'Towel dry completely, step onto your bath mat dry, verify Quality Gate below, and tap or tell Blue "Decontamination complete!"'
                        : activeCopilotPhase.caption}
                    </p>

                    <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {SHOWER_COPILOT_PHASES.map((p) => {
                        const isDone = primaryElapsedSec >= p.endSec;
                        const isCurrent =
                          !allPhasesDone &&
                          primaryElapsedSec >= p.startSec &&
                          primaryElapsedSec < p.endSec;
                        return (
                          <div
                            key={p.id}
                            className={`rounded-lg border px-3 py-2 text-xs transition-colors ${
                              isCurrent
                                ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                                : isDone
                                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                                : 'border-slate-800 bg-slate-900/70 text-slate-400'
                            }`}
                          >
                            <p className="font-semibold truncate">{p.title}</p>
                            <p className="font-mono text-[10px] opacity-80 tabular-nums">
                              {formatClockMMSS(p.startSec)} – {formatClockMMSS(p.endSec)}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    {stageMode === 0 && (
                      <div className="mt-5 space-y-3 rounded-xl border border-cyan-400/35 bg-slate-900/75 p-4">
                        <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                          Stage 0 Body-Doubling Co-Pilot · Commander&apos;s Route Choices
                        </p>
                        {STAGE0_COPILOT_SCRIPTS.shower.steps
                          .filter((st) => Boolean(st.abChoice))
                          .map((st) => {
                            const choice = st.abChoice!;
                            const picked = abSelectionMap[choice.id];
                            return (
                              <div key={choice.id} className="space-y-1.5">
                                <p className="text-xs font-semibold text-slate-200">{choice.prompt}</p>
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                  {(['A', 'B'] as const).map((side) => {
                                    const opt = side === 'A' ? choice.optionA : choice.optionB;
                                    const isSelected = picked === side;
                                    return (
                                      <button
                                        key={side}
                                        type="button"
                                        onClick={() => {
                                          playCanonSonarPing({ sanctumMode });
                                          markMissionActivity();
                                          setAbSelectionMap((prev) => ({
                                            ...prev,
                                            [choice.id]: side,
                                          }));
                                          setAbAckBanner(opt.ackLine);
                                          onSpeakText?.(opt.ackLine);
                                        }}
                                        className={`min-h-[40px] rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-all ${
                                          isSelected
                                            ? 'border-cyan-300 bg-cyan-500/25 text-cyan-50'
                                            : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-cyan-400/50'
                                        }`}
                                      >
                                        {opt.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>

                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-emerald-400/45 bg-emerald-500/10 p-3.5 text-xs text-emerald-100">
                    <input
                      type="checkbox"
                      checked={qualityGateVerified}
                      onChange={(e) => {
                        soundEngine.playUiClick();
                        markMissionActivity();
                        setQualityGateVerified(e.target.checked);
                      }}
                      className="h-5 w-5 rounded border-emerald-400 bg-slate-900 accent-emerald-400"
                    />
                    <span className="font-semibold">
                      100% Quality Gate Verified (Behind ears, 2m scalp scrub, enclosure dry-off clean)
                    </span>
                  </label>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    {inlineMicSupported && (
                      <button
                        type="button"
                        onClick={
                          inlineListening ? stopAndSendInlineListening : startInlineListening
                        }
                        className={`inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl border px-5 py-3 font-display text-xs font-bold uppercase tracking-wider transition-all ${
                          inlineListening
                            ? 'border-amber-300 bg-amber-500/25 text-amber-100'
                            : 'border-cyan-400/60 bg-cyan-500/15 text-cyan-100 hover:bg-cyan-500/25'
                        }`}
                      >
                        <Mic className="h-4 w-4" />
                        <span>
                          {inlineListening
                            ? 'Tap to Send Voice Command'
                            : 'Say "Decontamination Complete!"'}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={!qualityGateVerified}
                      onClick={() => {
                        if (getQuotaSaverVaultMode()) {
                          onSpeakVault?.({
                            category: 'step_confirmations',
                            playComedyCategories: ['Completion', 'Celebrations', 'Complements'],
                          });
                        }
                        void finishActiveProtocol();
                      }}
                      className="inline-flex min-h-[54px] flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-300/75 bg-emerald-500/25 px-6 py-3 font-display text-sm font-bold uppercase tracking-wider text-emerald-50 hover:bg-emerald-500/35 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <CheckCircle2 className="h-5 w-5" />
                      <span>Decontamination Complete!</span>
                    </button>
                  </div>

                  {inlineInterimText && (
                    <p className="font-mono text-xs text-amber-200">
                      Hearing: &ldquo;{inlineInterimText}&rdquo;
                    </p>
                  )}
                </div>
              )}
            </section>
          );
        })()
      ) : stageMode === 0 || stageMode === 1 ? (
        /* STAGE 0 & STAGE 1: Interactive Sci-Fi Comedy Co-Pilot / Comms Card (Zero Checklist Numbering) */
        (() => {
          const beatMeta = ROUTINE_BEAT_META[currentStep.id as RoutineStepKey];
          const [quickOpt1, quickOpt2] = beatMeta.quickReplies;
          const isFinalBeat = currentStepIdx + 1 === activeProto.steps.length;
          const matchingAbStep =
            STAGE0_COPILOT_SCRIPTS[activeTargetRoutineForMission]?.steps.find(
              (s) => s.id === currentStep.id && Boolean(s.abChoice)
            ) ?? null;

          return (
            <section className={`${panelClass} mx-auto max-w-3xl rounded-2xl p-6 sm:p-9`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="font-mono text-xs font-semibold uppercase tracking-widest text-cyan-300">
                  <span>{stageMode === 0 ? 'Stage 0 Body-Doubling Co-Pilot' : 'Live Bridge Intercom'}</span>
                  <span className="mx-2 text-slate-600" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-teal-300">
                    Current Objective: {beatMeta.objectiveLabel}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    void soundEngine.resumeAudioContext();
                    soundEngine.playUiClick();
                    markMissionActivity();
                    if (getQuotaSaverVaultMode()) {
                      onSpeakVault?.({
                        category: 'routine_steps',
                        stepKey: currentStep.id as RoutineStepKey,
                      });
                    } else {
                      onSpeakText?.(currentStep.instruction);
                    }
                  }}
                  title="Have Blue repeat this objective aloud"
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-cyan-400/45 bg-cyan-500/15 px-3 py-1 font-mono text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
                >
                  <Volume2 className="h-3.5 w-3.5 text-cyan-300" />
                  <span>Replay Cue</span>
                </button>
              </div>

              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-teal-400 transition-all duration-300"
                  style={{
                    width: `${((currentStepIdx + 1) / activeProto.steps.length) * 100}%`,
                  }}
                />
              </div>

              <div className="mt-7">
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  {currentStep.title}
                </p>
                <p className="mt-1.5 font-display text-2xl font-semibold leading-snug text-slate-50 sm:text-3xl">
                  {currentStep.instruction}
                </p>
                {renderInteractiveStepWidget(currentStep)}

                {matchingAbStep?.abChoice && (stageMode === 0 || twoMinStarterVisible) && (
                  <div className="mt-5 space-y-2.5 rounded-xl border border-cyan-400/40 bg-slate-950/80 p-4">
                    <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                      🧭 Embedded Commander&apos;s Choice
                    </p>
                    <p className="text-sm font-medium text-slate-100">
                      {matchingAbStep.abChoice.prompt}
                    </p>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {(['A', 'B'] as const).map((side) => {
                        const opt =
                          side === 'A'
                            ? matchingAbStep.abChoice!.optionA
                            : matchingAbStep.abChoice!.optionB;
                        const isSelected = abSelectionMap[matchingAbStep.abChoice!.id] === side;
                        return (
                          <button
                            key={side}
                            type="button"
                            onClick={() => {
                              playCanonSonarPing({ sanctumMode });
                              markMissionActivity();
                              setAbSelectionMap((prev) => ({
                                ...prev,
                                [matchingAbStep.abChoice!.id]: side,
                              }));
                              setAbAckBanner(opt.ackLine);
                              onSpeakText?.(opt.ackLine);
                            }}
                            className={`min-h-[46px] rounded-xl border px-4 py-2.5 text-left text-xs font-bold transition-all ${
                              isSelected
                                ? 'border-cyan-300 bg-cyan-500/25 text-cyan-50 shadow-[0_0_14px_rgba(0,240,255,0.2)]'
                                : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400/55'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {isFinalBeat && (
                <label className="mt-6 flex cursor-pointer items-center gap-3 rounded-xl border border-emerald-400/45 bg-emerald-500/10 p-3.5 text-xs text-emerald-100">
                  <input
                    type="checkbox"
                    checked={qualityGateVerified}
                    onChange={(e) => {
                      soundEngine.playUiClick();
                      setQualityGateVerified(e.target.checked);
                    }}
                    className="h-5 w-5 rounded border-emerald-400 bg-slate-900 accent-emerald-400"
                  />
                  <span className="font-semibold">
                    100% Quality Gate Verified (Checked surfaces, corners, seals &amp; gear cleanly)
                  </span>
                </label>
              )}

              {/* Primary Center Action: Two-Way Live Voice & Text Reply + 2 Tailored Quick-Comms Buttons */}
              <div className="mt-7 space-y-4 rounded-2xl border border-cyan-500/25 bg-slate-950/75 p-4 sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  {inlineListening ? (
                    <div className="flex flex-1 items-center gap-2">
                      <button
                        type="button"
                        onClick={stopAndSendInlineListening}
                        className="inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-500/25 px-5 py-3 font-display text-sm font-bold uppercase tracking-wider text-amber-100 shadow-[0_0_22px_rgba(251,191,36,0.3)] hover:bg-amber-500/35"
                      >
                        <Radio className="h-4 w-4" />
                        <span>Tap to Send Reply to Blue</span>
                      </button>
                      <button
                        type="button"
                        onClick={cancelInlineListening}
                        aria-label="Cancel voice reply"
                        className="flex min-h-[52px] min-w-[48px] items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-300 hover:text-white"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={startInlineListening}
                      className="inline-flex min-h-[52px] flex-1 items-center justify-center gap-2.5 rounded-xl border border-cyan-300/75 bg-cyan-500/20 px-5 py-3 font-display text-sm font-bold uppercase tracking-wider text-cyan-50 shadow-[0_0_24px_rgba(0,240,255,0.22)] transition-all hover:bg-cyan-500/30"
                    >
                      {inlineMicSupported ? (
                        <Mic className="h-4 w-4 text-cyan-300" />
                      ) : (
                        <MicOff className="h-4 w-4 text-slate-400" />
                      )}
                      <span>Hold or Tap to Reply to Blue</span>
                    </button>
                  )}
                </div>

                {inlineListening && (
                  <p className="rounded-lg border border-amber-400/40 bg-amber-950/30 px-3 py-2 text-xs text-amber-100">
                    {inlineInterimText ||
                      'Listening stutter-safe... take your time and tap Send when done.'}
                  </p>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!inlineReplyDraft.trim()) return;
                    const msg = inlineReplyDraft.trim();
                    setInlineReplyDraft('');
                    sendLiveReplyToBlue(msg);
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={inlineReplyDraft}
                    onChange={(e) => setInlineReplyDraft(e.target.value)}
                    placeholder="Or tell Blue what happened (e.g. Made waffles!)..."
                    className="min-h-[44px] flex-1 rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-cyan-400"
                  />
                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-cyan-400/50 bg-cyan-500/15 px-4 text-xs font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/25"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Reply</span>
                  </button>
                </form>

                {inlineReplyNotice && (
                  <p className="font-mono text-[11px] text-teal-300">{inlineReplyNotice}</p>
                )}

                <div className="border-t border-slate-800/90 pt-3">
                  <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Quick-Comms Replies ($0 Instant Ship Banter)
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {[quickOpt1, quickOpt2].map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        disabled={isFinalBeat && !qualityGateVerified}
                        onClick={() => advanceSingleStep(true)}
                        className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-teal-400/55 bg-teal-500/15 px-4 py-2.5 text-left text-xs font-bold text-teal-50 transition-all hover:bg-teal-500/25 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <span aria-hidden="true">{opt.emoji}</span>
                        <span>&ldquo;{opt.label}&rdquo;</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-4">
                {currentStepIdx > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      const prevIdx = Math.max(0, currentStepIdx - 1);
                      const prevStep = activeProto.steps[prevIdx];
                      setCurrentStepIdx(prevIdx);
                      if (getQuotaSaverVaultMode() && prevStep) {
                        onSpeakVault?.({
                          category: 'routine_steps',
                          stepKey: prevStep.id as RoutineStepKey,
                        });
                      }
                    }}
                    className="min-h-[44px] rounded-xl border border-slate-700 bg-slate-900/75 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white"
                  >
                    Previous Objective
                  </button>
                ) : (
                  <div />
                )}
              </div>
            </section>
          );
        })()
      ) : stageMode === 2 ? (
        /* STAGE 2: Two-Way Tactical Comms Wings (Conversational Cluster Mode) */
        <section className={`${panelClass} rounded-2xl p-6 sm:p-8 space-y-6`}>
          <div className="space-y-6">
            {clusters.map((cluster) => (
              <div
                key={cluster.label}
                className="rounded-xl border border-slate-700/80 bg-slate-900/70 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold uppercase tracking-wider text-cyan-300">
                    {cluster.label}
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      playCanonSonarPing({ sanctumMode });
                      onSpeakVault?.({ category: 'stage2_cluster' });
                    }}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1 font-mono text-[10px] font-semibold text-cyan-200 hover:bg-cyan-500/20"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Quick Voice Cue</span>
                  </button>
                </div>
                <div className="mt-3 space-y-2.5">
                  {cluster.steps.map(({ step }) => {
                    const checked = Boolean(completedClusterSteps[step.id]);
                    const beatMeta = ROUTINE_BEAT_META[step.id as RoutineStepKey];
                    return (
                      <div
                        key={step.id}
                        className={`rounded-lg border p-3.5 transition-colors ${
                          checked
                            ? 'border-emerald-500/40 bg-emerald-950/20'
                            : 'border-slate-800 bg-slate-950/60'
                        }`}
                      >
                        <label className="flex cursor-pointer items-start gap-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              playStepScanComplete({ sanctumMode });
                              markMissionActivity();
                              const isChecked = e.target.checked;
                              setCompletedClusterSteps((prev) => ({
                                ...prev,
                                [step.id]: isChecked,
                              }));
                              if (isChecked && getQuotaSaverVaultMode()) {
                                onSpeakVault?.({
                                  category: 'step_confirmations',
                                  playComedyCategories: [
                                    'Completion',
                                    'Celebrations',
                                    'Complements',
                                    'Keep Going',
                                  ],
                                });
                              }
                            }}
                            className="mt-1 h-5 w-5 rounded border-slate-600 bg-slate-900 accent-cyan-400"
                          />
                          <div className="flex-1">
                            <span className="block font-mono text-[10px] uppercase tracking-wider text-cyan-300">
                              {beatMeta.objectiveLabel}
                            </span>
                            <span
                              className={`text-sm font-medium ${
                                checked ? 'text-slate-400 line-through' : 'text-slate-100'
                              }`}
                            >
                              {step.instruction}
                            </span>
                          </div>
                        </label>
                        {step.interactiveType && renderInteractiveStepWidget(step)}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Stage 2 Two-Way Intercom Deck */}
          <div className="space-y-3 rounded-2xl border border-cyan-500/25 bg-slate-950/75 p-4 sm:p-5">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              {inlineListening ? (
                <div className="flex flex-1 items-center gap-2">
                  <button
                    type="button"
                    onClick={stopAndSendInlineListening}
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-500/25 px-4 font-display text-xs font-bold uppercase tracking-wider text-amber-100"
                  >
                    <Radio className="h-4 w-4" />
                    <span>Tap to Send Reply to Blue</span>
                  </button>
                  <button
                    type="button"
                    onClick={cancelInlineListening}
                    aria-label="Cancel voice reply"
                    className="flex min-h-[48px] min-w-[44px] items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-300"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={startInlineListening}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-cyan-400/65 bg-cyan-500/20 px-4 font-display text-xs font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/30"
                >
                  <Mic className="h-4 w-4 text-cyan-300" />
                  <span>Reply to Blue</span>
                </button>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!inlineReplyDraft.trim()) return;
                  const msg = inlineReplyDraft.trim();
                  setInlineReplyDraft('');
                  sendLiveReplyToBlue(msg);
                }}
                className="flex flex-1 gap-2"
              >
                <input
                  type="text"
                  value={inlineReplyDraft}
                  onChange={(e) => setInlineReplyDraft(e.target.value)}
                  placeholder="Chat with Blue mid-cluster..."
                  className="min-h-[44px] flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-cyan-400"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-cyan-400/50 bg-cyan-500/15 px-3 text-xs font-bold text-cyan-100 hover:bg-cyan-500/25"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </div>

            {inlineInterimText && (
              <p className="font-mono text-xs text-amber-200">
                Hearing: &ldquo;{inlineInterimText}&rdquo;
              </p>
            )}

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {STAGE2_CLUSTER_QUICK_COMMS.map((opt, i) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => {
                    playCanonSonarPing({ sanctumMode });
                    markMissionActivity();
                    onSpeakVault?.({
                      category: i === 0 ? 'stage2_cluster' : 'stage2_self_cue',
                      playComedyCategories: ['Keep Going', 'Complements'],
                    });
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-teal-400/45 bg-teal-500/15 px-3 text-xs font-bold text-teal-100 hover:bg-teal-500/25"
                >
                  <span aria-hidden="true">{opt.emoji}</span>
                  <span>&ldquo;{opt.label}&rdquo;</span>
                </button>
              ))}
            </div>
          </div>

          <label className="mt-6 flex cursor-pointer items-center gap-3 rounded-xl border border-emerald-400/45 bg-emerald-500/10 p-3.5 text-xs text-emerald-100">
            <input
              type="checkbox"
              checked={qualityGateVerified}
              onChange={(e) => {
                soundEngine.playUiClick();
                setQualityGateVerified(e.target.checked);
              }}
              className="h-5 w-5 rounded border-emerald-400 bg-slate-900 accent-emerald-400"
            />
            <span className="font-semibold">
              100% Quality Gate Verified (Checked surfaces, corners, seals &amp; gear cleanly)
            </span>
          </label>

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              disabled={!qualityGateVerified}
              onClick={() => {
                if (getQuotaSaverVaultMode()) {
                  onSpeakVault?.({
                    category: 'step_confirmations',
                    playComedyCategories: ['Completion', 'Celebrations', 'Complements'],
                  });
                }
                void finishActiveProtocol();
              }}
              className="inline-flex min-h-[52px] items-center gap-2 rounded-xl border border-cyan-300/70 bg-cyan-500/20 px-7 py-3 font-display text-sm font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/30 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Sun className="h-4 w-4" />
              <span>COMPLETE PROTOCOL -&gt;</span>
            </button>
          </div>
        </section>
      ) : stageMode === 3 ? (
        /* STAGE 3: Guided Milestone Checkpoints & Single-Cue Prompt */
        <section className={`${panelClass} rounded-2xl p-6 sm:p-8 space-y-5`}>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-400/35 bg-slate-950/80 p-4">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-cyan-300">
                Stage 3 · Guided Milestone Checkpoints
              </p>
              <p className="mt-1 text-xs text-slate-300">
                Lead the sequence independently by checking each major milestone checkpoint. Tap Single-Cue Ping anytime for a crisp sonar reminder.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                playCanonSonarPing({ sanctumMode });
                onSpeakVault?.({ category: 'stage3_single_cue' });
              }}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-cyan-400/60 bg-cyan-500/20 px-4 font-mono text-xs font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/30"
            >
              <Radio className="h-4 w-4 text-cyan-300" />
              <span>Dispatch Single-Cue Ping</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {clusters.map((cluster) => {
              const allDone = cluster.steps.every(({ step }) => completedClusterSteps[step.id]);
              return (
                <div
                  key={cluster.label}
                  className={`rounded-xl border p-4 transition-colors ${
                    allDone
                      ? 'border-emerald-400/50 bg-emerald-950/20'
                      : 'border-slate-700/80 bg-slate-900/75'
                  }`}
                >
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={allDone}
                      onChange={(e) => {
                        playStepScanComplete({ sanctumMode });
                        markMissionActivity();
                        const checked = e.target.checked;
                        setCompletedClusterSteps((prev) => {
                          const next = { ...prev };
                          cluster.steps.forEach(({ step }) => {
                            next[step.id] = checked;
                          });
                          return next;
                        });
                        if (checked && getQuotaSaverVaultMode()) {
                          onSpeakVault?.({
                            category: 'step_confirmations',
                            playComedyCategories: ['Completion', 'Complements', 'Keep Going'],
                          });
                        }
                      }}
                      className="mt-0.5 h-5 w-5 rounded border-slate-600 bg-slate-900 accent-cyan-400"
                    />
                    <div className="flex-1">
                      <span className="font-display text-sm font-bold uppercase tracking-wider text-cyan-200">
                        {cluster.label}
                      </span>
                      <p className="mt-1 text-xs text-slate-400">
                        {cluster.steps.length} checkpoint item(s) ·{' '}
                        {cluster.steps.map(({ step }) => step.title).join(' · ')}
                      </p>
                    </div>
                  </label>
                  {cluster.steps.some(({ step }) => Boolean(step.interactiveType)) && (
                    <div className="mt-3 space-y-2 border-t border-slate-800/80 pt-3">
                      {cluster.steps.map(({ step }) =>
                        step.interactiveType ? (
                          <div key={step.id}>{renderInteractiveStepWidget(step)}</div>
                        ) : null
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-emerald-400/45 bg-emerald-500/10 p-3.5 text-xs text-emerald-100">
            <input
              type="checkbox"
              checked={qualityGateVerified}
              onChange={(e) => {
                soundEngine.playUiClick();
                setQualityGateVerified(e.target.checked);
              }}
              className="h-5 w-5 rounded border-emerald-400 bg-slate-900 accent-emerald-400"
            />
            <span className="font-semibold">
              100% Quality Gate Verified (Checked surfaces, corners, seals &amp; gear cleanly)
            </span>
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                playCanonSonarPing({ sanctumMode });
                setHonestMissNoted(true);
                if (onHonestMissReport) onHonestMissReport(selectedProtocol);
                else onDownshiftToStage1?.(selectedProtocol);
                onSpeakVault?.({ category: 'stage1_downshift' });
              }}
              className="min-h-[44px] rounded-xl border border-teal-400/50 bg-teal-500/10 px-4 text-xs font-semibold text-teal-200 hover:bg-teal-500/20"
            >
              Missed a step? Switch to Stage 1 (Zero Penalty)
            </button>

            <button
              type="button"
              disabled={!qualityGateVerified}
              onClick={() => {
                if (getQuotaSaverVaultMode()) {
                  onSpeakVault?.({
                    category: 'step_confirmations',
                    playComedyCategories: ['Completion', 'Celebrations', 'Complements'],
                  });
                }
                void finishActiveProtocol();
              }}
              className="inline-flex min-h-[52px] items-center gap-2 rounded-xl border border-cyan-300/70 bg-cyan-500/20 px-7 py-3 font-display text-sm font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/30 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Sun className="h-4 w-4" />
              <span>COMPLETE PROTOCOL -&gt;</span>
            </button>
          </div>
        </section>
      ) : (
        /* STAGE 4 & 5: Independent Launch / Autonomous Mastery */
        <section className={`${panelClass} rounded-2xl p-6 sm:p-8 space-y-5`}>
          <div className="rounded-xl border border-emerald-400/35 bg-slate-950/80 p-5 space-y-2">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-300">
              {SCAFFOLDING_STAGE_META[stageMode]?.title ?? `Stage ${stageMode}: Independent Execution`}
            </p>
            <p className="text-sm text-slate-200">
              {SCAFFOLDING_STAGE_META[stageMode]?.description ??
                'Execute the sequence autonomously and run your final 100% Quality Gate check before logging completion.'}
            </p>
          </div>

          {activeProto.steps.some((s) => Boolean(s.interactiveType)) && (
            <div className="space-y-4">
              {activeProto.steps.map((step) =>
                step.interactiveType ? (
                  <div
                    key={step.id}
                    className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                  >
                    <p className="font-mono text-xs font-bold uppercase tracking-wider text-cyan-300">
                      {step.title}
                    </p>
                    {renderInteractiveStepWidget(step)}
                  </div>
                ) : null
              )}
            </div>
          )}

          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-emerald-400/45 bg-emerald-500/10 p-3.5 text-xs text-emerald-100">
            <input
              type="checkbox"
              checked={qualityGateVerified}
              onChange={(e) => {
                soundEngine.playUiClick();
                setQualityGateVerified(e.target.checked);
              }}
              className="h-5 w-5 rounded border-emerald-400 bg-slate-900 accent-emerald-400"
            />
            <span className="font-semibold">
              100% Quality Gate Verified (Checked surfaces, corners, seals &amp; gear cleanly)
            </span>
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                playCanonSonarPing({ sanctumMode });
                setHonestMissNoted(true);
                if (onHonestMissReport) onHonestMissReport(selectedProtocol);
                else onDownshiftToStage1?.(selectedProtocol);
                onSpeakVault?.({ category: 'stage1_downshift' });
              }}
              className="min-h-[44px] rounded-xl border border-teal-400/50 bg-teal-500/10 px-4 text-xs font-semibold text-teal-200 hover:bg-teal-500/20"
            >
              Need step-by-step support today? Downshift to Stage 1
            </button>

            <button
              type="button"
              disabled={!qualityGateVerified}
              onClick={() => {
                if (getQuotaSaverVaultMode()) {
                  onSpeakVault?.({
                    category: 'step_confirmations',
                    playComedyCategories: ['Completion', 'Celebrations', 'Complements'],
                  });
                }
                void finishActiveProtocol();
              }}
              className="inline-flex min-h-[52px] items-center gap-2 rounded-xl border border-cyan-300/70 bg-cyan-500/20 px-7 py-3 font-display text-sm font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/30 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Sun className="h-4 w-4" />
              <span>COMPLETE PROTOCOL -&gt;</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
