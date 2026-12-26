'use client';

import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FloatingActionButtonProps {
  onClick?: () => void;
  hide?: boolean;
  tint?: string;
}

export function FloatingActionButton({
  onClick,
  hide = false,
  tint,
}: FloatingActionButtonProps = {}) {
  if (hide) return null;

  const handleClick = () => {
    onClick?.();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        'fixed bottom-[calc(16px+env(safe-area-inset-bottom))] right-4 lg:hidden z-[90] flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#0b0c14]/80 text-white shadow-[0_8px_24px_rgba(0,0,0,0.5)] backdrop-blur-md transition-all hover:bg-white/[0.12] hover:scale-105 cursor-pointer',
        tint ? `border-${tint}40 bg-[#0b0c14]/90 shadow-[0_0_16px_${hexToRgbWithAlpha(tint, 0.4)}]` : ''
      )}
      style={{ borderColor: tint ? `${tint}40` : undefined }}
      aria-label="Create / customize"
    >
      <Plus className="h-5 w-5" aria-hidden="true" />
      <span className="sr-only">Create / customize</span>
    </button>
  );
}

function hexToRgbWithAlpha(hex: string, alpha: number): string {
  const m = hex.replace('#', '').match(/[\\da-f]{2}/gi);
  if (!m) return `rgba(0, 0, 0, ${alpha})`;
  return `rgba(${parseInt(m[0], 16)}, ${parseInt(m[1], 16)}, ${parseInt(m[2], 16)}, ${alpha})`;
}
