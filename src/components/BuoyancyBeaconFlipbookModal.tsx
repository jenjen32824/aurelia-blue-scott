import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Sparkles,
  Waves,
  X,
} from 'lucide-react';
import { downloadCardWithExactFilename } from '../lib/box2Vault';
import { soundEngine } from '../lib/soundEngine';
import type {
  BuoyancyArchiveState,
  RubberDuckyVaultItem,
} from '../services/aureliaCanonEngine';

interface BuoyancyBeaconFlipbookModalProps {
  open: boolean;
  previewAll?: boolean;
  totalDucksEarned: number;
  ducks: RubberDuckyVaultItem[];
  archive: BuoyancyArchiveState;
  canvaUrl?: string;
  distractionShieldActive?: boolean;
  sanctumMode?: boolean;
  onClose: () => void;
}

interface ArchiveFlipPage {
  id: string;
  sectionLabel: string;
  title: string;
  subtitle: string;
  kind: 'image' | 'fallback_front' | 'fallback_intro' | 'fallback_beacon' | 'fallback_back';
  dataUrl: string;
  fileName: string;
  beaconNumber?: number;
  beaconName?: string;
}

const FallbackFrontCoverSvg: React.FC = () => (
  <svg
    viewBox="0 0 1280 720"
    className="h-full w-full"
    role="img"
    aria-label="Buoyancy Beacon Archive Front Cover"
  >
    <defs>
      <radialGradient id="bbFrontBg" cx="50%" cy="42%" r="65%">
        <stop offset="0%" stopColor="#164e63" />
        <stop offset="55%" stopColor="#082f49" />
        <stop offset="100%" stopColor="#020617" />
      </radialGradient>
      <linearGradient id="bbGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="50%" stopColor="#facc15" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#bbFrontBg)" />
    <rect x="28" y="28" width="1224" height="664" rx="22" fill="none" stroke="#facc15" strokeOpacity="0.45" strokeWidth="2.5" />
    <rect x="44" y="44" width="1192" height="632" rx="16" fill="none" stroke="#22d3ee" strokeOpacity="0.28" strokeWidth="1.5" strokeDasharray="8 6" />
    <circle cx="640" cy="310" r="142" fill="none" stroke="#facc15" strokeOpacity="0.32" strokeWidth="2" strokeDasharray="8 6" />
    <circle cx="640" cy="310" r="196" fill="none" stroke="#22d3ee" strokeOpacity="0.25" strokeWidth="1.5" />
    <g transform="translate(550, 212)">
      <path
        d="M28 118 C24 92, 54 84, 86 92 C112 99, 140 90, 158 70 C166 92, 158 132, 130 148 C98 166, 40 162, 28 118 Z"
        fill="url(#bbGold)"
        stroke="#fef9c3"
        strokeWidth="3"
      />
      <circle cx="64" cy="60" r="30" fill="url(#bbGold)" stroke="#fef9c3" strokeWidth="3" />
      <path d="M36 58 L10 64 C8 68, 17 75, 36 70 Z" fill="#fb923c" stroke="#fed7aa" strokeWidth="2" />
      <circle cx="53" cy="54" r="4.5" fill="#0f172a" />
      <circle cx="52" cy="52.5" r="1.5" fill="#ffffff" />
      <line x1="65" y1="30" x2="65" y2="8" stroke="#22d3ee" strokeWidth="3" strokeLinecap="round" />
      <circle cx="65" cy="6" r="6" fill="#22d3ee" />
    </g>
    <text x="640" y="128" textAnchor="middle" fill="#67e8f9" fontFamily="monospace" fontSize="20" fontWeight="700" letterSpacing="6">
      S.S. HORIZON · SPECIAL OCEANOGRAPHY ARCHIVE
    </text>
    <text x="640" y="518" textAnchor="middle" fill="#fef08a" fontFamily="system-ui, sans-serif" fontSize="54" fontWeight="800" letterSpacing="4">
      BUOYANCY BEACON ARCHIVE
    </text>
    <text x="640" y="566" textAnchor="middle" fill="#cbd5e1" fontFamily="monospace" fontSize="20" letterSpacing="3">
      PACIFIC DRIFT SPECIMENS &amp; SELF-ADVOCACY FIELD LOG
    </text>
  </svg>
);

const FallbackIntroPageSvg: React.FC = () => (
  <svg
    viewBox="0 0 1280 720"
    className="h-full w-full"
    role="img"
    aria-label="Buoyancy Beacon Archive Introductory Lore"
  >
    <defs>
      <linearGradient id="bbIntroBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#041926" />
        <stop offset="100%" stopColor="#0b1325" />
      </linearGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#bbIntroBg)" />
    <rect x="36" y="36" width="1208" height="648" rx="20" fill="none" stroke="#22d3ee" strokeOpacity="0.4" strokeWidth="2" />
    <text x="86" y="106" fill="#67e8f9" fontFamily="monospace" fontSize="18" fontWeight="700" letterSpacing="5">
      ARCHIVE BRIEFING · THE 1992 FRIENDLY FLOATEES EXPEDITION
    </text>
    <text x="86" y="162" fill="#fef08a" fontFamily="system-ui, sans-serif" fontSize="40" fontWeight="800">
      Why Buoyancy Beacons Matter on Aurelia Blue
    </text>
    <text x="86" y="242" fill="#e2e8f0" fontFamily="system-ui, sans-serif" fontSize="24">
      In January 1992, nearly 28,800 buoyant bath toys washed overboard in the North Pacific.
    </text>
    <text x="86" y="284" fill="#e2e8f0" fontFamily="system-ui, sans-serif" fontSize="24">
      Oceanographers realized those bright yellow drifters could map hidden deep-ocean currents
    </text>
    <text x="86" y="326" fill="#e2e8f0" fontFamily="system-ui, sans-serif" fontSize="24">
      for decades — turning an unexpected storm into real scientific discovery.
    </text>
    <rect x="86" y="388" width="1108" height="196" rx="16" fill="#082f49" fillOpacity="0.65" stroke="#facc15" strokeOpacity="0.45" strokeWidth="2" />
    <text x="122" y="446" fill="#fde047" fontFamily="monospace" fontSize="20" fontWeight="700" letterSpacing="3">
      MISSION COMMANDER PROTOCOL
    </text>
    <text x="122" y="494" fill="#f8fafc" fontFamily="system-ui, sans-serif" fontSize="23">
      Every time Explorer Scott speaks up clearly — asking for help, checking an unfamiliar word,
    </text>
    <text x="122" y="534" fill="#f8fafc" fontFamily="system-ui, sans-serif" fontSize="23">
      calming down in Sanctum Mode, or advocating in real life — a secret Buoyancy Beacon surfaces!
    </text>
  </svg>
);

const FallbackBeaconCardSvg: React.FC<{ beaconNumber: number; name: string }> = ({
  beaconNumber,
  name,
}) => (
  <svg
    viewBox="0 0 1280 720"
    className="h-full w-full"
    role="img"
    aria-label={`Buoyancy Beacon ${String(beaconNumber).padStart(3, '0')}`}
  >
    <defs>
      <radialGradient id="bbCardBg" cx="50%" cy="46%" r="60%">
        <stop offset="0%" stopColor="#854d0e" stopOpacity="0.35" />
        <stop offset="55%" stopColor="#082f49" stopOpacity="0.85" />
        <stop offset="100%" stopColor="#020617" />
      </radialGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#bbCardBg)" />
    <rect x="34" y="34" width="1212" height="652" rx="22" fill="none" stroke="#facc15" strokeOpacity="0.65" strokeWidth="3" />
    <circle cx="640" cy="300" r="135" fill="none" stroke="#fde047" strokeOpacity="0.45" strokeWidth="2" strokeDasharray="8 6" />
    <circle cx="640" cy="300" r="195" fill="none" stroke="#22d3ee" strokeOpacity="0.3" strokeWidth="1.5" />
    <g transform="translate(550, 206)">
      <path
        d="M28 118 C24 92, 54 84, 86 92 C112 99, 140 90, 158 70 C166 92, 158 132, 130 148 C98 166, 40 162, 28 118 Z"
        fill="#facc15"
        stroke="#fef9c3"
        strokeWidth="3"
      />
      <circle cx="64" cy="60" r="30" fill="#facc15" stroke="#fef9c3" strokeWidth="3" />
      <path d="M36 58 L10 64 C8 68, 17 75, 36 70 Z" fill="#fb923c" stroke="#fed7aa" strokeWidth="2" />
      <circle cx="53" cy="54" r="4.5" fill="#0f172a" />
      <circle cx="52" cy="52.5" r="1.5" fill="#ffffff" />
    </g>
    <text x="640" y="106" textAnchor="middle" fill="#67e8f9" fontFamily="monospace" fontSize="22" fontWeight="700" letterSpacing="5">
      BUOYANCY BEACON SPECIMEN #{String(beaconNumber).padStart(3, '0')}
    </text>
    <text x="640" y="518" textAnchor="middle" fill="#fef08a" fontFamily="system-ui, sans-serif" fontSize="48" fontWeight="800">
      {name}
    </text>
    <text x="640" y="572" textAnchor="middle" fill="#cbd5e1" fontFamily="monospace" fontSize="18" letterSpacing="2">
      SELF-ADVOCACY FIELD DISCOVERY · SURFACE CURRENTS VERIFIED
    </text>
  </svg>
);

const FallbackBackCoverSvg: React.FC<{ unlockedCount: number }> = ({ unlockedCount }) => (
  <svg
    viewBox="0 0 1280 720"
    className="h-full w-full"
    role="img"
    aria-label="Buoyancy Beacon Archive Back Cover"
  >
    <rect width="1280" height="720" fill="#030d18" />
    <rect x="34" y="34" width="1212" height="652" rx="22" fill="none" stroke="#facc15" strokeOpacity="0.45" strokeWidth="2.5" />
    <text x="640" y="250" textAnchor="middle" fill="#67e8f9" fontFamily="monospace" fontSize="22" fontWeight="700" letterSpacing="6">
      BUOYANCY BEACON ARCHIVE · END SEAL
    </text>
    <text x="640" y="340" textAnchor="middle" fill="#fef08a" fontFamily="system-ui, sans-serif" fontSize="44" fontWeight="800">
      {unlockedCount} Beacon{unlockedCount === 1 ? '' : 's'} Recovered in This Registry
    </text>
    <text x="640" y="420" textAnchor="middle" fill="#94a3b8" fontFamily="monospace" fontSize="20" letterSpacing="2">
      AURELIA BLUE COMMAND · SPEAKING UP CHARTS THE DEEP
    </text>
  </svg>
);

export const BuoyancyBeaconFlipbookModal: React.FC<BuoyancyBeaconFlipbookModalProps> = ({
  open,
  previewAll = false,
  totalDucksEarned,
  ducks,
  archive,
  canvaUrl,
  distractionShieldActive = false,
  sanctumMode = false,
  onClose,
}) => {
  const [pageIndex, setPageIndex] = useState(0);

  const isUnlockedForViewer = previewAll || totalDucksEarned >= 1;

  const pages = useMemo<ArchiveFlipPage[]>(() => {
    if (!isUnlockedForViewer) return [];
    const items: ArchiveFlipPage[] = [];

    // 1. Front Cover
    if (archive.duck_book_front?.dataUrl) {
      items.push({
        id: 'duck_book_front',
        sectionLabel: 'Buoyancy Beacon Archive · Front Cover',
        title: archive.duck_book_front.title || 'Buoyancy Beacon Archive — Front Cover',
        subtitle: archive.duck_book_front.fileName,
        kind: 'image',
        dataUrl: archive.duck_book_front.dataUrl,
        fileName: archive.duck_book_front.fileName,
      });
    } else {
      items.push({
        id: 'duck_book_front_fallback',
        sectionLabel: 'Buoyancy Beacon Archive · Front Cover',
        title: 'Buoyancy Beacon Archive — Front Cover',
        subtitle: 'Upload "Front Cover - Buoyancy" or "000 Buoyancy" in 2027 to customize',
        kind: 'fallback_front',
        dataUrl: '',
        fileName: '000_Buoyancy_Front_Cover.jpg',
      });
    }

    // 2. Introductory Lore Page
    if (archive.duck_book_intro?.dataUrl) {
      items.push({
        id: 'duck_book_intro',
        sectionLabel: 'Buoyancy Beacon Archive · Introductory Lore',
        title: archive.duck_book_intro.title || 'Buoyancy Beacon Archive — Introductory Lore',
        subtitle: archive.duck_book_intro.fileName,
        kind: 'image',
        dataUrl: archive.duck_book_intro.dataUrl,
        fileName: archive.duck_book_intro.fileName,
      });
    } else {
      items.push({
        id: 'duck_book_intro_fallback',
        sectionLabel: 'Buoyancy Beacon Archive · Introductory Lore',
        title: 'The 1992 Friendly Floatees Oceanography Lore',
        subtitle: 'Upload "Intro - Buoyancy" or "001 Buoyancy" in 2027 to customize',
        kind: 'fallback_intro',
        dataUrl: '',
        fileName: '001_Buoyancy_Intro.jpg',
      });
    }

    // 3. Beacon Cards: strictly ONLY unlocked cards (duck_beacons.slice(0, totalDucksEarned)) unless parent previewAll
    if (previewAll) {
      if (archive.duck_beacons.length > 0) {
        archive.duck_beacons.forEach((b, idx) => {
          const num = b.beaconNumber ?? idx + 1;
          items.push({
            id: b.id,
            sectionLabel: `Beacon Specimen #${String(num).padStart(3, '0')}`,
            title: b.title,
            subtitle: b.fileName,
            kind: 'image',
            dataUrl: b.dataUrl,
            fileName: b.fileName,
            beaconNumber: num,
          });
        });
      } else {
        items.push({
          id: 'beacon_preview_sample',
          sectionLabel: 'Beacon Specimen #001 (Sample)',
          title: ducks[0]?.name || 'Buoyancy Beacon Prototype #001',
          subtitle: 'Upload "Beacon 001", "Beacon 002"... in 2027 -> Buoyancy Beacon Archive Vault',
          kind: 'fallback_beacon',
          dataUrl: '',
          fileName: 'Beacon_001.jpg',
          beaconNumber: 1,
          beaconName: ducks[0]?.name || 'Buoyancy Beacon Prototype #001',
        });
      }
    } else {
      const unlockedBeacons = archive.duck_beacons.slice(0, totalDucksEarned);
      const revealedDucks = ducks.filter((d) => d.revealed);
      if (unlockedBeacons.length > 0) {
        unlockedBeacons.forEach((b, idx) => {
          const num = b.beaconNumber ?? idx + 1;
          items.push({
            id: b.id,
            sectionLabel: `Recovered Beacon #${String(num).padStart(3, '0')}`,
            title: b.title,
            subtitle: b.fileName,
            kind: 'image',
            dataUrl: b.dataUrl,
            fileName: b.fileName,
            beaconNumber: num,
          });
        });
      } else {
        for (let i = 0; i < totalDucksEarned; i += 1) {
          const duckInfo = revealedDucks[i];
          items.push({
            id: `fallback_beacon_${i + 1}`,
            sectionLabel: `Recovered Beacon #${String(i + 1).padStart(3, '0')}`,
            title: duckInfo?.name || `Buoyancy Beacon #${String(i + 1).padStart(3, '0')}`,
            subtitle:
              duckInfo?.unlockedReason || 'Earned for calm self-advocacy and speaking up clearly',
            kind: 'fallback_beacon',
            dataUrl: '',
            fileName: `Beacon_${String(i + 1).padStart(3, '0')}.jpg`,
            beaconNumber: i + 1,
            beaconName: duckInfo?.name || `Buoyancy Beacon #${String(i + 1).padStart(3, '0')}`,
          });
        }
      }
    }

    // 4. Back Cover
    if (archive.duck_book_back?.dataUrl) {
      items.push({
        id: 'duck_book_back',
        sectionLabel: 'Buoyancy Beacon Archive · Back Cover',
        title: archive.duck_book_back.title || 'Buoyancy Beacon Archive — Back Cover',
        subtitle: archive.duck_book_back.fileName,
        kind: 'image',
        dataUrl: archive.duck_book_back.dataUrl,
        fileName: archive.duck_book_back.fileName,
      });
    } else {
      items.push({
        id: 'duck_book_back_fallback',
        sectionLabel: 'Buoyancy Beacon Archive · Back Cover',
        title: 'Buoyancy Beacon Archive — Back Cover',
        subtitle: 'Upload "Back Cover - Buoyancy" or "999 Buoyancy" in 2027 to customize',
        kind: 'fallback_back',
        dataUrl: '',
        fileName: '999_Buoyancy_Back_Cover.jpg',
      });
    }

    return items;
  }, [isUnlockedForViewer, previewAll, totalDucksEarned, archive, ducks]);

  useEffect(() => {
    if (open) {
      setPageIndex(0);
    }
  }, [open, previewAll]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        setPageIndex((p) => Math.max(0, p - 1));
      } else if (e.key === 'ArrowRight') {
        setPageIndex((p) => Math.min(Math.max(0, pages.length - 1), p + 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, pages.length, onClose]);

  if (!open || !isUnlockedForViewer) return null;

  const safeIndex = pages.length > 0 ? Math.min(pageIndex, pages.length - 1) : 0;
  const currentPage = pages[safeIndex] ?? null;
  const unlockedBadgeCount = previewAll
    ? archive.duck_beacons.length
    : Math.max(totalDucksEarned, archive.duck_beacons.slice(0, totalDucksEarned).length);
  const cleanCanvaUrl = canvaUrl?.trim() || '';

  return (
    <div
      className={`fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-5 backdrop-blur-md ${
        sanctumMode ? 'bg-emerald-950/92' : 'bg-slate-950/92'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Buoyancy Beacon Archive Flipbook"
    >
      <div className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border-2 border-amber-400/65 bg-[#091224] shadow-[0_0_60px_rgba(250,204,21,0.22)]">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-400/35 bg-slate-950/95 px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-amber-400/60 bg-amber-500/15 px-3.5 py-1.5 font-display text-xs font-bold uppercase tracking-wider text-amber-100">
              <Sparkles className="h-4 w-4 text-amber-300" />
              <span>Buoyancy Beacon Archive</span>
              <span className="rounded border border-cyan-400/50 bg-cyan-500/15 px-2 py-0.5 font-mono text-[11px] text-cyan-200 tabular-nums">
                {previewAll
                  ? `PARENT PREVIEW · ${archive.duck_beacons.length} BEACONS`
                  : `${unlockedBadgeCount} RECOVERED`}
              </span>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[11px] text-cyan-300">
              <Waves className="h-3.5 w-3.5" />
              <span>16:9 Widescreen Edition</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {cleanCanvaUrl && !distractionShieldActive && (
              <a
                href={cleanCanvaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-3 py-1.5 font-mono text-[11px] font-bold text-cyan-100 hover:bg-cyan-500/30"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Open Canva Archive</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onClose();
              }}
              aria-label="Close Buoyancy Beacon Archive"
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* 16:9 Widescreen Flipbook Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {currentPage && (
            <div className="space-y-4">
              <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-amber-400/40 bg-slate-950 shadow-[0_14px_45px_rgba(0,0,0,0.65)]">
                {currentPage.kind === 'image' && currentPage.dataUrl ? (
                  <img
                    src={currentPage.dataUrl}
                    alt={currentPage.title}
                    className="h-full w-full object-contain bg-slate-950 opacity-100"
                  />
                ) : currentPage.kind === 'fallback_front' ? (
                  <FallbackFrontCoverSvg />
                ) : currentPage.kind === 'fallback_intro' ? (
                  <FallbackIntroPageSvg />
                ) : currentPage.kind === 'fallback_beacon' ? (
                  <FallbackBeaconCardSvg
                    beaconNumber={currentPage.beaconNumber ?? 1}
                    name={currentPage.beaconName || currentPage.title}
                  />
                ) : (
                  <FallbackBackCoverSvg unlockedCount={unlockedBadgeCount} />
                )}
              </div>

              {/* Metadata + Save + Flip Controls */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/85 px-4 py-3.5">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] font-semibold text-amber-300">
                    {currentPage.sectionLabel} · Page {safeIndex + 1} of {pages.length}
                  </p>
                  <h3 className="truncate font-display text-lg font-bold text-slate-50">
                    {currentPage.title}
                  </h3>
                  <p className="truncate font-mono text-[10px] text-slate-400">
                    {currentPage.subtitle}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {currentPage.kind === 'image' && currentPage.dataUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        void downloadCardWithExactFilename(
                          currentPage.dataUrl,
                          currentPage.fileName
                        );
                      }}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/30"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Save Page</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={safeIndex === 0}
                    onClick={() => {
                      soundEngine.playUiClick();
                      setPageIndex((i) => Math.max(0, i - 1));
                    }}
                    className="inline-flex min-h-[42px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-amber-400/60 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Prev</span>
                  </button>

                  <button
                    type="button"
                    disabled={safeIndex >= pages.length - 1}
                    onClick={() => {
                      soundEngine.playUiClick();
                      setPageIndex((i) => Math.min(pages.length - 1, i + 1));
                    }}
                    className="inline-flex min-h-[42px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-amber-400/60 disabled:opacity-40"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Compact Page Scrubber */}
              {pages.length > 1 && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {pages.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        setPageIndex(idx);
                      }}
                      title={p.title}
                      className={`min-h-[34px] shrink-0 rounded-lg border px-2.5 font-mono text-[11px] font-semibold transition-colors ${
                        idx === safeIndex
                          ? 'border-amber-400 bg-amber-500/25 text-amber-100'
                          : 'border-slate-800 bg-slate-900/75 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
