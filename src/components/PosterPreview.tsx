import { AlertCircle, Frame, Loader2, Sparkles } from 'lucide-react';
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
    <div className="neu-raised rounded-[24px] p-5 sm:p-7">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-[#24243A]">Poster Preview</h2>
          <p className="mt-0.5 text-xs font-medium text-[#6E7087]">
            4:5 Portrait • 1080 × 1350 px • PNG
          </p>
        </div>

        {posterResult && !isRendering && !isRemovingBg && (
          <span className="neu-inset-sm inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-[#35876D]">
            <span className="h-2 w-2 rounded-full bg-[#4CAF91]" aria-hidden="true" />
            Ready
          </span>
        )}
      </div>

      <div className="neu-inset relative mx-auto aspect-[4/5] w-full max-w-[440px] overflow-hidden rounded-[20px] p-2.5">
        <div className="relative h-full w-full overflow-hidden rounded-[14px] bg-[#ECEEF5]">
          {posterResult ? (
            <img
              key={posterResult.renderedAt}
              src={posterResult.dataUrl}
              alt={`Birthday poster preview for ${memberName.trim() || 'member'}`}
              className="animate-neu-fade h-full w-full object-contain"
            />
          ) : hasPhoto && !hasName ? (
            <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
              <div className="neu-raised-sm mb-4 flex h-14 w-14 items-center justify-center rounded-2xl text-amber-600">
                <AlertCircle className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="text-sm font-bold text-[#24243A]">Member Name Required</p>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#6E7087]">
                Your photograph is ready. Enter the birthday person’s name on the left to preview
                the poster.
              </p>
            </div>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
              <div className="neu-raised-sm relative mb-4 flex h-16 w-16 items-center justify-center rounded-2xl text-[#6655C8]">
                <Frame className="h-7 w-7" aria-hidden="true" />
                <Sparkles
                  className="absolute -top-1.5 -right-1.5 h-4 w-4 text-[#D8B779]"
                  aria-hidden="true"
                />
              </div>
              <p className="text-sm font-bold text-[#24243A]">Your Poster Canvas</p>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#6E7087]">
                Enter the member’s name and upload a portrait on the left to render a high-resolution
                SMYM birthday poster.
              </p>
            </div>
          )}

          {(isRendering || isRemovingBg) && (
            <div
              aria-live="polite"
              className="absolute inset-0 flex flex-col items-center justify-center bg-[#ECEEF5]/80 backdrop-blur-[2px]"
            >
              <div className="neu-raised-sm mb-3 flex h-12 w-12 items-center justify-center rounded-2xl text-[#6655C8]">
                <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
              </div>
              <span className="text-xs font-bold text-[#24243A]">
                {isRemovingBg ? 'Removing photo background...' : 'Rendering 1080 × 1350 PNG...'}
              </span>
            </div>
          )}
        </div>
      </div>

      {renderError && (
        <p role="alert" className="neu-inset-sm mt-4 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-rose-600">
          {renderError}
        </p>
      )}
    </div>
  );
}
