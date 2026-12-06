import { POSTER_ASSETS } from '../features/poster/posterConfig';

interface HeaderProps {
  logoMissing: boolean;
}

export function Header({ logoMissing }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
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
            <p className="text-xs font-medium text-slate-500">
              SMYM Chemmalamattom • Birthday Poster Generator
            </p>
          </div>
        </a>

        <div className="hidden items-center gap-2 sm:flex">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            1080 × 1350 PNG • Private Local Studio
          </span>
        </div>
      </div>
    </header>
  );
}
