import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { soundEngine } from '../lib/soundEngine';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          soundEngine.playUiClick();
          void install();
        }}
        className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25 whitespace-nowrap shrink-0"
      >
        <Download className="h-3.5 w-3.5" />
        <span>Install PWA</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => {
            soundEngine.playUiClick();
            setShowIOSGuide(true);
          }}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-600/80 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-cyan-200 whitespace-nowrap shrink-0"
        >
          <Share className="h-3.5 w-3.5 text-cyan-400" />
          <span>Install on iPad</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
            <div className="hud-panel w-full max-w-md rounded-xl p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg font-semibold text-cyan-200">
                    Install S.S. Horizon Terminal on iPad
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Run full-screen without Safari address bars
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setShowIOSGuide(false);
                  }}
                  aria-label="Close install guide"
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="mt-4 space-y-3 text-sm text-slate-200">
                <li className="flex items-start gap-3">
                  <span className="font-mono text-xs font-semibold text-cyan-400 mt-0.5">01.</span>
                  <span>
                    Tap the <strong>Share</strong> icon in the Safari toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-mono text-xs font-semibold text-cyan-400 mt-0.5">02.</span>
                  <span>
                    Scroll down and tap <strong>Add to Home Screen</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-mono text-xs font-semibold text-cyan-400 mt-0.5">03.</span>
                  <span>
                    Tap <strong>Add</strong> in the top corner to mount S.S. Horizon to your dock.
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setShowIOSGuide(false);
                }}
                className="mt-6 w-full min-h-[44px] rounded-lg bg-cyan-500/20 border border-cyan-400/50 py-2.5 text-sm font-semibold text-cyan-100 hover:bg-cyan-500/30 transition-colors"
              >
                Close Guide
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg border border-amber-400/50 bg-slate-900/95 px-3.5 py-2 text-xs font-medium text-amber-200 shadow-lg backdrop-blur-md"
    >
      <WifiOff className="h-3.5 w-3.5 text-amber-400" />
      <span>Offline Mode · Using cached local telemetry until link restores</span>
    </div>
  );
};
