import { useState } from 'react';
import { Settings, ShieldCheck } from 'lucide-react';
import { POSTER_ASSETS } from '../features/poster/posterConfig';

interface HeaderProps {
  logoMissing: boolean;
  removeBgEnabled: boolean;
  onRemoveBgChange: (enabled: boolean) => void;
}

export function Header({ logoMissing, removeBgEnabled, onRemoveBgChange }: HeaderProps) {
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 px-4 pt-4 sm:px-6 sm:pt-5">
      <div className="neu-raised relative mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-[20px] px-4 py-3 sm:px-6">
        <a
          href="#create-poster"
          className="flex items-center gap-3.5 rounded-xl text-left transition-opacity hover:opacity-90"
        >
          {!logoMissing && (
            <div className="neu-raised-sm flex h-11 w-11 shrink-0 items-center justify-center rounded-full p-0.5">
              <img
                src={POSTER_ASSETS.smymLogo}
                alt="SMYM Official Logo"
                className="h-full w-full rounded-full object-cover"
              />
            </div>
          )}
          <div>
            <p className="text-base font-bold tracking-tight text-[#24243A] sm:text-lg">
              SMYM Birthday Studio
            </p>
            <p className="text-xs font-medium text-[#6E7087]">
              SMYM Chemmalamattom • Birthday Poster Generator
            </p>
          </div>
        </a>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <span className="neu-inset-sm hidden items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#4E5066] sm:inline-flex">
            <span className="h-2 w-2 rounded-full bg-[#4CAF91]" aria-hidden="true" />
            Private Local Studio
          </span>

          <button
            type="button"
            aria-label="Studio Settings"
            aria-expanded={settingsOpen}
            onClick={() => setSettingsOpen((prev) => !prev)}
            className={`neu-btn-neutral flex h-10 w-10 items-center justify-center rounded-xl text-[#44358F] ${
              settingsOpen ? 'ring-2 ring-[#6655C8]/40' : ''
            }`}
          >
            <Settings className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        {settingsOpen && (
          <div
            role="dialog"
            aria-label="Studio Settings"
            className="neu-raised animate-neu-fade absolute top-[calc(100%+12px)] right-0 z-40 w-72 rounded-2xl p-4 sm:w-80"
          >
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-bold tracking-wide text-[#24243A] uppercase">
                Studio Preferences
              </p>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4CAF91]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                100% Local
              </span>
            </div>

            <label className="neu-inset-sm flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2.5">
              <span className="text-xs font-semibold text-[#24243A]">
                Auto-remove photo background
              </span>
              <input
                type="checkbox"
                checked={removeBgEnabled}
                onChange={(e) => onRemoveBgChange(e.target.checked)}
                className="h-4 w-4 rounded accent-[#6655C8]"
              />
            </label>

            <p className="mt-2.5 text-[11px] leading-relaxed text-[#6E7087]">
              Photos are processed directly in your browser and never uploaded to external servers.
              Exported posters are 1080 × 1350 px PNG.
            </p>
          </div>
        )}
      </div>
    </header>
  );
}
