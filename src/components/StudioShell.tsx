import { ReactNode, useEffect, useState } from 'react';
import {
  Check,
  Clapperboard,
  Compass,
  Download,
  FileText,
  FolderOpen,
  Lock,
  Menu,
  Mic,
  Settings,
  Subtitles,
  Unlock,
  UserCheck,
  X,
  AlertTriangle,
} from 'lucide-react';
import { Project, ScreenId } from '../types';
import { LogoMark } from './LogoMark';

export interface NavItem {
  id: ScreenId;
  label: string;
  icon: typeof FolderOpen;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'library', label: 'Projects', icon: FolderOpen },
  { id: 'script', label: 'Script', icon: FileText },
  { id: 'character', label: 'Character', icon: UserCheck },
  { id: 'scenes', label: 'Scenes', icon: Clapperboard },
  { id: 'voice', label: 'Voice', icon: Mic },
  { id: 'captions', label: 'Captions', icon: Subtitles },
  { id: 'export', label: 'Export', icon: Download },
  { id: 'workflow', label: 'Free Workflow', icon: Compass },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const MOBILE_PRIMARY_IDS: ScreenId[] = ['script', 'character', 'scenes', 'export'];
const MOBILE_MORE_IDS: ScreenId[] = [
  'library',
  'voice',
  'captions',
  'workflow',
  'settings',
];

interface StudioShellProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  activeProject: Project | null;
  onRenameActiveProject: (title: string) => void;
  saveStatus: 'saved' | 'saving' | 'error';
  storageError: string | null;
  onToggleLock: () => void;
  children: ReactNode;
}

export function StudioShell({
  activeScreen,
  onNavigate,
  activeProject,
  onRenameActiveProject,
  saveStatus,
  storageError,
  onToggleLock,
  children,
}: StudioShellProps) {
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [moreOpen]);

  const handleSelect = (screen: ScreenId) => {
    onNavigate(screen);
    setMoreOpen(false);
  };

  const mobileMoreActive = MOBILE_MORE_IDS.includes(activeScreen);

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-[#F4F4F5] overflow-x-hidden">
      {/* Desktop Sidebar (240px at lg+) */}
      <aside
        aria-label="Studio navigation"
        className="hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:w-[240px] lg:flex-col border-r border-[#2A2A33] bg-[#141418] z-30"
      >
        <div className="flex h-16 items-center gap-2.5 border-b border-[#2A2A33] px-5">
          <LogoMark className="h-7 w-auto" />
          <span className="font-[family-name:var(--font-display)] text-sm font-semibold tracking-tight text-[#F4F4F5] whitespace-nowrap">
            7Pictures
          </span>
        </div>

        <nav className="flex-1 overflow-y-auto studio-scroll px-3 py-4">
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeScreen === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex w-full min-h-[44px] items-center gap-3 rounded-[10px] px-3 text-sm font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#1C1C22] text-[#F4F4F5] ring-1 ring-inset ring-[#2A2A33]'
                        : 'text-[#A1A1AA] hover:bg-[#1C1C22]/60 hover:text-[#F4F4F5]'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-[#D71920]' : 'text-[#A1A1AA]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-[#2A2A33] px-5 py-3 text-xs text-[#A1A1AA]">
          Saved locally in this browser
        </div>
      </aside>

      {/* Tablet Icon Rail (768px - 1023px) */}
      <aside
        aria-label="Studio navigation"
        className="hidden md:flex lg:hidden md:fixed md:inset-y-0 md:left-0 md:w-[68px] md:flex-col md:items-center border-r border-[#2A2A33] bg-[#141418] z-30"
      >
        <div className="flex h-16 w-full items-center justify-center border-b border-[#2A2A33]">
          <LogoMark className="h-7 w-auto" />
        </div>
        <nav className="flex-1 overflow-y-auto studio-scroll py-3">
          <ul className="flex flex-col items-center gap-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeScreen === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    title={item.label}
                    aria-label={item.label}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex h-11 w-11 items-center justify-center rounded-[10px] transition-colors ${
                      isActive
                        ? 'bg-[#1C1C22] text-[#D71920] ring-1 ring-inset ring-[#2A2A33]'
                        : 'text-[#A1A1AA] hover:bg-[#1C1C22]/60 hover:text-[#F4F4F5]'
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      {/* Main Column */}
      <div className="flex min-h-screen flex-col md:pl-[68px] lg:pl-[240px]">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex h-14 md:h-16 items-center justify-between gap-2 border-b border-[#2A2A33] bg-[#141418]/95 px-3 sm:px-5 backdrop-blur-sm">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <div className="md:hidden shrink-0">
              <LogoMark className="h-6 w-auto" />
            </div>

            {activeProject ? (
              <div className="min-w-0 flex-1 max-w-md">
                <label htmlFor="topbar-project-title" className="sr-only">
                  Project title
                </label>
                <input
                  id="topbar-project-title"
                  type="text"
                  value={activeProject.title}
                  onChange={(e) => onRenameActiveProject(e.target.value)}
                  placeholder="Untitled project"
                  className="w-full min-h-[40px] truncate rounded-[8px] border border-transparent bg-transparent px-2 text-sm font-semibold text-[#F4F4F5] hover:border-[#2A2A33] focus:border-[#D71920] focus:bg-[#0B0B0D] focus:outline-none sm:text-base"
                />
              </div>
            ) : (
              <span className="text-sm font-semibold text-[#F4F4F5] truncate">
                7Pictures Video Studio
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Save status */}
            <div
              className="hidden sm:flex items-center gap-1.5 text-xs text-[#A1A1AA] whitespace-nowrap"
              aria-live="polite"
            >
              {saveStatus === 'error' ? (
                <>
                  <AlertTriangle className="h-3.5 w-3.5 text-[#F97316]" aria-hidden="true" />
                  <span className="text-[#F97316]">Not saved</span>
                </>
              ) : saveStatus === 'saving' ? (
                <span>Saving...</span>
              ) : (
                <>
                  <Check className="h-3.5 w-3.5 text-[#22C55E]" aria-hidden="true" />
                  <span>Saved</span>
                </>
              )}
            </div>

            {/* Character lock status */}
            {activeProject ? (
              <button
                type="button"
                onClick={onToggleLock}
                title={
                  activeProject.character.locked
                    ? 'Character is locked. Click to unlock.'
                    : 'Character is unlocked. Click to lock.'
                }
                aria-label={
                  activeProject.character.locked
                    ? 'Unlock character'
                    : 'Lock character'
                }
                className={`inline-flex min-h-[40px] md:min-h-[44px] items-center gap-1.5 rounded-[10px] border px-2.5 md:px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeProject.character.locked
                    ? 'border-[#22C55E]/40 bg-[#22C55E]/10 text-[#22C55E] hover:bg-[#22C55E]/15'
                    : 'border-[#F97316]/40 bg-[#F97316]/10 text-[#F97316] hover:bg-[#F97316]/15'
                }`}
              >
                {activeProject.character.locked ? (
                  <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Unlock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {activeProject.character.locked ? 'Locked' : 'Unlocked'}
                </span>
              </button>
            ) : null}

            {/* Primary Export Action */}
            <button
              type="button"
              onClick={() => handleSelect('export')}
              className="inline-flex min-h-[40px] md:min-h-[44px] items-center gap-1.5 rounded-[10px] bg-[#D71920] px-3 text-xs sm:text-sm font-medium text-white transition-colors hover:bg-[#B8151B] whitespace-nowrap shrink-0"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Export</span>
            </button>
          </div>
        </header>

        {/* Storage Error Banner */}
        {storageError ? (
          <div
            role="alert"
            className="flex items-start gap-3 border-b border-[#F97316]/40 bg-[#F97316]/10 px-4 py-3 text-sm text-[#F4F4F5]"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F97316]" aria-hidden="true" />
            <div className="flex-1 text-xs leading-relaxed sm:text-sm">
              {storageError}
            </div>
          </div>
        ) : null}

        {/* Content */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-3 py-5 sm:px-6 sm:py-6 pb-24 md:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Bar (<768px) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 inset-x-0 z-30 grid grid-cols-5 border-t border-[#2A2A33] bg-[#141418]/95 backdrop-blur-sm md:hidden"
      >
        {MOBILE_PRIMARY_IDS.map((id) => {
          const item = NAV_ITEMS.find((n) => n.id === id)!;
          const Icon = item.icon;
          const isActive = activeScreen === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleSelect(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium transition-colors ${
                isActive ? 'text-[#D71920]' : 'text-[#A1A1AA]'
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="truncate max-w-full">{item.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          aria-expanded={moreOpen}
          className={`flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium transition-colors ${
            mobileMoreActive || moreOpen ? 'text-[#D71920]' : 'text-[#A1A1AA]'
          }`}
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile More Drawer */}
      {moreOpen ? (
        <div
          className="fixed inset-0 z-50 md:hidden bg-black/70 flex items-end"
          role="dialog"
          aria-modal="true"
          aria-label="More studio tools"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="w-full rounded-t-[16px] border-t border-[#2A2A33] bg-[#141418] p-4 pb-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#F4F4F5]">
                More tools
              </h2>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close menu"
                className="flex h-11 w-11 items-center justify-center rounded-[10px] text-[#A1A1AA] hover:bg-[#1C1C22] hover:text-[#F4F4F5]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <ul className="grid grid-cols-1 gap-1.5">
              {MOBILE_MORE_IDS.map((id) => {
                const item = NAV_ITEMS.find((n) => n.id === id)!;
                const Icon = item.icon;
                const isActive = activeScreen === id;
                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(id)}
                      className={`flex w-full min-h-[48px] items-center gap-3 rounded-[10px] px-3.5 text-sm font-medium ${
                        isActive
                          ? 'bg-[#1C1C22] text-[#F4F4F5] ring-1 ring-inset ring-[#2A2A33]'
                          : 'text-[#A1A1AA] hover:bg-[#1C1C22]/70 hover:text-[#F4F4F5]'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 ${
                          isActive ? 'text-[#D71920]' : 'text-[#A1A1AA]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 px-1 text-xs text-[#A1A1AA]">
              {saveStatus === 'error'
                ? 'Storage warning: changes may not be saved.'
                : 'All projects are saved locally in this browser.'}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
