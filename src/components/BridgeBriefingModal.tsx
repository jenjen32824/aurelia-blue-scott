import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  HelpCircle,
  List,
  ListTodo,
  MapPin,
  Mic,
  Pause,
  Play,
  Shield,
  Sparkles,
  Volume2,
  VolumeX,
  Wrench,
  X,
} from 'lucide-react';
import { soundEngine } from '../lib/soundEngine';
import {
  prefetchBlueVoiceLine,
  speakAsBlue,
  stopBlueVoice,
  unlockBlueAudioContextSync,
} from '../services/blueVoice';
import type { ActiveSectorSelection, HorizonShipState } from '../types/horizon';

export interface TourNavigationPayload {
  tab?: 'telemetry' | 'missions' | 'transmissions';
  sector?: ActiveSectorSelection | null;
  openLists?: boolean;
}

export interface BridgeBriefingModalProps {
  open: boolean;
  shipState: HorizonShipState;
  isLedgerUnlocked: boolean;
  isCompendiumUnlocked: boolean;
  isRelicBookUnlocked: boolean;
  upgradesBayUnlocked: boolean;
  onTourNavigate?: (nav: TourNavigationPayload) => void;
  onClose: () => void;
}

interface ClipBCue {
  id: string;
  tourId: string;
  nav: TourNavigationPayload;
  atRatio: number;
  spokenSegment: string;
}

interface TourTopic {
  id: string;
  badge: string;
  title: string;
  cardSummary: string;
  icon: React.ReactNode;
  clipA: {
    tourId: string;
    nav: TourNavigationPayload;
    spoken: string;
  };
  clipBCues: ClipBCue[];
}

interface SpotlightRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

const WELCOME_HUB_SCRIPT =
  'Welcome to your Briefing Hub, Explorer Scott! Anytime you tap Briefing, I will move my cursor right across your live bridge to show you how every control works. Tap Start Full Live Screen Tour below, pick any single topic card, or tap Exit Briefing in the top-right corner anytime.';

function buildBriefingTopics(opts: {
  hasBooksUnlocked: boolean;
  hasFrontiersUnlocked: boolean;
}): TourTopic[] {
  const { hasBooksUnlocked, hasFrontiersUnlocked } = opts;

  const topics: TourTopic[] = [
    {
      id: 'top_bar_calm',
      badge: '01',
      title: 'Top Bar: Title, System Streak, My Lists & Sanctum Calm Mode',
      cardSummary:
        'Explorer Title, accurate-data System Streak, ACT 19 toward target 24 & CLT 57 toward target 82, My Lists & Sanctum Resonance.',
      icon: <Compass className="h-4 w-4 text-cyan-300" />,
      clipA: {
        tourId: 'top-identity',
        nav: { tab: 'telemetry', sector: null, openLists: false },
        spoken: "Let's walk right across the top bar of your bridge from left to right.",
      },
      clipBCues: [
        {
          id: 't1_c1',
          tourId: 'top-identity',
          nav: { tab: 'telemetry', sector: null, openLists: false },
          atRatio: 0,
          spokenSegment:
            'On the far left is your Explorer Title, which advances as your real-world independence grows.',
        },
        {
          id: 't1_c2',
          tourId: 'top-streak-scores',
          nav: { tab: 'telemetry', sector: null, openLists: false },
          atRatio: 0.2,
          spokenSegment:
            'Next is your System Streak and exam tracker—showing ACT nineteen toward your target of twenty-four, and CLT fifty-seven toward your target of eighty-two. Like any scientist, your ship relies on accurate field data: an honest rough day is never punished and keeps your streak safe, while logging inaccurate or untrue data triggers a no-lecture sensor desync that resets your streak to zero.',
        },
        {
          id: 't1_c3',
          tourId: 'top-my-lists',
          nav: { tab: 'telemetry', sector: null, openLists: false },
          atRatio: 0.66,
          spokenSegment:
            'Moving right past your volume button sits My Lists, which opens seven cloud-synced lists across your iPad and iPhone anytime.',
        },
        {
          id: 't1_c4',
          tourId: 'top-sanctum',
          nav: { tab: 'telemetry', sector: null, openLists: false },
          atRatio: 0.83,
          spokenSegment:
            'And on the far right is Sanctum Resonance, which pauses every active timer for calm four-four-six breathing whenever you feel overloaded.',
        },
      ],
    },
    {
      id: 'talking_with_blue',
      badge: '02',
      title: 'Talking With Blue & Stutter-Safe Mic',
      cardSummary:
        'Morning/Afternoon/Evening Check In, patient Tap to Speak -> Tap to Send mic, 12 studio voices & Text-Only Protocol.',
      icon: <Mic className="h-4 w-4 text-sky-300" />,
      clipA: {
        tourId: 'blue-orb-panel',
        nav: { tab: 'telemetry', sector: null, openLists: false },
        spoken: 'Right below the top bar sits my live Intercom Console.',
      },
      clipBCues: [
        {
          id: 't2_c1',
          tourId: 'blue-checkin',
          nav: { tab: 'telemetry', sector: null, openLists: false },
          atRatio: 0,
          spokenSegment:
            'Tap Check In each morning, afternoon, and evening so I can greet you, check where your day stands, and point you toward your best next step.',
        },
        {
          id: 't2_c2',
          tourId: 'blue-tap-speak',
          nav: { tab: 'telemetry', sector: null, openLists: false },
          atRatio: 0.32,
          spokenSegment:
            'Tap to Speak is your stutter-safe microphone—it never cuts you off mid-thought and waits patiently through pauses until you tap Tap to Send.',
        },
        {
          id: 't2_c3',
          tourId: 'blue-voice-select',
          nav: { tab: 'telemetry', sector: null, openLists: false },
          atRatio: 0.64,
          spokenSegment:
            "You can tap Replay Voice anytime, or open Blue's Voice to audition twelve studio voices.",
        },
        {
          id: 't2_c4',
          tourId: 'blue-text-only',
          nav: { tab: 'telemetry', sector: null, openLists: false },
          atRatio: 0.82,
          spokenSegment:
            'And whenever you want quiet, tap Text-Only Protocol to message back and forth with me silently.',
        },
      ],
    },
    {
      id: 'map_and_telemetry',
      badge: '03',
      title: 'Planetary Map & Main Telemetry Board',
      cardSummary:
        'Live Aurelia Blue map, 0–100% ship zone telemetry bars, encrypted milestones & Smart-Time Launch Card.',
      icon: <MapPin className="h-4 w-4 text-teal-300" />,
      clipA: {
        tourId: 'real-planetary-map',
        nav: { tab: 'telemetry', sector: null, openLists: false },
        spoken: 'Centered on your bridge is the live Aurelia Blue planetary map.',
      },
      clipBCues: [
        {
          id: 't3_c1',
          tourId: 'real-planetary-map',
          nav: { tab: 'telemetry', sector: null, openLists: false },
          atRatio: 0,
          spokenSegment:
            "Tap the S.S. Horizon or any of the six surface ocean zones right on this map to jump inside that zone's environment scan and daily tools.",
        },
        {
          id: 't3_c2',
          tourId: 'main-telemetry-board',
          nav: { tab: 'telemetry', sector: null, openLists: false },
          atRatio: 0.33,
          spokenSegment:
            'Below the map is Main Telemetry, where every real-world routine, study block, workout, and chore charges its matching ship zone from zero toward one hundred percent.',
        },
        {
          id: 't3_c3',
          tourId: 'telemetry-archives',
          nav: { tab: 'telemetry', sector: null, openLists: false },
          atRatio: 0.67,
          spokenSegment:
            'Rows marked Signal Encrypted are sealed ship systems that unlock automatically at future restoration milestones.',
        },
        {
          id: 't3_c4',
          tourId: 'smart-time-launch',
          nav: { tab: 'telemetry', sector: null, openLists: false },
          atRatio: 0.85,
          spokenSegment:
            'And your Smart-Time Launch Card always puts the right routine for morning, afternoon, or night one tap away.',
        },
      ],
    },
    {
      id: 'missions_and_shower',
      badge: '04',
      title: 'Phone Sync, Guided Missions & 10-Min Shower Co-Pilot',
      cardSummary:
        'Phone Sync, one-card focus with Walk Me Through This starters, hands-free Shower Co-Pilot & Nightly Lockdown.',
      icon: <Shield className="h-4 w-4 text-amber-300" />,
      clipA: {
        tourId: 'missions-grid',
        nav: { tab: 'missions', sector: null, openLists: false },
        spoken: "Next, let's open Guided Missions, where your daily routines run step by step.",
      },
      clipBCues: [
        {
          id: 't4_c1',
          tourId: 'mission-card-A',
          nav: { tab: 'missions', sector: null, openLists: false },
          atRatio: 0,
          spokenSegment:
            'Every routine starts with a real-world Phone Sync—checking your phone for Day, Date, Time, Weather, and Schedule—then shows one calm step card at a time, with a Walk Me Through This button whenever starting feels tough.',
        },
        {
          id: 't4_c2',
          tourId: 'mission-card-C',
          nav: { tab: 'missions', sector: null, openLists: false },
          atRatio: 0.44,
          spokenSegment:
            'For your ten-minute Decontamination Shower, place your iPad or iPhone dry on the bathroom counter before stepping in so I can coach every wash phase and your two-minute scalp scrub aloud hands-free.',
        },
        {
          id: 't4_c3',
          tourId: 'mission-card-E',
          nav: { tab: 'missions', sector: null, openLists: false },
          atRatio: 0.77,
          spokenSegment:
            "At night, Nightly Lockdown walks through setting your seven-thirty and wristband alarms, checking tomorrow's phone calendar, plugging your phone in, and winding down.",
        },
      ],
    },
    {
      id: 'sector_tools',
      badge: '05',
      title: 'Inside Your Zones: Refill Sheet, Study Sprints & Call Your Shot',
      cardSummary:
        'Horizon 4-week Nutrient Refill Sheet, Crystal Reef quiet 5-min Study Sprints & Shipyard Call Your Shot chore timer.',
      icon: <Wrench className="h-4 w-4 text-emerald-300" />,
      clipA: {
        tourId: 'sector-special-tool',
        nav: { tab: 'telemetry', sector: 'horizon', openLists: false },
        spoken: "Now let's look inside three ship zones you will use throughout the week.",
      },
      clipBCues: [
        {
          id: 't5_c1',
          tourId: 'sector-special-tool',
          nav: { tab: 'telemetry', sector: 'horizon', openLists: false },
          atRatio: 0,
          spokenSegment:
            'Inside S.S. Horizon, your four-week Nutrient Capsule Refill Sheet tracks filling your weekly A.M. and P.M. pill organizer and flags low bottles early so you know when to request refills.',
        },
        {
          id: 't5_c2',
          tourId: 'sector-special-tool',
          nav: { tab: 'telemetry', sector: 'crystalReef', openLists: false },
          atRatio: 0.36,
          spokenSegment:
            'Inside Crystal Reef, you pick one physical desk tool—like scratch paper or flashcards—and run quiet five-minute Study Sprints while I stay silent so you can focus.',
        },
        {
          id: 't5_c3',
          tourId: 'sector-special-tool',
          nav: { tab: 'telemetry', sector: 'shipyardSector', openLists: false },
          atRatio: 0.68,
          spokenSegment:
            'Inside Shipyard Sector, Call Your Shot lets you estimate how many minutes laundry, dishes, trash, or room tidy will take before starting to sharpen your internal clock.',
        },
        {
          id: 't5_c4',
          tourId: 'sector-return-btn',
          nav: { tab: 'telemetry', sector: 'shipyardSector', openLists: false },
          atRatio: 0.9,
          spokenSegment:
            'Tap Return to Surface Ocean Map anytime to head right back to your bridge.',
        },
      ],
    },
    {
      id: 'lists_and_transmissions',
      badge: '06',
      title: 'Using My Lists & Ship Transmissions Theater',
      cardSummary:
        'Live My Lists modal (Homework tags, To-Do, Shopping, Meal Ideas, Chores, Friend Pings) & Ship Transmissions Theater.',
      icon: <ListTodo className="h-4 w-4 text-cyan-300" />,
      clipA: {
        tourId: 'top-my-lists',
        nav: { tab: 'telemetry', sector: null, openLists: true },
        spoken:
          "Finally, let's open My Lists in action and visit your Ship Transmissions Theater.",
      },
      clipBCues: [
        {
          id: 't6_c1',
          tourId: 'top-my-lists',
          nav: { tab: 'telemetry', sector: null, openLists: true },
          atRatio: 0,
          spokenSegment:
            'Inside My Lists, you can track Homework with subject and due-date tags, To-Do items, Shopping, Meal Ideas, Chores, and Friend Pings by typing, tapping Voice Add, or asking me out loud—earning bonus zone stability whenever you check items off.',
        },
        {
          id: 't6_c2',
          tourId: 'transmissions-theater',
          nav: { tab: 'transmissions', sector: null, openLists: false },
          atRatio: 0.62,
          spokenSegment:
            'And over in Ship Transmissions, you can replay your opening crash broadcast anytime and watch new story transmissions as you restore the S.S. Horizon.',
        },
      ],
    },
  ];

  // Dynamic post-unlock guides added automatically ONLY after unlocked in shipState (spoiler-free on Day One)
  if (hasBooksUnlocked) {
    topics.push({
      id: 'unlocked_archives',
      badge: '07',
      title: 'Unlocked Ship Archives & Books',
      cardSummary: 'Browse your newly unlocked Resonance Ledger, Field Compendium, or Relic Vault.',
      icon: <BookOpen className="h-4 w-4 text-amber-300" />,
      clipA: {
        tourId: 'telemetry-archives',
        nav: { tab: 'telemetry', sector: null, openLists: false },
        spoken: 'Your unlocked ship archives are now online on Main Telemetry.',
      },
      clipBCues: [
        {
          id: 't7_c1',
          tourId: 'telemetry-archives',
          nav: { tab: 'telemetry', sector: null, openLists: false },
          atRatio: 0,
          spokenSegment:
            'Tap any unlocked archive here whenever you want to inspect recovered entries, browse field discoveries, and review what your missions restored aboard the S.S. Horizon.',
        },
      ],
    });
  }

  if (hasFrontiersUnlocked) {
    topics.push({
      id: 'unlocked_frontiers',
      badge: topics.length === 7 ? '08' : '07',
      title: 'Unlocked Frontiers & Ship Upgrades',
      cardSummary: 'Inspect newly charted ocean zones and vessel enhancements unlocked by exploration.',
      icon: <Sparkles className="h-4 w-4 text-cyan-300" />,
      clipA: {
        tourId: 'real-planetary-map',
        nav: { tab: 'telemetry', sector: null, openLists: false },
        spoken: 'New charted frontiers and drydock upgrades are now live on your map.',
      },
      clipBCues: [
        {
          id: 't8_c1',
          tourId: 'real-planetary-map',
          nav: { tab: 'telemetry', sector: null, openLists: false },
          atRatio: 0,
          spokenSegment:
            'Tap any glowing marker across the Aurelian ocean to explore newly restored ship capabilities whenever you are ready.',
        },
      ],
    });
  }

  return topics;
}

export const BridgeBriefingModal: React.FC<BridgeBriefingModalProps> = ({
  open,
  shipState,
  isLedgerUnlocked,
  isCompendiumUnlocked,
  isRelicBookUnlocked,
  upgradesBayUnlocked,
  onTourNavigate,
  onClose,
}) => {
  const [viewMode, setViewMode] = useState<'hub' | 'tour'>('hub');
  const [fullTourMode, setFullTourMode] = useState(false);
  const [topicIdx, setTopicIdx] = useState(0);
  const [activeCaption, setActiveCaption] = useState('');
  const [activeStepNum, setActiveStepNum] = useState(1);
  const [replayKey, setReplayKey] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tourMuted, setTourMuted] = useState(false);
  const [spotlightRect, setSpotlightRect] = useState<SpotlightRect | null>(null);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);
  const [cursorVisible, setCursorVisible] = useState(false);
  const [clickRippleKey, setClickRippleKey] = useState(0);
  const [voiceStatus, setVoiceStatus] = useState<'idle' | 'connecting' | 'speaking' | 'muted'>('idle');

  const mountedRef = useRef(true);
  const runSeqRef = useRef(0);
  const hubSeqRef = useRef(0);
  const activeTimersRef = useRef<number[]>([]);
  const activeTargetElRef = useRef<HTMLElement | null>(null);
  const activeNavKeyRef = useRef<string>('');
  const pendingCursorTargetRef = useRef<{ x: number; y: number } | null>(null);
  const onTourNavigateRef = useRef(onTourNavigate);
  onTourNavigateRef.current = onTourNavigate;

  const clearTimers = useCallback(() => {
    if (activeTimersRef.current.length > 0) {
      activeTimersRef.current.forEach((id) => window.clearTimeout(id));
      activeTimersRef.current = [];
    }
  }, []);

  const hasBooksUnlocked = Boolean(
    isLedgerUnlocked || isCompendiumUnlocked || isRelicBookUnlocked || shipState.earnedCapsules > 0
  );
  const hasFrontiersUnlocked = Boolean(
    upgradesBayUnlocked ||
      shipState.abyssalVisible ||
      shipState.act24Unlocked ||
      shipState.novaGloomUnlocked ||
      shipState.lucentGeodeUnlocked ||
      shipState.luminousVaultUnlocked
  );

  const topics = useMemo(
    () =>
      buildBriefingTopics({
        hasBooksUnlocked,
        hasFrontiersUnlocked,
      }),
    [hasBooksUnlocked, hasFrontiersUnlocked]
  );

  const safeTopicIdx = Math.min(topicIdx, Math.max(0, topics.length - 1));
  const currentTopic = topics[safeTopicIdx] ?? topics[0];
  const totalStepsInTopic = 1 + currentTopic.clipBCues.length;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      runSeqRef.current += 1;
      hubSeqRef.current += 1;
      clearTimers();
      stopBlueVoice();
    };
  }, [clearTimers]);

  const handleExit = useCallback(() => {
    runSeqRef.current += 1;
    hubSeqRef.current += 1;
    clearTimers();
    activeTargetElRef.current = null;
    pendingCursorTargetRef.current = null;
    stopBlueVoice();
    soundEngine.playUiClick();
    onTourNavigateRef.current?.({ openLists: false });
    onClose();
  }, [clearTimers, onClose]);

  // Escape key exits Briefing immediately from Hub or any Live Tour screen
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, handleExit]);

  // Reset modal state cleanly on open/close
  useEffect(() => {
    if (!open) {
      runSeqRef.current += 1;
      hubSeqRef.current += 1;
      clearTimers();
      activeTargetElRef.current = null;
      pendingCursorTargetRef.current = null;
      setSpotlightRect(null);
      setCursorVisible(false);
      setVoiceStatus('idle');
      stopBlueVoice();
      return;
    }

    setViewMode('hub');
    setFullTourMode(false);
    setTopicIdx(0);
    setActiveCaption('');
    setActiveStepNum(1);
    setReplayKey(0);
    setPaused(false);
    setSpotlightRect(null);
    setCursorVisible(false);
    setVoiceStatus('idle');
  }, [open, clearTimers]);

  // Welcome Hub: 1 single audio clip (zero mount-time multi-clip burst)
  useEffect(() => {
    if (!open || viewMode !== 'hub') {
      hubSeqRef.current += 1;
      return;
    }

    if (tourMuted) {
      hubSeqRef.current += 1;
      setVoiceStatus('muted');
      return;
    }

    const seqId = ++hubSeqRef.current;
    const isHubCancelled = () => !mountedRef.current || hubSeqRef.current !== seqId;
    setVoiceStatus('connecting');

    void speakAsBlue(WELCOME_HUB_SCRIPT, {
      splitLongText: false,
      duckTransmissionSfx: false,
      isCancelled: isHubCancelled,
      onPlaybackStart: () => {
        if (!isHubCancelled()) {
          setVoiceStatus('speaking');
        }
      },
    }).then(() => {
      if (!isHubCancelled()) {
        setVoiceStatus('idle');
      }
    });

    return () => {
      hubSeqRef.current += 1;
    };
  }, [open, viewMode, tourMuted]);

  // Keep spotlight rect synced if window scrolls/resizes during active tour
  useEffect(() => {
    if (!open || viewMode !== 'tour') return;
    const syncRect = () => {
      const el = activeTargetElRef.current;
      if (!el || !document.body.contains(el)) return;
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        setSpotlightRect({
          left: Math.max(4, r.left - 6),
          top: Math.max(4, r.top - 6),
          width: r.width + 12,
          height: r.height + 12,
        });
      }
    };
    window.addEventListener('resize', syncRect, { passive: true });
    window.addEventListener('scroll', syncRect, { passive: true });
    return () => {
      window.removeEventListener('resize', syncRect);
      window.removeEventListener('scroll', syncRect);
    };
  }, [open, viewMode]);

  const finishTourToHub = useCallback(() => {
    clearTimers();
    stopBlueVoice();
    activeTargetElRef.current = null;
    pendingCursorTargetRef.current = null;
    setSpotlightRect(null);
    setCursorVisible(false);
    setVoiceStatus('idle');
    setViewMode('hub');
    setFullTourMode(false);
    onTourNavigateRef.current?.({ tab: 'telemetry', sector: null, openLists: false });
  }, [clearTimers]);

  const finishOrAdvanceTopic = useCallback(() => {
    clearTimers();
    if (fullTourMode && safeTopicIdx + 1 < topics.length) {
      setTopicIdx(safeTopicIdx + 1);
      return;
    }
    finishTourToHub();
  }, [clearTimers, fullTourMode, safeTopicIdx, topics.length, finishTourToHub]);

  const handleNext = useCallback(() => {
    clearTimers();
    stopBlueVoice();
    setPaused(false);
    finishOrAdvanceTopic();
  }, [clearTimers, finishOrAdvanceTopic]);

  const handlePrev = useCallback(() => {
    clearTimers();
    stopBlueVoice();
    setPaused(false);
    if (fullTourMode && safeTopicIdx > 0) {
      setTopicIdx(safeTopicIdx - 1);
      return;
    }
    setReplayKey((k) => k + 1);
  }, [clearTimers, fullTourMode, safeTopicIdx]);

  // Core 2-Clip Continuous Choreography per Topic:
  // Clip A (8-14 words) plays immediately (`0ms` artificial delay) -> prefetches Clip B on `onPlaybackStart` ->
  // Clip B plays continuously with zero mid-topic network waits while proportional timers glide cursor & swap subtitles.
  useEffect(() => {
    if (!open || viewMode !== 'tour' || !currentTopic) {
      return;
    }

    const seqId = ++runSeqRef.current;
    const isCancelled = () => !mountedRef.current || runSeqRef.current !== seqId;
    const sleep = (ms: number) =>
      new Promise<boolean>((resolve) => {
        const t = window.setTimeout(() => resolve(!isCancelled()), ms);
        activeTimersRef.current.push(t);
      });

    const triggerCursorGlide = (target: { x: number; y: number } | null) => {
      if (!target || isCancelled()) return;
      setCursorVisible(true);
      setCursorPos(target);
      const rippleTimer = window.setTimeout(() => {
        if (!isCancelled()) {
          setClickRippleKey((k) => k + 1);
        }
      }, 360);
      activeTimersRef.current.push(rippleTimer);
    };

    const locateTargetAndSpotlight = async (
      tourId: string,
      nav: TourNavigationPayload,
      shouldGlideImmediately: boolean
    ) => {
      const nextNavKey = `${nav.tab ?? ''}|${nav.sector ?? ''}|${Boolean(nav.openLists)}`;
      const navChanged = activeNavKeyRef.current !== nextNavKey;
      activeNavKeyRef.current = nextNavKey;
      onTourNavigateRef.current?.(nav);

      if (navChanged) {
        if (!(await sleep(90))) return;
      }

      const queryBestTarget = (): HTMLElement | null => {
        // When My Lists modal is explicitly opened in Topic 06, spotlight the open modal panel cleanly
        // so the modal itself glows inside the cutout rather than being dimmed behind the backdrop.
        if (nav.openLists) {
          const modalPanel = document.querySelector<HTMLElement>(
            '[aria-label="Explorer Scott My Lists Manager"] > div'
          );
          if (modalPanel) return modalPanel;
        }
        return document.querySelector<HTMLElement>(`[data-tour="${tourId}"]`);
      };

      let el = queryBestTarget();
      if (!el) {
        if (!(await sleep(120))) return;
        el = queryBestTarget();
      }
      if (!el) {
        if (!(await sleep(180))) return;
        el = queryBestTarget();
      }

      if (isCancelled()) return;
      activeTargetElRef.current = el;

      if (!el) {
        setSpotlightRect(null);
        pendingCursorTargetRef.current = null;
        return;
      }

      if (!nav.openLists) {
        const preRect = el.getBoundingClientRect();
        const safeTop = 84;
        const safeBottom = window.innerHeight - 165;
        if (preRect.top < safeTop || preRect.bottom > safeBottom) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          if (!(await sleep(240))) return;
        }
      }

      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0 || isCancelled()) {
        setSpotlightRect(null);
        pendingCursorTargetRef.current = null;
        return;
      }

      setSpotlightRect({
        left: Math.max(4, rect.left - 6),
        top: Math.max(4, rect.top - 6),
        width: rect.width + 12,
        height: rect.height + 12,
      });

      const targetCursor = nav.openLists
        ? {
            x: Math.min(window.innerWidth - 28, Math.max(20, rect.left + rect.width * 0.28)),
            y: Math.min(window.innerHeight - 28, Math.max(20, rect.top + 34)),
          }
        : {
            x: Math.min(window.innerWidth - 28, Math.max(20, rect.left + rect.width * 0.52)),
            y: Math.min(window.innerHeight - 28, Math.max(20, rect.top + rect.height * 0.5)),
          };

      pendingCursorTargetRef.current = targetCursor;

      setCursorPos((prev) =>
        prev ?? {
          x: Math.round(window.innerWidth * 0.5),
          y: Math.round(window.innerHeight * 0.45),
        }
      );
      setCursorVisible(true);

      if (shouldGlideImmediately) {
        triggerCursorGlide(targetCursor);
      }
    };

    void (async () => {
      clearTimers();
      activeNavKeyRef.current = '';
      setActiveCaption(currentTopic.clipA.spoken);
      setActiveStepNum(1);

      const clipBText = currentTopic.clipBCues.map((c) => c.spokenSegment).join(' ');

      if (paused) {
        stopBlueVoice();
        setVoiceStatus(tourMuted ? 'muted' : 'idle');
        await locateTargetAndSpotlight(currentTopic.clipA.tourId, currentTopic.clipA.nav, false);
        return;
      }

      if (tourMuted) {
        setVoiceStatus('muted');
        await locateTargetAndSpotlight(currentTopic.clipA.tourId, currentTopic.clipA.nav, true);
        if (!(await sleep(2200))) return;

        for (let i = 0; i < currentTopic.clipBCues.length; i += 1) {
          if (isCancelled()) return;
          const cue = currentTopic.clipBCues[i];
          setActiveCaption(cue.spokenSegment);
          setActiveStepNum(i + 2);
          await locateTargetAndSpotlight(cue.tourId, cue.nav, true);
          const wordCount = cue.spokenSegment.trim().split(/\s+/).filter(Boolean).length;
          const holdMs = Math.max(3000, Math.round(wordCount * 330));
          if (!(await sleep(holdMs))) return;
        }

        if (!isCancelled()) {
          finishOrAdvanceTopic();
        }
        return;
      }

      // === CLIP A: Instant short opener (`0ms` artificial delay) ===
      setVoiceStatus('connecting');
      let clipAStarted = false;
      const clipALocatePromise = locateTargetAndSpotlight(
        currentTopic.clipA.tourId,
        currentTopic.clipA.nav,
        false
      );

      const resA = await speakAsBlue(currentTopic.clipA.spoken, {
        splitLongText: false,
        duckTransmissionSfx: false,
        isCancelled,
        onPlaybackStart: () => {
          if (isCancelled()) return;
          clipAStarted = true;
          setVoiceStatus('speaking');
          if (pendingCursorTargetRef.current) {
            triggerCursorGlide(pendingCursorTargetRef.current);
          } else {
            void clipALocatePromise.then(() => {
              if (!isCancelled() && pendingCursorTargetRef.current) {
                triggerCursorGlide(pendingCursorTargetRef.current);
              }
            });
          }
          // Silently pre-buffer Clip B while Clip A plays -> ZERO mid-topic pause!
          void prefetchBlueVoiceLine(clipBText);
        },
      });

      if (isCancelled()) return;
      await clipALocatePromise;
      if (isCancelled()) return;

      if (!resA.ok && !clipAStarted) {
        triggerCursorGlide(pendingCursorTargetRef.current);
        void prefetchBlueVoiceLine(clipBText);
        if (!(await sleep(2200))) return;
      }

      if (!(await sleep(180))) return;

      // === CLIP B: One continuous buffered track for every remaining control in this Topic ===
      const firstCue = currentTopic.clipBCues[0];
      if (!firstCue) {
        finishOrAdvanceTopic();
        return;
      }

      setActiveCaption(firstCue.spokenSegment);
      setActiveStepNum(2);
      setVoiceStatus('connecting');

      let clipBStarted = false;
      const firstCueLocatePromise = locateTargetAndSpotlight(firstCue.tourId, firstCue.nav, false);

      const scheduleClipBCues = (totalDurationMs: number) => {
        currentTopic.clipBCues.forEach((cue, idx) => {
          const fireAtMs = idx === 0 ? 0 : Math.max(200, Math.round(totalDurationMs * cue.atRatio));
          const timerId = window.setTimeout(() => {
            if (isCancelled()) return;
            setActiveCaption(cue.spokenSegment);
            setActiveStepNum(idx + 2);
            void locateTargetAndSpotlight(cue.tourId, cue.nav, true);

            // At the final cue of Clip B, silently pre-buffer the next topic's short Clip A (when in Full Tour)
            if (idx === currentTopic.clipBCues.length - 1 && fullTourMode) {
              const nextTopic = topics[safeTopicIdx + 1];
              if (nextTopic) {
                void prefetchBlueVoiceLine(nextTopic.clipA.spoken);
              }
            }
          }, fireAtMs);
          activeTimersRef.current.push(timerId);
        });
      };

      const resB = await speakAsBlue(clipBText, {
        splitLongText: false,
        duckTransmissionSfx: false,
        isCancelled,
        onPlaybackStart: (durationSec) => {
          if (isCancelled()) return;
          clipBStarted = true;
          setVoiceStatus('speaking');
          const durationMs = Math.max(4000, Math.round(durationSec * 1000));
          if (pendingCursorTargetRef.current) {
            triggerCursorGlide(pendingCursorTargetRef.current);
          } else {
            void firstCueLocatePromise.then(() => {
              if (!isCancelled() && pendingCursorTargetRef.current) {
                triggerCursorGlide(pendingCursorTargetRef.current);
              }
            });
          }
          scheduleClipBCues(durationMs);
        },
      });

      if (isCancelled()) return;

      if (!resB.ok && !clipBStarted) {
        const estimatedWords = clipBText.trim().split(/\s+/).filter(Boolean).length;
        const fallbackMs = Math.max(5000, Math.round(estimatedWords * 340));
        scheduleClipBCues(fallbackMs);
        if (!(await sleep(fallbackMs))) return;
      }

      if (!(await sleep(450))) return;
      if (!isCancelled()) {
        finishOrAdvanceTopic();
      }
    })();

    return () => {
      runSeqRef.current += 1;
      clearTimers();
      stopBlueVoice();
    };
  }, [
    open,
    viewMode,
    currentTopic,
    safeTopicIdx,
    fullTourMode,
    topics,
    replayKey,
    paused,
    tourMuted,
    clearTimers,
    finishOrAdvanceTopic,
  ]);

  if (!open) return null;

  const startTopicTour = (idx: number, isFull: boolean) => {
    unlockBlueAudioContextSync();
    soundEngine.unlockAudioSync();
    soundEngine.playUiClick();
    hubSeqRef.current += 1;
    clearTimers();
    stopBlueVoice();
    pendingCursorTargetRef.current = null;
    setFullTourMode(isFull);
    setTopicIdx(idx);
    setReplayKey((k) => k + 1);
    setPaused(false);
    setViewMode('tour');
  };

  // Auto-flip subtitle control bar to top-14 when highlighted target sits in bottom 35% of viewport
  const shouldFlipBarToTop = Boolean(
    spotlightRect &&
      (spotlightRect.top + spotlightRect.height * 0.5 > window.innerHeight * 0.65 ||
        spotlightRect.top + spotlightRect.height > window.innerHeight - 155)
  );

  const canGoPrev = fullTourMode && safeTopicIdx > 0;
  const isLastTopicOverall = !fullTourMode || safeTopicIdx >= topics.length - 1;

  return (
    <>
      {/* Always-Pinned Top-Right Exit Button (Visible on Welcome Hub AND Every Tour Screen) */}
      <button
        type="button"
        onClick={handleExit}
        aria-label="Exit Briefing"
        className="fixed top-3 right-3 z-[120] pointer-events-auto inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border-2 border-[#00F0FF] bg-[#061224]/95 px-3.5 py-2 font-mono text-xs font-extrabold uppercase tracking-wider text-cyan-100 shadow-[0_0_24px_rgba(0,240,255,0.45)] transition-all hover:bg-cyan-500/30 hover:text-white active:scale-[0.98]"
      >
        <X className="h-4 w-4 text-[#00F0FF]" />
        <span>EXIT BRIEFING</span>
      </button>

      {viewMode === 'hub' ? (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/75 p-4 sm:p-6 backdrop-blur-sm overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="briefing-hub-heading"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              handleExit();
            }
          }}
        >
          <div className="my-auto w-full max-w-3xl rounded-2xl border border-cyan-400/55 bg-[#091426]/95 p-5 sm:p-7 shadow-[0_0_55px_rgba(0,240,255,0.2)]">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4 pr-28">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/50 bg-cyan-500/15">
                  <HelpCircle className="h-5 w-5 text-[#00F0FF]" />
                </div>
                <div>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-400">
                    Aurelia Blue · Interactive Bridge Guide
                  </p>
                  <h2
                    id="briefing-hub-heading"
                    className="mt-0.5 font-display text-xl font-bold text-slate-50 sm:text-2xl"
                  >
                    S.S. Horizon Briefing Hub
                  </h2>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-cyan-500/35 bg-slate-900/80 p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                  Blue · Welcome Briefing
                </span>
                {voiceStatus === 'connecting' && (
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-cyan-400/45 bg-cyan-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-cyan-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#00F0FF] animate-ping" />
                    <span>🔊 Connecting Blue...</span>
                  </span>
                )}
                {voiceStatus === 'speaking' && (
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-400/45 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-200">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>🔊 Blue Speaking</span>
                  </span>
                )}
              </div>
              <p className="text-sm leading-relaxed text-slate-100">{WELCOME_HUB_SCRIPT}</p>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => startTopicTour(0, true)}
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#00F0FF]/80 bg-cyan-500/25 px-5 py-2.5 font-display text-sm font-bold tracking-wide text-cyan-50 shadow-[0_0_24px_rgba(0,240,255,0.28)] transition-all hover:bg-cyan-500/35"
              >
                <Play className="h-4 w-4 fill-current text-[#00F0FF]" />
                <span>Start Full Live Screen Tour</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setTourMuted((m) => {
                    const next = !m;
                    if (next) stopBlueVoice();
                    return next;
                  });
                }}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-2.5 font-mono text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-400/60"
              >
                {tourMuted ? (
                  <>
                    <VolumeX className="h-4 w-4 text-amber-300" />
                    <span>Voice Muted</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4 text-cyan-300" />
                    <span>Voice On</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {topics.map((topic, idx) => (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => startTopicTour(idx, false)}
                  className="group flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-900/75 p-3.5 text-left transition-all hover:border-cyan-400/65 hover:bg-slate-900"
                >
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-cyan-500/35 bg-cyan-500/10">
                    {topic.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                        Section {topic.badge} · {1 + topic.clipBCues.length} steps
                      </span>
                      <ChevronRight className="h-3.5 w-3.5 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-cyan-300" />
                    </div>
                    <p className="mt-0.5 font-display text-sm font-bold text-slate-100">
                      {topic.title}
                    </p>
                    <p className="mt-1 text-xs leading-snug text-slate-400">{topic.cardSummary}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Live Screen Spotlight Cutout (Real App Screen Visible) */}
          {spotlightRect ? (
            <div
              aria-hidden="true"
              className="fixed pointer-events-none z-[105] rounded-xl border-2 border-[#00F0FF] transition-all duration-300 ease-out"
              style={{
                left: spotlightRect.left,
                top: spotlightRect.top,
                width: spotlightRect.width,
                height: spotlightRect.height,
                boxShadow: '0 0 0 9999px rgba(2, 8, 19, 0.68), 0 0 24px rgba(0, 240, 255, 0.55)',
              }}
            />
          ) : (
            <div
              aria-hidden="true"
              className="fixed inset-0 pointer-events-none z-[105] bg-[#020813]/65"
            />
          )}

          {/* Voice-Synced Glowing Cyan SVG Cursor + Click Ripple */}
          {cursorVisible && cursorPos && (
            <div
              aria-hidden="true"
              className="fixed pointer-events-none z-[112]"
              style={{
                left: cursorPos.x,
                top: cursorPos.y,
                transition:
                  'left 400ms cubic-bezier(0.22, 1, 0.36, 1), top 400ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {clickRippleKey > 0 && (
                <span
                  key={clickRippleKey}
                  className="absolute -left-5 -top-5 h-10 w-10 rounded-full border-2 border-[#00F0FF] animate-ping opacity-75"
                />
              )}
              <svg
                width="30"
                height="30"
                viewBox="0 0 28 28"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="-translate-x-1 -translate-y-1 drop-shadow-[0_0_12px_rgba(0,240,255,0.95)]"
              >
                <path
                  d="M4 3L12.5 24L15.6 15.6L24 12.5L4 3Z"
                  fill="#00F0FF"
                  stroke="#041526"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          )}

          {/* Slim Non-Obscuring Auto-Flipping Subtitle & Control Bar */}
          <div
            className={`fixed left-1/2 -translate-x-1/2 z-[115] w-[calc(100%-1.5rem)] max-w-3xl max-h-[136px] rounded-2xl border border-cyan-400/65 bg-[#071324]/95 px-4 py-2.5 shadow-[0_0_32px_rgba(0,240,255,0.24)] backdrop-blur-md transition-all duration-300 ${
              shouldFlipBarToTop ? 'top-14' : 'bottom-3'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#00F0FF] truncate">
                  {currentTopic.badge} · {currentTopic.title}
                </span>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums whitespace-nowrap">
                  Cue {activeStepNum}/{totalStepsInTopic}
                </span>
                {voiceStatus === 'connecting' && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-cyan-400/45 bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-200 whitespace-nowrap">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#00F0FF] animate-ping" />
                    <span>🔊 Connecting Blue...</span>
                  </span>
                )}
                {voiceStatus === 'speaking' && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/45 bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-200 whitespace-nowrap">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>🔊 Blue Speaking</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    runSeqRef.current += 1;
                    clearTimers();
                    stopBlueVoice();
                    soundEngine.playUiClick();
                    activeTargetElRef.current = null;
                    pendingCursorTargetRef.current = null;
                    setSpotlightRect(null);
                    setCursorVisible(false);
                    setViewMode('hub');
                    setFullTourMode(false);
                    onTourNavigateRef.current?.({ tab: 'telemetry', sector: null, openLists: false });
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 font-mono text-[11px] font-semibold text-slate-200 hover:border-cyan-400/60"
                >
                  <List className="h-3.5 w-3.5 text-cyan-300" />
                  <span>Topics</span>
                </button>

                <button
                  type="button"
                  disabled={!canGoPrev}
                  onClick={() => {
                    soundEngine.playUiClick();
                    handlePrev();
                  }}
                  aria-label="Previous section"
                  className="inline-flex h-8 items-center gap-0.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 font-mono text-[11px] font-semibold text-slate-200 hover:border-cyan-400/60 disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Prev</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setPaused((p) => {
                      const next = !p;
                      if (next) {
                        clearTimers();
                        stopBlueVoice();
                      }
                      return next;
                    });
                  }}
                  aria-label={paused ? 'Play tour' : 'Pause tour'}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-2.5 font-mono text-[11px] font-bold text-cyan-100 hover:bg-cyan-500/30"
                >
                  {paused ? (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      <span>Play</span>
                    </>
                  ) : (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      <span>Pause</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setTourMuted((m) => {
                      const next = !m;
                      if (next) {
                        clearTimers();
                        stopBlueVoice();
                      }
                      return next;
                    });
                  }}
                  aria-label={tourMuted ? 'Unmute tour voice' : 'Mute tour voice'}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400/60"
                >
                  {tourMuted ? (
                    <VolumeX className="h-3.5 w-3.5 text-amber-300" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5 text-cyan-300" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    handleNext();
                  }}
                  className="inline-flex h-8 items-center gap-0.5 rounded-lg border border-cyan-400/70 bg-cyan-500/25 px-2.5 font-mono text-[11px] font-bold text-cyan-50 hover:bg-cyan-500/35"
                >
                  <span>{isLastTopicOverall ? 'Done' : 'Next'}</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <p className="mt-1.5 max-h-[64px] overflow-y-auto text-xs sm:text-sm font-medium leading-snug text-slate-100">
              {activeCaption || currentTopic.clipA.spoken}
            </p>
          </div>
        </>
      )}
    </>
  );
};
