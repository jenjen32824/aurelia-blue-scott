import React, { useCallback, useEffect, useState } from 'react';
import { Delete, KeyRound, ShieldCheck, Volume2 } from 'lucide-react';
import { soundEngine } from '../lib/soundEngine';
import { unlockBlueAudioContextSync } from '../services/blueVoice';
import { HorizonInsignia } from './HorizonEmblems';

const DEVICE_UNLOCK_KEY = 'ss_horizon_device_unlocked_v1';
const CHIEF_ENGINEER_PIN = '2027';

interface FrontDoorLockProps {
  expectedCode: string;
  croppedInsigniaSrc?: string;
  customInsigniaSrc?: string;
  driveInsigniaId?: string;
  onInitialized: (opts?: { openChiefEngineer?: boolean }) => void;
}

export const FrontDoorLock: React.FC<FrontDoorLockProps> = ({
  expectedCode,
  croppedInsigniaSrc,
  customInsigniaSrc,
  driveInsigniaId,
  onInitialized,
}) => {
  const [deviceAuthorized, setDeviceAuthorized] = useState<boolean>(() => {
    try {
      return localStorage.getItem(DEVICE_UNLOCK_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [digits, setDigits] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [initializing, setInitializing] = useState(false);

  const normalizedExpected = /^[0-9]{4}$/.test(expectedCode) ? expectedCode : '1024';

  const unlockAndLaunch = useCallback(
    (openChiefEngineer: boolean) => {
      if (initializing) return;
      setInitializing(true);
      try {
        localStorage.setItem(DEVICE_UNLOCK_KEY, 'true');
      } catch {
        // Ignore storage write failure
      }
      const ctx = unlockBlueAudioContextSync();
      if (ctx && ctx.state === 'suspended') {
        void ctx.resume();
      }
      soundEngine.unlockAudioSync();
      if (!openChiefEngineer) {
        void soundEngine.unlockAudioAndPlayBoot();
      } else {
        soundEngine.playScannerSweep();
      }
      setDeviceAuthorized(true);
      setDigits('');
      setErrorMsg('');
      onInitialized({ openChiefEngineer });
    },
    [initializing, onInitialized]
  );

  const processPinDigits = useCallback(
    (nextDigits: string) => {
      if (nextDigits.length !== 4) return;
      if (nextDigits === CHIEF_ENGINEER_PIN) {
        unlockAndLaunch(true);
        return;
      }
      if (nextDigits === normalizedExpected) {
        unlockAndLaunch(false);
        return;
      }
      setErrorMsg('Access code mismatch. Enter Explorer (1024) or Chief Engineer (2027) PIN.');
      window.setTimeout(() => setDigits(''), 420);
    },
    [normalizedExpected, unlockAndLaunch]
  );

  useEffect(() => {
    if (deviceAuthorized) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (initializing) return;
      if (/^[0-9]$/.test(e.key)) {
        if (digits.length >= 4) return;
        setErrorMsg('');
        const next = digits + e.key;
        setDigits(next);
        if (next.length === 4) {
          processPinDigits(next);
        }
      } else if (e.key === 'Backspace') {
        setErrorMsg('');
        setDigits((prev) => prev.slice(0, -1));
      } else if (e.key === 'Escape') {
        setErrorMsg('');
        setDigits('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deviceAuthorized, digits, initializing, processPinDigits]);

  const appendDigit = (d: string) => {
    if (initializing || digits.length >= 4) return;
    setErrorMsg('');
    const next = digits + d;
    setDigits(next);
    if (next.length === 4) {
      processPinDigits(next);
    }
  };

  const handleInitialize = () => {
    unlockAndLaunch(false);
  };

  return (
    <div className="relative z-20 flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="hud-panel w-full max-w-md rounded-2xl p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center">
          <HorizonInsignia
            className="h-16 w-16"
            croppedInsigniaSrc={croppedInsigniaSrc}
            customSrc={customInsigniaSrc}
            driveFileId={driveInsigniaId}
          />
        </div>

        <p className="mt-5 font-mono text-xs tracking-[0.22em] uppercase text-cyan-400/90">
          Aurelia Blue Program
        </p>
        <h1 className="mt-1.5 font-display text-2xl font-bold tracking-wide text-slate-50 sm:text-3xl">
          S.S. Horizon Terminal
        </h1>

        {!deviceAuthorized ? (
          <div className="mt-6">
            <div className="flex items-center justify-center gap-2 text-xs text-slate-300">
              <ShieldCheck className="h-4 w-4 text-teal-400" />
              <span>Enter 4-Digit Access Code (Explorer or Chief Engineer PIN)</span>
            </div>

            <div className="mt-5 flex items-center justify-center gap-3">
              {[0, 1, 2, 3].map((slot) => {
                const filled = slot < digits.length;
                return (
                  <div
                    key={slot}
                    className={`flex h-13 w-12 items-center justify-center rounded-lg border font-mono text-xl font-bold tabular-nums transition-colors ${
                      filled
                        ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                        : 'border-slate-700 bg-slate-900/90 text-slate-600'
                    }`}
                  >
                    {filled ? '•' : '—'}
                  </div>
                );
              })}
            </div>

            {errorMsg ? (
              <p className="mt-3 text-xs font-medium text-rose-400" role="alert">
                {errorMsg}
              </p>
            ) : (
              <p className="mt-3 text-xs text-slate-400">
                One-time device verification · 1024 (Explorer) or 2027 (Chief Engineer)
              </p>
            )}

            <div className="mt-5 grid grid-cols-3 gap-2.5">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => appendDigit(n)}
                  className="min-h-[52px] rounded-xl border border-slate-700/90 bg-slate-800/80 font-mono text-lg font-semibold text-slate-100 transition-colors hover:border-cyan-400/60 hover:bg-slate-700/80 active:scale-[0.98]"
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setDigits('');
                  setErrorMsg('');
                }}
                className="min-h-[52px] rounded-xl border border-slate-700/80 bg-slate-900/90 text-xs font-semibold tracking-wider uppercase text-slate-400 transition-colors hover:text-slate-200"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => appendDigit('0')}
                className="min-h-[52px] rounded-xl border border-slate-700/90 bg-slate-800/80 font-mono text-lg font-semibold text-slate-100 transition-colors hover:border-cyan-400/60 hover:bg-slate-700/80 active:scale-[0.98]"
              >
                0
              </button>
              <button
                type="button"
                aria-label="Backspace"
                onClick={() => {
                  setDigits((prev) => prev.slice(0, -1));
                  setErrorMsg('');
                }}
                className="flex min-h-[52px] items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900/90 text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
              >
                <Delete className="h-5 w-5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-7 space-y-3">
            <p className="text-sm leading-relaxed text-slate-300">
              Device authorization verified. Tap below to activate bridge telemetry and acoustic
              comms.
            </p>
            <button
              type="button"
              disabled={initializing}
              onClick={handleInitialize}
              className="mt-3 flex w-full min-h-[56px] items-center justify-center gap-3 rounded-xl border border-cyan-300/70 bg-cyan-500/20 px-6 py-4 font-display text-sm font-bold tracking-wider uppercase text-cyan-100 shadow-[0_0_28px_rgba(0,240,255,0.28)] transition-all hover:bg-cyan-500/30 hover:shadow-[0_0_34px_rgba(0,240,255,0.42)] active:scale-[0.99] disabled:opacity-60"
            >
              <Volume2 className="h-5 w-5 text-cyan-300" aria-hidden="true" />
              <span>INITIALIZE S.S. HORIZON COMMS</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setDeviceAuthorized(false);
                setDigits('');
                setErrorMsg('');
              }}
              className="inline-flex items-center justify-center gap-1.5 pt-1 font-mono text-xs font-medium text-slate-400 transition-colors hover:text-cyan-200"
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>Enter PIN Keypad (1024 / 2027)</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
