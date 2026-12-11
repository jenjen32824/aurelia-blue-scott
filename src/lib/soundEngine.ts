// Procedural Web Audio API synthesizer + Gemini 24kHz PCM/WAV playback for S.S. Horizon Terminal

const MASTER_VOLUME_STORAGE_KEY = 'ss_horizon_master_volume_v1';
const VOICE_SPEED_STORAGE_KEY = 'ss_horizon_voice_speed_v1';
const VOICE_SPEED_10_MIGRATION_KEY = 'ss_horizon_v_voice_speed_10';

function loadInitialVolume(): number {
  if (typeof window === 'undefined') return 0.95;
  try {
    const raw = window.localStorage.getItem(MASTER_VOLUME_STORAGE_KEY);
    if (!raw) return 0.95;
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) {
      return Math.max(0, Math.min(1, parsed));
    }
  } catch {
    // Ignore storage error
  }
  return 0.95;
}

function loadInitialVoiceSpeed(): number {
  if (typeof window === 'undefined') return 1;
  try {
    // One-time migration: overwrite any previously saved 0.91 speed to natural 1.0x
    if (window.localStorage.getItem(VOICE_SPEED_10_MIGRATION_KEY) !== '1') {
      window.localStorage.setItem(VOICE_SPEED_STORAGE_KEY, '1');
      window.localStorage.setItem(VOICE_SPEED_10_MIGRATION_KEY, '1');
      return 1;
    }
    const raw = window.localStorage.getItem(VOICE_SPEED_STORAGE_KEY);
    if (!raw) return 1;
    const parsed = Number(raw);
    if (parsed === 0.85 || parsed === 0.91 || parsed === 0.96 || parsed === 1) {
      return parsed;
    }
  } catch {
    // Ignore storage error
  }
  return 1;
}

class HorizonSoundEngine {
  private ctx: AudioContext | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private masterGain: GainNode | null = null;
  private muted = false;
  private volume = loadInitialVolume();
  private voicePlaybackRate = loadInitialVoiceSpeed();
  private unlocked = false;
  private activeSfxNodes: Array<{ stop: () => void; disconnect?: () => void }> = [];
  private sfxDuckGain: GainNode | null = null;
  private activeTrailerBedGain: GainNode | null = null;
  private voiceSpeaking = false;
  private voiceStopHandler: (() => void) | null = null;
  private activeVoiceBufferStop: (() => void) | null = null;
  private activeClipBufferStop: (() => void) | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    return this.ctx;
  }

  private getMasterOutput(ctx: AudioContext): AudioNode {
    if (!this.compressor || !this.masterGain) {
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-14, ctx.currentTime);
      comp.knee.setValueAtTime(18, ctx.currentTime);
      comp.ratio.setValueAtTime(4, ctx.currentTime);
      comp.attack.setValueAtTime(0.003, ctx.currentTime);
      comp.release.setValueAtTime(0.15, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(this.muted ? 0 : this.volume, ctx.currentTime);

      comp.connect(gain);
      gain.connect(ctx.destination);

      this.compressor = comp;
      this.masterGain = gain;
    }
    return this.compressor;
  }

  private getTransmissionSfxOutput(ctx: AudioContext): AudioNode {
    const master = this.getMasterOutput(ctx);
    if (!this.sfxDuckGain) {
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(this.voiceSpeaking ? 0.25 : 1.0, ctx.currentTime);
      gain.connect(master);
      this.sfxDuckGain = gain;
    }
    return this.sfxDuckGain;
  }

  private setSfxDucking(ducked: boolean): void {
    this.voiceSpeaking = ducked;
    if (this.ctx && this.sfxDuckGain) {
      const target = ducked ? 0.25 : 1.0;
      this.sfxDuckGain.gain.setTargetAtTime(target, this.ctx.currentTime, ducked ? 0.04 : 0.14);
    }
  }

  public registerVoiceStopHandler(handler: () => void): void {
    this.voiceStopHandler = handler;
  }

  public setVoiceSpeakingDucking(ducked: boolean): void {
    this.setSfxDucking(ducked);
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.volume, this.ctx.currentTime, 0.015);
    }
    if (muted) {
      this.stopVoiceAudio();
      this.stopSfxSequence();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setVolume(nextVol: number): void {
    const clamped = Math.max(0, Math.min(1, Number.isFinite(nextVol) ? nextVol : 0.95));
    this.volume = clamped;
    try {
      window.localStorage.setItem(MASTER_VOLUME_STORAGE_KEY, String(clamped));
    } catch {
      // Ignore storage error
    }
    if (this.ctx && this.masterGain && !this.muted) {
      this.masterGain.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.015);
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public setVoiceSpeed(nextRate: number): void {
    const allowed = nextRate === 0.85 || nextRate === 0.91 || nextRate === 0.96 || nextRate === 1;
    const resolved = allowed ? nextRate : 1;
    this.voicePlaybackRate = resolved;
    try {
      window.localStorage.setItem(VOICE_SPEED_STORAGE_KEY, String(resolved));
    } catch {
      // Ignore storage error
    }
  }

  public getVoiceSpeed(): number {
    return this.voicePlaybackRate;
  }

  public isUnlocked(): boolean {
    return this.unlocked;
  }

  public getUnlockedContext(): AudioContext | null {
    return this.ensureReady();
  }

  public getAudioContext(): AudioContext | null {
    return this.getContext();
  }

  private playSilentUnlockPulseSync(ctx: AudioContext): void {
    try {
      const out = this.getMasterOutput(ctx);
      const silentBuf = ctx.createBuffer(1, 1, 24000);
      const silentSrc = ctx.createBufferSource();
      silentSrc.buffer = silentBuf;
      silentSrc.connect(out);
      silentSrc.start(0);
    } catch {
      // Ignore if context is not yet writable
    }
  }

  public unlockAudioSync(): AudioContext | null {
    if (this.muted) return null;
    const ctx = this.getContext();
    if (!ctx) return null;
    this.getMasterOutput(ctx);
    if (ctx.state === 'suspended') {
      try {
        void ctx.resume();
      } catch {
        // Ignore resume rejection if blocked
      }
    }
    this.playSilentUnlockPulseSync(ctx);
    this.unlocked = true;
    return ctx;
  }

  public async resumeAudioContext(): Promise<AudioContext | null> {
    if (this.muted) return null;
    const ctx = this.getContext();
    if (!ctx) return null;
    this.getMasterOutput(ctx);
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Ignore resume rejection if called outside user gesture
      }
    }
    this.playSilentUnlockPulseSync(ctx);
    this.unlocked = true;
    return ctx;
  }

  // Synchronously resumes + plays 1-sample silent AudioBuffer BEFORE 80ms hardware wake-up wait (critical for iOS Safari)
  public async unlockAudioAndPlayBoot(): Promise<void> {
    const ctx = this.getContext();
    if (!ctx) {
      this.unlocked = true;
      return;
    }
    this.getMasterOutput(ctx);
    if (ctx.state === 'suspended') {
      try {
        void ctx.resume();
      } catch {
        // Ignore resume failure if blocked
      }
    }
    this.playSilentUnlockPulseSync(ctx);
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Ignore resume failure if blocked
      }
    }
    await new Promise<void>((resolve) => window.setTimeout(resolve, 80));
    this.unlocked = true;
    this.playBootChime();
  }

  // Alias preserved for compatibility
  public async unlockAndBoot(): Promise<void> {
    return this.unlockAudioAndPlayBoot();
  }

  private ensureReady(): AudioContext | null {
    if (this.muted) return null;
    const ctx = this.getContext();
    if (!ctx) return null;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    this.getMasterOutput(ctx);
    return ctx;
  }

  // a) Bright, clearly audible mid-range & upper-harmonic submarine power-up chord (1.4s)
  public playBootChime(): void {
    const ctx = this.ensureReady();
    if (!ctx) return;

    const out = this.getMasterOutput(ctx);
    const now = ctx.currentTime;

    const chordMaster = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.frequency.exponentialRampToValueAtTime(4200, now + 0.35);
    filter.frequency.exponentialRampToValueAtTime(2100, now + 1.35);

    chordMaster.gain.setValueAtTime(0.0001, now);
    chordMaster.gain.exponentialRampToValueAtTime(0.85, now + 0.055);
    chordMaster.gain.exponentialRampToValueAtTime(0.55, now + 0.55);
    chordMaster.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);

    filter.connect(chordMaster);
    chordMaster.connect(out);

    // Audible mid-range & upper harmonics: A3, E4, A4, E5, A5 (clear on iPad & laptop speakers)
    const harmonics: Array<{ freq: number; type: OscillatorType; gain: number; delay: number }> = [
      { freq: 220, type: 'triangle', gain: 0.44, delay: 0 },
      { freq: 330, type: 'sine', gain: 0.38, delay: 0.03 },
      { freq: 440, type: 'triangle', gain: 0.42, delay: 0.06 },
      { freq: 660, type: 'sine', gain: 0.34, delay: 0.09 },
      { freq: 880, type: 'sine', gain: 0.28, delay: 0.12 },
    ];

    harmonics.forEach((h) => {
      const osc = ctx.createOscillator();
      const vGain = ctx.createGain();
      const start = now + h.delay;

      osc.type = h.type;
      osc.frequency.setValueAtTime(h.freq, start);

      vGain.gain.setValueAtTime(0.0001, start);
      vGain.gain.exponentialRampToValueAtTime(h.gain, start + 0.04);
      vGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);

      osc.connect(vGain);
      vGain.connect(filter);
      osc.start(start);
      osc.stop(now + 1.44);
    });
  }

  // b) Crisp holographic console blip on button taps
  public playUiClick(): void {
    const ctx = this.ensureReady();
    if (!ctx) return;

    const out = this.getMasterOutput(ctx);
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(960, now);
    osc.frequency.exponentialRampToValueAtTime(1480, now + 0.038);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.26, now + 0.007);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  // Subtle 70ms ship-intercom acknowledge tone the instant Scott finishes transmitting
  public playIntercomAcknowledge(): void {
    const ctx = this.ensureReady();
    if (!ctx) return;

    const out = this.getMasterOutput(ctx);
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(820, now);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.045);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.24, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  // Crisp holographic digital map blip when toggling zones / returning to Aurelia Blue Map
  public playMapBlip(): void {
    const ctx = this.ensureReady();
    if (!ctx) return;

    const out = this.getMasterOutput(ctx);
    const now = ctx.currentTime;
    [740, 1240].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.045;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, start + 0.055);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.28, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.095);

      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.1);
    });
  }

  // c) Clear resonant underwater sonar ping
  public playSonarPing(targetOut?: AudioNode): void {
    const ctx = this.ensureReady();
    if (!ctx) return;

    const out = targetOut ?? this.getMasterOutput(ctx);
    const now = ctx.currentTime;

    const createEcho = (delaySec: number, peakGain: number, baseFreq: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(baseFreq, now + delaySec);
      filter.Q.setValueAtTime(3.2, now + delaySec);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now + delaySec);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.94, now + delaySec + 0.95);

      gain.gain.setValueAtTime(0.0001, now + delaySec);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + delaySec + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delaySec + 1.15);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);

      osc.start(now + delaySec);
      osc.stop(now + delaySec + 1.2);
    };

    createEcho(0, 0.44, 659.25);
    createEcho(0.25, 0.18, 654.0);
    createEcho(0.52, 0.08, 650.0);
  }

  // d) Harmonic bio-scanner sweep upon Terminal Synchronization or finishing a routine
  public playScannerSweep(): void {
    const ctx = this.ensureReady();
    if (!ctx) return;

    const out = this.getMasterOutput(ctx);
    const now = ctx.currentTime;

    const sweepOsc = ctx.createOscillator();
    const sweepGain = ctx.createGain();
    sweepOsc.type = 'sine';
    sweepOsc.frequency.setValueAtTime(340, now);
    sweepOsc.frequency.exponentialRampToValueAtTime(1260, now + 0.44);

    sweepGain.gain.setValueAtTime(0.0001, now);
    sweepGain.gain.exponentialRampToValueAtTime(0.26, now + 0.07);
    sweepGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);

    sweepOsc.connect(sweepGain);
    sweepGain.connect(out);
    sweepOsc.start(now);
    sweepOsc.stop(now + 0.5);

    [523.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const start = now + 0.3 + idx * 0.065;
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.28, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.62);

      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 0.66);
    });
  }

  // e) Multi-tone harmonic decryption chord for Resonance Capsule
  public playCapsuleChime(): void {
    const ctx = this.ensureReady();
    if (!ctx) return;

    const out = this.getMasterOutput(ctx);
    const now = ctx.currentTime;
    const notes = [392.0, 493.88, 587.33, 739.99, 987.77, 1174.66];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.06;

      osc.type = idx < 2 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.3, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.1);

      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 1.15);
    });
  }

  // e2) Sub-bass hull thrum + rising harmonic surge for 5-second Resonance Capsule celebration
  public playCapsuleCelebrationBlast(): void {
    const ctx = this.ensureReady();
    if (!ctx) return;

    const out = this.getMasterOutput(ctx);
    const now = ctx.currentTime;

    // Warm sub-bass pulse
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(98, now);
    subOsc.frequency.exponentialRampToValueAtTime(48, now + 0.95);
    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.exponentialRampToValueAtTime(0.45, now + 0.04);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);
    subOsc.connect(subGain);
    subGain.connect(out);
    subOsc.start(now);
    subOsc.stop(now + 1.1);

    // Rising cyan crystal arpeggio
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + 0.08 + idx * 0.075;
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.28, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.3);
      osc.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + 1.35);
    });
  }

  // e2b) Triumphant 4-note brass/trumpet fanfare call upon Resonance Capsule reward reveal
  // Rising major triad + octave: C4 (0.00s, 0.14s) -> E4 (0.13s, 0.14s) -> G4 (0.26s, 0.16s) -> C5 + E4/G4 chord (0.42s, 0.75s)
  public playRewardFanfare(): void {
    const ctx = this.ensureReady();
    if (!ctx) return;

    const out = this.getMasterOutput(ctx);
    const now = ctx.currentTime;

    const playBrassVoice = (
      freq: number,
      startOffset: number,
      durationSec: number,
      peakGain: number
    ) => {
      const start = now + startOffset;
      const stop = start + durationSec;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.Q.setValueAtTime(1.4, start);
      filter.frequency.setValueAtTime(600, start);
      filter.frequency.exponentialRampToValueAtTime(
        2600,
        start + Math.min(0.085, durationSec * 0.45)
      );
      filter.frequency.exponentialRampToValueAtTime(1650, stop);

      const env = ctx.createGain();
      const attackEnd = start + Math.min(0.028, durationSec * 0.25);
      const sustainEnd = Math.max(attackEnd + 0.01, stop - durationSec * 0.35);
      env.gain.setValueAtTime(0.0001, start);
      env.gain.exponentialRampToValueAtTime(peakGain, attackEnd);
      env.gain.setValueAtTime(peakGain * 0.86, sustainEnd);
      env.gain.exponentialRampToValueAtTime(0.0001, stop);

      const sawOsc = ctx.createOscillator();
      sawOsc.type = 'sawtooth';
      sawOsc.frequency.setValueAtTime(freq, start);
      sawOsc.detune.setValueAtTime(4, start);

      const triOsc = ctx.createOscillator();
      triOsc.type = 'triangle';
      triOsc.frequency.setValueAtTime(freq, start);
      triOsc.detune.setValueAtTime(-3, start);

      const sawGain = ctx.createGain();
      sawGain.gain.setValueAtTime(0.48, start);
      const triGain = ctx.createGain();
      triGain.gain.setValueAtTime(0.55, start);

      sawOsc.connect(sawGain);
      triOsc.connect(triGain);
      sawGain.connect(filter);
      triGain.connect(filter);
      filter.connect(env);
      env.connect(out);

      sawOsc.start(start);
      triOsc.start(start);
      sawOsc.stop(stop + 0.03);
      triOsc.stop(stop + 0.03);
    };

    // Rising brass call: C4 -> E4 -> G4
    playBrassVoice(261.63, 0.0, 0.14, 0.28);
    playBrassVoice(329.63, 0.13, 0.14, 0.3);
    playBrassVoice(392.0, 0.26, 0.16, 0.32);

    // Sustained triumphant C5 + E4/G4 brass chord at 0.42s held for 0.75s
    playBrassVoice(523.25, 0.42, 0.75, 0.34);
    playBrassVoice(392.0, 0.42, 0.75, 0.22);
    playBrassVoice(329.63, 0.42, 0.75, 0.2);
  }

  // e3) Lush, cinematic Long Ethereal Dream Chime for muted Capsule Opening video replacement
  // Layered warm sine/triangle shimmer pad (Cmaj9 -> Fmaj7#11), cascading crystalline bells,
  // stereo feedback delay + algorithmic reverb tail, and a resonant celestial shimmer burst at explosion.
  public playLongDreamChime(options?: {
    durationSec?: number;
    explosionAtSec?: number;
  }): { stop: (fadeSec?: number) => void; triggerExplosionBurst: () => void } {
    const noopHandle = {
      stop: () => {},
      triggerExplosionBurst: () => {},
    };
    const ctx = this.ensureReady();
    if (!ctx) return noopHandle;

    const out = this.getMasterOutput(ctx);
    const now = ctx.currentTime;
    const totalDur = Math.max(1.8, Math.min(45, options?.durationSec ?? 6.0));
    const explosionAt = Math.max(
      0.8,
      Math.min(totalDur, options?.explosionAtSec ?? Math.max(1.2, totalDur - 0.5))
    );
    const tailDur = 2.8;
    const endAudioAt = now + explosionAt + tailDur;

    const chimeMaster = ctx.createGain();
    chimeMaster.gain.setValueAtTime(0.0001, now);
    chimeMaster.gain.exponentialRampToValueAtTime(0.88, now + 0.18);
    chimeMaster.connect(out);

    const dryBus = ctx.createGain();
    dryBus.gain.setValueAtTime(0.68, now);
    dryBus.connect(chimeMaster);

    // Stereo ping-pong feedback delay network
    const delayL = ctx.createDelay(1.0);
    const delayR = ctx.createDelay(1.0);
    delayL.delayTime.setValueAtTime(0.29, now);
    delayR.delayTime.setValueAtTime(0.41, now);

    const delayFilterL = ctx.createBiquadFilter();
    const delayFilterR = ctx.createBiquadFilter();
    delayFilterL.type = 'lowpass';
    delayFilterR.type = 'lowpass';
    delayFilterL.frequency.setValueAtTime(2400, now);
    delayFilterR.frequency.setValueAtTime(2100, now);

    const fbL = ctx.createGain();
    const fbR = ctx.createGain();
    fbL.gain.setValueAtTime(0.32, now);
    fbR.gain.setValueAtTime(0.32, now);

    const wetDelayGain = ctx.createGain();
    wetDelayGain.gain.setValueAtTime(0.42, now);
    wetDelayGain.connect(chimeMaster);

    delayL.connect(delayFilterL);
    delayFilterL.connect(fbL);
    fbL.connect(delayR);
    delayR.connect(delayFilterR);
    fbR.connect(delayL);
    delayFilterR.connect(fbR);

    if (typeof ctx.createStereoPanner === 'function') {
      const panL = ctx.createStereoPanner();
      const panR = ctx.createStereoPanner();
      panL.pan.setValueAtTime(-0.58, now);
      panR.pan.setValueAtTime(0.58, now);
      delayFilterL.connect(panL);
      delayFilterR.connect(panR);
      panL.connect(wetDelayGain);
      panR.connect(wetDelayGain);
    } else {
      delayFilterL.connect(wetDelayGain);
      delayFilterR.connect(wetDelayGain);
    }

    // Procedural stereo reverb ConvolverNode (2.2s silky shimmer impulse)
    const reverbGain = ctx.createGain();
    reverbGain.gain.setValueAtTime(0.46, now);
    reverbGain.connect(chimeMaster);
    let reverbNode: ConvolverNode | null = null;
    try {
      const sampleRate = ctx.sampleRate || 44100;
      const irLen = Math.floor(sampleRate * 2.2);
      const irBuf = ctx.createBuffer(2, irLen, sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = irBuf.getChannelData(ch);
        for (let i = 0; i < irLen; i++) {
          const env = Math.pow(1 - i / irLen, 2.7);
          data[i] = (Math.random() * 2 - 1) * env * 0.45;
        }
      }
      reverbNode = ctx.createConvolver();
      reverbNode.buffer = irBuf;
      const reverbFilter = ctx.createBiquadFilter();
      reverbFilter.type = 'lowpass';
      reverbFilter.frequency.setValueAtTime(3200, now);
      reverbNode.connect(reverbFilter);
      reverbFilter.connect(reverbGain);
    } catch {
      reverbNode = null;
    }

    const wetSend = ctx.createGain();
    wetSend.gain.setValueAtTime(0.8, now);
    wetSend.connect(delayL);
    if (reverbNode) {
      wetSend.connect(reverbNode);
    }

    const activeStops: Array<() => void> = [];
    const registerOsc = (osc: OscillatorNode) => {
      activeStops.push(() => {
        try {
          osc.stop();
        } catch {
          // ignore already stopped
        }
      });
    };

    const spawnPadVoice = (
      freq: number,
      startTime: number,
      stopTime: number,
      peakGain: number,
      detuneCents: number
    ) => {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(750, startTime);
      filter.frequency.exponentialRampToValueAtTime(2600, Math.min(stopTime, now + explosionAt));

      const env = ctx.createGain();
      const midTime = Math.min(stopTime - 0.1, startTime + (stopTime - startTime) * 0.55);
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.exponentialRampToValueAtTime(peakGain * 0.72, Math.min(stopTime - 0.1, startTime + 0.75));
      env.gain.linearRampToValueAtTime(peakGain, midTime);
      env.gain.exponentialRampToValueAtTime(0.0001, stopTime);

      const sine = ctx.createOscillator();
      sine.type = 'sine';
      sine.frequency.setValueAtTime(freq, startTime);
      sine.detune.setValueAtTime(detuneCents, startTime);

      const tri = ctx.createOscillator();
      tri.type = 'triangle';
      tri.frequency.setValueAtTime(freq, startTime);
      tri.detune.setValueAtTime(-detuneCents, startTime);

      const triGain = ctx.createGain();
      triGain.gain.setValueAtTime(0.28, startTime);

      sine.connect(filter);
      tri.connect(triGain);
      triGain.connect(filter);
      filter.connect(env);
      env.connect(dryBus);
      env.connect(wetSend);

      sine.start(startTime);
      tri.start(startTime);
      sine.stop(stopTime + 0.05);
      tri.stop(stopTime + 0.05);
      registerOsc(sine);
      registerOsc(tri);
    };

    const spawnBellNote = (freq: number, startTime: number, peakGain: number, ringSec = 1.8) => {
      const bellGain = ctx.createGain();
      bellGain.gain.setValueAtTime(0.0001, startTime);
      bellGain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.015);
      bellGain.gain.exponentialRampToValueAtTime(peakGain * 0.35, startTime + 0.28);
      bellGain.gain.exponentialRampToValueAtTime(0.0001, startTime + ringSec);

      const fund = ctx.createOscillator();
      fund.type = 'sine';
      fund.frequency.setValueAtTime(freq, startTime);

      const overtone2 = ctx.createOscillator();
      overtone2.type = 'sine';
      overtone2.frequency.setValueAtTime(freq * 2.0, startTime);
      const ov2Gain = ctx.createGain();
      ov2Gain.gain.setValueAtTime(0.26, startTime);

      const overtone3 = ctx.createOscillator();
      overtone3.type = 'sine';
      overtone3.frequency.setValueAtTime(freq * 3.01, startTime);
      const ov3Gain = ctx.createGain();
      ov3Gain.gain.setValueAtTime(0.11, startTime);

      fund.connect(bellGain);
      overtone2.connect(ov2Gain);
      ov2Gain.connect(bellGain);
      overtone3.connect(ov3Gain);
      ov3Gain.connect(bellGain);

      bellGain.connect(dryBus);
      bellGain.connect(wetSend);

      fund.start(startTime);
      overtone2.start(startTime);
      overtone3.start(startTime);
      fund.stop(startTime + ringSec + 0.05);
      overtone2.stop(startTime + ringSec + 0.05);
      overtone3.stop(startTime + ringSec + 0.05);
      registerOsc(fund);
      registerOsc(overtone2);
      registerOsc(overtone3);
    };

    // Layer 1: Cmaj9 shimmer pad (C3, G3, B3, D4, E4, G4)
    const splitPoint = explosionAt * 0.56;
    const cmaj9 = [130.81, 196.0, 246.94, 293.66, 329.63, 392.0];
    cmaj9.forEach((f, idx) => {
      spawnPadVoice(f, now + idx * 0.04, now + Math.max(1.5, splitPoint + 0.9), 0.11, (idx % 2 === 0 ? 4 : -4));
    });

    // Layer 2: Fmaj7#11 shimmer swell (F3, C4, E4, A4, B4, D5) rising into explosion peak
    const fmaj7Sharp11 = [174.61, 261.63, 329.63, 440.0, 493.88, 587.33];
    const layer2Start = now + Math.max(0.45, explosionAt * 0.4);
    fmaj7Sharp11.forEach((f, idx) => {
      spawnPadVoice(f, layer2Start + idx * 0.04, Math.min(endAudioAt, now + explosionAt + 2.1), 0.125, (idx % 2 === 0 ? -5 : 5));
    });

    // Cascading crystalline bell overtones leading up to explosion
    const crystalScale = [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.51, 1479.98, 1567.98];
    const bellCount = Math.max(5, Math.min(12, Math.floor(explosionAt / 0.42)));
    for (let i = 0; i < bellCount; i++) {
      const frac = i / Math.max(1, bellCount - 1);
      const tBell = now + 0.14 + frac * Math.max(0.4, explosionAt - 0.35);
      const freq = crystalScale[i % crystalScale.length];
      spawnBellNote(freq, tBell, 0.08 + frac * 0.055, 1.9);
    }

    // Resonant celestial shimmer burst right at explosion timestamp
    let burstFired = false;
    const fireCelestialBurstAt = (burstTime: number) => {
      if (burstFired) return;
      burstFired = true;

      // Deep warm sub-bloom
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(130.81, burstTime);
      sub.frequency.exponentialRampToValueAtTime(65.41, burstTime + 1.25);
      subGain.gain.setValueAtTime(0.0001, burstTime);
      subGain.gain.exponentialRampToValueAtTime(0.32, burstTime + 0.04);
      subGain.gain.exponentialRampToValueAtTime(0.0001, burstTime + 1.45);
      sub.connect(subGain);
      subGain.connect(dryBus);
      sub.start(burstTime);
      sub.stop(burstTime + 1.5);
      registerOsc(sub);

      // Celestial Cmaj9#11 chord + rapid shimmering arpeggio cascade
      const burstBells = [523.25, 659.25, 783.99, 987.77, 1174.66, 1479.98, 1567.98, 1975.53];
      burstBells.forEach((freq, idx) => {
        spawnBellNote(freq, burstTime + idx * 0.045, 0.145, 2.5);
      });
    };

    const burstTimer = window.setTimeout(() => {
      if (ctx.state === 'running' && !burstFired) {
        fireCelestialBurstAt(ctx.currentTime);
      }
    }, Math.max(0, (explosionAt - 0.03) * 1000));

    let stopped = false;
    return {
      triggerExplosionBurst: () => {
        if (stopped || burstFired) return;
        window.clearTimeout(burstTimer);
        if (ctx.state === 'running') {
          fireCelestialBurstAt(ctx.currentTime);
        }
      },
      stop: (fadeSec = 0.2) => {
        if (stopped) return;
        stopped = true;
        window.clearTimeout(burstTimer);
        try {
          const t = ctx.currentTime;
          chimeMaster.gain.cancelScheduledValues(t);
          chimeMaster.gain.setValueAtTime(Math.max(0.0001, chimeMaster.gain.value), t);
          chimeMaster.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.04, fadeSec));
        } catch {
          // ignore
        }
        window.setTimeout(() => {
          activeStops.forEach((fn) => fn());
        }, Math.max(60, Math.round(fadeSec * 1000) + 40));
      },
    };
  }

  // f) Clear, non-startling mid-range pulse alert when 2:00 remains on a 10-minute timer
  public playTwoMinWarning(): void {
    const ctx = this.ensureReady();
    if (!ctx) return;

    const out = this.getMasterOutput(ctx);
    const now = ctx.currentTime;
    [0, 0.34].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(920, now + offset);

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(349.23, now + offset);
      osc.frequency.linearRampToValueAtTime(311.13, now + offset + 0.28);

      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.28, now + offset + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.32);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);

      osc.start(now + offset);
      osc.stop(now + offset + 0.34);
    });
  }

  // g) Distinct scene-specific procedural SFX for Ship Transmissions 01-08
  public stopSfxSequence(): void {
    this.activeTrailerBedGain = null;
    const nodes = this.activeSfxNodes.splice(0, this.activeSfxNodes.length);
    for (const node of nodes) {
      try {
        node.stop();
      } catch {
        // Already stopped
      }
      try {
        node.disconnect?.();
      } catch {
        // Ignore disconnect error
      }
    }
  }

  // Transmissions 2 & 3 (EXO-SUIT & SHIP UPGRADES): Warm celebratory chime + brass/synth chord swell + 3.5s materialization fanfare
  public playUpgradeCelebrationSound(): void {
    if (this.muted) return;
    const ctx = this.ensureReady();
    if (!ctx) return;

    this.stopSfxSequence();
    const out = this.getTransmissionSfxOutput(ctx);
    const now = ctx.currentTime;

    const scheduleVoice = (
      freq: number,
      type: OscillatorType,
      startOffset: number,
      durationSec: number,
      peakGain: number,
      filterCutoffHz?: number
    ) => {
      const start = now + startOffset;
      const stop = start + durationSec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(peakGain, start + Math.min(0.14, durationSec * 0.28));
      gain.gain.exponentialRampToValueAtTime(0.0001, stop);

      if (filterCutoffHz) {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(filterCutoffHz * 0.65, start);
        filter.frequency.exponentialRampToValueAtTime(filterCutoffHz, start + durationSec * 0.4);
        osc.connect(filter);
        filter.connect(gain);
      } else {
        osc.connect(gain);
      }
      gain.connect(out);
      osc.start(start);
      osc.stop(stop + 0.05);
      this.activeSfxNodes.push({
        stop: () => osc.stop(),
        disconnect: () => gain.disconnect(),
      });
    };

    // 0.0s: Bright celebratory opening chime arpeggio (F4 -> A4 -> C5 -> F5)
    [349.23, 440.0, 523.25, 698.46].forEach((f, idx) => {
      scheduleVoice(f, 'sine', idx * 0.085, 1.35, 0.22);
      scheduleVoice(f * 2, 'triangle', idx * 0.085, 0.8, 0.06);
    });

    // 0.25s - 3.2s: Warm triumphant brass/synth chord swell (Fmaj7 bed under Blue's intro)
    [174.61, 261.63, 349.23, 440.0, 523.25].forEach((f) => {
      scheduleVoice(f, 'triangle', 0.22, 2.9, 0.09, 1450);
      scheduleVoice(f * 1.003, 'sawtooth', 0.25, 2.7, 0.038, 1250);
    });

    // 3.5s: Materialization shimmer fanfare synced with wireframe-to-image cross-dissolve
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, idx) => {
      scheduleVoice(f, 'sine', 3.5 + idx * 0.07, 1.65, 0.18);
    });
    [261.63, 329.63, 392.0, 523.25].forEach((f) => {
      scheduleVoice(f, 'triangle', 3.52, 2.4, 0.085, 1900);
    });
  }

  // Transmissions 4 & 5-8: Deep sub-bass impact + sonar ping + majestic 4-chord orchestral brass & crystalline pad
  public playLegendaryBreachSymphony(): void {
    if (this.muted) return;
    const ctx = this.ensureReady();
    if (!ctx) return;

    this.stopSfxSequence();
    const out = this.getTransmissionSfxOutput(ctx);
    const now = ctx.currentTime;

    const scheduleTone = (
      freq: number,
      type: OscillatorType,
      startOffset: number,
      durationSec: number,
      peakGain: number,
      opts?: { endFreq?: number; attackSec?: number; cutoffStart?: number; cutoffEnd?: number }
    ) => {
      const start = now + startOffset;
      const stop = start + durationSec;
      const attack = opts?.attackSec ?? Math.min(0.25, durationSec * 0.28);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (opts?.endFreq && opts.endFreq > 0) {
        osc.frequency.exponentialRampToValueAtTime(opts.endFreq, stop);
      }
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(peakGain, start + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, stop);

      if (opts?.cutoffStart) {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(opts.cutoffStart, start);
        if (opts.cutoffEnd) {
          filter.frequency.exponentialRampToValueAtTime(opts.cutoffEnd, start + durationSec * 0.6);
        }
        osc.connect(filter);
        filter.connect(gain);
      } else {
        osc.connect(gain);
      }
      gain.connect(out);
      osc.start(start);
      osc.stop(stop + 0.06);
      this.activeSfxNodes.push({
        stop: () => osc.stop(),
        disconnect: () => gain.disconnect(),
      });
    };

    // 0.0s: Deep submarine ocean pressure boom + crystal sonar ping
    scheduleTone(55, 'sine', 0, 1.9, 0.36, { endFreq: 38, attackSec: 0.06 });
    scheduleTone(110, 'triangle', 0.04, 1.4, 0.14, { endFreq: 73.42, cutoffStart: 420 });
    scheduleTone(880, 'sine', 0.14, 1.35, 0.18, { endFreq: 874, attackSec: 0.02 });
    scheduleTone(1318.51, 'sine', 0.22, 1.1, 0.08, { attackSec: 0.03 });

    // Majestic 4-chord orchestral brass & crystalline pad progression (D -> A/C# -> Bm -> G/D resolution)
    const chords: Array<{ start: number; dur: number; freqs: number[]; shimmer: number[] }> = [
      { start: 0.55, dur: 2.3, freqs: [146.83, 220.0, 293.66], shimmer: [587.33, 880.0] },
      { start: 2.35, dur: 2.2, freqs: [138.59, 220.0, 329.63], shimmer: [659.25, 880.0] },
      { start: 4.15, dur: 2.3, freqs: [123.47, 246.94, 369.99], shimmer: [587.33, 739.99] },
      { start: 5.95, dur: 3.1, freqs: [98.0, 196.0, 293.66, 440.0], shimmer: [587.33, 880.0, 1174.66] },
    ];

    chords.forEach((chord) => {
      chord.freqs.forEach((f) => {
        scheduleTone(f, 'triangle', chord.start, chord.dur, 0.095, {
          attackSec: 0.45,
          cutoffStart: 850,
          cutoffEnd: 1850,
        });
        scheduleTone(f * 1.004, 'sawtooth', chord.start + 0.04, chord.dur - 0.1, 0.032, {
          attackSec: 0.55,
          cutoffStart: 680,
          cutoffEnd: 1500,
        });
      });
      chord.shimmer.forEach((sf, idx) => {
        scheduleTone(sf, 'sine', chord.start + 0.12 + idx * 0.08, chord.dur * 0.85, 0.075, {
          attackSec: 0.3,
        });
      });
    });
  }

  // Transmission 04 (ABYSSAL FRONTIER): Deep 38Hz crushing trench descent (0-2.8s) -> Dark heroic D-Major brass-and-sub-organ chord (2.8-6.0s)
  public playAbyssalFrontierUnlockSound(): void {
    if (this.muted) return;
    const ctx = this.ensureReady();
    if (!ctx) return;

    this.stopSfxSequence();
    const out = this.getTransmissionSfxOutput(ctx);
    const now = ctx.currentTime;

    const scheduleTone = (
      freq: number,
      type: OscillatorType,
      startOffset: number,
      durationSec: number,
      peakGain: number,
      opts?: { endFreq?: number; attackSec?: number; cutoffHz?: number; q?: number }
    ) => {
      const start = now + startOffset;
      const stop = start + durationSec;
      const attack = opts?.attackSec ?? Math.min(0.22, durationSec * 0.25);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (opts?.endFreq && opts.endFreq > 0) {
        osc.frequency.exponentialRampToValueAtTime(opts.endFreq, stop);
      }
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(peakGain, start + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, stop);

      if (opts?.cutoffHz) {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.Q.setValueAtTime(opts.q ?? 2.2, start);
        filter.frequency.setValueAtTime(opts.cutoffHz, start);
        osc.connect(filter);
        filter.connect(gain);
      } else {
        osc.connect(gain);
      }
      gain.connect(out);
      osc.start(start);
      osc.stop(stop + 0.06);
      this.activeSfxNodes.push({
        stop: () => osc.stop(),
        disconnect: () => gain.disconnect(),
      });
    };

    // 0.0s - 2.8s: Deep 38Hz crushing sub-bass pressure drone
    scheduleTone(38, 'sine', 0, 3.0, 0.38, { attackSec: 0.35 });
    scheduleTone(76, 'triangle', 0.1, 2.75, 0.12, { cutoffHz: 180 });

    // Eerie echoing deep-trench sonar ping (880Hz -> 415Hz minor-interval decay + echoes)
    [0.15, 1.05, 1.9].forEach((offset, idx) => {
      const vol = 0.18 * Math.pow(0.62, idx);
      scheduleTone(880, 'sine', offset, 0.85, vol, { endFreq: 415.3, attackSec: 0.015 });
      scheduleTone(415.3, 'sine', offset + 0.22, 0.9, vol * 0.7, { attackSec: 0.03 });
    });

    // Menacing low-frequency Leviathan rumble (52Hz sawtooth swept through dark 150Hz resonant lowpass filter)
    const leviOsc = ctx.createOscillator();
    const leviFilter = ctx.createBiquadFilter();
    const leviGain = ctx.createGain();
    leviOsc.type = 'sawtooth';
    leviOsc.frequency.setValueAtTime(52, now + 0.3);
    leviOsc.frequency.linearRampToValueAtTime(46, now + 2.85);
    leviFilter.type = 'lowpass';
    leviFilter.Q.setValueAtTime(6.5, now + 0.3);
    leviFilter.frequency.setValueAtTime(95, now + 0.3);
    leviFilter.frequency.exponentialRampToValueAtTime(175, now + 1.6);
    leviFilter.frequency.exponentialRampToValueAtTime(115, now + 2.85);
    leviGain.gain.setValueAtTime(0.0001, now + 0.3);
    leviGain.gain.exponentialRampToValueAtTime(0.22, now + 1.0);
    leviGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.95);
    leviOsc.connect(leviFilter);
    leviFilter.connect(leviGain);
    leviGain.connect(out);
    leviOsc.start(now + 0.3);
    leviOsc.stop(now + 3.0);
    this.activeSfxNodes.push({
      stop: () => leviOsc.stop(),
      disconnect: () => leviGain.disconnect(),
    });

    // 2.8s - 6.0s: Dark Heroic D-Major brass-and-sub-organ celebration chord (D2 + D3 + A3 + D4 + F#4 + A4 + D5)
    const heroicD = [73.42, 146.83, 220.0, 293.66, 369.99, 440.0, 587.33];
    heroicD.forEach((f, idx) => {
      scheduleTone(f, idx < 2 ? 'triangle' : 'sawtooth', 2.8, 3.2, idx < 2 ? 0.14 : 0.048, {
        attackSec: 0.32,
        cutoffHz: 1950,
        q: 1.2,
      });
      scheduleTone(f * 1.003, 'triangle', 2.84, 3.15, 0.065, {
        attackSec: 0.38,
        cutoffHz: 2200,
      });
    });
    // Shimmering crimson-gold overtones
    [880.0, 1174.66].forEach((f, idx) => {
      scheduleTone(f, 'sine', 2.95 + idx * 0.12, 2.7, 0.075, { attackSec: 0.25 });
    });
  }

  // Transmission 06 (NOVA GLOOM): Sunken-stone tectonic seal + Phrygian temple bells (0-2.6s) -> Bold E-Major deep-brass mastery chord
  public playNovaGloomUnlockSound(): void {
    if (this.muted) return;
    const ctx = this.ensureReady();
    if (!ctx) return;

    this.stopSfxSequence();
    const out = this.getTransmissionSfxOutput(ctx);
    const now = ctx.currentTime;

    const scheduleTone = (
      freq: number,
      type: OscillatorType,
      startOffset: number,
      durationSec: number,
      peakGain: number,
      opts?: { endFreq?: number; attackSec?: number; cutoffHz?: number }
    ) => {
      const start = now + startOffset;
      const stop = start + durationSec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (opts?.endFreq) osc.frequency.exponentialRampToValueAtTime(opts.endFreq, stop);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(peakGain, start + (opts?.attackSec ?? 0.08));
      gain.gain.exponentialRampToValueAtTime(0.0001, stop);
      if (opts?.cutoffHz) {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(opts.cutoffHz, start);
        osc.connect(filter);
        filter.connect(gain);
      } else {
        osc.connect(gain);
      }
      gain.connect(out);
      osc.start(start);
      osc.stop(stop + 0.05);
      this.activeSfxNodes.push({
        stop: () => osc.stop(),
        disconnect: () => gain.disconnect(),
      });
    };

    // 0.0s - 2.6s: Heavy sunken-stone tectonic seal grinding open (45Hz rumble + filtered stone noise)
    scheduleTone(45, 'sine', 0, 2.5, 0.34, { endFreq: 39, attackSec: 0.12 });
    const stoneLen = Math.floor(ctx.sampleRate * 2.3);
    const stoneBuf = ctx.createBuffer(1, stoneLen, ctx.sampleRate);
    const stoneData = stoneBuf.getChannelData(0);
    for (let i = 0; i < stoneLen; i++) {
      stoneData[i] = (Math.random() * 2 - 1) * 0.7;
    }
    const stoneSrc = ctx.createBufferSource();
    stoneSrc.buffer = stoneBuf;
    const stoneFilter = ctx.createBiquadFilter();
    stoneFilter.type = 'lowpass';
    stoneFilter.Q.setValueAtTime(3.2, now);
    stoneFilter.frequency.setValueAtTime(190, now);
    stoneFilter.frequency.linearRampToValueAtTime(110, now + 2.2);
    const stoneGain = ctx.createGain();
    stoneGain.gain.setValueAtTime(0.0001, now);
    stoneGain.gain.exponentialRampToValueAtTime(0.18, now + 0.3);
    stoneGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.35);
    stoneSrc.connect(stoneFilter);
    stoneFilter.connect(stoneGain);
    stoneGain.connect(out);
    stoneSrc.start(now);
    this.activeSfxNodes.push({
      stop: () => stoneSrc.stop(),
      disconnect: () => stoneGain.disconnect(),
    });

    // Eerie underwater temple bell resonance in dark emerald/Phrygian harmony (E3 + F3 + B3)
    [
      { f: 164.81, delay: 0.25 },
      { f: 174.61, delay: 0.65 },
      { f: 246.94, delay: 1.05 },
      { f: 329.63, delay: 1.45 },
    ].forEach(({ f, delay }) => {
      scheduleTone(f, 'sine', delay, 1.9, 0.14, { attackSec: 0.025 });
      scheduleTone(f * 2.01, 'triangle', delay, 1.1, 0.04, { attackSec: 0.02 });
    });

    // 2.6s: Bold triumphant deep-brass mastery chord (E2 + E3 + G#4 + B4 + E5)
    [82.41, 164.81, 415.3, 493.88, 659.25].forEach((f, idx) => {
      scheduleTone(f, idx < 2 ? 'triangle' : 'sawtooth', 2.6, 3.2, idx < 2 ? 0.14 : 0.055, {
        attackSec: 0.28,
        cutoffHz: 1850,
      });
      scheduleTone(f * 1.003, 'triangle', 2.63, 3.1, 0.075, {
        attackSec: 0.32,
        cutoffHz: 2100,
      });
    });
  }

  // Transmission 07 (THE LUCENT GEODE CAVERN): Pressurized fracture crack (0-1.6s) -> Shimmering Cmaj9 crystal chime cascade + cosmic pad
  public playLucentGeodeUnlockSound(): void {
    if (this.muted) return;
    const ctx = this.ensureReady();
    if (!ctx) return;

    this.stopSfxSequence();
    const out = this.getTransmissionSfxOutput(ctx);
    const now = ctx.currentTime;

    const scheduleTone = (
      freq: number,
      type: OscillatorType,
      startOffset: number,
      durationSec: number,
      peakGain: number,
      opts?: { endFreq?: number; attackSec?: number; cutoffHz?: number }
    ) => {
      const start = now + startOffset;
      const stop = start + durationSec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (opts?.endFreq) osc.frequency.exponentialRampToValueAtTime(opts.endFreq, stop);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(peakGain, start + (opts?.attackSec ?? 0.05));
      gain.gain.exponentialRampToValueAtTime(0.0001, stop);
      if (opts?.cutoffHz) {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(opts.cutoffHz, start);
        osc.connect(filter);
        filter.connect(gain);
      } else {
        osc.connect(gain);
      }
      gain.connect(out);
      osc.start(start);
      osc.stop(stop + 0.05);
      this.activeSfxNodes.push({
        stop: () => osc.stop(),
        disconnect: () => gain.disconnect(),
      });
    };

    // 0.0s - 1.6s: Pressurized subterranean rock-shell fracture crack
    scheduleTone(92, 'triangle', 0.0, 0.7, 0.28, { endFreq: 36, attackSec: 0.015 });
    const crackLen = Math.floor(ctx.sampleRate * 0.45);
    const crackBuf = ctx.createBuffer(1, crackLen, ctx.sampleRate);
    const crackData = crackBuf.getChannelData(0);
    for (let i = 0; i < crackLen; i++) {
      crackData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.09));
    }
    [0.08, 0.85, 1.38].forEach((offset, idx) => {
      const src = ctx.createBufferSource();
      src.buffer = crackBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(950 + idx * 450, now + offset);
      bp.Q.setValueAtTime(1.8, now + offset);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.24 + idx * 0.05, now + offset);
      src.connect(bp);
      bp.connect(gain);
      gain.connect(out);
      src.start(now + offset);
      this.activeSfxNodes.push({
        stop: () => src.stop(),
        disconnect: () => gain.disconnect(),
      });
    });

    // 1.6s+: Dazzling celebratory cascade of shimmering crystal chimes (C5 -> E5 -> G5 -> B5 -> E6)
    [523.25, 659.25, 783.99, 987.77, 1318.51, 1567.98].forEach((f, idx) => {
      scheduleTone(f, 'sine', 1.6 + idx * 0.14, 2.4, 0.18, { attackSec: 0.015 });
      scheduleTone(f * 2, 'sine', 1.6 + idx * 0.14, 1.4, 0.05, { attackSec: 0.015 });
    });
    // Warm cosmic synth pad & triumphant brass swell underneath
    [130.81, 196.0, 246.94, 329.63].forEach((f) => {
      scheduleTone(f, 'triangle', 1.55, 4.1, 0.1, { attackSec: 0.4, cutoffHz: 1950 });
      scheduleTone(f * 1.004, 'sawtooth', 1.65, 3.9, 0.038, { attackSec: 0.5, cutoffHz: 1650 });
    });
  }

  // Transmission 08 (THE LUMINOUS VAULT): Ancient monolith hum + interlocking golden rings (0-2.2s) -> Majestic Grand Finale G-Major cathedral symphony
  public playLuminousVaultUnlockSound(): void {
    if (this.muted) return;
    const ctx = this.ensureReady();
    if (!ctx) return;

    this.stopSfxSequence();
    const out = this.getTransmissionSfxOutput(ctx);
    const now = ctx.currentTime;

    const scheduleTone = (
      freq: number,
      type: OscillatorType,
      startOffset: number,
      durationSec: number,
      peakGain: number,
      opts?: { endFreq?: number; attackSec?: number; cutoffHz?: number }
    ) => {
      const start = now + startOffset;
      const stop = start + durationSec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (opts?.endFreq) osc.frequency.exponentialRampToValueAtTime(opts.endFreq, stop);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(peakGain, start + (opts?.attackSec ?? 0.08));
      gain.gain.exponentialRampToValueAtTime(0.0001, stop);
      if (opts?.cutoffHz) {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(opts.cutoffHz, start);
        osc.connect(filter);
        filter.connect(gain);
      } else {
        osc.connect(gain);
      }
      gain.connect(out);
      osc.start(start);
      osc.stop(stop + 0.05);
      this.activeSfxNodes.push({
        stop: () => osc.stop(),
        disconnect: () => gain.disconnect(),
      });
    };

    // 0.0s - 2.2s: Ancient precursor monolith hum + interlocking harmonic golden rings aligning in pitch
    scheduleTone(98.0, 'sine', 0, 2.4, 0.28, { attackSec: 0.25 });
    scheduleTone(146.83, 'triangle', 0.1, 2.2, 0.12, { attackSec: 0.3, cutoffHz: 750 });
    [
      { startFreq: 370, endFreq: 392.0, offset: 0.15 },
      { startFreq: 554.37, endFreq: 587.33, offset: 0.55 },
      { startFreq: 739.99, endFreq: 783.99, offset: 1.0 },
    ].forEach(({ startFreq, endFreq, offset }) => {
      scheduleTone(startFreq, 'sine', offset, 1.35, 0.13, { endFreq, attackSec: 0.08 });
    });

    // 2.2s+: Grand Finale symphony of royal octave brass horns, radiant amber-gold chimes & cathedral synth choir (G2 + G3 + D4 + G4 + B4 + D5 + G5)
    [98.0, 196.0, 293.66, 392.0, 493.88, 587.33, 783.99].forEach((f, idx) => {
      scheduleTone(f, idx < 2 ? 'triangle' : 'sawtooth', 2.2, 4.1, idx < 2 ? 0.15 : 0.052, {
        attackSec: 0.34,
        cutoffHz: 2400,
      });
      scheduleTone(f * 1.003, 'triangle', 2.24, 4.0, 0.085, {
        attackSec: 0.42,
        cutoffHz: 2600,
      });
    });
    // Radiant amber-gold cascading cathedral chimes
    [783.99, 987.77, 1174.66, 1567.98].forEach((f, idx) => {
      scheduleTone(f, 'sine', 2.25 + idx * 0.11, 2.8, 0.14, { attackSec: 0.025 });
    });
  }

  // Transmissions 03-09: Multi-layered theatrical Web Audio trailer score
  // 0.0s: Deep sub-bass "BRAAAM" impact + metallic hull groan / seismic rumble + sonar ping
  // 1.5s-28s: Sustained multi-oscillator pad/brass underscore ducked to ~22% beneath Blue's voiceover
  public playTrailerScoreForChannel(
    channel: 't03' | 't04' | 't05' | 't06' | 't07' | 't08' | 't09'
  ): void {
    if (this.muted) return;
    const ctx = this.ensureReady();
    if (!ctx) return;

    this.stopSfxSequence();
    const duckOut = this.getTransmissionSfxOutput(ctx);
    const now = ctx.currentTime;

    // Dedicated trailer underscore bus scaled at 0.88 so when sfxDuckGain = 0.25, effective bed volume = 0.22 (22%)
    const trailerBed = ctx.createGain();
    trailerBed.gain.setValueAtTime(0.88, now);
    trailerBed.connect(duckOut);
    this.activeTrailerBedGain = trailerBed;
    this.activeSfxNodes.push({
      stop: () => {
        try {
          trailerBed.gain.cancelScheduledValues(ctx.currentTime);
          trailerBed.gain.setValueAtTime(0.0001, ctx.currentTime);
        } catch {
          // ignore
        }
      },
      disconnect: () => trailerBed.disconnect(),
    });

    const scheduleVoice = (
      freq: number,
      type: OscillatorType,
      startOffset: number,
      durationSec: number,
      peakGain: number,
      targetNode: AudioNode,
      opts?: {
        endFreq?: number;
        attackSec?: number;
        cutoffStart?: number;
        cutoffEnd?: number;
        q?: number;
      }
    ) => {
      const start = now + startOffset;
      const stop = start + durationSec;
      const attack = opts?.attackSec ?? Math.min(0.4, durationSec * 0.28);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (opts?.endFreq && opts.endFreq > 0) {
        osc.frequency.exponentialRampToValueAtTime(opts.endFreq, stop);
      }
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peakGain), start + attack);
      gain.gain.setValueAtTime(Math.max(0.0002, peakGain * 0.86), Math.max(start + attack + 0.05, stop - Math.min(0.9, durationSec * 0.3)));
      gain.gain.exponentialRampToValueAtTime(0.0001, stop);

      if (opts?.cutoffStart) {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.Q.setValueAtTime(opts.q ?? 1.8, start);
        filter.frequency.setValueAtTime(opts.cutoffStart, start);
        if (opts.cutoffEnd) {
          filter.frequency.exponentialRampToValueAtTime(opts.cutoffEnd, start + durationSec * 0.65);
        }
        osc.connect(filter);
        filter.connect(gain);
      } else {
        osc.connect(gain);
      }
      gain.connect(targetNode);
      osc.start(start);
      osc.stop(stop + 0.06);
      this.activeSfxNodes.push({
        stop: () => osc.stop(),
        disconnect: () => gain.disconnect(),
      });
    };

    // 1) 0.0s: Deep sub-bass "BRAAAM" impact (45Hz-65Hz sawtooth/sine swell + lowpass sweep)
    const braamFreq = channel === 't03' ? 46 : channel === 't05' ? 48 : channel === 't09' ? 58 : 54;
    scheduleVoice(braamFreq, 'sine', 0, 2.35, 0.36, duckOut, {
      endFreq: braamFreq * 0.78,
      attackSec: 0.05,
    });
    scheduleVoice(braamFreq * 1.15, 'sawtooth', 0.02, 2.1, 0.22, duckOut, {
      endFreq: braamFreq * 0.92,
      attackSec: 0.08,
      cutoffStart: 520,
      cutoffEnd: 92,
      q: 3.4,
    });
    scheduleVoice(braamFreq * 2, 'sawtooth', 0.04, 1.85, 0.14, duckOut, {
      attackSec: 0.1,
      cutoffStart: 780,
      cutoffEnd: 140,
      q: 2.6,
    });

    // 2) 0.08s: Metallic submarine hull groan / seismic rumble
    const groanLen = Math.floor(ctx.sampleRate * 2.1);
    const groanBuf = ctx.createBuffer(1, groanLen, ctx.sampleRate);
    const groanData = groanBuf.getChannelData(0);
    for (let i = 0; i < groanLen; i++) {
      const env = Math.exp(-i / (ctx.sampleRate * 0.95));
      groanData[i] = (Math.random() * 2 - 1) * 0.65 * env;
    }
    const groanSrc = ctx.createBufferSource();
    groanSrc.buffer = groanBuf;
    const groanFilter = ctx.createBiquadFilter();
    groanFilter.type = 'bandpass';
    groanFilter.Q.setValueAtTime(4.2, now + 0.08);
    groanFilter.frequency.setValueAtTime(channel === 't05' ? 165 : 210, now + 0.08);
    groanFilter.frequency.exponentialRampToValueAtTime(72, now + 2.0);
    const groanGain = ctx.createGain();
    groanGain.gain.setValueAtTime(0.0001, now + 0.08);
    groanGain.gain.exponentialRampToValueAtTime(0.24, now + 0.24);
    groanGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);
    groanSrc.connect(groanFilter);
    groanFilter.connect(groanGain);
    groanGain.connect(duckOut);
    groanSrc.start(now + 0.08);
    this.activeSfxNodes.push({
      stop: () => groanSrc.stop(),
      disconnect: () => groanGain.disconnect(),
    });
    scheduleVoice(72, 'triangle', 0.1, 1.9, 0.16, duckOut, {
      endFreq: 42,
      attackSec: 0.18,
      cutoffStart: 280,
      cutoffEnd: 110,
    });

    // 3) 0.22s & 0.82s: Crisp sonar ping + deep-water echo
    const pingFreq =
      channel === 't03'
        ? 987.77
        : channel === 't04'
          ? 1318.51
          : channel === 't05'
            ? 880
            : channel === 't06'
              ? 1174.66
              : channel === 't07'
                ? 1396.91
                : 1567.98;
    scheduleVoice(pingFreq, 'sine', 0.22, 1.25, 0.2, duckOut, { attackSec: 0.015 });
    scheduleVoice(pingFreq * 0.996, 'sine', 0.85, 1.15, 0.09, duckOut, { attackSec: 0.02 });

    // 4) 1.5s - 28.0s: Multi-oscillator cinematic underscore tailored to each transmission mood
    type ChordStep = { start: number; dur: number; bass: number; voices: number[]; shimmer: number[] };
    let progression: ChordStep[] = [];
    let isDarkTrench = false;
    let isHeroicBrass = false;

    if (channel === 't03' || channel === 't05') {
      // Ominous minor trench drone progression (Dm / Em dark harmonic tension)
      isDarkTrench = true;
      const root = channel === 't03' ? 73.42 : 82.41; // D2 or E2
      progression = [
        { start: 1.5, dur: 6.8, bass: root, voices: [root * 2, root * 3, root * 2.378], shimmer: [root * 6] },
        { start: 7.9, dur: 6.8, bass: root * 0.89, voices: [root * 1.78, root * 2.67, root * 3.56], shimmer: [root * 5.34] },
        { start: 14.3, dur: 6.8, bass: root * 1.06, voices: [root * 2, root * 2.52, root * 3.17], shimmer: [root * 6] },
        { start: 20.7, dur: 7.5, bass: root, voices: [root * 2, root * 3, root * 2.378, root * 4], shimmer: [root * 6, root * 8] },
      ];
    } else if (channel === 't04' || channel === 't09') {
      // Triumphant major fifth brass swell (C-G / F-C / G-D / C-G)
      isHeroicBrass = true;
      progression = [
        { start: 1.5, dur: 6.6, bass: 65.41, voices: [130.81, 196.0, 261.63, 329.63], shimmer: [523.25, 783.99] },
        { start: 7.7, dur: 6.6, bass: 87.31, voices: [174.61, 261.63, 349.23, 440.0], shimmer: [659.25, 880.0] },
        { start: 13.9, dur: 6.6, bass: 98.0, voices: [196.0, 293.66, 392.0, 493.88], shimmer: [783.99, 987.77] },
        { start: 20.1, dur: 8.0, bass: 65.41, voices: [130.81, 196.0, 293.66, 392.0], shimmer: [523.25, 783.99, 1046.5] },
      ];
    } else {
      // Shimmering harmonic crystal choir for t06 (Relic), t07 (Geode), t08 (Luminous Vault)
      const scaleShift = channel === 't06' ? 1.122 : channel === 't08' ? 1.498 : 1.0; // D, G, or C crystal choir
      progression = [
        {
          start: 1.5,
          dur: 6.8,
          bass: 130.81 * scaleShift,
          voices: [196.0 * scaleShift, 246.94 * scaleShift, 293.66 * scaleShift, 329.63 * scaleShift],
          shimmer: [523.25 * scaleShift, 783.99 * scaleShift],
        },
        {
          start: 7.9,
          dur: 6.8,
          bass: 110.0 * scaleShift,
          voices: [164.81 * scaleShift, 246.94 * scaleShift, 293.66 * scaleShift, 392.0 * scaleShift],
          shimmer: [659.25 * scaleShift, 987.77 * scaleShift],
        },
        {
          start: 14.3,
          dur: 6.8,
          bass: 87.31 * scaleShift,
          voices: [174.61 * scaleShift, 261.63 * scaleShift, 329.63 * scaleShift, 392.0 * scaleShift],
          shimmer: [587.33 * scaleShift, 880.0 * scaleShift],
        },
        {
          start: 20.7,
          dur: 7.5,
          bass: 98.0 * scaleShift,
          voices: [196.0 * scaleShift, 293.66 * scaleShift, 329.63 * scaleShift, 493.88 * scaleShift],
          shimmer: [587.33 * scaleShift, 783.99 * scaleShift, 1174.66 * scaleShift],
        },
      ];
    }

    progression.forEach((step) => {
      // Deep pedal bass
      scheduleVoice(step.bass, 'sine', step.start, step.dur, isDarkTrench ? 0.2 : 0.16, trailerBed, {
        attackSec: 0.7,
      });
      // Pad / brass chord voices
      step.voices.forEach((f) => {
        scheduleVoice(f, 'triangle', step.start, step.dur, isHeroicBrass ? 0.085 : 0.075, trailerBed, {
          attackSec: 0.85,
          cutoffStart: isDarkTrench ? 420 : 950,
          cutoffEnd: isDarkTrench ? 780 : 1850,
        });
        scheduleVoice(f * 1.004, 'sawtooth', step.start + 0.08, step.dur - 0.12, isHeroicBrass ? 0.036 : 0.025, trailerBed, {
          attackSec: 0.95,
          cutoffStart: isDarkTrench ? 340 : 720,
          cutoffEnd: isDarkTrench ? 680 : 1550,
        });
      });
      // Shimmer harmonics
      step.shimmer.forEach((sf, idx) => {
        scheduleVoice(sf, 'sine', step.start + 0.35 + idx * 0.22, step.dur * 0.8, isDarkTrench ? 0.035 : 0.055, trailerBed, {
          attackSec: 0.55,
        });
      });
    });
  }

  // Grand 3-second resonant finale chord swelled right after Blue finishes speaking (t03-t09 only)
  public playTransmissionFinaleSwell(id: string): void {
    if (this.muted) return;
    if (
      id !== 't03' &&
      id !== 't04' &&
      id !== 't05' &&
      id !== 't06' &&
      id !== 't07' &&
      id !== 't08' &&
      id !== 't09'
    ) {
      return;
    }
    const ctx = this.ensureReady();
    if (!ctx) return;

    const now = ctx.currentTime;
    if (this.activeTrailerBedGain) {
      try {
        this.activeTrailerBedGain.gain.cancelScheduledValues(now);
        this.activeTrailerBedGain.gain.setValueAtTime(
          Math.max(0.0001, this.activeTrailerBedGain.gain.value),
          now
        );
        this.activeTrailerBedGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      } catch {
        // ignore
      }
    }

    const out = this.getMasterOutput(ctx);
    const scheduleFinaleTone = (
      freq: number,
      type: OscillatorType,
      offset: number,
      dur: number,
      peak: number,
      cutoff?: number
    ) => {
      const start = now + offset;
      const stop = start + dur;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(peak, start + 0.38);
      gain.gain.setValueAtTime(peak * 0.85, start + Math.max(0.45, dur - 1.15));
      gain.gain.exponentialRampToValueAtTime(0.0001, stop);
      if (cutoff) {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(cutoff * 0.65, start);
        filter.frequency.exponentialRampToValueAtTime(cutoff, start + 0.9);
        osc.connect(filter);
        filter.connect(gain);
      } else {
        osc.connect(gain);
      }
      gain.connect(out);
      osc.start(start);
      osc.stop(stop + 0.06);
      this.activeSfxNodes.push({
        stop: () => osc.stop(),
        disconnect: () => gain.disconnect(),
      });
    };

    const chordMap: Record<'t03' | 't04' | 't05' | 't06' | 't07' | 't08' | 't09', { bass: number; tones: number[]; bells: number[] }> = {
      t03: { bass: 73.42, tones: [146.83, 220.0, 293.66, 349.23, 440.0], bells: [587.33, 880.0] },
      t04: { bass: 65.41, tones: [130.81, 196.0, 261.63, 329.63, 392.0], bells: [523.25, 783.99, 1046.5] },
      t05: { bass: 82.41, tones: [164.81, 246.94, 329.63, 392.0, 493.88], bells: [659.25, 987.77] },
      t06: { bass: 73.42, tones: [146.83, 220.0, 293.66, 369.99, 440.0], bells: [587.33, 739.99, 1174.66] },
      t07: { bass: 65.41, tones: [130.81, 196.0, 246.94, 329.63, 392.0], bells: [523.25, 659.25, 987.77, 1318.51] },
      t08: { bass: 98.0, tones: [196.0, 293.66, 392.0, 493.88, 587.33], bells: [783.99, 987.77, 1567.98] },
      t09: { bass: 65.41, tones: [130.81, 196.0, 261.63, 329.63, 392.0, 523.25], bells: [659.25, 783.99, 1046.5, 1318.51] },
    };

    const chord = chordMap[id];
    scheduleFinaleTone(chord.bass, 'sine', 0, 3.2, 0.24);
    chord.tones.forEach((f) => {
      scheduleFinaleTone(f, 'triangle', 0.02, 3.15, 0.075, 2200);
      scheduleFinaleTone(f * 1.0035, 'sawtooth', 0.06, 3.05, 0.032, 1900);
    });
    chord.bells.forEach((bf, idx) => {
      scheduleFinaleTone(bf, 'sine', 0.08 + idx * 0.08, 2.75, 0.085);
    });
  }

  public playTransmissionSfx(id: string): void {
    if (this.muted) return;
    const ctx = this.ensureReady();
    if (!ctx) return;

    switch (id) {
      case 't01':
      case 't02':
        this.playUpgradeCelebrationSound();
        break;
      case 't03':
      case 't04':
      case 't05':
      case 't06':
      case 't07':
      case 't08':
      case 't09':
        this.playTrailerScoreForChannel(id);
        break;
      default:
        this.playSonarPing(this.getTransmissionSfxOutput(ctx));
        break;
    }
  }

  public stopActiveVoiceBuffer(): void {
    const stopFn = this.activeVoiceBufferStop;
    this.activeVoiceBufferStop = null;
    if (stopFn) {
      try {
        stopFn();
      } catch {
        // ignore
      }
    }
  }

  public stopActiveClipBuffer(): void {
    const stopFn = this.activeClipBufferStop;
    this.activeClipBufferStop = null;
    if (stopFn) {
      try {
        stopFn();
      } catch {
        // ignore
      }
    }
  }

  /**
   * Plays RIFF WAV (PCM 16-bit) directly through the unlocked Web Audio AudioContext
   * without decodeAudioData, avoiding iOS Safari async HTMLAudio autoplay blocks.
   */
  public async playPcmWavBytes(
    wavBytes: Uint8Array,
    duckSfx: boolean,
    isStillActive: () => boolean
  ): Promise<boolean> {
    const ctx = this.ensureReady();
    if (!ctx || this.muted) return false;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // ignore
      }
    }
    if (!isStillActive()) return true;

    this.stopActiveVoiceBuffer();

    try {
      let numChannels = 1;
      let sampleRate = 24000;
      let bitsPerSample = 16;
      let dataOffset = 0;
      let dataLength = wavBytes.byteLength;

      if (
        wavBytes.byteLength > 44 &&
        wavBytes[0] === 0x52 &&
        wavBytes[1] === 0x49 &&
        wavBytes[2] === 0x46 &&
        wavBytes[3] === 0x46
      ) {
        const view = new DataView(wavBytes.buffer, wavBytes.byteOffset, wavBytes.byteLength);
        let pos = 12;
        while (pos + 8 <= wavBytes.byteLength) {
          const chunkId = String.fromCharCode(
            wavBytes[pos],
            wavBytes[pos + 1],
            wavBytes[pos + 2],
            wavBytes[pos + 3]
          );
          const chunkSize = view.getUint32(pos + 4, true);
          if (chunkId === 'fmt ' && pos + 24 <= wavBytes.byteLength) {
            numChannels = Math.max(1, Math.min(2, view.getUint16(pos + 10, true) || 1));
            sampleRate = view.getUint32(pos + 12, true) || 24000;
            bitsPerSample = view.getUint16(pos + 22, true) || 16;
          } else if (chunkId === 'data') {
            dataOffset = pos + 8;
            dataLength = Math.min(chunkSize, wavBytes.byteLength - dataOffset);
            break;
          }
          pos += 8 + chunkSize + (chunkSize % 2);
        }
      }

      if (bitsPerSample !== 16 || dataLength < 2) {
        return false;
      }

      const bytesPerFrame = numChannels * 2;
      const frameCount = Math.floor(dataLength / bytesPerFrame);
      if (frameCount <= 0) return false;

      const audioBuffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
      const dataView = new DataView(wavBytes.buffer, wavBytes.byteOffset + dataOffset, dataLength);

      for (let ch = 0; ch < numChannels; ch++) {
        const channelData = audioBuffer.getChannelData(ch);
        for (let i = 0; i < frameCount; i++) {
          const sample = dataView.getInt16(i * bytesPerFrame + ch * 2, true);
          channelData[i] = sample < 0 ? sample / 32768 : sample / 32767;
        }
      }

      const out = this.getMasterOutput(ctx);
      return await new Promise<boolean>((resolve) => {
        let settled = false;
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.playbackRate.value = 1.0;

        const voiceGain = ctx.createGain();
        voiceGain.gain.setValueAtTime(1.0, ctx.currentTime);
        source.connect(voiceGain);
        voiceGain.connect(out);

        const cleanup = (played: boolean) => {
          if (settled) return;
          settled = true;
          source.onended = null;
          if (this.activeVoiceBufferStop === stopHandler) {
            this.activeVoiceBufferStop = null;
          }
          try {
            source.disconnect();
            voiceGain.disconnect();
          } catch {
            // ignore
          }
          if (duckSfx) {
            this.setVoiceSpeakingDucking(false);
          }
          resolve(played);
        };

        const stopHandler = () => {
          try {
            source.stop();
          } catch {
            // ignore
          }
          cleanup(true);
        };

        this.activeVoiceBufferStop = stopHandler;
        source.onended = () => cleanup(true);

        if (!isStillActive()) {
          cleanup(true);
          return;
        }

        if (duckSfx) {
          this.setVoiceSpeakingDucking(true);
        }
        source.start(0);
      });
    } catch {
      if (duckSfx) {
        this.setVoiceSpeakingDucking(false);
      }
      return false;
    }
  }

  /**
   * Decodes and plays an uploaded .mp3 / audio Blob via the unlocked Web Audio AudioContext
   * as an iOS-safe path whenever async HTMLAudio playback is blocked.
   */
  public async playEncodedAudioBlob(blob: Blob, volume: number): Promise<boolean> {
    const ctx = this.ensureReady();
    if (!ctx || this.muted) return false;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // ignore
      }
    }
    this.stopActiveClipBuffer();

    try {
      const arr = await blob.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arr.slice(0));
      const out = this.getMasterOutput(ctx);

      return await new Promise<boolean>((resolve) => {
        let settled = false;
        const source = ctx.createBufferSource();
        source.buffer = decoded;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(Math.max(0, Math.min(1, volume)), ctx.currentTime);
        source.connect(gain);
        gain.connect(out);

        const cleanup = (played: boolean) => {
          if (settled) return;
          settled = true;
          source.onended = null;
          if (this.activeClipBufferStop === stopHandler) {
            this.activeClipBufferStop = null;
          }
          try {
            source.disconnect();
            gain.disconnect();
          } catch {
            // ignore
          }
          resolve(played);
        };

        const stopHandler = () => {
          try {
            source.stop();
          } catch {
            // ignore
          }
          cleanup(true);
        };

        this.activeClipBufferStop = stopHandler;
        source.onended = () => cleanup(true);
        source.start(0);
      });
    } catch {
      return false;
    }
  }

  public stopVoiceAudio(): void {
    this.setSfxDucking(false);
    this.stopActiveVoiceBuffer();
    this.voiceStopHandler?.();
  }
}

export const soundEngine = new HorizonSoundEngine();
export const playBootChime = () => soundEngine.playBootChime();
export const playUiClick = () => soundEngine.playUiClick();
export const playCapsuleChime = () => soundEngine.playCapsuleChime();
export const playRewardFanfare = () => soundEngine.playRewardFanfare();
