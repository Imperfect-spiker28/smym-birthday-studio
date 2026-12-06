import { AlertCircle, Image as ImageIcon, Loader2 } from 'lucide-react';
import type { PosterRenderResult } from '../types/poster';

interface PosterPreviewProps {
  posterResult: PosterRenderResult | null;
  isRendering: boolean;
  isRemovingBg: boolean;
  hasPhoto: boolean;
  hasName: boolean;
  renderError: string | null;
  memberName: string;
}

export function PosterPreview({
  posterResult,
  isRendering,
  isRemovingBg,
  hasPhoto,
  hasName,
  renderError,
  memberName,
}: PosterPreviewProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold tracking-tight text-[#0B1E36]">Poster Preview</h2>
          <p className="text-xs text-slate-500">4:5 Portrait • 1080 × 1350 px PNG</p>
        </div>
        {posterResult && !isRendering && !isRemovingBg && (
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
            Ready
          </span>
        )}
      </div>

      <div className="relative mx-auto aspect-[4/5] w-full max-w-[440px] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
        {posterResult ? (
          <img
            src={posterResult.dataUrl}
            alt={`Birthday poster preview for ${memberName.trim() || 'member'}`}
            className="h-full w-full object-contain"
          />
        ) : hasPhoto && !hasName ? (
          <div className="flex h-full w-full flex-col items-center justify-center bg-amber-50/50 p-8 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700 ring-1 ring-amber-200">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="text-sm font-semibold text-amber-950">Member Name Required</p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-amber-800">
              Your photograph is ready. Enter the birthday person’s name on the left to preview the
              poster.
            </p>
          </div>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-400 shadow-xs ring-1 ring-slate-200">
              <ImageIcon className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="text-sm font-semibold text-slate-700">No poster generated yet</p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
              Enter the member’s name and upload a photograph on the left to preview the final
              poster.
            </p>
          </div>
        )}

        {(isRendering || isRemovingBg) && (
          <div
            aria-live="polite"
            className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/35 backdrop-blur-[1px]"
          >
            <Loader2 className="h-7 w-7 animate-spin text-white" aria-hidden="true" />
            <span className="mt-2 text-xs font-semibold text-white">
              {isRemovingBg ? 'Removing photo background...' : 'Rendering 1080 × 1350 PNG...'}
            </span>
          </div>
        )}
      </div>

      {renderError && (
        <p role="alert" className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
          {renderError}
        </p>
      )}
    </div>
  );
}
