'use client';

import { getCastUrl } from '@/lib/tmdb';
import { cn } from '@/lib/utils';

interface CastMemberProps {
  person: {
    id: number;
    name: string;
    character?: string | null;
    profile_path: string | null;
  };
}

export function CastMember({ person }: CastMemberProps) {
  const initials = person.name
    .split(' ')
    .map((n) => n[0])
    .filter(Boolean)
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleImgError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.style.display = 'none';
  };

  return (
    <div className="flex flex-col items-center gap-2 cursor-pointer shrink-0 min-w-[120px]">
      <div className="relative group">
        <img
          src={getCastUrl(person.profile_path)}
          alt={person.name}
          onError={handleImgError}
          className="h-24 w-24 rounded-full object-cover object-top border border-white/[0.08] bg-white/[0.02] shadow-lg"
        />
        {!person.profile_path && (
          <div className="h-24 w-24 rounded-full bg-white/[0.05] border border-white/[0.10] flex items-center justify-center text-slate-400 text-xs font-medium shadow-lg">
            {initials || '?'}
          </div>
        )}
      </div>
      <span className="text-sm font-medium text-white line-clamp-1 text-center w-[120px]">
        {person.name}
      </span>
      {person.character && (
        <span className="text-xs text-slate-400 text-center w-[120px] line-clamp-1">
          {person.character}
        </span>
      )}
    </div>
  );
}
