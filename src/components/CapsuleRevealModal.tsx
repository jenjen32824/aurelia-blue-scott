import React, { useEffect } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Download,
  FileText,
  Sparkles,
  X,
} from 'lucide-react';
import { downloadCardWithExactFilename, getChecklistAsset } from '../lib/box2Vault';
import { soundEngine } from '../lib/soundEngine';
import type {
  BookPageDoc,
  BookPageSlotKey,
  CollectionPageDoc,
  HorizonShipState,
  RewardCardDoc,
} from '../types/horizon';

export interface CapsuleRevealPayload {
  id: number;
  capsulesDecrypted: number;
  isFirstLedgerUnlock: boolean;
  compendiumJustUnlocked: boolean;
  unlockedRewards: RewardCardDoc[];
  completedCollectionPages: CollectionPageDoc[];
  sourceLabel: string;
}

interface CapsuleRevealModalProps {
  reveal: CapsuleRevealPayload | null;
  shipState: HorizonShipState;
  bookPages: Partial<Record<BookPageSlotKey, BookPageDoc>>;
  onClose: () => void;
  onOpenDatabank: (tab: 'ledger' | 'compendium') => void;
}

export const CapsuleRevealModal: React.FC<CapsuleRevealModalProps> = ({
  reveal,
  shipState,
  bookPages,
  onClose,
  onOpenDatabank,
}) => {
  useEffect(() => {
    if (!reveal) return;
    soundEngine.playCapsuleChime();
    if (reveal.completedCollectionPages.length > 0 || reveal.compendiumJustUnlocked) {
      const t = window.setTimeout(() => soundEngine.playScannerSweep(), 450);
      return () => window.clearTimeout(t);
    }
  }, [reveal]);

  useEffect(() => {
    if (!reveal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [reveal, onClose]);

  if (!reveal) return null;

  const capsulePod = bookPages.capsule_pod;
  const checklistDoc = getChecklistAsset(bookPages);
  const starterItems: Array<{ label: string; doc: BookPageDoc | undefined }> = [
    { label: 'Ledger Front Cover', doc: bookPages.ledger_front },
    { label: 'Ledger Intro Page', doc: bookPages.ledger_intro },
    { label: 'Ledger Back Cover', doc: bookPages.ledger_back },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-md overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Resonance Capsule Decryption"
    >
      <div className="my-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-cyan-400/50 bg-[#0a1326] shadow-[0_0_50px_rgba(0,240,255,0.22)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-800 bg-slate-950/80 px-6 py-4">
          <div className="flex items-center gap-3">
            {capsulePod ? (
              <img
                src={capsulePod.dataUrl}
                alt="Resonance Capsule Pod"
                className="h-12 w-20 rounded-lg border border-cyan-400/40 object-cover"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-400/50 bg-cyan-500/15 text-cyan-300">
                <Sparkles className="h-6 w-6" />
              </div>
            )}
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-cyan-300">
                {reveal.sourceLabel}
              </p>
              <h2 className="font-display text-xl font-bold text-slate-50 sm:text-2xl">
                {reveal.capsulesDecrypted === 1
                  ? 'Resonance Capsule Decrypted'
                  : `${reveal.capsulesDecrypted} Resonance Capsules Decrypted`}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onClose();
            }}
            aria-label="Close reveal"
            className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[78vh] overflow-y-auto space-y-6 p-6">
          {/* First Capsule Ceremonial Unlock: Starter Package */}
          {reveal.isFirstLedgerUnlock && (
            <section className="rounded-xl border border-cyan-400/45 bg-cyan-950/25 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-cyan-300">
                    UNKNOWN SIGNAL ALPHA → ONLINE
                  </p>
                  <h3 className="mt-1 font-display text-lg font-bold text-slate-50">
                    Resonance Ledger Starter Package Unlocked
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-300">
                    Your ship&apos;s Resonance Ledger databank is now active. Save your Front Cover,
                    Intro Page, Back Cover, and Collector&apos;s Checklist below!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    onClose();
                    onOpenDatabank('ledger');
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-cyan-400/60 bg-cyan-500/20 px-4 py-2 text-xs font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/30"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Open Resonance Ledger</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                {starterItems.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg border border-slate-800 bg-slate-950/85 p-3 flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="aspect-video w-full overflow-hidden rounded border border-slate-800 bg-slate-900 flex items-center justify-center">
                        {item.doc ? (
                          <img
                            src={item.doc.dataUrl}
                            alt={item.label}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <BookOpen className="h-5 w-5 text-slate-600" />
                        )}
                      </div>
                      <p className="mt-2 font-mono text-[11px] font-semibold text-slate-100">
                        {item.label}
                      </p>
                    </div>
                    {item.doc && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playUiClick();
                          void downloadCardWithExactFilename(item.doc!.dataUrl, item.doc!.fileName);
                        }}
                        className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded border border-cyan-400/50 bg-cyan-500/15 px-2.5 text-[11px] font-bold text-cyan-100 hover:bg-cyan-500/25"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Save</span>
                      </button>
                    )}
                  </div>
                ))}

                {/* Checklist PDF / Drive Link */}
                <div className="rounded-lg border border-slate-800 bg-slate-950/85 p-3 flex flex-col justify-between gap-2">
                  <div>
                    <div className="aspect-video w-full overflow-hidden rounded border border-slate-800 bg-slate-900 flex flex-col items-center justify-center text-cyan-300">
                      {checklistDoc && checklistDoc.mimeType.startsWith('image/') ? (
                        <img
                          src={checklistDoc.dataUrl}
                          alt="Foodie S2 Checklist"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <>
                          <FileText className="h-6 w-6" />
                          <span className="mt-1 font-mono text-[10px] text-slate-300">
                            CHECKLIST PDF
                          </span>
                        </>
                      )}
                    </div>
                    <p className="mt-2 font-mono text-[11px] font-semibold text-slate-100">
                      Foodie S2 Checklist
                    </p>
                  </div>
                  {checklistDoc ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        void downloadCardWithExactFilename(
                          checklistDoc.dataUrl,
                          checklistDoc.fileName
                        );
                      }}
                      className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded border border-cyan-400/50 bg-cyan-500/15 px-2.5 text-[11px] font-bold text-cyan-100 hover:bg-cyan-500/25"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Save PDF</span>
                    </button>
                  ) : (
                    <span className="font-mono text-[10px] text-slate-400">Ready in Ledger</span>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* Newly Unlocked Reward Cards */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-100">
                Decrypted Collectible Card{reveal.unlockedRewards.length === 1 ? '' : 's'}
              </h3>
              <span className="font-mono text-xs text-cyan-300 tabular-nums">
                Ledger Total: {String(shipState.ledgerCount).padStart(3, '0')}
              </span>
            </div>

            {reveal.unlockedRewards.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-6 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-cyan-300" />
                <p className="mt-2 font-display text-base font-semibold text-slate-100">
                  Resonance Capsule Logged (+{reveal.capsulesDecrypted})
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Upload your Box 2 Reward Cards inside Chief Engineer Bay to reveal collectible
                  16:9 cards here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {reveal.unlockedRewards.map((card) => (
                  <div
                    key={card.itemId}
                    className="overflow-hidden rounded-xl border border-cyan-400/40 bg-slate-950/85"
                  >
                    <div className="aspect-video w-full bg-black overflow-hidden">
                      <img
                        src={card.dataUrl}
                        alt={card.title}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 px-5 py-3.5">
                      <div>
                        <p className="font-mono text-xs text-cyan-300 tabular-nums">
                          #{card.itemId} · Page {card.pageNumber} · {card.rarity}
                        </p>
                        <h4 className="font-display text-lg font-bold text-slate-50">
                          {card.title}
                        </h4>
                        <p className="font-mono text-[10px] text-slate-400">
                          {card.originalFileName || card.fileName}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playUiClick();
                          void downloadCardWithExactFilename(
                            card.dataUrl,
                            card.originalFileName || card.fileName
                          );
                        }}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-cyan-400/70 bg-cyan-500/20 px-5 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/30"
                      >
                        <Download className="h-4 w-4" />
                        <span>Save Card</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Completed Page Bonus: Collection Card Fanfare */}
          {reveal.completedCollectionPages.length > 0 && (
            <section className="rounded-xl border border-amber-400/55 bg-amber-950/20 p-5 space-y-4">
              <div className="flex items-center gap-2.5 text-amber-300">
                <Award className="h-5 w-5 shrink-0" />
                <div>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-widest">
                    Completed Page Bonus Unlocked
                  </p>
                  <h3 className="font-display text-lg font-bold text-slate-50">
                    Collection Summary Page Complete!
                  </h3>
                </div>
              </div>

              <div className="space-y-4">
                {reveal.completedCollectionPages.map((pg) => (
                  <div
                    key={pg.pageNumber}
                    className="overflow-hidden rounded-xl border border-amber-400/40 bg-slate-950/90"
                  >
                    <div className="aspect-video w-full bg-black overflow-hidden">
                      <img
                        src={pg.dataUrl}
                        alt={`Collection Card Page ${pg.pageNumber}`}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 px-4 py-3">
                      <div>
                        <p className="font-mono text-xs font-bold text-amber-200">
                          Page {pg.pageNumber} Collection Card
                        </p>
                        <p className="font-mono text-[10px] text-slate-400">{pg.fileName}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playUiClick();
                          void downloadCardWithExactFilename(pg.dataUrl, pg.fileName);
                        }}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-amber-400/60 bg-amber-500/20 px-4 py-2 text-xs font-bold uppercase tracking-wider text-amber-100 hover:bg-amber-500/30"
                      >
                        <Download className="h-4 w-4" />
                        <span>Save Collection Card</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 7-Day Shower Streak Compendium Bonus Banner */}
          {reveal.compendiumJustUnlocked && (
            <section className="rounded-xl border border-emerald-400/50 bg-emerald-950/25 p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-emerald-300">
                  UNKNOWN SIGNAL BETA → ONLINE (7-DAY STREAK MILESTONE)
                </p>
                <h3 className="mt-1 font-display text-lg font-bold text-slate-50">
                  Field Compendium Unlocked!
                </h3>
                <p className="mt-0.5 text-xs text-slate-300">
                  Your 7-day consistency streak decrypted the Aurelia Blue Field Compendium cover,
                  intro, and Surface Zone Divider Sheets (Zones 1–6).
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onClose();
                  onOpenDatabank('compendium');
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-emerald-400/60 bg-emerald-500/20 px-4 py-2 text-xs font-bold uppercase tracking-wider text-emerald-100 hover:bg-emerald-500/30"
              >
                <BookOpen className="h-4 w-4" />
                <span>Open Field Compendium</span>
              </button>
            </section>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-800 bg-slate-950/90 px-6 py-4">
          {shipState.ledgerUnlocked && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onClose();
                onOpenDatabank('ledger');
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/60"
            >
              <BookOpen className="h-4 w-4 text-cyan-300" />
              <span>View Full Ledger</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              onClose();
            }}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-cyan-400/70 bg-cyan-500/20 px-6 py-2 font-display text-xs font-bold uppercase tracking-wider text-cyan-100 hover:bg-cyan-500/30"
          >
            [ + ADD TO RESONANCE LEDGER ]
          </button>
        </div>
      </div>
    </div>
  );
};
