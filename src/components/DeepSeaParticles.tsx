import React, { useEffect, useRef } from 'react';

interface DeepSeaParticlesProps {
  sanctumMode: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  hue: 'cyan' | 'teal' | 'violet';
}

export const DeepSeaParticles: React.FC<DeepSeaParticlesProps> = ({ sanctumMode }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sanctumRef = useRef(sanctumMode);
  sanctumRef.current = sanctumMode;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const count = Math.min(48, Math.max(22, Math.floor((width * height) / 36000)));
    const particles: Particle[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.16,
      vy: -0.08 - Math.random() * 0.2,
      radius: 1 + Math.random() * 2.1,
      alpha: 0.14 + Math.random() * 0.32,
      hue: i % 5 === 0 ? 'violet' : i % 2 === 0 ? 'cyan' : 'teal',
    }));

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const isSanctum = sanctumRef.current;

      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -10) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
        }

        let color = `rgba(0, 240, 255, ${p.alpha})`;
        if (isSanctum) {
          color =
            p.hue === 'violet'
              ? `rgba(167, 139, 250, ${p.alpha * 1.15})`
              : `rgba(16, 185, 129, ${p.alpha * 1.1})`;
        } else if (p.hue === 'teal') {
          color = `rgba(20, 184, 166, ${p.alpha})`;
        } else if (p.hue === 'violet') {
          color = `rgba(56, 189, 248, ${p.alpha * 0.75})`;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        animId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animId) window.cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-70"
    />
  );
};
