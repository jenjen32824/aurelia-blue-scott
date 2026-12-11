import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Mic, MicOff, Radio, Send, Sparkles, Volume2, X } from 'lucide-react';
import { useBlueVoice } from '../context/BlueVoiceContext';
import {
  drawVaultScriptWithMeta,
  getNextVaultScript,
  getQuotaSaverVaultMode,
  getTimeOfDayVaultCategory,
  type BlueVoiceVaultCategory,
} from '../data/blueVoiceVault';
import { pickNextTimeGreeting } from '../lib/greetingHumorBank';
import {
  getRecentComedyClipIds,
  listComedyClipMeta,
  playComedyClipById,
  recordPlayedComedyClip,
  stopComedyClipAudio,
  type ComedyClipCategory,
} from '../lib/comedyClipsStore';
import {
  getLatestTtsStatus,
  subscribeLatestTtsStatus,
  type LiveTtsStatusInfo,
} from '../lib/activeBlueVoiceStore';
import { soundEngine } from '../lib/soundEngine';
import { enforceStage1SingleStep } from '../lib/curriculumGoals';
import {
  loadDailySyncContext,
  loadLiveBanlist,
  recordLiveBanlistItems,
} from '../services/aureliaCanonEngine';
import { setShipSfxContext } from '../services/shipSfx';
import { converseWithBlue } from '../services/blueChat';
import {
  speakAsBlue,
  stopBlueVoice,
  unlockBlueAudioContextSync,
} from '../services/blueVoice';
import type { SectorId } from './HorizonEmblems';
import type { TtsDiagnosticInfo } from './VocalSynthModal';
import {
  type AuthorizedTitle,
  type GeminiVoiceName,
  type HorizonListOperation,
  type ProtocolStagesMap,
  type TargetRoutineId,
  type TargetRoutineStagesMap,
  type VoiceSpeedPreset,
} from '../types/horizon';

export interface BlueTurnResult {
  spokenReply: string;
  detectedDesignation: AuthorizedTitle | null;
  syncDetected: {
    designation: boolean;
    date: boolean;
    time: boolean;
    weather: boolean;
    schedule: boolean;
  };
  advanceCurrentStep: boolean;
  goalAligned?: boolean;
  isRushed?: boolean;
  holdStep?: boolean;
  helpRequested?: boolean;
  vocabClarificationRequested?: boolean;
  realWorldSelfAdvocacyDetected?: boolean;
  realWorldSelfAdvocacySummary?: string | null;
  abChoicePrompt?: string | null;
  downshiftToStage1?: boolean;
  navigateToZone: SectorId | null;
  enterSanctumMode: boolean;
  exitSanctumMode: boolean;
  soundClipId?: string | null;
  listOperations?: HorizonListOperation[];
}

export interface BlueVaultSpeakRequest {
  category: BlueVoiceVaultCategory;
  stepKey?: string;
  playComedyCategories?: ComedyClipCategory[];
  suppressSfx?: boolean;
  followUpVault?: {
    category: BlueVoiceVaultCategory;
    stepKey?: string;
  };
}

export interface BlueIntercomOrbHandle {
  speakText: (text: string) => void;
  askPrompt: (text: string) => void;
  speakVault: (req: BlueVaultSpeakRequest) => void;
}

interface BlueIntercomOrbProps {
  sanctumMode: boolean;
  distractionShieldActive?: boolean;
  muted: boolean;
  selectedTitle: AuthorizedTitle;
  selectedVoice: GeminiVoiceName;
  selectedVoiceSpeed: VoiceSpeedPreset;
  activeTab: string;
  activeProtocol: string | null;
  protocolStages?: ProtocolStagesMap;
  targetRoutineId?: TargetRoutineId | null;
  targetRoutineStages?: TargetRoutineStagesMap;
  activePhase: string | null;
  currentStepInstruction: string | null;
  pendingSyncItems: string[];
  userListTitles?: string[];
  userListsSummary?: Array<{ title: string; activeItems: string[] }>;
  streakDays: number;
  abyssalVisible: boolean;
  actScore?: number;
  cltScore?: number;
  cltTarget?: number;
  act24Unlocked: boolean;
  finaleUnlocked: boolean;
  usedGreetingIds?: string[];
  pinnedWeeklyGoals?: Array<{ id: string; zoneTitle: string; label: string }>;
  parentCalibrationNote?: string;
  activeEvaPassage?: string;
  morningSyncDoneToday?: boolean;
  recentCheckInSynced?: boolean;
  reportedWeather?: string;
  reportedSchedule?: string;
  onUsedGreetingIdsChange?: (nextIds: string[]) => void;
  onBlueActions: (result: BlueTurnResult) => void;
  onCheckInTriggered?: () => void;
  onAudioSourceEvent?: (ev: {
    source: 'saved_vault' | 'live_fallback';
    variantIndex?: number;
    totalVariants?: number;
    text: string;
  }) => void;
  initialCaption?: string;
  onOpenVocalSynth: () => void;
  onTtsDiagnostic: (info: TtsDiagnosticInfo) => void;
}

interface SpeechRecLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [0]: { transcript: string };
    };
  };
}

function sanitizeCaption(raw: string): string {
  return raw
    .replace(/\*[^*]*\*/g, ' ')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/[*#`]/g, '')
    .replace(/^\s*[-•]\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export const BlueIntercomOrb = forwardRef<BlueIntercomOrbHandle, BlueIntercomOrbProps>(
  (
    {
      sanctumMode,
      distractionShieldActive: _distractionShieldActive = false,
      muted,
      selectedTitle,
      selectedVoice,
      selectedVoiceSpeed,
      activeTab,
      activeProtocol,
      protocolStages,
      targetRoutineId,
      targetRoutineStages,
      activePhase,
      currentStepInstruction,
      pendingSyncItems,
      userListTitles,
      userListsSummary,
      streakDays,
      abyssalVisible,
      actScore = 19,
      cltScore = 57,
      cltTarget = 82,
      act24Unlocked,
      finaleUnlocked,
      usedGreetingIds,
      pinnedWeeklyGoals,
      parentCalibrationNote,
      activeEvaPassage,
      morningSyncDoneToday = false,
      recentCheckInSynced = false,
      reportedWeather,
      reportedSchedule,
      onUsedGreetingIdsChange,
      onBlueActions,
      onCheckInTriggered,
      onAudioSourceEvent,
      initialCaption,
      onOpenVocalSynth,
      onTtsDiagnostic,
    },
    ref
  ) => {
    void selectedVoice;
    void selectedVoiceSpeed;
    const { selectedBlueVoice } = useBlueVoice();
    const [orbState, setOrbState] = useState<'idle' | 'listening' | 'thinking' | 'speaking'>('idle');
    const [caption, setCaption] = useState(
      initialCaption?.trim() ||
        'Blue Ship Intercom standing by. Tap Check In or Speak when ready.'
    );
    const [interimText, setInterimText] = useState('');
    const [showTextFallback, setShowTextFallback] = useState(false);
    const [fallbackInput, setFallbackInput] = useState('');
    const [micSupported, setMicSupported] = useState(true);
    const [liveTtsStatus, setLiveTtsStatus] = useState<LiveTtsStatusInfo | null>(() =>
      getLatestTtsStatus()
    );

    const historyRef = useRef<Array<{ role: 'user' | 'model'; text: string }>>([]);
    const recentRepliesRef = useRef<string[]>([]);
    const recognitionRef = useRef<SpeechRecLike | null>(null);
    const accumulatedFinalRef = useRef('');
    const latestInterimRef = useRef('');
    const cancelledRef = useRef(false);
    const speechRunIdRef = useRef(0);
    const usedGreetingIdsRef = useRef<string[]>(usedGreetingIds ?? []);
    usedGreetingIdsRef.current = usedGreetingIds ?? [];

  useEffect(() => {
    const cleanInit = initialCaption?.trim();
    if (cleanInit) {
      setCaption(sanitizeCaption(cleanInit));
    }
  }, [initialCaption]);

  useEffect(() => {
    setLiveTtsStatus(getLatestTtsStatus());
    return subscribeLatestTtsStatus((next) => {
      setLiveTtsStatus(next);
    });
  }, []);

  useEffect(() => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecLike;
      webkitSpeechRecognition?: new () => SpeechRecLike;
    };
    setMicSupported(Boolean(win.SpeechRecognition || win.webkitSpeechRecognition));
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore cleanup stop errors
      }
      stopComedyClipAudio();
    };
  }, []);

  useEffect(() => {
    setShipSfxContext({ sanctumMode, textOnly: showTextFallback });
    if (muted || sanctumMode || showTextFallback) {
      stopComedyClipAudio();
    }
  }, [muted, sanctumMode, showTextFallback]);

  const speakWithRunId = async (text: string, runId: number): Promise<boolean> => {
    const clean = sanitizeCaption(text);
    if (!clean || speechRunIdRef.current !== runId) return false;
    setCaption(clean);

    unlockBlueAudioContextSync();
    await soundEngine.resumeAudioContext();
    if (speechRunIdRef.current !== runId) return false;
    setOrbState('speaking');

    const res = await speakAsBlue(clean, {
      splitLongText: true,
      duckTransmissionSfx: false,
      isCancelled: () => speechRunIdRef.current !== runId,
      onLoaded: ({ modelUsed, voiceUsed }) => {
        if (speechRunIdRef.current !== runId) return;
        onTtsDiagnostic({
          ok: true,
          label: `✓ Speaking via ${modelUsed} (${voiceUsed})`,
          updatedAt: new Date().toLocaleTimeString(),
        });
      },
      onError: (errorMessage) => {
        if (speechRunIdRef.current === runId) {
          onTtsDiagnostic({
            ok: false,
            label: errorMessage,
            updatedAt: new Date().toLocaleTimeString(),
          });
        }
      },
    });

    if (!res.ok && speechRunIdRef.current === runId && res.error && res.error !== 'Cancelled') {
      onTtsDiagnostic({
        ok: false,
        label: res.error,
        updatedAt: new Date().toLocaleTimeString(),
      });
    }

    return res.ok && speechRunIdRef.current === runId;
  };

  const speakReply = async (text: string): Promise<boolean> => {
    const clean = sanitizeCaption(text);
    if (!clean) return false;
    const runId = ++speechRunIdRef.current;
    stopBlueVoice();
    stopComedyClipAudio();
    const completedNormally = await speakWithRunId(clean, runId);
    if (speechRunIdRef.current === runId) {
      setOrbState('idle');
    }
    return completedNormally;
  };

  const playEligibleComedyFromCategories = async (
    allowedCategories: ComedyClipCategory[],
    runId: number
  ): Promise<void> => {
    if (sanctumMode || muted || allowedCategories.length === 0) return;
    try {
      const uploadedClips = await listComedyClipMeta();
      if (speechRunIdRef.current !== runId || sanctumMode || muted) return;
      const recentClipIds = new Set(getRecentComedyClipIds());
      const allowedSet = new Set(allowedCategories);
      const candidates = uploadedClips.filter(
        (clip) =>
          !recentClipIds.has(clip.id) &&
          Array.isArray(clip.categories) &&
          clip.categories.some((cat) => cat !== 'Unsorted' && allowedSet.has(cat))
      );
      if (candidates.length === 0) return;
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      if (!chosen) return;
      await new Promise<void>((resolve) => window.setTimeout(resolve, 150));
      if (speechRunIdRef.current === runId && !muted && !sanctumMode) {
        setOrbState('speaking');
        const played = await playComedyClipById(chosen.id);
        if (played) {
          recordPlayedComedyClip(chosen.id);
        }
      }
    } catch {
      // Ignore comedy clip lookup errors
    }
  };

  const speakVaultSequence = async (req: BlueVaultSpeakRequest): Promise<void> => {
    const runId = ++speechRunIdRef.current;
    stopBlueVoice();
    stopComedyClipAudio();

    const firstDraw = drawVaultScriptWithMeta(req.category, req.stepKey);
    const firstScript = firstDraw.text;
    if (!firstScript) return;

    onAudioSourceEvent?.({
      source: 'saved_vault',
      variantIndex: firstDraw.variantIndex,
      totalVariants: firstDraw.totalVariants,
      text: firstScript,
    });

    historyRef.current = [...historyRef.current.slice(-10), { role: 'model', text: firstScript }];
    recentRepliesRef.current = [...recentRepliesRef.current.slice(-6), firstScript];

    const spokeOk = await speakWithRunId(firstScript, runId);
    const isMutedRedirectCategory =
      req.suppressSfx ||
      req.category === 'system_and_modes' ||
      req.category === 'redirect_mild_wit' ||
      req.category === 'rush_catch_mild_wit';
    if (
      spokeOk &&
      req.playComedyCategories &&
      req.playComedyCategories.length > 0 &&
      !sanctumMode &&
      !muted &&
      !showTextFallback &&
      !isMutedRedirectCategory
    ) {
      await playEligibleComedyFromCategories(req.playComedyCategories, runId);
    }

    if (req.followUpVault && speechRunIdRef.current === runId && !muted) {
      const followDraw = drawVaultScriptWithMeta(
        req.followUpVault.category,
        req.followUpVault.stepKey
      );
      const followScript = followDraw.text;
      if (followScript) {
        onAudioSourceEvent?.({
          source: 'saved_vault',
          variantIndex: followDraw.variantIndex,
          totalVariants: followDraw.totalVariants,
          text: followScript,
        });
        historyRef.current = [
          ...historyRef.current.slice(-10),
          { role: 'model', text: followScript },
        ];
        recentRepliesRef.current = [...recentRepliesRef.current.slice(-6), followScript];
        await speakWithRunId(followScript, runId);
      }
    }

    if (speechRunIdRef.current === runId) {
      setOrbState('idle');
    }
  };

  const getAllowedComedyCategories = (userText: string): Set<ComedyClipCategory> => {
    if (sanctumMode) return new Set();

    const userLower = userText.toLowerCase();
    const stepLower = (currentStepInstruction ?? '').toLowerCase();
    const protoLower = (activeProtocol ?? '').toLowerCase();
    const combined = `${userLower} ${stepLower} ${protoLower}`;

    // CRITICAL: If Sanctum Resonance Mode is active or Scott is actively upset/overwhelmed/distressed,
    // force soundClipId: null so comedy clips never interrupt emotional regulation.
    if (
      /\b(overwhelmed|anxious|anxiety|stressed|stress|frustrated|sad|upset|depressed|crying|panic|panicking|angry|mad|scared|worried|meltdown|calm\s*down|sanctum)\b/i.test(
        userLower
      )
    ) {
      return new Set();
    }

    const allowed = new Set<ComedyClipCategory>();
    const addAll = (cats: ComedyClipCategory[]) => {
      for (const c of cats) allowed.add(c);
    };

    // 1. Session Login / Opening Check-In
    if (
      historyRef.current.length === 0 ||
      /\b(hi|hello|hey|good\s*morning|good\s*afternoon|check\s*in|checking\s*in|howdy|morning|welcome|weather|forecast)\b/i.test(
        userLower
      )
    ) {
      addAll(['Greetings', 'Time', 'Weather', 'Questions', 'General Humor']);
    }

    // 2. Session Sign-Off / Leaving for School / Goodnight
    if (
      /\b(goodnight|good\s*night|bye|goodbye|see\s*you|heading\s*to\s*school|leaving\s*for\s*school|off\s*to\s*school|heading\s*out|signing\s*off|log\s*off|lights\s*out)\b/i.test(
        userLower
      )
    ) {
      addAll(['Salutations', 'Completion', 'Complements', 'Sleep']);
    }

    // 3. Starting a Routine or Step
    if (
      activePhase === 'starting' ||
      /\b(start|starting|begin|let'?s\s*go|let'?s\s*roll|ready\s*to\s*start|kick\s*off|first\s*step|next\s*step|timer)\b/i.test(
        userLower
      )
    ) {
      addAll(['Task Start', 'Focus', 'Keep Going', 'Time']);
    }

    // 4. Mid-Routine / Active Step Check-Ins (specific micro-step matching)
    if (/\b(brush|brushing|teeth|tooth|floss|mouthwash|toothbrush|toothpaste)\b/i.test(combined)) {
      addAll(['Brushing Teeth', 'Hygiene']);
    }
    if (/\b(shower|shampoo|conditioner|body\s*wash|rinse|towel)\b/i.test(combined)) {
      addAll(['Shower', 'Hygiene']);
    }
    if (/\b(toilet|pee|poop|potty|flush)\b/i.test(combined)) {
      addAll(['Toilet', 'Bathroom', 'Hygiene']);
    }
    if (/\b(bathroom|wash\s*hands|wash\s*face|lotion|deodorant|hair|comb|hygiene|groom)\b/i.test(combined)) {
      addAll(['Bathroom', 'Hygiene']);
    }
    if (/\b(pill|nutrient\s*capsule|capsule|supplement|medicine|vitamin|weigh|body\s*care|health|hydrate|water)\b/i.test(combined)) {
      addAll(['Health', 'Hygiene']);
    }
    if (/\b(exercise|workout|stretch|walk|run|jog|pushup|swim|gym|movement|fitness)\b/i.test(combined)) {
      addAll(['Exercise', 'Health', 'Keep Going']);
    }
    if (
      activeTab === 'verdantShoals' ||
      /\b(breakfast|lunch|dinner|snack|snacks|food|eat|eating|hungry|cook|cooking|meal|meals|galley|foodie|mini\s*brand|mini\s*brands|verdant|nutrition|recipe)\b/i.test(
        combined
      )
    ) {
      addAll(['Food', 'Celebrations', 'Surprise']);
    }
    if (
      protoLower.includes('bedtime') ||
      /\b(bedtime|wind\s*down|wind-down|pajamas|sleep|sleepy|bed\b|lights\s*out)\b/i.test(combined)
    ) {
      addAll(['Sleep', 'Salutations']);
    }
    if (/\b(laundry|dishes|trash|tidy|clean|chore|chores|vacuum|make\s*bed|backpack|pack)\b/i.test(combined)) {
      addAll(['Chores', 'Keep Going', 'Completion']);
    }
    if (
      activeTab === 'crystalReef' ||
      /\b(vocabulary|vocab|spelling|spell|homework|study|spanish|flvs|act|quiz|math|reading|crystal\s*reef)\b/i.test(
        combined
      )
    ) {
      addAll(['Vocabulary', 'Spelling', 'Focus', 'Questions', 'Complements']);
    }
    if (
      activeTab === 'liminalLabyrinth' ||
      /\b(labyrinth|abyssal|nova\s*gloom|spooky|warning|dark|trench|cavern|vault|monster|ghost|creep)\b/i.test(
        combined
      )
    ) {
      addAll(['Spooky', 'Time', 'What not to do', 'Surprise']);
    }
    // Gentle Emotional Check-In (Non-Distress)
    if (/\b(feel|feeling|mood|happy|proud|excited|calm|emotions|doing\s*good|doing\s*great)\b/i.test(userLower)) {
      addAll(['Emotions', 'Complements']);
    }

    // 5. Step / Routine / Milestone Finished
    if (
      /\b(done|did\s*it|finished|complete|completed|crushed|nailed|unlocked|earned|capsule|reward|badge|streak|milestone|decrypted|all\s*done)\b/i.test(
        userLower
      )
    ) {
      addAll(['Completion', 'Celebrations', 'Complements', 'Surprise']);
    }

    // 6. General Banter / Questions / Mistakes (or default general chat when no narrow rule matched)
    if (
      allowed.size === 0 ||
      userLower.includes('?') ||
      /\b(joke|funny|humor|why|what|how|who|where|when|oops|mistake|forgot|wrong|blunder|mess\s*up)\b/i.test(
        userLower
      )
    ) {
      addAll(['General Humor', 'Questions', 'What not to do', 'Surprise', 'Complements']);
    }

    return allowed;
  };

  const sendToBlue = async (userText: string) => {
    const trimmedInput = userText.trim();
    if (trimmedInput) {
      soundEngine.playIntercomAcknowledge();
    }

    const quotaSaverOn = getQuotaSaverVaultMode();

    // Quota Saver Vault shortcuts for simple greetings & explicit mode switches (outside sync gate)
    if (quotaSaverOn && trimmedInput) {
      const lower = trimmedInput.toLowerCase();

      if (
        /^(enter\s+sanctum|sanctum\s+mode|switch\s+to\s+sanctum|turn\s+on\s+sanctum)[!. ]*$/i.test(
          lower
        )
      ) {
        onBlueActions({
          spokenReply: '',
          detectedDesignation: null,
          syncDetected: {
            designation: false,
            date: false,
            time: false,
            weather: false,
            schedule: false,
          },
          advanceCurrentStep: false,
          navigateToZone: null,
          enterSanctumMode: true,
          exitSanctumMode: false,
          soundClipId: null,
        });
        await speakVaultSequence({
          category: 'system_and_modes',
          stepKey: 'sanctum_enter',
        });
        return;
      }

      if (
        /^(exit\s+sanctum|leave\s+sanctum|resume\s+standard|standard\s+mode|standard\s+telemetry)[!. ]*$/i.test(
          lower
        )
      ) {
        onBlueActions({
          spokenReply: '',
          detectedDesignation: null,
          syncDetected: {
            designation: false,
            date: false,
            time: false,
            weather: false,
            schedule: false,
          },
          advanceCurrentStep: false,
          navigateToZone: null,
          enterSanctumMode: false,
          exitSanctumMode: true,
          soundClipId: null,
        });
        await speakVaultSequence({
          category: 'system_and_modes',
          stepKey: 'sanctum_exit',
        });
        return;
      }

      if (/^(text[\s-]*only|text[\s-]*only\s+protocol|switch\s+to\s+text)[!. ]*$/i.test(lower)) {
        setShowTextFallback(true);
        await speakVaultSequence({
          category: 'system_and_modes',
          stepKey: 'text_only',
        });
        return;
      }

      if (
        activePhase !== 'gate' &&
        /^(hi|hello|hey|howdy|good\s*morning|good\s*afternoon|good\s*evening|morning|afternoon|evening|check\s*in|checking\s*in)(\s+blue)?[!. ]*$/i.test(
          lower
        )
      ) {
        historyRef.current = [
          ...historyRef.current.slice(-10),
          { role: 'user', text: trimmedInput },
        ];
        await speakVaultSequence({
          category: getTimeOfDayVaultCategory(),
          playComedyCategories: ['Greetings', 'General Humor'],
        });
        return;
      }
    }

    const now = new Date();

    // Synchronization Gate Guardrail before launching a Guided Routine via live chat
    if (
      trimmedInput &&
      activePhase !== 'steps' &&
      /\b(start|launch|begin|open)\b.*\b(morning|bedtime|shower|hygiene|protocol|routine)\b/i.test(
        trimmedInput
      )
    ) {
      const isMorningWindow = now.getHours() < 12;
      const needsFullMorning = !morningSyncDoneToday && isMorningWindow;
      const hasDesignation = /\b(explorer|commander|scientist|biologist)?\s*scott\b/i.test(
        trimmedInput
      );
      const hasTime = /\b\d{1,2}(:\d{2})?\s*(am|pm|o'?clock)?\b/i.test(trimmedInput);
      const hasWeather = /\b(sunny|cloudy|rain|rainy|clear|warm|hot|cool|cold|windy|humid|storm|weather|degrees)\b/i.test(
        trimmedInput
      );
      const hasSchedule = /\b(school|class|classes|calendar|schedule|appointment|off|weekend|today|flvs|act|clt|practice)\b/i.test(
        trimmedInput
      );

      const missingMorning = needsFullMorning && (!hasDesignation || !hasTime || !hasWeather || !hasSchedule);
      const missingAbbreviated = !needsFullMorning && !recentCheckInSynced && (!hasDesignation || !hasTime);

      if (missingMorning || missingAbbreviated) {
        const promptMsg = needsFullMorning
          ? `Hold steady before launch, ${selectedTitle}! Run your Full Morning Sync first—give me your Title and Name, Date and Time, Local Weather, and Today's Schedule.`
          : `Quick check-in sync before launch, ${selectedTitle}! Please confirm your Title and Name plus the Current Time first.`;
        historyRef.current = [
          ...historyRef.current.slice(-10),
          { role: 'user', text: trimmedInput },
          { role: 'model', text: promptMsg },
        ];
        recentRepliesRef.current = [...recentRepliesRef.current.slice(-6), promptMsg];
        await speakReply(promptMsg);
        return;
      }
    }

    setOrbState('thinking');

    try {
      const allowedCategories = getAllowedComedyCategories(userText);
      const uploadedClips =
        sanctumMode || allowedCategories.size === 0 ? [] : await listComedyClipMeta();
      const recentClipIds = new Set(getRecentComedyClipIds());
      const eligibleComedyClips = uploadedClips
        .filter(
          (clip) =>
            !recentClipIds.has(clip.id) &&
            Array.isArray(clip.categories) &&
            clip.categories.some((cat) => cat !== 'Unsorted' && allowedCategories.has(cat))
        )
        .map((clip) => ({
          id: clip.id,
          categories: clip.categories.filter((cat) => cat !== 'Unsorted'),
          exactQuoteOrSound: clip.exactQuoteOrSound,
          sourceTitle: clip.sourceTitle,
        }));

      const dailySync = loadDailySyncContext();
      const protoStage =
        activeProtocol && protocolStages && activeProtocol in protocolStages
          ? protocolStages[activeProtocol as keyof ProtocolStagesMap]
          : null;
      const targetStage =
        targetRoutineId && targetRoutineStages && targetRoutineId in targetRoutineStages
          ? targetRoutineStages[targetRoutineId]
          : null;
      const resolvedStage = targetStage === 0 || protoStage === 0 ? 0 : protoStage ?? targetStage;

      const data: BlueTurnResult = await converseWithBlue({
        transcript: userText,
        history: historyRef.current,
        context: {
          selectedTitle,
          activeTab,
          activeProtocol,
          targetRoutineId: targetRoutineId ?? null,
          protocolStage: resolvedStage,
          activePhase,
          currentStepInstruction,
          sanctumMode,
          streakDays,
          localTime: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          localDate: now.toLocaleDateString([], {
            weekday: 'long',
            month: 'short',
            day: 'numeric',
          }),
          pendingSyncItems,
          morningSyncDoneToday,
          recentCheckInSynced,
          reportedWeather: reportedWeather || dailySync?.weather || '',
          reportedSchedule: reportedSchedule || dailySync?.schedule || '',
          pinnedWeeklyGoals: pinnedWeeklyGoals ?? [],
          parentCalibrationNote: parentCalibrationNote ?? '',
          activeEvaPassage: activeEvaPassage ?? '',
          isAlienTerminalEva: /alien\s*terminal\s*decryption/i.test(trimmedInput),
          userListTitles,
          userListsSummary,
          comedyClips: eligibleComedyClips,
          allowedComedyCategories: Array.from(allowedCategories),
          abyssalVisible,
          actScore,
          cltScore,
          cltTarget,
          act24Unlocked,
          finaleUnlocked,
          recentJokes: recentRepliesRef.current,
          liveBanlist: loadLiveBanlist(),
          isWelcome: false,
        },
      });
      let reply = sanitizeCaption(
        data.spokenReply ||
          `Comms online, ${selectedTitle}. Ready when you are—what is on radar first?`
      );

      if (resolvedStage === 0 || resolvedStage === 1) {
        reply = enforceStage1SingleStep(reply, currentStepInstruction);
      }

      // In Quota Saver Vault Mode, canonicalize mode switches so speakAsBlue hits permanent cached scripts
      if (quotaSaverOn) {
        if (data.enterSanctumMode && !sanctumMode) {
          reply = getNextVaultScript('system_and_modes', 'sanctum_enter');
        } else if (data.exitSanctumMode && sanctumMode) {
          reply = getNextVaultScript('system_and_modes', 'sanctum_exit');
        }
      }

      if (trimmedInput) {
        historyRef.current = [
          ...historyRef.current.slice(-10),
          { role: 'user', text: trimmedInput },
          { role: 'model', text: reply },
        ];
      } else {
        historyRef.current = [...historyRef.current.slice(-10), { role: 'model', text: reply }];
      }
      recentRepliesRef.current = [...recentRepliesRef.current.slice(-6), reply];
      recordLiveBanlistItems([reply]);
      onAudioSourceEvent?.({
        source: 'live_fallback',
        text: reply,
      });

      onBlueActions(data);
      const spokeOk = await speakReply(reply);

      const isMutedGateHold =
        data.goalAligned === false || Boolean(data.isRushed) || Boolean(data.holdStep);
      const shouldPlayClip =
        spokeOk &&
        !isMutedGateHold &&
        !sanctumMode &&
        !data.enterSanctumMode &&
        !muted &&
        typeof data.soundClipId === 'string' &&
        data.soundClipId.trim().length > 0 &&
        eligibleComedyClips.some((c) => c.id === data.soundClipId?.trim());

      if (shouldPlayClip && data.soundClipId) {
        const clipId = data.soundClipId.trim();
        const runIdAtSpeechEnd = speechRunIdRef.current;
        await new Promise<void>((resolve) => window.setTimeout(resolve, 150));
        if (speechRunIdRef.current === runIdAtSpeechEnd && !muted && !sanctumMode) {
          setOrbState('speaking');
          const played = await playComedyClipById(clipId);
          if (played) {
            recordPlayedComedyClip(clipId);
          }
          if (speechRunIdRef.current === runIdAtSpeechEnd) {
            setOrbState('idle');
          }
        }
      }
    } catch {
      const fallback = quotaSaverOn
        ? getNextVaultScript('system_and_modes', 'sensor_desync')
        : `Copy that, ${selectedTitle}. Acoustic relay is running on local bridge power—what step are we tackling next?`;
      await speakReply(fallback);
    }
  };

  const triggerHumorCheckIn = () => {
    onCheckInTriggered?.();
    if (getQuotaSaverVaultMode()) {
      void speakVaultSequence({
        category: getTimeOfDayVaultCategory(),
      });
      return;
    }

    speechRunIdRef.current += 1;
    stopBlueVoice();
    stopComedyClipAudio();
    const picked = pickNextTimeGreeting(usedGreetingIdsRef.current);
    usedGreetingIdsRef.current = picked.nextUsedIds;
    onUsedGreetingIdsChange?.(picked.nextUsedIds);
    historyRef.current = [...historyRef.current.slice(-10), { role: 'model', text: picked.text }];
    void speakReply(picked.text);
  };

  useImperativeHandle(ref, () => ({
    speakText: (text: string) => {
      const cleanDirect = sanitizeCaption(text);
      if (!cleanDirect) return;
      historyRef.current = [...historyRef.current.slice(-10), { role: 'model', text: cleanDirect }];
      recentRepliesRef.current = [...recentRepliesRef.current.slice(-6), cleanDirect];
      void speakReply(cleanDirect);
    },
    askPrompt: (text: string) => {
      void sendToBlue(text);
    },
    speakVault: (req: BlueVaultSpeakRequest) => {
      void speakVaultSequence(req);
    },
  }));

  // Stutter-Safe Tap-to-Speak / Tap-to-Send Microphone
  const startListening = () => {
    speechRunIdRef.current += 1;
    stopBlueVoice();
    stopComedyClipAudio();
    unlockBlueAudioContextSync();
    void soundEngine.resumeAudioContext();
    soundEngine.playUiClick();

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecLike;
      webkitSpeechRecognition?: new () => SpeechRecLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setShowTextFallback(true);
      setCaption('Browser microphone recognition unavailable here. Use Text-Only Protocol below.');
      return;
    }

    accumulatedFinalRef.current = '';
    latestInterimRef.current = '';
    cancelledRef.current = false;
    setInterimText('');

    const rec = new SpeechRec();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-US';

    rec.onresult = (event: SpeechRecognitionEventLike) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const piece = event.results[i][0]?.transcript ?? '';
        if (event.results[i].isFinal) {
          accumulatedFinalRef.current = `${accumulatedFinalRef.current} ${piece}`.trim();
        } else {
          interim += piece;
        }
      }
      latestInterimRef.current = interim.trim();
      setInterimText(`${accumulatedFinalRef.current} ${latestInterimRef.current}`.trim());
    };

    rec.onerror = (ev) => {
      if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
        setShowTextFallback(true);
        setOrbState('idle');
        setCaption('Microphone access blocked. You can enable mic permissions or use Text-Only Protocol.');
      }
    };

    rec.onend = () => {
      if (cancelledRef.current) {
        setOrbState('idle');
        setInterimText('');
        return;
      }
      // Only send when user explicitly tapped Send (or if user stopped listening)
      const combined = `${accumulatedFinalRef.current} ${latestInterimRef.current}`.trim();
      if (combined) {
        setInterimText('');
        void sendToBlue(combined);
      } else {
        setOrbState('idle');
      }
    };

    recognitionRef.current = rec;
    setOrbState('listening');
    try {
      rec.start();
    } catch {
      setOrbState('idle');
      setShowTextFallback(true);
    }
  };

  const stopAndSendListening = () => {
    unlockBlueAudioContextSync();
    soundEngine.playUiClick();
    cancelledRef.current = false;
    try {
      recognitionRef.current?.stop();
    } catch {
      const combined = `${accumulatedFinalRef.current} ${latestInterimRef.current}`.trim();
      setInterimText('');
      if (combined) void sendToBlue(combined);
      else setOrbState('idle');
    }
  };

  const cancelListening = () => {
    soundEngine.playUiClick();
    cancelledRef.current = true;
    accumulatedFinalRef.current = '';
    latestInterimRef.current = '';
    setInterimText('');
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore
    }
    setOrbState('idle');
  };

  const handleFallbackSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fallbackInput.trim()) return;
    unlockBlueAudioContextSync();
    void soundEngine.resumeAudioContext();
    soundEngine.playUiClick();
    const txt = fallbackInput.trim();
    setFallbackInput('');
    void sendToBlue(txt);
  };

  const bars = [14, 24, 34, 22, 30, 18, 28, 16];

  return (
    <section
      data-tour="blue-orb-panel"
      aria-label="Blue Ship Intercom Orb"
      className={`${
        sanctumMode ? 'hud-panel-sanctum' : 'hud-panel'
      } rounded-2xl p-4 sm:p-5`}
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {/* Orb + Live Voice Waveform + Caption */}
        <div className="flex items-start gap-4 flex-1 min-w-0">
          <div
            className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 transition-all ${
              orbState === 'listening'
                ? 'border-amber-300 bg-amber-500/20 shadow-[0_0_24px_rgba(251,191,36,0.45)]'
                : orbState === 'speaking'
                ? 'border-cyan-300 bg-cyan-500/25 shadow-[0_0_26px_rgba(0,240,255,0.55)]'
                : orbState === 'thinking'
                ? 'border-teal-300 bg-teal-500/20'
                : sanctumMode
                ? 'border-emerald-400/70 bg-emerald-500/15'
                : 'border-cyan-400/70 bg-cyan-500/15 shadow-[0_0_18px_rgba(0,240,255,0.28)]'
            }`}
          >
            {/* Cyan voice waveform */}
            <div className="flex items-center gap-[3px] h-7" aria-hidden="true">
              {bars.map((h, i) => (
                <span
                  key={i}
                  className={`w-[2.5px] rounded-full transition-all duration-200 ${
                    orbState === 'listening'
                      ? 'bg-amber-300'
                      : sanctumMode
                      ? 'bg-emerald-300'
                      : 'bg-cyan-300'
                  } ${
                    orbState === 'speaking' || orbState === 'listening'
                      ? 'animate-pulse'
                      : ''
                  }`}
                  style={{
                    height:
                      orbState === 'speaking' || orbState === 'listening'
                        ? `${Math.max(8, (h % 24) + 8)}px`
                        : orbState === 'thinking'
                        ? '10px'
                        : `${Math.max(6, Math.round(h * 0.45))}px`,
                    animationDelay: `${i * 75}ms`,
                  }}
                />
              ))}
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
              <span className={sanctumMode ? 'text-emerald-300' : 'text-cyan-300'}>
                BLUE SHIP INTERCOM
              </span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-400">
                {orbState === 'listening'
                  ? 'LISTENING (STUTTER-SAFE — TAKE YOUR TIME)'
                  : orbState === 'thinking'
                  ? 'PROCESSING TELEMETRY...'
                  : orbState === 'speaking'
                  ? `TRANSMITTING VOICE (${selectedBlueVoice.toUpperCase()})...`
                  : 'READY FOR VOICE CHECK-IN'}
              </span>
            </div>

            {orbState === 'listening' ? (
              <p className="mt-1.5 text-sm leading-relaxed text-amber-100">
                {interimText || 'Listening... breathe easy and tap Send whenever you finish.'}
              </p>
            ) : (
              <p className="mt-1.5 text-sm leading-relaxed text-slate-100">{caption}</p>
            )}

            {liveTtsStatus && (
              <div className="mt-2">
                <span
                  role="status"
                  aria-live="polite"
                  className={`inline-block rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                    liveTtsStatus.ok
                      ? 'border-emerald-400/40 bg-emerald-950/50 text-emerald-300'
                      : 'border-rose-400/50 bg-rose-950/60 text-rose-300'
                  }`}
                >
                  {liveTtsStatus.label}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Check In + Replay Voice + Blue's Voice + Stutter-Safe Tap-to-Speak / Tap-to-Send Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              unlockBlueAudioContextSync();
              void soundEngine.resumeAudioContext();
              soundEngine.playIntercomAcknowledge();
              void speakReply(
                caption || 'Bridge intercom online, Explorer Scott.'
              );
            }}
            disabled={orbState === 'listening' || orbState === 'thinking'}
            className="inline-flex min-h-[48px] items-center gap-1.5 rounded-xl border border-cyan-400/60 bg-cyan-500/15 px-3.5 py-2.5 font-display text-xs font-bold tracking-wider text-cyan-100 transition-all hover:bg-cyan-500/25 whitespace-nowrap disabled:opacity-45"
            title="Replay Blue's current intercom voice message"
          >
            <Volume2 className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
            <span>Replay Voice</span>
          </button>

          <button
            data-tour="blue-checkin"
            type="button"
            onClick={() => {
              unlockBlueAudioContextSync();
              void soundEngine.resumeAudioContext();
              soundEngine.playIntercomAcknowledge();
              triggerHumorCheckIn();
            }}
            disabled={orbState === 'listening' || orbState === 'thinking'}
            className={`inline-flex min-h-[48px] items-center gap-1.5 rounded-xl border px-3.5 py-2.5 font-display text-xs font-bold tracking-wider transition-all whitespace-nowrap disabled:opacity-45 ${
              sanctumMode
                ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-100 hover:bg-emerald-500/25'
                : 'border-amber-400/60 bg-amber-500/15 text-amber-100 hover:bg-amber-500/25'
            }`}
            title="Start a fresh time-of-day check-in greeting from Blue"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span>Check In</span>
          </button>

          <button
            data-tour="blue-voice-select"
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onOpenVocalSynth();
            }}
            className={`inline-flex min-h-[48px] items-center gap-2 rounded-xl border px-3.5 py-2.5 font-display text-xs font-bold tracking-wider transition-all whitespace-nowrap ${
              sanctumMode
                ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-100 hover:bg-emerald-500/25'
                : 'border-cyan-400/70 bg-cyan-500/15 text-cyan-100 shadow-[0_0_16px_rgba(0,240,255,0.22)] hover:bg-cyan-500/25'
            }`}
            title="Listen to voice options for Blue"
          >
            <Volume2 className="h-3.5 w-3.5 text-cyan-300" />
            <span>Blue&apos;s Voice</span>
            <span className="font-mono text-[10px] font-semibold text-cyan-300/90">
              · {selectedBlueVoice}
            </span>
          </button>

          {orbState === 'listening' ? (
            <>
              <button
                data-tour="blue-tap-speak"
                type="button"
                onClick={stopAndSendListening}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-amber-300/80 bg-amber-500/25 px-5 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-amber-100 shadow-[0_0_18px_rgba(251,191,36,0.28)] hover:bg-amber-500/35"
              >
                <Radio className="h-4 w-4" />
                <span>Tap to Send</span>
              </button>
              <button
                type="button"
                onClick={cancelListening}
                aria-label="Cancel voice recording"
                className="flex min-h-[48px] min-w-[44px] items-center justify-center rounded-xl border border-slate-700 bg-slate-900/80 text-slate-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </>
          ) : (
            <button
              data-tour="blue-tap-speak"
              type="button"
              disabled={orbState === 'thinking'}
              onClick={startListening}
              className={`inline-flex min-h-[48px] items-center gap-2 rounded-xl border px-5 py-2.5 font-display text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50 ${
                sanctumMode
                  ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-100 hover:bg-emerald-500/30'
                  : 'border-cyan-400/70 bg-cyan-500/20 text-cyan-100 hover:bg-cyan-500/30'
              }`}
            >
              {micSupported ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
              <span>{orbState === 'thinking' ? 'Relaying...' : 'Tap to Speak'}</span>
            </button>
          )}

          {orbState === 'speaking' && (
            <button
              type="button"
              onClick={() => {
                speechRunIdRef.current += 1;
                stopBlueVoice();
                stopComedyClipAudio();
                setOrbState('idle');
              }}
              aria-label="Stop Blue speech"
              className="flex min-h-[48px] min-w-[44px] items-center justify-center rounded-xl border border-slate-700 bg-slate-900/80 text-slate-300 hover:text-white"
            >
              <Volume2 className="h-4 w-4 text-cyan-300" />
            </button>
          )}
        </div>
      </div>

      {/* Tiny tucked Text-Only Protocol toggle at bottom corner */}
      <div className="mt-2 flex flex-col items-end">
        <button
          data-tour="blue-text-only"
          type="button"
          onClick={() => {
            const nextOpen = !showTextFallback;
            setShowTextFallback(nextOpen);
            if (nextOpen && getQuotaSaverVaultMode()) {
              void speakVaultSequence({
                category: 'system_and_modes',
                stepKey: 'text_only',
              });
            }
          }}
          className="font-mono text-[10px] uppercase tracking-wider text-slate-500 hover:text-slate-300"
        >
          {showTextFallback ? 'Hide Text-Only Protocol' : 'Text-Only Protocol'}
        </button>

        {showTextFallback && (
          <form onSubmit={handleFallbackSend} className="mt-2 flex w-full gap-2">
            <input
              type="text"
              value={fallbackInput}
              onChange={(e) => setFallbackInput(e.target.value)}
              placeholder="Backup text message to Blue..."
              className="flex-1 min-h-[40px] rounded-lg border border-slate-700 bg-slate-950/90 px-3 text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-cyan-400/50 bg-cyan-500/15 px-3.5 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/25"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Send</span>
            </button>
          </form>
        )}
      </div>
    </section>
  );
  }
);

BlueIntercomOrb.displayName = 'BlueIntercomOrb';
