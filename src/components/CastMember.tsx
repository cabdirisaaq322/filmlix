'use client';

import { useState } from 'react';
import { getCastUrl } from '@/lib/tmdb';

interface CastMemberProps {
  person: {
    id: number;
    name: string;
    character?: string | null;
    profile_path: string | null;
  };
}

export function CastMember({ person }: CastMemberProps) {
  const [imgError, setImgError] = useState(false);

  const initials = person.name
    .split(' ')
    .map((n) => n[0])
    .filter(Boolean)
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const showImage = Boolean(person.profile_path) && !imgError;

  return (
    <div className="group flex w-[96px] shrink-0 flex-col items-center gap-2 sm:w-[110px]">
      <div className="relative h-20 w-20 overflow-hidden rounded-full border border-white/[0.1] bg-[#141520] shadow-lg transition-all duration-200 group-hover:border-white/25 group-hover:scale-[1.03] sm:h-24 sm:w-24">
        {showImage ? (
          <img
            src={getCastUrl(person.profile_path)}
            alt={person.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-slate-400">
            {initials || '?'}
          </div>
        )}
      </div>
      <div className="w-full text-center">
        <p className="line-clamp-1 text-xs font-semibold text-slate-100 sm:text-[13px]">
          {person.name}
        </p>
        {person.character && (
          <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
            {person.character}
          </p>
        )}
      </div>
    </div>
  );
}
