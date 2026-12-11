import { soundEngine } from '../lib/soundEngine';

export interface ShipSfxOptions {
  sanctumMode?: boolean;
  textOnly?: boolean;
}

interface ShipSfxContext {
  sanctumMode: boolean;
  textOnly: boolean;
}

let currentContext: ShipSfxContext = {
  sanctumMode: false,
  textOnly: false,
};

export function setShipSfxContext(partial: Partial<ShipSfxContext>): void {
  currentContext = {
    ...currentContext,
    ...partial,
  };
}

export function getShipSfxContext(): ShipSfxContext {
  return { ...currentContext };
}

function getReadyAudio(
  opts?: ShipSfxOptions,
  isAlarmOrHighEnergy = false
): { ctx: AudioContext; vol: number } | null {
  if (typeof window === 'undefined') return null;
  if (soundEngine.isMuted()) return null;

  const textOnly = opts?.textOnly ?? currentContext.textOnly;
  if (textOnly) return null;

  const sanctum = opts?.sanctumMode ?? currentContext.sanctumMode;
  if (isAlarmOrHighEnergy && sanctum) {
    // Suspend alarms & jarring launch sweeps during Sanctum Resonance Mode
    return null;
  }

  const ctx = soundEngine.unlockAudioSync() ?? soundEngine.getAudioContext();
  if (!ctx) return null;
  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {
      // Ignore autoplay lock if triggered outside user gesture
    });
  }
  const vol = Math.max(0.05, Math.min(1, soundEngine.getVolume()));
  return { ctx, vol };
}

/**
 * Submarine bioscanner sweep + playful two-tone decontamination warning warble.
 * Fires on Shower (Protocol C) / PM Hygiene (Protocol D) start.
 * Suspended automatically during Sanctum Resonance Mode or muted/text-only state.
 */
export function playBioScannerAlarm(opts?: ShipSfxOptions): void {
  const ready = getReadyAudio(opts, true);
  if (!ready) return;
  const { ctx, vol } = ready;
  const now = ctx.currentTime;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.32 * vol, now);
  master.connect(ctx.destination);

  // 1. Playful rising bioscanner sweep (260Hz -> 980Hz)
  const sweepOsc = ctx.createOscillator();
  const sweepGain = ctx.createGain();
  const sweepFilter = ctx.createBiquadFilter();
  sweepFilter.type = 'bandpass';
  sweepFilter.frequency.setValueAtTime(750, now);
  sweepFilter.Q.setValueAtTime(2.5, now);

  sweepOsc.type = 'sawtooth';
  sweepOsc.frequency.setValueAtTime(260, now);
  sweepOsc.frequency.exponentialRampToValueAtTime(980, now + 0.24);
  sweepOsc.frequency.exponentialRampToValueAtTime(440, now + 0.36);

  sweepGain.gain.setValueAtTime(0.0001, now);
  sweepGain.gain.exponentialRampToValueAtTime(0.45, now + 0.04);
  sweepGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

  sweepOsc.connect(sweepFilter);
  sweepFilter.connect(sweepGain);
  sweepGain.connect(master);
  sweepOsc.start(now);
  sweepOsc.stop(now + 0.4);

  // 2. Playful two-tone decontamination warning warble (2 quick alternating pairs)
  const tones = [
    { freq: 880, offset: 0.42, dur: 0.13 },
    { freq: 660, offset: 0.56, dur: 0.13 },
    { freq: 940, offset: 0.72, dur: 0.14 },
    { freq: 700, offset: 0.87, dur: 0.18 },
  ];
  tones.forEach((t) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const start = now + t.offset;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(t.freq, start);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(0.55, start + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, start + t.dur);
    osc.connect(g);
    g.connect(master);
    osc.start(start);
    osc.stop(start + t.dur + 0.02);
  });
}

/**
 * Pressurized submarine hatch seal + turbine hum.
 * Fires on Morning Launch (Protocol A), Afternoon (Protocol B), Shipyard, or Crystal Reef EVA launch.
 * Suspended automatically during Sanctum Resonance Mode or muted/text-only state.
 */
export function playAirlockLaunch(opts?: ShipSfxOptions): void {
  const ready = getReadyAudio(opts, true);
  if (!ready) return;
  const { ctx, vol } = ready;
  const now = ctx.currentTime;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.36 * vol, now);
  master.connect(ctx.destination);

  // 1. Pneumatic hatch seal hiss (filtered noise burst)
  const bufSize = Math.floor(ctx.sampleRate * 0.35);
  const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.45));
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const bandpass = ctx.createBiquadFilter();
  bandpass.type = 'bandpass';
  bandpass.frequency.setValueAtTime(1600, now);
  bandpass.frequency.exponentialRampToValueAtTime(420, now + 0.32);
  bandpass.Q.setValueAtTime(1.4, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.0001, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.55, now + 0.02);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

  noise.connect(bandpass);
  bandpass.connect(noiseGain);
  noiseGain.connect(master);
  noise.start(now);

  // 2. Heavy latch thump (145Hz -> 58Hz)
  const thumpOsc = ctx.createOscillator();
  const thumpGain = ctx.createGain();
  thumpOsc.type = 'sine';
  thumpOsc.frequency.setValueAtTime(145, now + 0.06);
  thumpOsc.frequency.exponentialRampToValueAtTime(58, now + 0.24);
  thumpGain.gain.setValueAtTime(0.0001, now + 0.06);
  thumpGain.gain.exponentialRampToValueAtTime(0.65, now + 0.075);
  thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
  thumpOsc.connect(thumpGain);
  thumpGain.connect(master);
  thumpOsc.start(now + 0.06);
  thumpOsc.stop(now + 0.28);

  // 3. Smooth turbine spool-up hum (110Hz -> 220Hz -> 165Hz)
  const turbineOsc = ctx.createOscillator();
  const turbineFilter = ctx.createBiquadFilter();
  const turbineGain = ctx.createGain();
  turbineOsc.type = 'triangle';
  turbineOsc.frequency.setValueAtTime(110, now + 0.16);
  turbineOsc.frequency.exponentialRampToValueAtTime(220, now + 0.56);
  turbineOsc.frequency.exponentialRampToValueAtTime(165, now + 0.85);
  turbineFilter.type = 'lowpass';
  turbineFilter.frequency.setValueAtTime(620, now + 0.16);
  turbineGain.gain.setValueAtTime(0.0001, now + 0.16);
  turbineGain.gain.exponentialRampToValueAtTime(0.45, now + 0.32);
  turbineGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
  turbineOsc.connect(turbineFilter);
  turbineFilter.connect(turbineGain);
  turbineGain.connect(master);
  turbineOsc.start(now + 0.16);
  turbineOsc.stop(now + 0.92);
}

/**
 * Crisp futuristic bioscanner confirmation chime.
 * Fires on step & timer completions.
 */
export function playStepScanComplete(opts?: ShipSfxOptions): void {
  const ready = getReadyAudio(opts, false);
  if (!ready) return;
  const { ctx, vol } = ready;
  const now = ctx.currentTime;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.28 * vol, now);
  master.connect(ctx.destination);

  const notes = [
    { freq: 659.25, delay: 0, dur: 0.13 }, // E5
    { freq: 880, delay: 0.065, dur: 0.15 }, // A5
    { freq: 1318.5, delay: 0.135, dur: 0.24 }, // E6
  ];
  notes.forEach((n) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const start = now + n.delay;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(n.freq, start);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(0.48, start + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, start + n.dur);
    osc.connect(g);
    g.connect(master);
    osc.start(start);
    osc.stop(start + n.dur + 0.02);
  });
}

/**
 * Deep oceanic sonar ping.
 * Fires on Stage 2+ self-cues, transitions, and Friend Sonar Pings.
 */
export function playSonarPing(opts?: ShipSfxOptions): void {
  const ready = getReadyAudio(opts, false);
  if (!ready) return;
  const { ctx, vol } = ready;
  const now = ctx.currentTime;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.3 * vol, now);
  master.connect(ctx.destination);

  // Main sonar pulse + subtle delayed oceanic echo
  [
    { freq: 1046.5, delay: 0, peak: 0.52, dur: 0.55 },
    { freq: 1046.5, delay: 0.34, peak: 0.18, dur: 0.45 },
  ].forEach((p) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const start = now + p.delay;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(p.freq, start);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(p.peak, start + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, start + p.dur);
    osc.connect(g);
    g.connect(master);
    osc.start(start);
    osc.stop(start + p.dur + 0.02);
  });
}

/**
 * Calm, warm low-frequency hull power-down chime for Nightly Lockdown (Protocol E).
 */
export function playNightlyPowerDown(opts?: ShipSfxOptions): void {
  const ready = getReadyAudio(opts, false);
  if (!ready) return;
  const { ctx, vol } = ready;
  const now = ctx.currentTime;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.32 * vol, now);
  master.connect(ctx.destination);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(900, now);
  filter.frequency.exponentialRampToValueAtTime(240, now + 0.95);
  filter.connect(master);

  // Warm descending major-third hull power-down (293.66Hz -> 220Hz -> 146.83Hz)
  const steps = [
    { freq: 293.66, delay: 0, dur: 0.35 },
    { freq: 220, delay: 0.22, dur: 0.38 },
    { freq: 146.83, delay: 0.44, dur: 0.55 },
  ];
  steps.forEach((s) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const start = now + s.delay;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(s.freq, start);
    osc.frequency.exponentialRampToValueAtTime(s.freq * 0.96, start + s.dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(0.42, start + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, start + s.dur);
    osc.connect(g);
    g.connect(filter);
    osc.start(start);
    osc.stop(start + s.dur + 0.03);
  });
}
