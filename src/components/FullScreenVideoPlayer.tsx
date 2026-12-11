import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FastForward, Play, Volume2 } from 'lucide-react';
import { playUiClick } from '../lib/soundEngine';

interface FullScreenVideoPlayerProps {
  open: boolean;
  src: string | null | undefined;
  title?: string;
  subtitle?: string;
  onEnded: () => void;
}

function isDirectVideoSource(src: string): boolean {
  if (src.startsWith('blob:') || src.startsWith('data:video/')) return true;
  return /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(src);
}

function toEmbedUrl(raw: string): string {
  const url = raw.trim();
  const ytWatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{6,})/);
  if (ytWatch) {
    return `https://www.youtube.com/embed/${ytWatch[1]}?autoplay=1&rel=0`;
  }
  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveMatch) {
    return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;
  }
  return url;
}

export const FullScreenVideoPlayer: React.FC<FullScreenVideoPlayerProps> = ({
  open,
  src,
  title = 'S.S. HORIZON TRANSMISSION',
  subtitle,
  onEnded,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [needsTapToPlay, setNeedsTapToPlay] = useState(false);

  const trimmedSrc = (src || '').trim();
  const isDirect = useMemo(() => (trimmedSrc ? isDirectVideoSource(trimmedSrc) : false), [trimmedSrc]);
  const embedSrc = useMemo(() => (trimmedSrc && !isDirect ? toEmbedUrl(trimmedSrc) : ''), [trimmedSrc, isDirect]);

  useEffect(() => {
    if (!open || !trimmedSrc || !isDirect) {
      setNeedsTapToPlay(false);
      return;
    }

    const vid = videoRef.current;
    if (!vid) return;

    vid.currentTime = 0;
    vid.muted = false;
    const playPromise = vid.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        setNeedsTapToPlay(true);
      });
    }
  }, [open, trimmedSrc, isDirect]);

  if (!open || !trimmedSrc) return null;

  const handleManualPlay = () => {
    playUiClick();
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = false;
    void vid.play().then(() => {
      setNeedsTapToPlay(false);
    });
  };

  return (
    <div className="fixed inset-0 z-[80] bg-black flex flex-col items-center justify-center animate-fadeIn">
      {/* Subtle Top HUD Bar */}
      <div className="absolute top-0 inset-x-0 z-20 flex items-center justify-between px-4 sm:px-6 py-4 bg-gradient-to-b from-black/85 via-black/40 to-transparent">
        <div>
          <p className="font-mono text-[10px] tracking-[0.28em] uppercase text-[#5CE1E6]">
            {title}
          </p>
          {subtitle && (
            <p className="font-mono text-xs text-slate-300 mt-0.5">{subtitle}</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            playUiClick();
            onEnded();
          }}
          className="px-3.5 py-2 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-[#5CE1E6]/45 text-[#5CE1E6] font-mono text-xs uppercase tracking-wider flex items-center gap-1.5 backdrop-blur-md transition-all"
        >
          <span>Skip Sequence</span>
          <FastForward className="w-3.5 h-3.5" />
        </button>
      </div>

      {isDirect ? (
        <div className="relative w-full h-full flex items-center justify-center">
          <video
            ref={videoRef}
            src={trimmedSrc}
            autoPlay
            playsInline
            controls={false}
            onEnded={onEnded}
            onError={onEnded}
            className="w-full h-full object-contain bg-black"
          />

          {needsTapToPlay && (
            <div className="absolute inset-0 z-30 bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
              <button
                type="button"
                onClick={handleManualPlay}
                className="px-7 py-4 rounded-2xl bg-[#00F0FF]/20 hover:bg-[#00F0FF]/30 border-2 border-[#5CE1E6] text-white font-mono text-sm sm:text-base font-bold uppercase tracking-[0.2em] flex items-center gap-3 shadow-[0_0_32px_rgba(92,225,230,0.45)] transition-all"
              >
                <Play className="w-5 h-5 text-[#5CE1E6]" />
                <span>Play Sequence with Audio</span>
                <Volume2 className="w-5 h-5 text-[#5CE1E6]" />
              </button>
              <p className="font-mono text-xs text-slate-400 mt-3 max-w-sm">
                Browser audio lock detected — tap above to engage full-screen video & sound.
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="w-full h-full pt-16 pb-6 px-4 sm:px-10 flex flex-col items-center justify-center">
          <div className="w-full max-w-5xl aspect-video rounded-2xl overflow-hidden border border-[#5CE1E6]/35 bg-black shadow-[0_0_40px_rgba(0,240,255,0.2)]">
            <iframe
              src={embedSrc}
              title={title}
              className="w-full h-full border-0"
              allow="autoplay; fullscreen; encrypted-media"
              allowFullScreen
            />
          </div>
          <button
            type="button"
            onClick={() => {
              playUiClick();
              onEnded();
            }}
            className="mt-5 px-6 py-2.5 rounded-xl bg-[#5CE1E6]/20 hover:bg-[#5CE1E6]/30 border border-[#5CE1E6]/60 text-[#5CE1E6] font-mono text-xs uppercase tracking-[0.2em]"
          >
            Continue to Bridge
          </button>
        </div>
      )}
    </div>
  );
};
