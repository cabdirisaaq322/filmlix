'use client';

import { useEffect, useRef } from 'react';

/**
 * Falling snow particles rendered on a fixed canvas layer.
 * Pure CSS/JS, no dependencies. Z-index sits behind content.
 */
export function SnowParticles({ count = 40 }: { count?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let animationId: number;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    resize();
    window.addEventListener('resize', resize);

    const initParticles = () =>
      Array.from({ length: count }).map(() => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 3 + 1,
        speed: Math.random() * 1 + 0.5,
        sway: Math.random() * 2,
        swayOffset: Math.random() * Math.PI * 2,
      }));

    let snow = initParticles();

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.beginPath();
      snow = snow.map((p) => {
        p.y += p.speed;
        p.x += Math.sin(p.y * 0.01 + p.swayOffset) * p.sway;
        if (p.y > height) {
          p.y = -10;
          p.x = Math.random() * width;
        }
        ctx.moveTo(p.x, p.y);
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        return p;
      });
      ctx.fill();
      animationId = requestAnimationFrame(draw);
    };

    animationId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, [count]);

  return <canvas ref={canvasRef} className="fixed inset-0 z-[50] pointer-events-none" aria-hidden="true" />;
}
