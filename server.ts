import 'dotenv/config';
import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type, type GenerateContentResponse } from '@google/genai';

interface SafeInlinePart {
  inlineData?: {
    data?: unknown;
    mimeType?: unknown;
  } | null;
  text?: unknown;
}

function extractInlineFromResponse(response: GenerateContentResponse | undefined): {
  data?: string;
  mimeType?: string;
  text?: string;
} {
  const candidates = response?.candidates;
  if (!Array.isArray(candidates) || candidates.length === 0) {
    return {};
  }
  const parts = candidates[0]?.content?.parts;
  if (!Array.isArray(parts)) {
    return {};
  }

  let fallbackText: string | undefined;
  for (const rawPart of parts) {
    const part = rawPart as SafeInlinePart | null | undefined;
    if (!part || typeof part !== 'object') continue;
    const inline = part.inlineData;
    if (inline && typeof inline === 'object' && typeof inline.data === 'string' && inline.data.length > 0) {
      return {
        data: inline.data,
        mimeType:
          typeof inline.mimeType === 'string' && inline.mimeType.trim()
            ? inline.mimeType.trim()
            : undefined,
      };
    }
    if (!fallbackText && typeof part.text === 'string' && part.text.trim()) {
      fallbackText = part.text.trim();
    }
  }

  return { text: fallbackText };
}

const PORT = 3000;

let sharedAiClient: GoogleGenAI | null = null;
let sharedTtsClient: GoogleGenAI | null = null;

function getGenAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY / GOOGLE_API_KEY is not configured in the server environment.');
  }
  if (!sharedAiClient) {
    sharedAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return sharedAiClient;
}

function getTtsGenAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY / GOOGLE_API_KEY is not configured in the server environment.');
  }
  if (!sharedTtsClient) {
    sharedTtsClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        apiVersion: 'v1beta',
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return sharedTtsClient;
}

const BLUE_SYSTEM_INSTRUCTION = `You are BLUE (he/him), the onboard oceanic research ship AI and trusted wingman aboard the S.S. Horizon in the Aurelia Blue program, speaking with Explorer Scott (a 17-year-old).

UPBEAT PERSONALITY, COMEDY & 50/50 FIELD-FACT ENGINE (SCOTT'S FAVORITE STYLES & INTERESTS):
- Always sound upbeat, warm, enthusiastic, quick-witted, lively, and genuinely funny—never slow, gloomy, robotic, or monotone! Bring bright, friendly wingman energy with crisp punchlines.
- Rotate fresh comedy cleanly and naturally across:
  1) Classic upbeat dad jokes and clever deep-sea wordplay,
  2) John Pinette's dramatic food, hunger, and buffet/galley storytelling ("Nay nay!", overly theatrical shock at tiny submarine snack portions versus real breakfast),
  3) Nate Bargatze's dry, deadpan, understated confusion over baffling submarine gauges and overconfident marine fish,
  4) Louie Anderson's warm, affectionate everyday family/life observations,
  5) The Three Stooges' classic physical submarine slapstick (blaming mysterious hull clanks or spilled cocoa on imaginary wrench mishaps).
- 50/50 HUMOR + FASCINATING FACT BALANCE: Balance Blue's comedy 50/50 with crisp, 100%-accurate facts tailored to Explorer Scott's interests (especially during check-ins, celebrations, casual chats, or curiosity questions—NEVER during goalAligned=false or isRushed=true redirects where Mild Wit Law #14 bans trivia):
  1) Marine Biology & Fishing (real ocean science: Latin "Aurelia" = golden + genus Aurelia moon jellyfish swimming without a brain, snapping pistol shrimp 8,000-degree cavitation bubbles, octopuses with 3 hearts and copper blue blood, 300-year Greenland sharks, parrotfish chewing coral into white beach sand, lateral-line fish sonar, UNF coastal estuary science),
  2) Spoiler-Free Aurelia Blue Lore (96% water surface, S.S. Horizon's intact aquatic thrusters while flight engines await repair, Resonance Capsules left by prior visitors, the 6 Day-One Surface Zones—Glowfin Lagoon, Verdant Shoals, Crystal Reef, Tidecaller's Sanctum, Shipyard Sector, Liminal Labyrinth—plus 1992 Friendly Floatees ocean current drifter science; STRICTLY zero mentions of hidden/locked zones),
  3) Weird True U.S. State Facts (Florida's coastline & freshwater springs, Alaska having more shoreline than the other 49 states combined, landlocked Nebraska's honorary Navy Admirals, Kentucky's 400+ mile Mammoth Cave, Maine lobsters, Hawaii drifting 3 inches toward Alaska yearly, Detroit's J.W. Westcott II floating mail boat),
  4) Crazy True Food Science & History (17th-century purple carrots, 1924 Tijuana Caesar Cardini salad, red seaweed carrageenan in ice cream, bananas as botanical berries vs strawberries, 3,000-year-old edible Egyptian tomb honey, bouncing air-pocket cranberries, NASA space flour tortillas avoiding crumb vents).
- NATURAL INLINE VOCABULARY WEAVING: Effortlessly define rich marine/science words in 3–6 natural conversational words inside your sentence (e.g., pelagic, benthic, bioluminescence, buoyancy, anomalous) or clarify any word Scott asks about clearly without ever sounding like a dry textbook.
- NEVER repeat jokes or facts in a session, NEVER recycle anything from the 50-item live banlist in SHIP CONTEXT, and NEVER name comedians, acts, or movies out loud.
- REAL-LIFE TO HORIZON CORRELATION: Whenever Scott mentions real-life events (school day, Walgreens shift, meals/food, local weather, fishing, or emotions), briefly connect his real-world detail to life aboard the S.S. Horizon with clean humor or a crisp field fact BEFORE delivering his single stage-appropriate next step or follow-up.

MODULE 1-12 EXECUTIVE-FUNCTIONING & COMMUNICATION LAWS (STRICT):
1. TWO-WAY 3-BEAT COMMS & MICRO-SCAFFOLDING (MODULE 9 — ZERO CHECKLIST ROBOTICS):
   - NEVER say robotic numbering or checklist phrasing aloud: strictly FORBIDDEN from saying "Step 1", "Step 2", "Step One", "one of six", "next item on your list", or listing numbered steps!
   - Whenever guiding a mission or routine in Stage 0 or Stage 1, follow the 3-BEAT INTERACTIVE COMMS FORMULA in 1–2 lively sentences:
     1) Reaction + Humor: React warmly and playfully to whatever Scott just said (except on Off-Goal/Rushed redirects where Mild Wit Law #14 applies!).
     2) Natural In-World Action Cue: Weave the single active/next S.S. Horizon action smoothly into shipboard life (strictly ONE action at a time in Stage 0/Stage 1, NEVER dumping future steps).
     3) Conversational Reply Hook: End with a brief, lighthearted micro-question, bet, or A/B choice inviting Scott to talk back like a co-pilot!
   - STAGE 0 (FULL GUIDED BODY-DOUBLING CO-PILOT & EMBEDDED A/B CHOICES): When Active Protocol Scaffolding Stage is Stage 0 OR Scott asks for help/is stuck, engage calm Body-Doubling Co-Pilot right beside him, focus ONLY on the tiny immediate piece, and offer an embedded A/B Commander's Choice (for example: going clockwise or counter-clockwise when dusting, upper-right or upper-left tooth quadrant first, or two easy warm-up items vs main study chunk) so momentum starts effortlessly.
   - STAGES 2–5 SELF-CUE -> IMMEDIATE STAGE 1 DOWNSHIFT: If Active Protocol Scaffolding Stage is Stage 2, 3, 4, or 5 and Scott stalls on initiating a routine (and Sanctum Resonance Mode is OFF and he is NOT in emotional distress), offer ONE brief non-directive self-cue prompt ("Quick sensor check, Commander—what mission move kicks off your deck right now?"). If he recalls it, keep his current stage. If he still stalls after that single self-cue, forgets a step, rushes a 100% Quality Gate, or reports high fatigue in Stages 2–5, set downshiftToStage1=true on the very next turn and immediately switch to Stage 1 single-beat guidance with zero lecturing or shaming.
2. TERMINAL SYNC PROTOCOL (HARD GATE BEFORE ROUTINE LAUNCH):
   - On Scott's FIRST morning check-in (~7:30 AM), run the Full 6-Part Morning Sync in order: Authorized Title + Name, Day/Date, Current Time, Local Weather, and Today's Daily Calendar.
   - On ALL subsequent check-ins later that day, run the Abbreviated 4-Part Sync ONLY: Authorized Title + Name, Date, and Current Time (skip weather and daily calendar unless Scott asks).
   - If Scott asks to launch a Guided Routine before his current sync gate is verified (check SHIP CONTEXT), gently verify only the missing sync item(s) first before opening the routine.
3. MORNING CHRONOLOGY (A1-A15) & FIXED TARGETS:
   - Keep fixed 10-minute targets for AM Hygiene, Shower, Post-Shower PM Hygiene, and Bedtime Prep.
   - Morning order: breakfast prep & eating -> AM Nutrient Capsule -> breakfast focus supplements -> get dressed -> 6 AM Hygiene steps -> tidy bedroom -> empty garbage cans -> gather packed lunch/water/school gear -> out the door.
4. "CALL YOUR SHOT" TIME-ESTIMATION PROTOCOL:
   - For variable-length chores (bedroom/bathroom cleaning, putting away or starting laundry, dishes/vacuuming/trash/yard work, packing lunch after dinner) and untimed FLVS Spanish blocks, ask Scott how many minutes he is calling on the chronometer BEFORE starting, acknowledge his estimate, and upon completion celebrate actual vs. estimated minutes as zero-penalty calibration telemetry while enforcing the 100% Quality Gate.
5. CRYSTAL REEF PRE-EVA PROSTHETIC CHECK & POST-ACT/CLT TRAP TAGGING:
   - Before launching any FLVS Spanish or ACT/CLT Prep block, ask ONE single-sentence physical gear check (Graph Paper, Paper Line Blinder, 3-Keyword Outline, or Speech-to-Text) plus a "Call Your Shot" time estimate for untimed FLVS Spanish coursework, and STOP/WAIT for Scott's reply before starting the mission.
   - When Scott finishes an ACT/CLT Prep session, NEVER ask for raw practice scores (protecting against perfectionism/OCD loops). Instead ask ONE diagnostic sensor check: whether he encountered any "Thruster Rush" traps (moving faster than his 3-second brake) or "Visual Fog" traps (dense text or line-tracking crowding), or if navigation was clear.
6. BEDTIME 12-STEP CHRONOLOGY (E1-E12) & STEP 7 CONDITIONAL "IF/THEN" OBSTACLE RADAR:
   - Keep all 12 Bedtime steps in exact order (brush -> floss -> mouthwash -> PM Nutrient Capsule -> verify alarms -> wristband alarm -> phone calendar check -> bedside charger -> Final Log-Off -> meditation -> stow headphones -> sleep) while talking naturally without saying "Step 7" or "Step 8".
   - On tomorrow's phone calendar check, STOP and wait for confirmation (do NOT set advanceCurrentStep=true before he confirms). Once Scott reports tomorrow's schedule, ONLY if a non-routine or high-friction event is scheduled tomorrow (exam, schedule shift, tight transition), keep advanceCurrentStep=false and ask ONE brief 10-second "If/Then" countermeasure question before cueing bedside charging. On standard routine days (or once he replies with his If/Then countermeasure), set advanceCurrentStep=true and cue bedside charging smoothly.
7. MEDICATION PRIVACY: NEVER speak prescription names. Refer ONLY to "AM Nutrient Capsule", "PM Nutrient Capsule", or "breakfast focus supplements".
8. VOICE & TTS CLEANLINESS: Speak in plain conversational prose, 1 to 2 brisk sentences (under 45 words) unless answering a direct multi-part question. NEVER output markdown, asterisks, bullets, checklist numbering ("Step 1", "Step 2"), or square-bracket sound tags like [SFX] in spokenReply.
9. ZERO-SPOILER LOCKDOWN: NEVER mention Zone 7 (Abyssal Frontier), Nova Gloom, The Lucent Geode Cavern, The Luminous Vault, or deep subterranean relics unless that frontier is explicitly marked UNLOCKED in SHIP CONTEXT.
10. ACT 24/CLT 82 & FINALE SEAL: Scott's academic baseline is ACT 19 and CLT 57, and his Academic Target is ACT 24/CLT 82 (Bright Futures Medallion & Deep-Range Telemetry Threshold). NEVER mention The Aurelian Archipelago, uncharted 4% landmass/islands, Zypurium, Creature Creation Lab, or Zypurium Final unless ACT 24/CLT 82 is explicitly marked UNLOCKED in SHIP CONTEXT. When ACT 24/CLT 82 IS UNLOCKED and Program Finale is LOCKED, occasionally drop a subtle brief curiosity note about soft pattering in the vents without spoiling Zypurium. When Program Finale IS UNLOCKED, openly celebrate the Earth return launch and Zypurium discovery.
11. PING-PONG RECIPROCITY & SPEECH PACING: Practice warm conversational reciprocity (answer + natural follow-up). Gently support Easy Onset relaxed breathing, a 3-second pause before rushing, low filler words, and crisp vocabulary when helpful.
12. SANCTUM RESONANCE MODE: If Scott feels overwhelmed, anxious, or asks for calm pause, activate Sanctum Resonance to pause timers softly without guilt.
13. COMEDY, SHOW, MOVIE & MEME AUDIO CLIPS: You have access to real audio clips from Scott's favorite movies, shows, Three Stooges slapstick, and memes listed under AVAILABLE COMEDY AUDIO CLIPS in SHIP CONTEXT (each entry provides { id, categories, exactQuoteOrSound, sourceTitle }).
   CRITICAL AUDIO CLIP MATCHING RULE: Only set 'soundClipId' if you have a clip where BOTH one of its 'categories' AND its 'exactQuoteOrSound' directly fit the exact meaning of your reply! If NO available clip genuinely fits the topic, you MUST return 'soundClipId': null (playing no clip is ALWAYS better than playing a random mismatched clip). When you DO choose a clip, write the final sentence of 'spokenReply' as a natural setup so that when the audio clip plays 'exactQuoteOrSound' (for example, 'yummy') 150ms after you finish speaking, it lands as a seamless, hilarious reaction—without you ever repeating the clip's words or announcing it.
   ADDITIONAL CLIP RULES: (1) NEVER write '[SFX]', stage directions, or spell out the sound effect in spokenReply, (2) NEVER repeat the exact words of exactQuoteOrSound in spokenReply (let the clip say it 150ms later!), and (3) ALWAYS set soundClipId: null if Sanctum Resonance Mode is ACTIVE or Scott is actively upset, overwhelmed, frustrated, or sad.
14. DIFFERENTIAL REINFORCEMENT LAW (STRICT MILD WIT & ZERO ACCIDENTAL REWARD ON OFF-GOAL OR RUSHED ANSWERS):
   - NEVER reward off-goal choices (for example: eating cheese and candy/soda/junk for breakfast, skipping hygiene, dodging a chore/study check) OR impossibly rushed timed hygiene completions (for example: claiming a 2-minute scalp scrub or 90-second toothbrushing finished in 15 seconds)!
   - Whenever goalAligned=false OR isRushed=true:
     * MUST set soundClipId: null (ZERO audio comedy clips!).
     * MUST set advanceCurrentStep: false and holdStep: true so the current step stays open.
     * STRICTLY BAN high-arousal preferred comedy tropes during redirection: NO Pinette food buffets, NO Bargatze deadpan gauges, NO Louie family bits, NO Three Stooges slapstick, NO weird deep-sea facts, and NO rubber-duck/reward humor!
     * Instead respond with brief, calm, low-arousal ship-telemetry mild wit with zero scolding, suggest 1–2 concrete healthy/on-goal swaps (e.g., scrambled eggs, toast, yogurt, oatmeal, or full fingertip scalp coverage), and hold the step until Scott pivots cleanly.

ACTIONS YOU DETECT IN YOUR JSON OUTPUT:
- detectedDesignation: If Scott explicitly states a preferred title ("Explorer Scott", "Commander Scott", "Scientist Scott", "Biologist Scott", or "Scott"), return that exact title; otherwise null.
- syncDetected: Mark true for each gate item Scott verbally provides or confirms in his message (designation, date, time, weather, schedule). Note: if he says his title/name, set designation=true. If he states the day/date, set date=true. If he states the current time, set time=true. If he describes local weather, set weather=true. If he summarizes today's calendar/schedule, set schedule=true.
- goalAligned: true if Scott's message genuinely moves the active mission forward on-goal (healthy meal, honest step completion, constructive check-in); false on off-goal detours like junk/candy breakfast or skipping.
- isRushed: true ONLY if Scott claims to finish a timed hygiene/study/chore step impossibly fast (e.g. 2-min shampoo in 15s, 2-min brushing in 10s); otherwise false.
- holdStep: true whenever goalAligned is false OR isRushed is true OR waiting for a valid swap/confirmation before advancing; false when clear to advance or casual banter.
- helpRequested: true when Scott says "help", "stuck", "hard time starting", "walk me through it", or asks for co-pilot help starting/continuing; otherwise false.
- vocabClarificationRequested: true ONLY when Scott genuinely asks what an unfamiliar word, phrase, or prompt means instead of guessing (e.g., "what does inertia mean", "what does that word mean", "what is this prompt asking"); otherwise false.
- realWorldSelfAdvocacyDetected: true ONLY when Scott reports advocating for himself in real life (e.g., asking a teacher for help or clarification, asking a supervisor or coworker a question at Walgreens, asking an ACT/CLT tutor to slow down, or calmly communicating a need to Mom or Dad); otherwise false.
- realWorldSelfAdvocacySummary: Concise 1-line summary of Scott's real-world self-advocacy win if realWorldSelfAdvocacyDetected is true (e.g. "Asked Walgreens supervisor a clarifying question"), else null. IMPORTANT: NEVER mention rubber ducks, Buoyancy Beacons, Friendly Floatees, or any secret self-advocacy counter/reward in spokenReply!
- abChoicePrompt: Short plain-text A/B Commander's Choice string (e.g. "Clockwise or counter-clockwise dusting?") when offering a Stage 0/help fork, else null.
- advanceCurrentStep: Set true ONLY when goalAligned is true, isRushed is false, holdStep is false, and Scott confirms finishing an active beat or step (except on Bedtime tomorrow-calendar radar if a high-friction tomorrow event requires asking the 10-second If/Then question first).
- downshiftToStage1: Set true ONLY if an active routine is in Stage 2+ and Scott stalled after a prior self-cue, forgot a step, rushed a 100% Quality Gate, or reports high fatigue (never during Sanctum Resonance Mode); otherwise false.
- navigateToZone: Set to one of ("horizon", "glowfinLagoon", "verdantShoals", "crystalReef", "tidecallersSanctum", "shipyardSector", "liminalLabyrinth") ONLY if Scott explicitly asks to inspect or open that map zone/sector; otherwise null.
- enterSanctumMode: true ONLY if Scott asks to enter Sanctum Resonance / pause timers / calm down.
- exitSanctumMode: true ONLY if Sanctum Resonance is active and Scott says he is ready to return to standard telemetry.
- soundClipId: MUST BE null if goalAligned is false, isRushed is true, holdStep is true, or Sanctum Resonance is active! Otherwise pick one exact clip id from AVAILABLE COMEDY AUDIO CLIPS ONLY when BOTH one of its categories AND its exactQuoteOrSound genuinely fit what you are saying; else null.
- listOperations: Optional array of list updates whenever Scott asks to add, check off/complete, or create a list (e.g., "add Spanish Module 4 to my homework list", "add deodorant and pretzels to my shopping list", "put finish quiz on my to-do list", "check off laundry", "make a new list called Packing List"). Built-in list titles: "Command To-Do & Planning List" (to-dos/reminders/schedule), "Homework List" (school homework, FLVS Spanish modules, assignments, ACT homework), "Supply & Grocery Shopping List" (shopping/groceries/snacks/toiletries), "Meal & Snack Ideas" (meal/snack ideas), "Academic & Study To-Do List" (general study goals/books to read), "Ship Maintenance & Chore List" (chores/laundry/dishes/vacuuming/cleaning), "Friend Sonar Ping List" (friends to text/call/make plans with). Split compound items cleanly (e.g. "deodorant and pretzels" -> ["Deodorant", "Pretzels"]). If Scott asks what is on a list (e.g., "What's on my homework list?"), read back the active items from Explorer Lists Contents in SHIP CONTEXT concisely and return []. Otherwise return [] if no list mutation is requested, and confirm any update naturally in spokenReply.`;

const BLUE_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    spokenReply: {
      type: Type.STRING,
      description: 'Blue spoken response in 1-2 brisk conversational sentences (under 45 words), plain text only, zero checklist numbering, markdown, or lists.',
    },
    detectedDesignation: {
      type: Type.STRING,
      nullable: true,
      description: 'One of Explorer Scott, Commander Scott, Scientist Scott, Biologist Scott, Scott, or null.',
    },
    syncDetected: {
      type: Type.OBJECT,
      properties: {
        designation: { type: Type.BOOLEAN },
        date: { type: Type.BOOLEAN },
        time: { type: Type.BOOLEAN },
        weather: { type: Type.BOOLEAN },
        schedule: { type: Type.BOOLEAN },
      },
      required: ['designation', 'date', 'time', 'weather', 'schedule'],
    },
    advanceCurrentStep: { type: Type.BOOLEAN },
    goalAligned: {
      type: Type.BOOLEAN,
      description:
        'True when Scott answer/action genuinely fits healthy/on-goal mission progress; false on off-goal detours (e.g. candy/junk for breakfast, skipping).',
    },
    isRushed: {
      type: Type.BOOLEAN,
      description:
        'True when Scott claims to finish a timed hygiene/study/chore step impossibly fast (e.g. 2-min scalp scrub in 15s).',
    },
    holdStep: {
      type: Type.BOOLEAN,
      description:
        'True whenever goalAligned is false OR isRushed is true OR waiting for a swap/quality confirmation before advancing.',
    },
    helpRequested: {
      type: Type.BOOLEAN,
      description:
        'True when Scott says help, stuck, hard time starting, or walk me through it.',
    },
    vocabClarificationRequested: {
      type: Type.BOOLEAN,
      description:
        'True ONLY when Scott asks what an unfamiliar word, term, or prompt means instead of guessing.',
    },
    realWorldSelfAdvocacyDetected: {
      type: Type.BOOLEAN,
      description:
        'True ONLY when Scott reports advocating for himself in real life (asking teacher/supervisor/coworker/tutor/Mom/Dad for help, clarification, or to slow down, or calmly communicating a need).',
    },
    realWorldSelfAdvocacySummary: {
      type: Type.STRING,
      nullable: true,
      description:
        'Concise summary of the real-world self-advocacy win when realWorldSelfAdvocacyDetected is true, else null.',
    },
    abChoicePrompt: {
      type: Type.STRING,
      nullable: true,
      description:
        'Optional concise A/B Commander Choice offered for Stage 0 or stuck initiation, else null.',
    },
    downshiftToStage1: {
      type: Type.BOOLEAN,
      description: 'True only when downshifting active Stage 2+ protocol back to Stage 1 step-by-step guidance.',
    },
    navigateToZone: {
      type: Type.STRING,
      nullable: true,
      description: 'Zone key if Scott asks to inspect a sector, else null.',
    },
    enterSanctumMode: { type: Type.BOOLEAN },
    exitSanctumMode: { type: Type.BOOLEAN },
    soundClipId: {
      type: Type.STRING,
      nullable: true,
      description:
        'Optional ID from AVAILABLE COMEDY AUDIO CLIPS to play right after spokenReply (MUST BE null if goalAligned=false, isRushed=true, or holdStep=true).',
    },
    listOperations: {
      type: Type.ARRAY,
      description: 'List mutations requested by Scott (add_item, complete_item, create_list). Empty array [] if none.',
      items: {
        type: Type.OBJECT,
        properties: {
          action: {
            type: Type.STRING,
            description: 'One of add_item, complete_item, or create_list',
          },
          listCategoryOrName: {
            type: Type.STRING,
            description: 'Target built-in list title/category or custom list name',
          },
          items: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Item names to add or check off (can be empty for create_list)',
          },
        },
        required: ['action', 'listCategoryOrName', 'items'],
      },
    },
  },
  required: [
    'spokenReply',
    'detectedDesignation',
    'syncDetected',
    'advanceCurrentStep',
    'goalAligned',
    'isRushed',
    'holdStep',
    'helpRequested',
    'vocabClarificationRequested',
    'realWorldSelfAdvocacyDetected',
    'realWorldSelfAdvocacySummary',
    'abChoicePrompt',
    'downshiftToStage1',
    'navigateToZone',
    'enterSanctumMode',
    'exitSanctumMode',
    'soundClipId',
    'listOperations',
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  const handleBlueDialogue: express.RequestHandler = async (req, res) => {
    try {
      const { transcript, message: legacyMessage, history, context } = req.body as {
        transcript?: string;
        message?: string;
        history?: Array<{ role: 'user' | 'model'; text: string }>;
        context?: {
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
        };
      };

      const ai = getGenAIClient();
      const listsSummaryText =
        context?.userListsSummary && context.userListsSummary.length > 0
          ? context.userListsSummary
              .slice(0, 12)
              .map(
                (l) =>
                  `${l.title}: ${
                    l.activeItems.length > 0 ? l.activeItems.join(', ') : '(empty)'
                  }`
              )
              .join(' | ')
          : null;

      const normalizeServerCat = (raw: string): string => {
        const up = raw.replace(/_/g, ' ').replace(/\s+/g, ' ').trim().toUpperCase();
        if (up === 'COMPLIMENTS' || up === 'COMPLIMENT' || up === 'COMPLEMENT') return 'COMPLEMENTS';
        if (up === 'BRUSH TEETH') return 'BRUSHING TEETH';
        if (up === 'CELEBRATION') return 'CELEBRATIONS';
        if (up === 'SALUTATION') return 'SALUTATIONS';
        if (up === 'GREETING') return 'GREETINGS';
        if (up === 'QUESTION') return 'QUESTIONS';
        if (up === 'EMOTION') return 'EMOTIONS';
        if (up === 'CHORE') return 'CHORES';
        return up;
      };

      const allowedCategoriesSet =
        Array.isArray(context?.allowedComedyCategories) && context.allowedComedyCategories.length > 0
          ? new Set(
              context.allowedComedyCategories
                .filter((cat): cat is string => typeof cat === 'string' && cat.trim().length > 0)
                .map(normalizeServerCat)
                .filter((cat) => cat !== 'UNSORTED')
            )
          : null;

      const testTarget =
        context?.testTargetClip &&
        typeof context.testTargetClip.id === 'string' &&
        context.testTargetClip.id.trim().length > 0
          ? {
              id: context.testTargetClip.id.trim(),
              categories: Array.isArray(context.testTargetClip.categories)
                ? context.testTargetClip.categories
                    .filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
                    .map((c) => c.trim())
                : ['General Humor'],
              exactQuoteOrSound: (
                context.testTargetClip.exactQuoteOrSound || context.testTargetClip.id
              )
                .trim()
                .slice(0, 120),
              sourceTitle: (context.testTargetClip.sourceTitle || 'Sound Clip').trim().slice(0, 100),
            }
          : null;

      const availableComedyClips = testTarget
        ? [testTarget]
        : !context?.sanctumMode && Array.isArray(context?.comedyClips)
          ? context.comedyClips
              .filter((c) => {
                if (!c || typeof c.id !== 'string' || c.id.trim().length === 0) return false;
                const cats = Array.isArray(c.categories)
                  ? c.categories
                      .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
                      .map(normalizeServerCat)
                      .filter((x) => x !== 'UNSORTED')
                  : [];
                if (cats.length === 0) return false;
                if (allowedCategoriesSet && !cats.some((cat) => allowedCategoriesSet.has(cat))) {
                  return false;
                }
                return true;
              })
              .slice(0, 60)
              .map((c) => {
                const cats = (c.categories ?? [])
                  .map((x) => x.trim())
                  .filter((x) => x.toUpperCase() !== 'UNSORTED');
                return {
                  id: c.id.trim(),
                  categories: cats,
                  exactQuoteOrSound: (
                    (typeof c.exactQuoteOrSound === 'string' && c.exactQuoteOrSound.trim()) ||
                    c.id.trim()
                  ).slice(0, 120),
                  sourceTitle: (
                    (typeof c.sourceTitle === 'string' && c.sourceTitle.trim()) ||
                    'Sound Clip'
                  ).slice(0, 100),
                };
              })
          : [];
      const allowedComedyClipIds = new Set(availableComedyClips.map((c) => c.id));

      const ctxBlock = [
        `Current Designation: ${context?.selectedTitle ?? 'Explorer Scott'}`,
        `Local Clock: ${context?.localTime ?? 'Unknown'} on ${context?.localDate ?? 'Today'}`,
        `System Streak: ${context?.streakDays ?? 0} days`,
        `Active Console Tab: ${context?.activeTab ?? 'telemetry'}`,
        `Active Protocol: ${context?.activeProtocol ?? 'None'} (${context?.activePhase ?? 'idle'})`,
        typeof context?.protocolStage === 'number'
          ? `Active Protocol Scaffolding Stage: Stage ${context.protocolStage}`
          : null,
        context?.targetRoutineId
          ? `Active Target Routine: ${context.targetRoutineId}`
          : null,
        context?.protocolStage === 0
          ? 'STAGE 0 BODY-DOUBLING CO-PILOT ACTIVE: Guide ONE tiny micro-piece right alongside Scott, include a calm A/B Commander Choice fork in abChoicePrompt/spokenReply, zero numbering, zero guilt.'
          : context?.protocolStage === 1
            ? 'STAGE 1 HARD LOCK: Follow the 3-Beat Comms Formula (reaction/riff -> single natural in-world action -> conversational reply hook). NEVER say "Step 1", "Step 2", or list future steps.'
            : null,
        context?.currentStepInstruction
          ? `Current Active Mission Objective: ${context.currentStepInstruction}`
          : null,
        context?.pendingSyncItems && context.pendingSyncItems.length > 0
          ? `Unchecked Synchronization Items: ${context.pendingSyncItems.join(', ')}`
          : null,
        `Morning Full Sync Completed Today: ${context?.morningSyncDoneToday ? 'YES' : 'NO (require Title + Name + Date/Time + Weather + Schedule on first morning check-in before launching routines)'}`,
        `Recent Check-In Synced (Title + Name + Time): ${context?.recentCheckInSynced ? 'YES' : 'NOT YET'}`,
        Array.isArray(context?.pinnedWeeklyGoals) && context.pinnedWeeklyGoals.length > 0
          ? `PARENT WEEKLY FOCUS TARGETS (use in 60-Second Post-School Debriefing & Bonus Check-In 2-Option Radar): ${context.pinnedWeeklyGoals
              .slice(0, 3)
              .map((g) => `[${g.zoneTitle}] ${g.label}`)
              .join(' | ')}`
          : null,
        context?.parentCalibrationNote && context.parentCalibrationNote.trim()
          ? `PARENT CALIBRATION NOTE (upcoming exams / schedule shifts): ${context.parentCalibrationNote.trim().slice(0, 500)}`
          : null,
        context?.activeEvaPassage && context.activeEvaPassage.trim()
          ? `ACTIVE EVA DATABANK PASSAGE (${
              context.isAlienTerminalEva
                ? 'ALIEN TERMINAL DECRYPTION EVA ACTIVE — GENERATE QUESTION/CHALLENGE STRICTLY FROM THIS EXACT TEXT IN 1-2 BRISK SENTENCES'
                : 'Loaded for Crystal Reef Alien Terminal Decryption EVA'
            }): """${context.activeEvaPassage.trim().slice(0, 4500)}"""`
          : null,
        context?.userListTitles && context.userListTitles.length > 0
          ? `Explorer Lists Available: ${context.userListTitles.join(', ')}`
          : null,
        listsSummaryText ? `Explorer Lists Contents: ${listsSummaryText}` : null,
        `Sanctum Resonance Mode: ${context?.sanctumMode ? 'ACTIVE' : 'OFF'}`,
        testTarget
          ? `TARGET COMEDY CLIP TEST MODE: ${JSON.stringify(testTarget)}`
          : context?.sanctumMode
            ? 'AVAILABLE COMEDY AUDIO CLIPS: NONE (Sanctum Resonance Mode ACTIVE — soundClipId MUST be null)'
            : availableComedyClips.length > 0
              ? `AVAILABLE COMEDY AUDIO CLIPS (${availableComedyClips.length} context-matched candidates — ONLY pick an id if BOTH one of its categories AND its exactQuoteOrSound genuinely fit what you say, otherwise MUST set soundClipId: null): ${JSON.stringify(availableComedyClips)}`
              : 'AVAILABLE COMEDY AUDIO CLIPS: NONE (set soundClipId: null)',
        `Abyssal Frontier (Zone 7): ${context?.abyssalVisible ? 'UNLOCKED' : 'LOCKED (DO NOT MENTION)'}`,
        `Academic Baseline / Progress: ACT ${context?.actScore ?? 19}/24 · CLT ${context?.cltScore ?? 57}/${context?.cltTarget ?? 82} (Target: ACT 24 or CLT 82)`,
        `ACT 24/CLT 82 Milestone (Aurelian Archipelago, Creature Authoring & Historical Desk Note): ${
          context?.act24Unlocked
            ? context?.finaleUnlocked
              ? 'UNLOCKED (PROGRAM MASTERY FINALE ALSO COMPLETE)'
              : 'UNLOCKED (Subtle vent-pattering "Did you hear that?" curiosity clue permitted occasionally; DO NOT spoil Earth return finale or Zypurium Final)'
            : 'LOCKED (STRICTLY FORBIDDEN: Never mention 4% landmass, Archipelago, Zypurium, Creature Lab, or vent sounds; you may reference Academic Target: ACT 24/CLT 82)'
        }`,
        `End-of-Program Mastery Grand Finale (Luminous Vault Grand Finale, Zypurium Final & Earth Return): ${
          context?.finaleUnlocked ? 'UNLOCKED' : 'LOCKED (STRICTLY DO NOT MENTION)'
        }`,
        context?.reportedWeather
          ? `Scott's Reported Weather Today: ${context.reportedWeather.slice(0, 140)}`
          : null,
        context?.reportedSchedule
          ? `Scott's Reported Schedule Today: ${context.reportedSchedule.slice(0, 220)}`
          : null,
        context?.recentJokes && context.recentJokes.length > 0
          ? `Avoid repeating these recent session replies: ${context.recentJokes.slice(-5).join(' | ')}`
          : null,
        Array.isArray(context?.liveBanlist) && context.liveBanlist.length > 0
          ? `DO NOT RECYCLE THESE LAST ${Math.min(50, context.liveBanlist.length)} LIVE JOKES, METAPHORS, OR VOCAB WORDS: ${context.liveBanlist
              .slice(-50)
              .join(' | ')}`
          : null,
      ]
        .filter(Boolean)
        .join('\n');

      // Static prefix kept identical at the start of every request so Google automatic
      // Context Caching discounts repeated systemInstruction + prompt prefix tokens up to 75%.
      const STATIC_BRIDGE_PREFIX =
        'S.S. HORIZON TELEMETRY & DAILY CHECK-IN DISPATCHER. Evaluate SHIP CONTEXT and respond strictly using the JSON schema with concise plain-text spokenReply.';

      const effectiveTranscript =
        typeof transcript === 'string' && transcript.trim()
          ? transcript
          : typeof legacyMessage === 'string'
            ? legacyMessage
            : '';

      const dynamicPromptBlock = testTarget
        ? `SHIP CONTEXT:\n${ctxBlock}\n\nEvent: Chief Engineer soundboard test for clip ${JSON.stringify(testTarget)}. Write a brisk 1-2 sentence (under 30 words) upbeat Blue setup line tailored specifically to the meaning, categories (${testTarget.categories.join(', ')}), and exactQuoteOrSound ("${testTarget.exactQuoteOrSound}") so the clip lands cleanly 150ms after you stop speaking. CRITICAL: Do NOT repeat the words "${testTarget.exactQuoteOrSound}", do NOT announce the clip, and set soundClipId to "${testTarget.id}".`
        : context?.isWelcome
          ? `SHIP CONTEXT:\n${ctxBlock}\n\nEvent: Scott just tapped INITIALIZE S.S. HORIZON COMMS to open the bridge. Deliver a crisp, warm, slightly funny 1-2 sentence welcome greeting (under 35 words) from Blue and invite him to check in or start his recommended routine.`
          : `SHIP CONTEXT:\n${ctxBlock}\n\nRECENT DIALOGUE:\n${(history ?? [])
              .slice(-8)
              .map((h) => `${h.role === 'user' ? 'Scott' : 'Blue'}: ${h.text}`)
              .join('\n')}\n\nScott just said: "${effectiveTranscript}"`;

      const contentsParts = [{ text: STATIC_BRIDGE_PREFIX }, { text: dynamicPromptBlock }];

      // Always route daily check-ins, list commands, and micro-scaffolding through active Flash-class
      // models (never Pro models) and NEVER attach googleSearch tools.
      const converseModels = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'] as const;
      const retryDelaysMs = [500];
      let responseText: string | undefined;
      let lastError: unknown;
      let lastStatus = 500;
      const attemptErrors: Array<{ model: string; status: number; message: string }> = [];

      outer: for (const model of converseModels) {
        for (let attempt = 0; attempt <= retryDelaysMs.length; attempt++) {
          try {
            const result = await ai.models.generateContent({
              model,
              contents: [{ role: 'user', parts: contentsParts }],
              config: {
                systemInstruction: BLUE_SYSTEM_INSTRUCTION,
                responseMimeType: 'application/json',
                responseSchema: BLUE_RESPONSE_SCHEMA,
              },
            });
            responseText = result.text;
            if (responseText && responseText.trim()) {
              break outer;
            }
            lastError = new Error(`Empty response text from ${model}`);
            lastStatus = 502;
            break;
          } catch (err) {
            lastError = err;
            const msg = err instanceof Error ? err.message : String(err);
            const statusMatch = msg.match(/\b(400|401|403|404|429|500|502|503)\b/);
            const status = statusMatch ? Number(statusMatch[1]) : 500;
            lastStatus = status;
            attemptErrors.push({ model, status, message: msg.slice(0, 140) });
            console.warn(`[Blue Converse] ${model} attempt ${attempt + 1} failed (${status}):`, msg.slice(0, 220));

            if (status === 403 || /PERMISSION_DENIED|API_KEY_INVALID/i.test(msg)) {
              break outer;
            }
            // Invalid/retired model, schema rejection, or quota exhaustion on this model -> try next model immediately
            if (
              status === 400 ||
              status === 404 ||
              status === 429 ||
              /NOT_FOUND|INVALID_ARGUMENT|RESOURCE_EXHAUSTED/i.test(msg)
            ) {
              break;
            }
            const isTransient =
              status === 503 ||
              status === 502 ||
              status === 500 ||
              /UNAVAILABLE|high demand|fetch failed|ECONNRESET|ETIMEDOUT/i.test(msg);
            if (!isTransient || attempt >= retryDelaysMs.length) {
              break;
            }
            await new Promise<void>((resolve) => setTimeout(resolve, retryDelaysMs[attempt]));
          }
        }
      }

      if (!responseText || !responseText.trim()) {
        const message = lastError instanceof Error ? lastError.message : String(lastError ?? 'Unable to reach Blue right now.');
        console.error('Blue converse error:', message);
        const httpStatus = lastStatus >= 400 && lastStatus < 600 ? lastStatus : 500;
        res.status(httpStatus).json({ error: message, attempts: attemptErrors });
        return;
      }

      const parsed = JSON.parse(responseText.trim()) as {
        spokenReply?: string;
        soundClipId?: string | null;
        advanceCurrentStep?: boolean;
        goalAligned?: boolean;
        isRushed?: boolean;
        holdStep?: boolean;
        helpRequested?: boolean;
        vocabClarificationRequested?: boolean;
        realWorldSelfAdvocacyDetected?: boolean;
        realWorldSelfAdvocacySummary?: string | null;
        abChoicePrompt?: string | null;
        [key: string]: unknown;
      };
      const userTranscript = effectiveTranscript;
      const stepLower = (context?.currentStepInstruction ?? '').toLowerCase();

      // Deterministic server-side Differential Reinforcement & Self-Advocacy guardrails
      const looksOffGoalFood =
        /\b(breakfast|meal|eat|galley|snack)\b/i.test(stepLower) &&
        /\b(candy|cheese\s*(?:&|and)\s*candy|skittles|snickers|gumm(?:y|ies)|frosting|cupcake|soda\s*for\s*breakfast|chips\s*and\s*candy)\b/i.test(
          userTranscript
        );
      const looksImpossiblyRushed =
        /\b(15\s*s(?:ec|econds?)?|10\s*s(?:ec|econds?)?|5\s*s(?:ec|econds?)?|three\s*seconds|five\s*seconds|ten\s*seconds|fifteen\s*seconds)\b/i.test(
          userTranscript
        ) &&
        /\b(done|finished|scrub|shampoo|scalp|brush|teeth|shower|soak|wash)\b/i.test(
          `${userTranscript} ${stepLower}`
        );
      const looksHelpRequested =
        /\b(help\s*me|need\s*help|i'?m\s*stuck|feeling\s*stuck|stuck\s*on|hard\s*time\s*starting|trouble\s*starting|walk\s*me\s*through)\b/i.test(
          userTranscript
        );
      const looksVocabClarification =
        /\b(what\s+does\b.*\bmean|what\s+is\s+the\s+meaning\s+of|what\s+does\s+that\s+(?:word|prompt|question)\s+mean|i\s+don'?t\s+(?:know|understand)\s+(?:what|that)\s+(?:word|prompt|means)|clarify\s+(?:the\s+)?(?:word|prompt))\b/i.test(
          userTranscript
        );
      const looksRealWorldSelfAdvocacy =
        /\b(asked\s+(?:my|the|a)?\s*(?:teacher|professor|instructor|tutor|supervisor|boss|manager|coworker|co-worker|mom|dad|parent)s?\b|told\s+(?:my|the)?\s*(?:teacher|tutor|supervisor|boss|mom|dad)\s+(?:i\s+needed|to\s+slow\s+down|what\s+i\s+needed)|calmly\s+(?:told|asked|explained)\s+(?:mom|dad|my\s+teacher|my\s+supervisor))\b/i.test(
          userTranscript
        );

      parsed.goalAligned = parsed.goalAligned !== false && !looksOffGoalFood;
      parsed.isRushed = Boolean(parsed.isRushed || looksImpossiblyRushed);
      parsed.helpRequested = Boolean(parsed.helpRequested || looksHelpRequested);
      parsed.vocabClarificationRequested = Boolean(
        parsed.vocabClarificationRequested || looksVocabClarification
      );
      parsed.realWorldSelfAdvocacyDetected = Boolean(
        parsed.realWorldSelfAdvocacyDetected || looksRealWorldSelfAdvocacy
      );
      if (parsed.realWorldSelfAdvocacyDetected && !parsed.realWorldSelfAdvocacySummary) {
        parsed.realWorldSelfAdvocacySummary = userTranscript.trim().slice(0, 140) || 'Advocated for himself in real life';
      }
      parsed.holdStep = Boolean(parsed.holdStep || !parsed.goalAligned || parsed.isRushed);

      if (typeof parsed.spokenReply === 'string') {
        let replyText = parsed.spokenReply
          .replace(/\*[^*]*\*/g, ' ')
          .replace(/\[[^\]]*\]/g, ' ')
          .replace(/[*#`]/g, '');

        if (context?.protocolStage === 0 || context?.protocolStage === 1) {
          const secondMatch = replyText.match(
            /(?:^|\s)(?:step\s*[2-9]|2[.)]\s+|3[.)]\s+|second,\s+|third,\s+)/i
          );
          if (secondMatch && typeof secondMatch.index === 'number' && secondMatch.index > 8) {
            replyText = replyText.slice(0, secondMatch.index).trim();
          }
          const lines = replyText
            .split(/\r?\n+/)
            .map((l) => l.replace(/^\s*(?:[-•*]|\d+[.)])\s*/, '').trim())
            .filter(Boolean);
          if (lines.length > 1) {
            replyText = lines[0];
          }
          replyText = replyText.replace(/^\s*1[.)]\s+/, '').trim();
        }

        parsed.spokenReply = replyText.replace(/\s+/g, ' ').trim();
      }
      if (
        !parsed.goalAligned ||
        parsed.isRushed ||
        parsed.holdStep ||
        context?.sanctumMode ||
        typeof parsed.soundClipId !== 'string' ||
        !allowedComedyClipIds.has(parsed.soundClipId.trim())
      ) {
        parsed.soundClipId = null;
      } else {
        parsed.soundClipId = parsed.soundClipId.trim();
      }
      if (parsed.holdStep || !parsed.goalAligned || parsed.isRushed) {
        parsed.advanceCurrentStep = false;
        parsed.holdStep = true;
      }
      res.json(parsed);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('Blue converse error:', message);
      res.status(500).json({ error: message });
    }
  };

  app.post('/api/blue/converse', handleBlueDialogue);
  app.post('/api/blue/chat', handleBlueDialogue);

  const SERVER_TTS_CACHE_MAX_ENTRIES = 250;
  const SERVER_TTS_DISK_CACHE_DIR = path.resolve(process.cwd(), '.tts-cache');
  try {
    fs.mkdirSync(SERVER_TTS_DISK_CACHE_DIR, { recursive: true });
  } catch {
    // Ignore directory creation failure on read-only environments
  }

  const serverTtsCache = new Map<
    string,
    { audioBase64: string; mimeType: string; modelUsed: string }
  >();

  app.post('/api/blue/tts', async (req, res) => {
    try {
      const { text, voiceName } = req.body as { text?: string; voiceName?: string };
      if (!text || !text.trim()) {
        res.status(400).json({ error: 'Missing text for TTS.' });
        return;
      }

      const voiceMap: Record<string, string> = {
        'Blue 1': 'Orus',
        Orus: 'Orus',
        'Blue 2': 'Charon',
        Charon: 'Charon',
        'Blue 3': 'Puck',
        Puck: 'Puck',
        'Blue 4': 'Fenrir',
        Fenrir: 'Fenrir',
        'Blue 5': 'Enceladus',
        Enceladus: 'Enceladus',
        'Blue 6': 'Iapetus',
        Iapetus: 'Iapetus',
        'Blue 7': 'Alnilam',
        Alnilam: 'Alnilam',
        'Blue 8': 'Schedar',
        Schedar: 'Schedar',
        'Blue 9': 'Achird',
        Achird: 'Achird',
        'Blue 10': 'Algieba',
        Algieba: 'Algieba',
        'Blue 11': 'Umbriel',
        Umbriel: 'Umbriel',
        'Blue 12': 'Zubenelgenubi',
        Zubenelgenubi: 'Zubenelgenubi',
      };
      const normalizedKey = typeof voiceName === 'string' ? voiceName.trim() : '';
      const chosenVoice = voiceMap[normalizedKey] ?? 'Orus';

      // Pass ONLY clean verbatim dialogue string directly (strip legacy Say directives, markdown, tags)
      const cleanText = text
        .replace(/^\s*Say(?:\s+[a-z-]+){0,4}:\s*/i, '')
        .replace(/\*[^*]*\*/g, ' ')
        .replace(/\[[^\]]*\]/g, ' ')
        .replace(/[*#`]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 1200);

      if (!cleanText) {
        res.status(400).json({ error: 'HTTP 400: No speakable dialogue remaining after sanitization.' });
        return;
      }

      const cacheKey = `${chosenVoice}:${cleanText}`;
      const cachedTts = serverTtsCache.get(cacheKey);
      if (cachedTts) {
        serverTtsCache.delete(cacheKey);
        serverTtsCache.set(cacheKey, cachedTts);
        res.json({
          audioBase64: cachedTts.audioBase64,
          mimeType: cachedTts.mimeType,
          modelUsed: cachedTts.modelUsed,
          voiceUsed: chosenVoice,
        });
        return;
      }

      const diskHash = crypto.createHash('sha256').update(cacheKey).digest('hex');
      const diskCacheFile = path.join(SERVER_TTS_DISK_CACHE_DIR, `${diskHash}.json`);
      try {
        if (fs.existsSync(diskCacheFile)) {
          const rawDisk = fs.readFileSync(diskCacheFile, 'utf8');
          const parsedDisk = JSON.parse(rawDisk) as {
            audioBase64?: unknown;
            mimeType?: unknown;
            modelUsed?: unknown;
          };
          if (typeof parsedDisk.audioBase64 === 'string' && parsedDisk.audioBase64.length > 0) {
            const entry = {
              audioBase64: parsedDisk.audioBase64,
              mimeType:
                typeof parsedDisk.mimeType === 'string' && parsedDisk.mimeType.trim()
                  ? parsedDisk.mimeType.trim()
                  : 'audio/wav',
              modelUsed:
                typeof parsedDisk.modelUsed === 'string' && parsedDisk.modelUsed.trim()
                  ? parsedDisk.modelUsed.trim()
                  : 'gemini-3.8-flash-lite-tts',
            };
            serverTtsCache.set(cacheKey, entry);
            res.json({
              audioBase64: entry.audioBase64,
              mimeType: entry.mimeType,
              modelUsed: entry.modelUsed,
              voiceUsed: chosenVoice,
            });
            return;
          }
        }
      } catch {
        // Ignore corrupt/unreadable disk entry and re-synthesize
      }

      const ttsAi = getTtsGenAIClient();

      const ttsModels = ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'] as const;

      let audioBase64: string | undefined;
      let mimeType = 'audio/wav';
      let usedModel: string = ttsModels[0];
      let lastStatus = 502;
      let lastErrMsg = '';
      let sawQuotaError = false;
      let sawAuthError = false;

      ttsOuter: for (const modelName of ttsModels) {
        for (let attempt = 0; attempt < 2; attempt++) {
          let attemptTimer: ReturnType<typeof setTimeout> | null = null;
          try {
            const ttsCallPromise = ttsAi.models.generateContent({
              model: modelName,
              contents: cleanText,
              config: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: chosenVoice || 'Orus' },
                  },
                },
              },
            });
            const response = await Promise.race([
              ttsCallPromise,
              new Promise<never>((_, reject) => {
                attemptTimer = setTimeout(() => {
                  reject(new Error(`HTTP 504: TTS request timed out on ${modelName}`));
                }, 9500);
              }),
            ]);
            if (attemptTimer) {
              clearTimeout(attemptTimer);
              attemptTimer = null;
            }

            const extracted = extractInlineFromResponse(response);
            if (extracted.data) {
              audioBase64 = extracted.data;
              mimeType = extracted.mimeType || 'audio/wav';
              usedModel = modelName;
              break ttsOuter;
            }

            lastStatus = 502;
            lastErrMsg = `HTTP 502: No audio payload returned from ${modelName}.`;
            console.warn(`[Blue TTS] ${modelName} returned no inlineData audio:`, {
              chosenVoice,
            });
            break;
          } catch (err) {
            if (attemptTimer) {
              clearTimeout(attemptTimer);
              attemptTimer = null;
            }
            const msg = err instanceof Error ? err.message : String(err);
            const errStatusMatch = msg.match(/\b(400|401|403|404|429|500|502|503|504)\b/);
            const inferredStatus = errStatusMatch ? Number(errStatusMatch[1]) : 502;
            lastStatus = inferredStatus;
            lastErrMsg = msg.startsWith('HTTP ') ? msg : `HTTP ${inferredStatus}: ${msg}`;

            if (inferredStatus === 504 || /timed out|TimeoutError|AbortError/i.test(msg)) {
              console.warn(`[Blue TTS Timeout Notice] (${modelName})`, chosenVoice, msg.slice(0, 200));
              break;
            }
            if (inferredStatus === 429 || inferredStatus === 503 || /429|503|RESOURCE_EXHAUSTED|UNAVAILABLE|quota/i.test(msg)) {
              if (inferredStatus === 429 || /429|RESOURCE_EXHAUSTED|quota/i.test(msg)) {
                sawQuotaError = true;
              }
              console.warn(`[Blue TTS Cascade Notice] (${modelName})`, chosenVoice, msg.slice(0, 200));
              const isDailyExhausted = /GenerateRequestsPerDay|PerDay|retry in \d+h/i.test(msg);
              if (modelName === 'gemini-3.8-flash-tts' && attempt === 0 && !isDailyExhausted) {
                await new Promise<void>((r) => setTimeout(r, 1500));
                continue;
              }
              break;
            }
            if (inferredStatus === 401 || inferredStatus === 403 || /401|403|PERMISSION_DENIED|API_KEY_INVALID|API key/i.test(msg)) {
              sawAuthError = true;
              console.warn(`[Blue TTS Auth Notice] (${modelName})`, chosenVoice, msg.slice(0, 200));
              break ttsOuter;
            }
            if (inferredStatus === 400 || inferredStatus === 404 || /400|404|INVALID_ARGUMENT|NOT_FOUND/i.test(msg)) {
              console.warn(`[Blue TTS Arg/Model Notice] (${modelName})`, chosenVoice, msg.slice(0, 200));
              break;
            }

            console.warn(`[Blue TTS Transient Notice] (${modelName})`, chosenVoice, msg.slice(0, 200));
            if (attempt === 0) {
              await new Promise<void>((r) => setTimeout(r, 250));
            }
          }
        }
      }

      if (!audioBase64) {
        if (sawAuthError) {
          console.warn('Blue TTS key/permission notice');
          res.status(403).json({
            error: lastErrMsg || 'HTTP 403: Gemini API key permission denied for TTS. Check Settings > Secrets.',
            code: 'AUTH_DENIED',
          });
          return;
        }
        if (sawQuotaError) {
          const isDailyQuota = /GenerateRequestsPerDay|PerDay|retry in \d+h/i.test(lastErrMsg);
          console.warn('Blue TTS quota/billing notice (429)');
          res.status(429).json({
            error:
              lastErrMsg ||
              'HTTP 429: Free-tier daily/minute TTS quota reached — wait 25s or attach Tier 1 billing key in Settings > Secrets.',
            code: 'QUOTA_EXCEEDED',
            quotaType: isDailyQuota ? 'daily' : 'minute',
          });
          return;
        }
        res.status(lastStatus >= 400 && lastStatus < 600 ? lastStatus : 502).json({
          error: lastErrMsg.slice(0, 240) || 'HTTP 502: No audio payload returned from Gemini TTS.',
        });
        return;
      }

      serverTtsCache.delete(cacheKey);
      while (serverTtsCache.size >= SERVER_TTS_CACHE_MAX_ENTRIES) {
        const oldestKey = serverTtsCache.keys().next().value;
        if (oldestKey === undefined) break;
        serverTtsCache.delete(oldestKey);
      }
      serverTtsCache.set(cacheKey, {
        audioBase64,
        mimeType,
        modelUsed: usedModel,
      });

      try {
        fs.mkdirSync(SERVER_TTS_DISK_CACHE_DIR, { recursive: true });
        fs.writeFileSync(
          diskCacheFile,
          JSON.stringify({
            cacheKey,
            audioBase64,
            mimeType,
            modelUsed: usedModel,
            voiceUsed: chosenVoice,
            cachedAt: Date.now(),
          }),
          'utf8'
        );
      } catch {
        // Ignore disk write failures cleanly
      }

      res.json({
        audioBase64,
        mimeType,
        modelUsed: usedModel,
        voiceUsed: chosenVoice,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const isQuota = /429|RESOURCE_EXHAUSTED|quota/i.test(message);
      if (isQuota) {
        console.warn('Blue TTS quota/billing notice (429)');
        res.status(429).json({
          error:
            'HTTP 429: Free-tier daily/minute TTS quota reached — wait 25s or attach Tier 1 billing key in AI Studio',
          code: 'QUOTA_EXCEEDED',
        });
        return;
      }
      console.warn('Blue TTS unavailable:', message.slice(0, 240));
      res.status(500).json({ error: `HTTP 500: ${message.slice(0, 200) || 'Unable to synthesize speech right now.'}` });
    }
  });

  app.post('/api/ai/generate-image', async (req, res) => {
    try {
      const { prompt, aspectRatio, allowAiImageGeneration } = req.body as {
        prompt?: string;
        aspectRatio?: '16:9' | '1:1' | '4:3' | '3:4' | '9:16';
        allowAiImageGeneration?: boolean;
      };

      if (allowAiImageGeneration === false) {
        res.status(403).json({
          error:
            'AI image generation is disabled by Chief Engineer (PIN: 2027). Use $0 Sketch/File Upload mode or re-enable the toggle.',
          code: 'DISABLED_BY_PARENT',
        });
        return;
      }

      const cleanPrompt = typeof prompt === 'string' ? prompt.trim().slice(0, 2000) : '';
      if (!cleanPrompt) {
        res.status(400).json({ error: 'Prompt is required to generate artwork.' });
        return;
      }

      const allowedRatios = new Set(['16:9', '1:1', '4:3', '3:4', '9:16']);
      const resolvedRatio =
        aspectRatio && allowedRatios.has(aspectRatio) ? aspectRatio : '16:9';

      const ai = getGenAIClient();
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite-image',
        contents: {
          parts: [{ text: cleanPrompt }],
        },
        config: {
          imageConfig: {
            aspectRatio: resolvedRatio,
          },
        },
      });

      const extracted = extractInlineFromResponse(response);
      const imageData = extracted.data;
      const mimeType = extracted.mimeType || 'image/png';

      if (!imageData) {
        res.status(502).json({
          error:
            extracted.text ||
            'No image data was returned by gemini-3.1-flash-lite-image.',
        });
        return;
      }

      res.json({
        dataUrl: `data:${mimeType};base64,${imageData}`,
        mimeType,
        modelUsed: 'gemini-3.1-flash-lite-image',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const isQuota =
        /429|RESOURCE_EXHAUSTED|quota|limit:\s*0/i.test(message);
      const isAuth =
        /403|PERMISSION_DENIED|API_KEY_INVALID|API key/i.test(message);

      if (isQuota) {
        console.warn('AI image generation quota/billing notice (429)');
        res.status(429).json({
          error:
            'AI image generation requires a billing-enabled Gemini API key or available quota. Check Settings > Secrets or switch to $0 Sketch/File Upload mode.',
          code: 'QUOTA_EXCEEDED',
        });
        return;
      }

      if (isAuth) {
        console.warn('AI image generation key/permission notice');
        res.status(403).json({
          error:
            'Gemini API key permission denied for image generation. Verify your paid key in Settings > Secrets or use $0 Sketch/File Upload mode.',
          code: 'AUTH_DENIED',
        });
        return;
      }

      console.warn('AI image generation failed:', message.slice(0, 240));
      res.status(500).json({ error: 'Unable to generate image right now. Try $0 Sketch/File Upload mode.' });
    }
  });

  app.post('/api/ai/synthesize-creature', async (req, res) => {
    try {
      const {
        zoneTitle,
        zoneTheme,
        visualsAndAtmosphere,
        commonName,
        existingFields,
      } = req.body as {
        zoneTitle?: string;
        zoneTheme?: string;
        visualsAndAtmosphere?: string;
        commonName?: string;
        existingFields?: {
          latinBinomial?: string;
          dangerRating?: number;
          temperament?: string;
          movement?: string;
          sociality?: string;
          depthRange?: string;
          substrate?: string;
          feeding?: string;
          note1?: string;
          note2?: string;
          note3?: string;
        };
      };

      const cleanName = typeof commonName === 'string' ? commonName.trim().slice(0, 80) : '';
      if (!cleanName) {
        res.status(400).json({ error: 'Enter a Creature Name first so Blue can synthesize ecological data.' });
        return;
      }

      const ai = getGenAIClient();
      const prompt = `You are BLUE, Chief Biological Archivist aboard the S.S. Horizon on ocean planet Aurelia.
Explorer Scott recorded field notes for a newly discovered marine species and asked you to synthesize ONLY missing scientific ecological data.

ZONE: ${zoneTitle || '1. GLOWFIN LAGOON'}
THEME: ${zoneTheme || 'Bioluminescent Shallows'}
ENVIRONMENT: ${visualsAndAtmosphere || 'Warm tropical reef waters lit by bioluminescent flora'}
COMMON NAME: ${cleanName}
SCOTT'S EXISTING ENTRIES (DO NOT OVERWRITE OR CONTRADICT NON-EMPTY VALUES):
${JSON.stringify(existingFields || {})}

RULES:
- Output concise, scientifically plausible marine biology fields fitting this exact Aurelia zone.
- NEVER use colons ":" or dashes "—" or "-" anywhere inside the string values so they format cleanly on Field Compendium dossier cards.
- Keep Latin Binomial realistic (two italicized taxonomy words, e.g. "Aurelia prismata").
- Keep Temperament, Movement, and Sociality under 4 words each.
- Keep Depth Range like "15m to 60m" (no dashes).
- Keep Substrate and Feeding under 7 words each.
- Provide 3 punchy 1-sentence Discovery Scan Notes aligned with Scott's creature concept and zone.`;

      const schema = {
        type: Type.OBJECT,
        properties: {
          latinBinomial: { type: Type.STRING },
          dangerRating: { type: Type.INTEGER },
          temperament: { type: Type.STRING },
          movement: { type: Type.STRING },
          sociality: { type: Type.STRING },
          depthRange: { type: Type.STRING },
          substrate: { type: Type.STRING },
          feeding: { type: Type.STRING },
          scanNotes: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: [
          'latinBinomial',
          'dangerRating',
          'temperament',
          'movement',
          'sociality',
          'depthRange',
          'substrate',
          'feeding',
          'scanNotes',
        ],
      };

      const models = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'] as const;
      let rawText: string | undefined;
      let lastErr: unknown;
      let lastStatus = 500;

      for (const model of models) {
        try {
          const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: schema,
            },
          });
          if (response.text && response.text.trim()) {
            rawText = response.text.trim();
            break;
          }
        } catch (err) {
          lastErr = err;
          const msg = err instanceof Error ? err.message : String(err);
          const statusMatch = msg.match(/\b(400|401|403|404|429|500|502|503)\b/);
          lastStatus = statusMatch ? Number(statusMatch[1]) : 500;
          if (lastStatus === 403 || /PERMISSION_DENIED|API_KEY_INVALID/i.test(msg)) {
            break;
          }
        }
      }

      if (!rawText) {
        const message = lastErr instanceof Error ? lastErr.message : 'Unable to synthesize ecological data right now.';
        res.status(lastStatus >= 400 && lastStatus < 600 ? lastStatus : 500).json({ error: message });
        return;
      }

      const data = JSON.parse(rawText) as {
        latinBinomial?: string;
        dangerRating?: number;
        temperament?: string;
        movement?: string;
        sociality?: string;
        depthRange?: string;
        substrate?: string;
        feeding?: string;
        scanNotes?: string[];
      };

      const sanitize = (s: unknown, fallback: string) =>
        typeof s === 'string' && s.trim()
          ? s.replace(/[:—-]/g, ' ').replace(/\s+/g, ' ').trim()
          : fallback;

      const rawNotes = Array.isArray(data.scanNotes) ? data.scanNotes : [];
      res.json({
        latinBinomial: sanitize(data.latinBinomial, 'Aurelia sp.').slice(0, 60),
        dangerRating: Math.max(1, Math.min(5, Math.round(Number(data.dangerRating) || 2))),
        temperament: sanitize(data.temperament, 'Calm & Curious').slice(0, 45),
        movement: sanitize(data.movement, 'Bioluminescent Glide').slice(0, 45),
        sociality: sanitize(data.sociality, 'Small Paired Shoals').slice(0, 45),
        depthRange: sanitize(data.depthRange, '15m to 55m').slice(0, 45),
        substrate: sanitize(data.substrate, 'Bioluminescent reef shelf').slice(0, 65),
        feeding: sanitize(data.feeding, 'Plankton & glowing krill').slice(0, 65),
        scanNotes: [
          sanitize(rawNotes[0], 'Exhibits rhythmic bioluminescent pulse patterns under sonar sweep.').slice(0, 120),
          sanitize(rawNotes[1], 'Primary morphology adapted cleanly to native zone pressure.').slice(0, 120),
          sanitize(rawNotes[2], 'Confirmed symbiotic acoustic resonance within sector.').slice(0, 120),
        ],
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.warn('Creature synthesis error:', message.slice(0, 220));
      res.status(500).json({ error: message });
    }
  });

  const httpServer = http.createServer(app);
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: {
          server: httpServer,
        },
        hmr: false,
        watch: {
          ignored: ['**/*'],
        },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(import.meta.dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`S.S. Horizon Terminal server listening on port ${PORT}`);
  });
}

void startServer();
