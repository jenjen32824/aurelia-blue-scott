// Server-backed Blue intercom dialogue client.
// Routes all @google/genai calls through /api/blue/converse on the Node server.
import type { SectorId } from '../components/HorizonEmblems';
import type { AuthorizedTitle, HorizonListOperation } from '../types/horizon';

export interface BlueDialogueContext {
  selectedTitle?: string;
  activeTab?: string;
  activeProtocol?: string | null;
  protocolStage?: 0 | 1 | 2 | 3 | 4 | 5 | null;
  targetRoutineId?: string | null;
  activePhase?: string | null;
  currentStepInstruction?: string | null;
  sanctumMode?: boolean;
  streakDays?: number;
  localTime?: string;
  localDate?: string;
  pendingSyncItems?: string[];
  morningSyncDoneToday?: boolean;
  recentCheckInSynced?: boolean;
  pinnedWeeklyGoals?: Array<{ id: string; zoneTitle: string; label: string }>;
  parentCalibrationNote?: string;
  activeEvaPassage?: string;
  isAlienTerminalEva?: boolean;
  recentJokes?: string[];
  liveBanlist?: string[];
  reportedWeather?: string;
  reportedSchedule?: string;
  userListTitles?: string[];
  userListsSummary?: Array<{ title: string; activeItems: string[] }>;
  comedyClips?: Array<{
    id: string;
    categories?: string[];
    exactQuoteOrSound?: string;
    sourceTitle?: string;
  }>;
  allowedComedyCategories?: string[];
  testTargetClip?: {
    id: string;
    categories: string[];
    exactQuoteOrSound: string;
    sourceTitle: string;
  } | null;
  abyssalVisible?: boolean;
  actScore?: number;
  cltScore?: number;
  cltTarget?: number;
  act24Unlocked?: boolean;
  finaleUnlocked?: boolean;
  isWelcome?: boolean;
}

export interface BlueDialogueRequest {
  transcript?: string;
  message?: string;
  history?: Array<{ role: 'user' | 'model'; text: string }>;
  context?: BlueDialogueContext;
}

export interface BlueDialogueResponse {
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
  usedJokeOrMetaphor?: string;
}

export async function converseWithBlue(
  req: BlueDialogueRequest
): Promise<BlueDialogueResponse> {
  const res = await fetch('/api/blue/converse', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(`HTTP ${res.status}: Server dialogue endpoint returned an unexpected response.`);
  }

  const payload = (await res.json()) as Partial<BlueDialogueResponse> & { error?: string };
  if (!res.ok) {
    throw new Error(payload.error || `HTTP ${res.status}: Unable to reach Blue right now.`);
  }

  return {
    spokenReply: typeof payload.spokenReply === 'string' ? payload.spokenReply : '',
    detectedDesignation: (payload.detectedDesignation as AuthorizedTitle | null) ?? null,
    syncDetected: payload.syncDetected ?? {
      designation: false,
      date: false,
      time: false,
      weather: false,
      schedule: false,
    },
    advanceCurrentStep: Boolean(payload.advanceCurrentStep),
    goalAligned: payload.goalAligned,
    isRushed: payload.isRushed,
    holdStep: payload.holdStep,
    helpRequested: payload.helpRequested,
    vocabClarificationRequested: payload.vocabClarificationRequested,
    realWorldSelfAdvocacyDetected: payload.realWorldSelfAdvocacyDetected,
    realWorldSelfAdvocacySummary: payload.realWorldSelfAdvocacySummary ?? null,
    abChoicePrompt: payload.abChoicePrompt ?? null,
    downshiftToStage1: Boolean(payload.downshiftToStage1),
    navigateToZone: (payload.navigateToZone as SectorId | null) ?? null,
    enterSanctumMode: Boolean(payload.enterSanctumMode),
    exitSanctumMode: Boolean(payload.exitSanctumMode),
    soundClipId: payload.soundClipId ?? null,
    listOperations: Array.isArray(payload.listOperations) ? payload.listOperations : [],
    usedJokeOrMetaphor:
      typeof payload.usedJokeOrMetaphor === 'string' ? payload.usedJokeOrMetaphor : undefined,
  };
}
