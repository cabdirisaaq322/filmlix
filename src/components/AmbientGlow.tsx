'use client';

import { cn } from '@/lib/utils';

/**
 * Subtle ambient glow behind a section, tinted to match featured posters.
 * Example: deep rust/amber gradient behind Award Winning Movies.
 */
interface AmbientGlowProps {
  color?: string; // tailwind arbitrary color, e.g. 'rgba(160, 40, 30, 0.35)'
  className?: string;
}

export function AmbientGlow({ color = 'rgba(160, 40, 30, 0.25)', className }: AmbientGlowProps) {
  return (
    <div
      className={cn(
        'pointer-events-none absolute -inset-1 z-0 blur-[80px] opacity-60',
        className
      )}
      style={{ backgroundColor: color }}
      aria-hidden="true"
    />
  );
}
