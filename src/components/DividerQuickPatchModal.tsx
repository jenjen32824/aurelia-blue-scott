import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Loader2, RotateCcw, Undo2, Wand2, X } from 'lucide-react';
import { compressDividerClean16x9, type AssetVaultSlotKey } from '../lib/assetVaultSlots';
import { soundEngine } from '../lib/soundEngine';

interface DividerQuickPatchModalProps {
  open: boolean;
  slotKey: AssetVaultSlotKey | null;
  label: string;
  sourceDataUrl: string | null;
  onClose: () => void;
  onSaveCleaned: (slotKey: AssetVaultSlotKey, cleanedDataUrl: string) => Promise<void>;
}

interface SelectionRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const CANVAS_W = 1280;
const CANVAS_H = 720;

/**
 * Seamlessly heals a selected rectangle [rx, ry, rw, rh] using feathered surrounding
 * background pixels directly above, below, left, and right of the box.
 */
function healSelectionRegion(
  ctx: CanvasRenderingContext2D,
  rect: SelectionRect
): ImageData {
  const full = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
  const { data } = full;

  const rx = Math.max(0, Math.min(CANVAS_W - 1, Math.round(rect.x)));
  const ry = Math.max(0, Math.min(CANVAS_H - 1, Math.round(rect.y)));
  const rw = Math.max(2, Math.min(CANVAS_W - rx, Math.round(rect.w)));
  const rh = Math.max(2, Math.min(CANVAS_H - ry, Math.round(rect.h)));

  // Copy original pixels to read cleanly without feedback artifacts
  const orig = new Uint8ClampedArray(data);

  const sampleBand = Math.max(6, Math.min(24, Math.round(Math.min(rw, rh) * 0.45)));
  const feather = Math.max(2, Math.min(8, Math.round(Math.min(rw, rh) * 0.16)));

  const hasTop = ry > 2;
  const hasBottom = ry + rh < CANVAS_H - 2;
  const hasLeft = rx > 2;
  const hasRight = rx + rw < CANVAS_W - 2;

  const readPixel = (px: number, py: number): [number, number, number] => {
    const cx = Math.max(0, Math.min(CANVAS_W - 1, px));
    const cy = Math.max(0, Math.min(CANVAS_H - 1, py));
    const idx = (cy * CANVAS_W + cx) * 4;
    return [orig[idx], orig[idx + 1], orig[idx + 2]];
  };

  for (let py = ry; py < ry + rh; py++) {
    const dTop = py - ry + 1;
    const dBottom = ry + rh - py;

    for (let px = rx; px < rx + rw; px++) {
      const dLeft = px - rx + 1;
      const dRight = rx + rw - px;

      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let wSum = 0;

      if (hasTop) {
        const offset = Math.min(ry - 1, (py - ry) % sampleBand);
        const sy = Math.max(0, ry - 1 - offset);
        const [r, g, b] = readPixel(px, sy);
        const w = 1 / (dTop * dTop);
        rSum += r * w;
        gSum += g * w;
        bSum += b * w;
        wSum += w;
      }

      if (hasBottom) {
        const offset = Math.min(CANVAS_H - 1 - (ry + rh), (ry + rh - 1 - py) % sampleBand);
        const sy = Math.min(CANVAS_H - 1, ry + rh + offset);
        const [r, g, b] = readPixel(px, sy);
        const w = 1 / (dBottom * dBottom);
        rSum += r * w;
        gSum += g * w;
        bSum += b * w;
        wSum += w;
      }

      if (hasLeft) {
        const offset = Math.min(rx - 1, (px - rx) % sampleBand);
        const sx = Math.max(0, rx - 1 - offset);
        const [r, g, b] = readPixel(sx, py);
        const w = 1 / (dLeft * dLeft);
        rSum += r * w;
        gSum += g * w;
        bSum += b * w;
        wSum += w;
      }

      if (hasRight) {
        const offset = Math.min(CANVAS_W - 1 - (rx + rw), (rx + rw - 1 - px) % sampleBand);
        const sx = Math.min(CANVAS_W - 1, rx + rw + offset);
        const [r, g, b] = readPixel(sx, py);
        const w = 1 / (dRight * dRight);
        rSum += r * w;
        gSum += g * w;
        bSum += b * w;
        wSum += w;
      }

      if (wSum <= 0) continue;

      const healedR = rSum / wSum;
      const healedG = gSum / wSum;
      const healedB = bSum / wSum;

      // Smoothly feather the perimeter edge so the healed region blends invisibly
      const edgeDist = Math.min(dTop, dBottom, dLeft, dRight);
      const alpha = Math.min(1, edgeDist / feather);

      const idx = (py * CANVAS_W + px) * 4;
      data[idx] = Math.round(orig[idx] * (1 - alpha) + healedR * alpha);
      data[idx + 1] = Math.round(orig[idx + 1] * (1 - alpha) + healedG * alpha);
      data[idx + 2] = Math.round(orig[idx + 2] * (1 - alpha) + healedB * alpha);
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(full, 0, 0);
  return full;
}

export const DividerQuickPatchModal: React.FC<DividerQuickPatchModalProps> = ({
  open,
  slotKey,
  label,
  sourceDataUrl,
  onClose,
  onSaveCleaned,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const baseImageDataRef = useRef<ImageData | null>(null);
  const undoStackRef = useRef<ImageData[]>([]);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);

  const [selection, setSelection] = useState<SelectionRect | null>(null);
  const [undoCount, setUndoCount] = useState(0);
  const [imageReady, setImageReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !sourceDataUrl) {
      setImageReady(false);
      setSelection(null);
      setUndoCount(0);
      setErrorMsg(null);
      undoStackRef.current = [];
      baseImageDataRef.current = null;
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = CANVAS_W;
      canvas.height = CANVAS_H;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, CANVAS_W, CANVAS_H);
      baseImageDataRef.current = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
      undoStackRef.current = [];
      setUndoCount(0);
      setSelection(null);
      setErrorMsg(null);
      setImageReady(true);
    };
    img.onerror = () => {
      if (!cancelled) {
        setErrorMsg('Unable to load divider image onto patch canvas.');
      }
    };
    img.src = sourceDataUrl;

    return () => {
      cancelled = true;
    };
  }, [open, sourceDataUrl]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, saving, onClose]);

  const getCanvasPoint = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / Math.max(1, rect.width);
    const scaleY = CANVAS_H / Math.max(1, rect.height);
    return {
      x: Math.max(0, Math.min(CANVAS_W, (e.clientX - rect.left) * scaleX)),
      y: Math.max(0, Math.min(CANVAS_H, (e.clientY - rect.top) * scaleY)),
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!imageReady || saving) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);
    dragStartRef.current = pt;
    setSelection({ x: pt.x, y: pt.y, w: 0, h: 0 });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const start = dragStartRef.current;
    if (!start) return;
    const pt = getCanvasPoint(e);
    setSelection({
      x: Math.min(start.x, pt.x),
      y: Math.min(start.y, pt.y),
      w: Math.abs(pt.x - start.x),
      h: Math.abs(pt.y - start.y),
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const start = dragStartRef.current;
    dragStartRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (!start || !selection) {
      setSelection(null);
      return;
    }

    const finalRect = selection;
    setSelection(null);
    if (finalRect.w < 6 || finalRect.h < 4) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    // Save current state to undo stack before patching
    const prevSnapshot = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
    undoStackRef.current.push(prevSnapshot);
    setUndoCount(undoStackRef.current.length);

    healSelectionRegion(ctx, finalRect);
    soundEngine.playUiClick();
  };

  const handleUndoPatch = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    const prev = undoStackRef.current.pop();
    if (!ctx || !prev) return;
    ctx.putImageData(prev, 0, 0);
    setUndoCount(undoStackRef.current.length);
    soundEngine.playUiClick();
  };

  const handleResetCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (!ctx || !baseImageDataRef.current) return;
    ctx.putImageData(baseImageDataRef.current, 0, 0);
    undoStackRef.current = [];
    setUndoCount(0);
    soundEngine.playUiClick();
  };

  const handleSave = async () => {
    if (!slotKey || !canvasRef.current || saving) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const rawUrl = canvasRef.current.toDataURL('image/png');
      const compressed = await compressDividerClean16x9(rawUrl);
      await onSaveCleaned(slotKey, compressed);
      soundEngine.playScannerSweep();
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save cleaned divider.');
    } finally {
      setSaving(false);
    }
  };

  if (!open || !slotKey || !sourceDataUrl) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-md overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick Patch Eraser — ${label}`}
      onClick={() => {
        if (!saving) onClose();
      }}
    >
      <div
        className="hud-panel w-full max-w-5xl rounded-2xl p-4 sm:p-5 space-y-4 border border-cyan-400/50 bg-slate-950/95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Wand2 className="h-5 w-5 text-cyan-300 shrink-0" />
            <div className="min-w-0">
              <h3 className="font-display text-sm sm:text-base font-bold uppercase tracking-wider text-cyan-200 truncate">
                Quick Patch Eraser · {label}
              </h3>
              <p className="text-xs text-slate-400">
                Drag a box over &ldquo;COMPENDIUM ZONE LOG&rdquo; to seamlessly heal it using surrounding underwater pixels (zero API needed).
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Close Quick Patch Eraser"
            className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-400 hover:text-white disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Interactive 16:9 Canvas Stage */}
        <div className="relative mx-auto aspect-video w-full overflow-hidden rounded-xl border border-cyan-500/40 bg-black select-none">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="h-full w-full cursor-crosshair touch-none block"
          />

          {selection && selection.w > 1 && selection.h > 1 && (
            <div
              className="pointer-events-none absolute border-2 border-dashed border-cyan-300 bg-cyan-400/20 shadow-[0_0_16px_rgba(34,211,238,0.45)]"
              style={{
                left: `${(selection.x / CANVAS_W) * 100}%`,
                top: `${(selection.y / CANVAS_H) * 100}%`,
                width: `${(selection.w / CANVAS_W) * 100}%`,
                height: `${(selection.h / CANVAS_H) * 100}%`,
              }}
            >
              <span className="absolute -top-5 left-0 rounded bg-slate-950/90 px-1.5 py-0.5 font-mono text-[10px] font-bold text-cyan-200 whitespace-nowrap">
                {Math.round(selection.w)}×{Math.round(selection.h)}px
              </span>
            </div>
          )}
        </div>

        {errorMsg && (
          <p className="rounded-lg border border-rose-500/50 bg-rose-950/30 px-3 py-2 font-mono text-xs text-rose-200">
            {errorMsg}
          </p>
        )}

        {/* Controls Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={undoCount === 0 || saving}
              onClick={handleUndoPatch}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-amber-400/55 bg-amber-500/15 px-3.5 font-mono text-xs font-bold text-amber-100 hover:bg-amber-500/25 disabled:opacity-40"
            >
              <Undo2 className="h-3.5 w-3.5" />
              <span>Undo{undoCount > 0 ? ` (${undoCount})` : ''}</span>
            </button>
            <button
              type="button"
              disabled={undoCount === 0 || saving}
              onClick={handleResetCanvas}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 font-mono text-xs text-slate-300 hover:text-white disabled:opacity-40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="min-h-[40px] rounded-lg border border-slate-700 bg-slate-900 px-4 font-mono text-xs font-semibold text-slate-300 hover:text-white disabled:opacity-40"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!imageReady || saving}
              onClick={() => void handleSave()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-cyan-300/80 bg-cyan-500/25 px-4 font-display text-xs font-bold uppercase tracking-wider text-cyan-50 hover:bg-cyan-500/35 disabled:opacity-45"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Check className="h-3.5 w-3.5" />
              )}
              <span>{saving ? 'Saving...' : 'Save Clean Divider'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
