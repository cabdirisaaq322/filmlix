'use client';

import { cn } from '@/lib/utils';

/**
 * Subtle pixel string-light border decoration.
 * Renders a dashed pixelated line along an edge (top by default).
 */
interface StringLightBorderProps {
  position?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
  color?: string;
}

export function StringLightBorder({
  position = 'top',
  className,
  color = 'rgba(255, 255, 255, 0.35)',
}: StringLightBorderProps) {
  return (
    <div
      className={cn(
        'pointer-events-none',
        {
          top: 'absolute -top-1 left-0 right-0 h-[1px]',
          bottom: 'absolute bottom-[-1px] left-0 right-0 h-[1px]',
          left: 'absolute top-0 bottom-0 -left-1 w-[1px]',
          right: 'absolute top-0 bottom-0 -right-1 w-[1px]',
        }[position],
        className
      )}
      style={{
        backgroundImage: `linear-gradient(90deg, ${color} 25%, transparent 25%, transparent 50%, ${color} 50%, ${color} 75%, transparent 75%)`,
        backgroundSize: '8px 100%',
        backgroundRepeat: 'repeat-x',
      }}
      aria-hidden="true"
    />
  );
}
