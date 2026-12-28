'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  Settings,
  User,
  Lock,
  Play,
  Download,
  Palette,
  Globe,
  Bell,
  Trash2,
  ChevronRight,
  Save,
  ArrowLeft,
} from 'lucide-react';
import { BottomFloatingDock } from '@/components/BottomFloatingDock';
import { cn } from '@/lib/utils';
import { clearContinueWatching } from '@/lib/history';

interface Section {
  title: string;
  items: SettingItem[];
}

interface SettingItem {
  key: string;
  label: string;
  desc: string;
  icon: React.ElementType;
  type: 'toggle' | 'select' | 'chevron' | 'action';
  value?: string;
  options?: { label: string; value: string }[];
  destructive?: boolean;
}

const SETTINGS_SECTIONS: Section[] = [
  {
    title: 'Profile',
    items: [
      {
        key: 'account',
        label: 'Account',
        desc: 'Manage your FilmFlix profile and sign-in details.',
        icon: User,
        type: 'chevron',
      },
      {
        key: 'password',
        label: 'Password',
        desc: 'Change your account password.',
        icon: Lock,
        type: 'chevron',
      },
    ],
  },
  {
    title: 'Playback',
    items: [
      {
        key: 'autoplay',
        label: 'Autoplay next episode',
        desc: 'Automatically start the next episode when one ends.',
        icon: Play,
        type: 'toggle',
        value: 'on',
      },
      {
        key: 'quality',
        label: 'Streaming quality',
        desc: 'Default video quality for streaming.',
        icon: Download,
        type: 'select',
        value: 'Auto',
        options: [
          { label: 'Auto', value: 'Auto' },
          { label: '1080p', value: '1080p' },
          { label: '720p', value: '720p' },
          { label: '480p', value: '480p' },
        ],
      },
      {
        key: 'subtitles',
        label: 'Subtitles',
        desc: 'Show subtitles when available.',
        icon: Globe,
        type: 'toggle',
        value: 'off',
      },
    ],
  },
  {
    title: 'Appearance',
    items: [
      {
        key: 'theme',
        label: 'Theme',
        desc: 'Application color scheme.',
        icon: Palette,
        type: 'select',
        value: 'Dark',
        options: [
          { label: 'Dark', value: 'Dark' },
          { label: 'System', value: 'System' },
        ],
      },
      {
        key: 'notifications',
        label: 'Notifications',
        desc: 'Receive update and release notifications.',
        icon: Bell,
        type: 'toggle',
        value: 'on',
      },
    ],
  },
  {
    title: 'Data',
    items: [
      {
        key: 'clear',
        label: 'Clear watch history',
        desc: 'Remove all watched titles and continue-watching progress.',
        icon: Trash2,
        type: 'action',
        destructive: true,
      },
    ],
  },
];

export default function SettingsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const [toggles, setToggles] = useState<Record<string, boolean>>({
    autoplay: true,
    subtitles: false,
    notifications: true,
  });
  const [selects, setSelects] = useState<Record<string, string>>({
    quality: 'Auto',
    theme: 'Dark',
  });
  const [clearConfirm, setClearConfirm] = useState(false);

  const isActive = (item: SettingItem) => {
    if (item.key === '/settings') return pathname === '/settings';
    return false;
  };

  const toggle = (key: string) => {
    setToggles((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const setSelect = (key: string, value: string) => {
    setSelects((prev) => ({ ...prev, [key]: value }));
  };

  const handleClear = () => {
    setClearConfirm(true);
  };

  const handleConfirmClear = () => {
    clearContinueWatching();
    setClearConfirm(false);
  };

  const primaryButton = (
    <button
      type="button"
      onClick={() => router.push('/')}
      className="inline-flex items-center justify-center gap-2 rounded-full bg-white text-black px-6 py-2.5 text-sm font-semibold shadow-lg shadow-white/10 hover:bg-white hover:shadow-[0_8px_24px_rgba(255,255,255,0.25)] transition-all duration-200 cursor-pointer"
    >
      <Save className="h-4 w-4" aria-hidden="true" />
      <span>Save changes</span>
    </button>
  );

  return (
    <div className="bg-[#07070b] min-h-screen w-full py-10 md:py-28 pb-[calc(96px+env(safe-area-inset-bottom))] relative overflow-hidden">
      {/* Back navigation */}
      <div className="mx-4 mt-4 mb-8 lg:mt-8 lg:mb-12">
        <Link
          href="/"
          className="nf-focus inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-[13px] font-semibold text-slate-300 backdrop-blur-md hover:border-white/25 hover:bg-white/[0.08] hover:text-white transition-all duration-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </Link>
      </div>

      <main className="mx-4 lg:mx-12 max-w-[720px] space-y-6">
        {SETTINGS_SECTIONS.map((section, si) => (
          <section key={si} className="space-y-3">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 px-2">
              {section.title}
            </h2>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] backdrop-blur-sm overflow-hidden">
              {section.items.map((item, ii) => {
                const isSelected = item.key === 'settings';
                const isDestructive = item.destructive;
                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-3 px-4 py-3.5 border-b border-white/5 last:border-0 cursor-pointer"
                    onClick={() => {
                      if (item.type === 'action') {
                        if (item.destructive) handleClear();
                        else router.push('/');
                      } else if (item.type === 'chevron') {
                        router.push(`/settings/${item.key}`);
                      }
                    }}
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-slate-400 shrink-0">
                        <item.icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm font-medium text-white truncate">{item.label}</span>
                        <span className="text-[11px] text-slate-500 truncate leading-none">{item.desc}</span>
                      </div>
                    </div>
                    {item.type === 'toggle' && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggle(item.key);
                        }}
                        className={cn(
                          'relative inline-flex h-6 w-12 items-center rounded-full border border-white/20 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 cursor-pointer',
                          toggles[item.key]
                            ? 'bg-white text-white border-white'
                            : 'bg-[#1a1a22] text-slate-500 border-white/20',
                        )}
                        aria-pressed={toggles[item.key]}
                        aria-label={`${item.label} ${toggles[item.key] ? 'on' : 'off'}`}
                      >
                        <span
                          className={cn(
                            'block h-4 w-4 rounded-full bg-white transition-transform duration-200',
                            toggles[item.key] ? 'translate-x-6' : 'translate-x-2',
                          )}
                          aria-hidden="true"
                        />
                      </button>
                    )}
                    {item.type === 'select' && (
                      <select
                        value={selects[item.key] || item.value || ''}
                        onChange={(e) => setSelect(item.key, e.target.value)}
                        aria-label={item.label}
                        className="appearance-none rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[12px] font-medium text-slate-200 outline-none focus:border-white/30 cursor-pointer"
                      >
                        {item.options?.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    )}
                    {item.type === 'chevron' && (
                      <ChevronRight className="h-3.5 w-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                    )}
                  </div>
                );
              })}
              {section.items.length === 1 && section.items[0].type === 'action' && (
                <div className="px-4 py-3.5 border-b border-white/5">
                  {clearConfirm ? (
                    <div className="flex items-center justify-between gap-3 px-2 py-2 rounded-lg border border-white/10 bg-white/[0.03]">
                      <span className="text-[12px] font-medium text-slate-300">
                        Clear all watched titles and continue-watching progress? This cannot be undone.
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setClearConfirm(false)}
                          className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11.5px] font-semibold text-slate-300 hover:bg-white/[0.08] transition-colors cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleConfirmClear}
                          className="rounded-full border border-white/20 bg-white/[0.06] px-3 py-1.5 text-[11.5px] font-semibold text-slate-300 hover:bg-white/[0.10] hover:text-white transition-colors cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleClear();
                      }}
                      className="flex items-center justify-between w-full px-4 py-3.5 text-left"
                    >
                      <span className="flex items-center gap-2 text-[12px] font-medium text-slate-400">
                        <Trash2 className="h-3.5 w-3.5" />
                        Clear watch history
                      </span>
                      <span className="text-[11px] text-slate-500">Muted neutral destructive action</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>
        ))}

        {/* Primary action bar */}
        <div className="mt-8 flex items-center justify-end">
          {primaryButton}
        </div>
      </main>

      <BottomFloatingDock />
    </div>
  );
}
