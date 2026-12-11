import React, { useEffect, useState } from 'react';
import { Compass, Rocket, Sparkles, Sun } from 'lucide-react';
import type { OnboardingProfile } from '../types/horizon';
import { playBootChime, playUiClick } from '../lib/soundEngine';

interface OnboardingOverlayProps {
  open: boolean;
  initialProfile: OnboardingProfile;
  hasOpeningVideo: boolean;
  horizonInsigniaUrl?: string | null;
  onComplete: (profile: OnboardingProfile) => void;
}

export const OnboardingOverlay: React.FC<OnboardingOverlayProps> = ({
  open,
  initialProfile,
  hasOpeningVideo,
  horizonInsigniaUrl,
  onComplete,
}) => {
  const [explorerName, setExplorerName] = useState(initialProfile.explorerName);
  const [primaryGoal, setPrimaryGoal] = useState(initialProfile.primaryGoal);
  const [wakeTime, setWakeTime] = useState(initialProfile.wakeTime);
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    setExplorerName(initialProfile.explorerName || 'Explorer Scott');
    setPrimaryGoal(initialProfile.primaryGoal || 'UNF Marine Biology');
    setWakeTime(initialProfile.wakeTime || '07:30 AM');
    setFadingOut(false);
  }, [initialProfile, open]);

  if (!open) return null;

  const handleLaunch = (e: React.FormEvent) => {
    e.preventDefault();
    if (fadingOut) return;
    playUiClick();
    playBootChime();
    setFadingOut(true);

    const profile: OnboardingProfile = {
      explorerName: explorerName.trim() || 'Explorer Scott',
      primaryGoal: primaryGoal.trim() || 'UNF Marine Biology',
      wakeTime: wakeTime.trim() || '07:30 AM',
    };

    window.setTimeout(() => {
      onComplete(profile);
    }, 650);
  };

  return (
    <div
      className={`fixed inset-0 z-[75] flex items-center justify-center p-4 sm:p-6 bg-[#020A12]/95 backdrop-blur-xl transition-opacity duration-700 ${
        fadingOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="hud-panel w-full max-w-xl rounded-2xl border border-cyan-500/35 shadow-[0_0_55px_rgba(0,240,255,0.18)]">
        <div className="p-6 sm:p-8">
          <div className="flex flex-col items-center text-center mb-6">
            {horizonInsigniaUrl ? (
              <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#5CE1E6]/70 shadow-[0_0_24px_rgba(92,225,230,0.45)] mb-3 bg-[#04141C]">
                <img
                  src={horizonInsigniaUrl}
                  alt="S.S. Horizon Insignia"
                  className="w-full h-full rounded-full object-cover object-center"
                />
              </div>
            ) : (
              <div className="w-14 h-14 rounded-full border-2 border-[#5CE1E6]/60 bg-[#5CE1E6]/10 flex items-center justify-center mb-3">
                <Compass className="w-7 h-7 text-[#5CE1E6]" />
              </div>
            )}
            <p className="font-mono text-[10px] tracking-[0.3em] uppercase text-[#5CE1E6]/85">
              Aurelia Blue Expedition · Day One Setup
            </p>
            <h2 className="font-mono text-xl sm:text-2xl font-bold tracking-[0.14em] uppercase text-[#5CE1E6] mt-1">
              S.S. HORIZON INITIALIZATION
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-md">
              Confirm your Explorer Credentials before launching the submersible bridge systems.
            </p>
          </div>

          <form onSubmit={handleLaunch} className="space-y-4">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-[0.18em] text-[#5CE1E6] mb-1.5">
                Explorer Name
              </label>
              <input
                type="text"
                value={explorerName}
                onChange={(e) => setExplorerName(e.target.value)}
                maxLength={60}
                placeholder="Explorer Scott"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#030D14] border border-[#5CE1E6]/40 text-white font-mono text-sm focus:outline-none focus:border-[#5CE1E6]"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-[0.18em] text-[#5CE1E6] mb-1.5">
                Primary Expedition Goal
              </label>
              <input
                type="text"
                value={primaryGoal}
                onChange={(e) => setPrimaryGoal(e.target.value)}
                maxLength={100}
                placeholder="UNF Marine Biology"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#030D14] border border-[#5CE1E6]/40 text-white font-mono text-sm focus:outline-none focus:border-[#5CE1E6]"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#5CE1E6] mb-1.5">
                <Sun className="w-3.5 h-3.5" />
                <span>Target Morning Launch Wake-Up Time</span>
              </label>
              <input
                type="text"
                value={wakeTime}
                onChange={(e) => setWakeTime(e.target.value)}
                maxLength={30}
                placeholder="07:30 AM"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#030D14] border border-[#5CE1E6]/40 text-white font-mono text-sm focus:outline-none focus:border-[#5CE1E6]"
              />
            </div>

            <button
              type="submit"
              disabled={fadingOut}
              className="w-full mt-2 py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#0891B2] to-[#00B8D4] hover:from-[#06B6D4] hover:to-[#22D3EE] border border-[#5CE1E6] text-slate-950 font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2.5 shadow-[0_0_26px_rgba(92,225,230,0.4)] transition-all"
            >
              {hasOpeningVideo ? (
                <>
                  <Rocket className="w-4 h-4" />
                  <span>LAUNCH OPENING CINEMATIC</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>INITIALIZE BRIDGE SYSTEMS</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
