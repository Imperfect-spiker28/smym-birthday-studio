import { useState } from 'react';
import { Download, ExternalLink, RefreshCw, Share2 } from 'lucide-react';
import type { PosterRenderResult } from '../types/poster';
import { downloadPosterBlob } from '../utils/download';
import { sharePosterToWhatsApp, type ShareOutcome } from '../utils/sharing';

interface PosterActionsProps {
  posterResult: PosterRenderResult | null;
  memberName: string;
  isRendering: boolean;
  onRegenerate: () => Promise<boolean>;
}

export function PosterActions({
  posterResult,
  memberName,
  isRendering,
  onRegenerate,
}: PosterActionsProps) {
  const [actionNotice, setActionNotice] = useState<{
    type: 'success' | 'info' | 'error';
    text: string;
    whatsappUrl?: string;
  } | null>(null);
  const [isSharing, setIsSharing] = useState(false);

  const isDisabled = !posterResult || isRendering;

  const handleDownload = () => {
    if (!posterResult) return;
    const filename = downloadPosterBlob(posterResult.blob, memberName);
    setActionNotice({
      type: 'success',
      text: `Downloaded ${filename} (${posterResult.width} × ${posterResult.height} px).`,
    });
  };

  const handleWhatsAppShare = async () => {
    if (!posterResult || isSharing) return;
    setIsSharing(true);
    setActionNotice(null);

    try {
      const outcome: ShareOutcome = await sharePosterToWhatsApp(posterResult.blob, memberName);
      if (outcome.status === 'shared_with_image') {
        setActionNotice({ type: 'success', text: outcome.message });
      } else if (outcome.status === 'fallback_downloaded') {
        setActionNotice({
          type: 'info',
          text: outcome.message,
          whatsappUrl: outcome.whatsappUrl,
        });
      } else if (outcome.status === 'cancelled') {
        setActionNotice({ type: 'info', text: outcome.message });
      } else {
        setActionNotice({ type: 'error', text: outcome.message });
      }
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <button
          type="button"
          disabled={isDisabled}
          onClick={handleDownload}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1E36] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#143359] active:bg-[#081628] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Download PNG
        </button>

        <button
          type="button"
          disabled={isDisabled || isSharing}
          onClick={() => void handleWhatsAppShare()}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 active:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Share2 className="h-4 w-4" aria-hidden="true" />
          {isSharing ? 'Preparing...' : 'Share WhatsApp'}
        </button>

        <button
          type="button"
          disabled={isDisabled}
          onClick={() => void onRegenerate()}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-[#0B1E36] active:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Regenerate
        </button>
      </div>

      {actionNotice && (
        <div
          role="status"
          className={`flex flex-col gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium sm:flex-row sm:items-center sm:justify-between ${
            actionNotice.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : actionNotice.type === 'error'
                ? 'border-rose-200 bg-rose-50 text-rose-800'
                : 'border-slate-200 bg-slate-50 text-slate-700'
          }`}
        >
          <span>{actionNotice.text}</span>
          {actionNotice.whatsappUrl && (
            <a
              href={actionNotice.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              Open WhatsApp
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}
