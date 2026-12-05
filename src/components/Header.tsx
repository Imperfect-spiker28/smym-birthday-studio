import { POSTER_ASSETS } from '../features/poster/posterConfig';

interface HeaderProps {
  logoMissing: boolean;
}

export function Header({ logoMissing }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <a
          href="#create-poster"
          className="flex items-center gap-3 rounded-lg text-left transition-opacity hover:opacity-90"
        >
          {!logoMissing && (
            <img
              src={POSTER_ASSETS.smymLogo}
              alt="SMYM Official Logo"
              className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-slate-200"
            />
          )}
          <div>
            <p className="text-base font-bold tracking-tight text-[#0B1E36] sm:text-lg">
              SMYM Birthday Studio
            </p>
            <p className="text-xs font-medium text-slate-500">Birthday Poster Generator</p>
          </div>
        </a>

        <nav aria-label="Primary Navigation" className="flex items-center gap-1 sm:gap-2">
          <a
            href="#create-poster"
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-[#0B1E36] active:bg-slate-200"
          >
            Create Poster
          </a>
          <a
            href="#about"
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-[#0B1E36] active:bg-slate-200"
          >
            About
          </a>
        </nav>
      </div>
    </header>
  );
}
