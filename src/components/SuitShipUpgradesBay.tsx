import React from 'react';
import { CheckCircle2, Cpu, Lock, ShieldCheck, Wrench } from 'lucide-react';
import { getUpgradeBookSlotKey } from '../lib/box2Vault';
import {
  EXO_SUIT_BLUEPRINTS,
  SHIP_BLUEPRINTS,
  type BlueprintUpgradeDef,
} from '../lib/upgradesCatalog';
import type { Box2VaultState, HorizonShipState } from '../types/horizon';

interface SuitShipUpgradesBayProps {
  shipState: HorizonShipState;
  box2?: Box2VaultState;
  sanctumMode: boolean;
  forceVisualPreview?: boolean;
}

export const HologramSchematicSvg: React.FC<{
  kind: BlueprintUpgradeDef['svgKind'];
  unlocked: boolean;
  brightCyanWireframe?: boolean;
}> = ({ kind, unlocked, brightCyanWireframe = false }) => {
  const stroke = brightCyanWireframe ? '#00F0FF' : unlocked ? '#5CE1E6' : '#475569';
  const accent = brightCyanWireframe ? '#00F0FF' : unlocked ? '#F59E0B' : '#334155';
  const glowStyle = brightCyanWireframe
    ? { filter: 'drop-shadow(0 0 12px rgba(0, 240, 255, 0.8))' }
    : unlocked
      ? { filter: 'drop-shadow(0 0 8px rgba(92, 225, 230, 0.55))' }
      : undefined;

  return (
    <svg
      viewBox="0 0 180 110"
      className="h-full w-full"
      style={glowStyle}
      aria-hidden="true"
    >
      {/* Subtle Blueprint Coordinate Reticle */}
      <defs>
        <pattern id={`grid-${kind}`} width="18" height="18" patternUnits="userSpaceOnUse">
          <path
            d="M 18 0 L 0 0 0 18"
            fill="none"
            stroke={unlocked ? 'rgba(92,225,230,0.12)' : 'rgba(100,116,139,0.12)'}
            strokeWidth="0.7"
          />
        </pattern>
      </defs>
      <rect x="0" y="0" width="180" height="110" fill={`url(#grid-${kind})`} />
      <circle
        cx="90"
        cy="55"
        r="44"
        fill="none"
        stroke={unlocked ? 'rgba(92,225,230,0.22)' : 'rgba(100,116,139,0.18)'}
        strokeDasharray="4 4"
        strokeWidth="1"
      />

      {kind === 'gloves' && (
        <g stroke={stroke} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M62 84 L62 56 L54 44 L58 40 L67 51 L68 25 L75 25 L76 47 L82 20 L89 20 L89 47 L95 23 L102 24 L100 50 L108 33 L115 36 L106 60 L106 84 Z" />
          <path d="M62 72 L106 72" stroke={accent} />
          <circle cx="84" cy="62" r="5" stroke={accent} />
        </g>
      )}

      {kind === 'visor' && (
        <g stroke={stroke} strokeWidth="2" fill="none" strokeLinejoin="round">
          <path d="M36 52 C42 28, 138 28, 144 52 C142 74, 118 82, 90 82 C62 82, 38 74, 36 52 Z" />
          <path d="M48 52 C58 40, 122 40, 132 52" stroke={accent} />
          <circle cx="72" cy="56" r="10" strokeDasharray="3 2" />
          <circle cx="108" cy="56" r="10" strokeDasharray="3 2" />
          <line x1="90" y1="36" x2="90" y2="74" stroke={accent} strokeWidth="1.4" />
        </g>
      )}

      {kind === 'rebreather' && (
        <g stroke={stroke} strokeWidth="2" fill="none" strokeLinejoin="round">
          <rect x="64" y="28" width="20" height="54" rx="8" />
          <rect x="96" y="28" width="20" height="54" rx="8" />
          <path d="M64 40 C42 40, 40 72, 64 72" stroke={accent} />
          <path d="M116 40 C138 40, 140 72, 116 72" stroke={accent} />
          <rect x="78" y="20" width="24" height="10" rx="3" />
          <line x1="69" y1="54" x2="79" y2="54" stroke={accent} />
          <line x1="101" y1="54" x2="111" y2="54" stroke={accent} />
        </g>
      )}

      {kind === 'boots' && (
        <g stroke={stroke} strokeWidth="2" fill="none" strokeLinejoin="round">
          <path d="M56 26 L86 26 L90 62 L124 70 L124 84 L54 84 L56 26 Z" />
          <line x1="54" y1="78" x2="124" y2="78" stroke={accent} strokeWidth="2.5" />
          <rect x="60" y="84" width="14" height="6" stroke={accent} />
          <rect x="86" y="84" width="14" height="6" stroke={accent} />
          <rect x="108" y="84" width="12" height="6" stroke={accent} />
        </g>
      )}

      {kind === 'beacon_rig' && (
        <g stroke={stroke} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="90,22 108,42 108,72 90,88 72,72 72,42" />
          <circle cx="90" cy="54" r="9" stroke={accent} />
          <path d="M52 38 C42 48, 42 62, 52 72" />
          <path d="M128 38 C138 48, 138 62, 128 72" />
          <path d="M40 30 C26 45, 26 65, 40 80" stroke={accent} strokeDasharray="3 3" />
          <path d="M140 30 C154 45, 154 65, 140 80" stroke={accent} strokeDasharray="3 3" />
        </g>
      )}

      {kind === 'exo_frame' && (
        <g stroke={stroke} strokeWidth="2" fill="none" strokeLinejoin="round">
          <rect x="76" y="20" width="28" height="22" rx="4" />
          <line x1="90" y1="42" x2="90" y2="86" strokeWidth="3" />
          <path d="M52 46 L128 46" stroke={accent} />
          <path d="M52 46 L46 78 M128 46 L134 78" />
          <circle cx="90" cy="58" r="14" />
          <path d="M68 78 L112 78" stroke={accent} />
        </g>
      )}

      {kind === 'hull_patch' && (
        <g stroke={stroke} strokeWidth="2" fill="none" strokeLinejoin="round">
          <polygon points="44,32 136,32 146,55 136,78 44,78 34,55" />
          <polygon points="56,42 124,42 130,55 124,68 56,68 50,55" stroke={accent} />
          <circle cx="50" cy="38" r="2" fill={stroke} />
          <circle cx="130" cy="38" r="2" fill={stroke} />
          <circle cx="50" cy="72" r="2" fill={stroke} />
          <circle cx="130" cy="72" r="2" fill={stroke} />
        </g>
      )}

      {kind === 'bioreactor' && (
        <g stroke={stroke} strokeWidth="2" fill="none" strokeLinejoin="round">
          <rect x="64" y="20" width="52" height="70" rx="8" />
          <circle cx="90" cy="55" r="18" stroke={accent} />
          <path d="M90 37 C98 46, 98 64, 90 73 C82 64, 82 46, 90 37 Z" />
          <line x1="50" y1="38" x2="64" y2="38" />
          <line x1="50" y1="72" x2="64" y2="72" />
          <line x1="116" y1="38" x2="130" y2="38" />
          <line x1="116" y1="72" x2="130" y2="72" />
        </g>
      )}

      {kind === 'biome_scanner' && (
        <g stroke={stroke} strokeWidth="2" fill="none" strokeLinecap="round">
          <circle cx="62" cy="58" r="24" />
          <circle cx="62" cy="58" r="12" strokeDasharray="3 2" />
          <line x1="62" y1="58" x2="79" y2="41" stroke={accent} strokeWidth="2.5" />
          <path d="M96 42 C112 36, 128 40, 144 50" stroke={accent} />
          <path d="M96 58 C114 54, 130 58, 148 64" />
          <path d="M96 74 C112 72, 126 76, 140 82" strokeDasharray="3 3" />
        </g>
      )}

      {kind === 'silent_thrusters' && (
        <g stroke={stroke} strokeWidth="2" fill="none" strokeLinejoin="round">
          <polygon points="44,38 98,28 98,82 44,72" />
          <ellipse cx="98" cy="55" rx="10" ry="27" stroke={accent} />
          <path d="M114 42 Q128 38 144 42" stroke={accent} strokeDasharray="4 3" />
          <path d="M114 55 Q132 51 150 55" stroke={stroke} />
          <path d="M114 68 Q128 64 144 68" stroke={accent} strokeDasharray="4 3" />
        </g>
      )}

      {kind === 'drone_bay' && (
        <g stroke={stroke} strokeWidth="2" fill="none" strokeLinejoin="round">
          <ellipse cx="90" cy="58" rx="34" ry="18" />
          <circle cx="90" cy="58" r="8" stroke={accent} />
          <line x1="64" y1="42" x2="54" y2="28" />
          <line x1="116" y1="42" x2="126" y2="28" />
          <ellipse cx="54" cy="28" rx="14" ry="4" stroke={accent} />
          <ellipse cx="126" cy="28" rx="14" ry="4" stroke={accent} />
        </g>
      )}

      {kind === 'cyclops_shield' && (
        <g stroke={stroke} strokeWidth="2" fill="none" strokeLinejoin="round">
          <path d="M36 55 C52 38, 124 38, 144 55 C124 72, 52 72, 36 55 Z" />
          <path d="M112 46 L124 46 L128 55 L112 55 Z" stroke={accent} />
          <ellipse cx="90" cy="55" rx="64" ry="34" stroke={accent} strokeDasharray="5 3" />
          <ellipse cx="90" cy="55" rx="54" ry="27" stroke={stroke} strokeOpacity="0.55" />
        </g>
      )}
    </svg>
  );
};

const BlueprintCard: React.FC<{
  bp: BlueprintUpgradeDef;
  unlocked: boolean;
  sanctumMode: boolean;
  customArtUrl?: string;
  forceVisualPreview?: boolean;
}> = ({ bp, unlocked, sanctumMode, customArtUrl, forceVisualPreview = false }) => {
  const showEarnedVisual = unlocked || forceVisualPreview;

  return (
    <article
      className={`rounded-2xl border p-4 transition-all flex flex-col justify-between gap-3 ${
        showEarnedVisual
          ? sanctumMode
            ? 'border-emerald-400/60 bg-[#061c22]/90 shadow-[0_0_24px_rgba(16,185,129,0.2)]'
            : 'border-[#5CE1E6]/65 bg-[#061829]/92 shadow-[0_0_24px_rgba(92,225,230,0.2)]'
          : 'border-slate-800 bg-slate-950/80 opacity-85'
      }`}
    >
      <div className="space-y-3">
        {/* Card Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-300">
              {showEarnedVisual ? `${bp.code} · ${bp.zoneLabel} (${bp.thresholdPct}%)` : bp.code}
            </p>
            <h3 className="mt-0.5 font-display text-sm sm:text-base font-bold text-white truncate">
              {showEarnedVisual ? bp.name : '[ BLUEPRINT ENCRYPTED ]'}
            </h3>
            <p className="text-[11px] text-slate-400 truncate">
              {showEarnedVisual ? bp.tagline : '[ HARDWARE DATA SEALED ]'}
            </p>
          </div>

          {showEarnedVisual ? (
            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/60 bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-200 shrink-0">
              <CheckCircle2 className="h-3 w-3 text-emerald-300" />
              <span>ONLINE</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0">
              <Lock className="h-3 w-3" />
              <span>UNEARNED</span>
            </span>
          )}
        </div>

        {/* Strict Single-Image Loading: NEVER render custom artwork or revealing wireframe for unearned slots */}
        <div
          className={`relative aspect-video w-full overflow-hidden rounded-xl ${
            showEarnedVisual
              ? 'holo-sheen-border bg-[#03121e]'
              : 'border border-slate-800 bg-[#050b16]'
          }`}
        >
          {showEarnedVisual && customArtUrl ? (
            <img
              src={customArtUrl}
              alt={bp.name}
              className="w-full aspect-video object-cover opacity-100"
            />
          ) : showEarnedVisual ? (
            <>
              <HologramSchematicSvg kind={bp.svgKind} unlocked />
              <div className="pointer-events-none absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between font-mono text-[9px] uppercase tracking-wider drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                <span className="text-cyan-300">Online · Upload 16:9 Scene in 2027</span>
                <span className="text-emerald-300">ACTIVE</span>
              </div>
            </>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_50%_40%,rgba(15,23,42,0.7),#030712_80%)] px-4 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-700/80 bg-slate-900/90 text-slate-500">
                <Lock className="h-5 w-5" />
              </div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                [ BLUEPRINT ENCRYPTED — UNEARNED ]
              </p>
            </div>
          )}
        </div>

        {/* Technical Specs — Strictly Masked Until Earned */}
        <ul className="space-y-1 border-t border-slate-800/80 pt-2.5 font-mono text-[11px]">
          {showEarnedVisual ? (
            bp.specs.map((spec) => (
              <li key={spec} className="flex items-center gap-2 text-cyan-100">
                <span className="h-1.5 w-1.5 rounded-full shrink-0 bg-[#5CE1E6]" />
                <span className="truncate">{spec}</span>
              </li>
            ))
          ) : (
            <>
              <li className="flex items-center gap-2 text-slate-600">
                <span className="h-1.5 w-1.5 rounded-full shrink-0 bg-slate-700" />
                <span>[ SPECIFICATION SLOT LOCKED ]</span>
              </li>
              <li className="flex items-center gap-2 text-slate-600">
                <span className="h-1.5 w-1.5 rounded-full shrink-0 bg-slate-700" />
                <span>[ TELEMETRY PARAMETERS SEALED ]</span>
              </li>
              <li className="flex items-center gap-2 text-slate-600">
                <span className="h-1.5 w-1.5 rounded-full shrink-0 bg-slate-700" />
                <span>[ FABRICATOR SCHEMATIC ENCRYPTED ]</span>
              </li>
            </>
          )}
        </ul>
      </div>

      {/* Footer Status or Generic Milestone Prompt */}
      <div
        className={`rounded-lg border px-3 py-2 text-[11px] leading-snug ${
          showEarnedVisual
            ? 'border-cyan-500/30 bg-cyan-950/30 text-slate-200'
            : 'border-slate-800 bg-slate-900/70 text-slate-500 font-mono'
        }`}
      >
        {showEarnedVisual ? (
          bp.benefit
        ) : (
          <span>
            [ REACH A {bp.category === 'exo' ? '50%' : '100%'} SURFACE ZONE STABILITY MILESTONE TO DECRYPT ]
          </span>
        )}
      </div>
    </article>
  );
};

export const SuitShipUpgradesBay: React.FC<SuitShipUpgradesBayProps> = ({
  shipState,
  box2,
  sanctumMode,
  forceVisualPreview = false,
}) => {
  const unlockedSet = new Set(shipState.unlockedUpgradeIds ?? shipState.unlockedUpgrades ?? []);
  const earnedCodeSet = new Set([
    ...(shipState.earnedSuitUpgrades ?? []),
    ...(shipState.earnedShipUpgrades ?? []),
  ]);
  const isBpUnlocked = (bp: BlueprintUpgradeDef) =>
    unlockedSet.has(bp.id) || earnedCodeSet.has(bp.code);

  const totalUnlocked =
    EXO_SUIT_BLUEPRINTS.filter(isBpUnlocked).length + SHIP_BLUEPRINTS.filter(isBpUnlocked).length;
  const pctComplete = Math.round((totalUnlocked / 12) * 100);

  return (
    <div className="space-y-6">
      {/* Header Telemetry Banner */}
      <section
        className={`${
          sanctumMode ? 'hud-panel-sanctum' : 'hud-panel'
        } rounded-2xl p-5 sm:p-6 space-y-4`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="rounded-xl border border-[#5CE1E6]/45 bg-cyan-500/15 p-3 text-[#5CE1E6]">
              <Cpu className="h-6 w-6" />
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-cyan-300">
                Aurelia Blue · Drydock &amp; Fabricator Schematic Terminal
              </p>
              <h1 className="mt-0.5 font-display text-xl sm:text-2xl font-bold uppercase tracking-wider text-white">
                Suit &amp; S.S. Horizon Upgrade Blueprints
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-300 max-w-2xl">
                Every time a Surface Zone crosses <strong className="text-cyan-200">50%</strong>{' '}
                (1 Exo-Suit Blueprint) or <strong className="text-cyan-200">100% Stability</strong>{' '}
                (1 Ship Blueprint), the fabricator decrypts the next hardware schematic one at a time.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-cyan-500/35 bg-slate-950/80 px-4 py-3 text-right shrink-0">
            <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
              Blueprints Installed
            </p>
            <p className="font-mono text-2xl font-bold text-[#5CE1E6] tabular-nums">
              {String(totalUnlocked).padStart(2, '0')} / 12
            </p>
          </div>
        </div>

        {/* Overall 12-Blueprint Progress Bar */}
        <div className="space-y-1.5">
          <div className="h-3 w-full overflow-hidden rounded-full border border-slate-700 bg-slate-950 p-0.5">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${pctComplete}%`,
                background: sanctumMode
                  ? 'linear-gradient(90deg, #10B981, #5CE1E6)'
                  : 'linear-gradient(90deg, #06B6D4, #5CE1E6)',
              }}
            />
          </div>
          <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
            <span>06 EXO-SUIT HARDWARE · 06 VESSEL HULL SYSTEMS</span>
            <span className="tabular-nums text-cyan-300">{pctComplete}% FABRICATION COMPLETE</span>
          </div>
        </div>
      </section>

      {/* Section 1: 6 Exo-Suit Upgrades */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 px-1">
          <ShieldCheck className="h-4 w-4 text-[#5CE1E6]" />
          <h2 className="font-display text-sm sm:text-base font-bold uppercase tracking-wider text-cyan-200">
            Exo-Suit Systems (06 Blueprints · Unlocks at 50% Zone Stability)
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {EXO_SUIT_BLUEPRINTS.map((bp) => {
            const unlocked = isBpUnlocked(bp);
            const showVisual = unlocked || forceVisualPreview;
            const slotKey = showVisual ? getUpgradeBookSlotKey(bp.id) : undefined;
            const customArtUrl = slotKey ? box2?.bookPages?.[slotKey]?.dataUrl : undefined;
            return (
              <BlueprintCard
                key={bp.id}
                bp={bp}
                unlocked={unlocked}
                sanctumMode={sanctumMode}
                customArtUrl={customArtUrl}
                forceVisualPreview={forceVisualPreview}
              />
            );
          })}
        </div>
      </section>

      {/* Section 2: 6 S.S. Horizon Ship Upgrades */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 px-1">
          <Wrench className="h-4 w-4 text-amber-300" />
          <h2 className="font-display text-sm sm:text-base font-bold uppercase tracking-wider text-amber-200">
            S.S. Horizon Vessel Upgrades (06 Blueprints · Unlocks at 100% Zone Stability)
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {SHIP_BLUEPRINTS.map((bp) => {
            const unlocked = isBpUnlocked(bp);
            const showVisual = unlocked || forceVisualPreview;
            const slotKey = showVisual ? getUpgradeBookSlotKey(bp.id) : undefined;
            const customArtUrl = slotKey ? box2?.bookPages?.[slotKey]?.dataUrl : undefined;
            return (
              <BlueprintCard
                key={bp.id}
                bp={bp}
                unlocked={unlocked}
                sanctumMode={sanctumMode}
                customArtUrl={customArtUrl}
                forceVisualPreview={forceVisualPreview}
              />
            );
          })}
        </div>
      </section>
    </div>
  );
};
