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
    <div className="neu-raised space-y-3 rounded-[24px] p-4 sm:p-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <button
          type="button"
          disabled={isDisabled}
          onClick={handleDownload}
          className="neu-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Download PNG
        </button>

        <button
          type="button"
          disabled={isDisabled || isSharing}
          onClick={() => void handleWhatsAppShare()}
          className="neu-btn-success inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Share2 className="h-4 w-4" aria-hidden="true" />
          {isSharing ? 'Preparing...' : 'Share WhatsApp'}
        </button>

        <button
          type="button"
          disabled={isDisabled}
          onClick={() => void onRegenerate()}
          className="neu-btn-neutral inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold text-[#24243A] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <RefreshCw className="h-4 w-4 text-[#6655C8]" aria-hidden="true" />
          Regenerate
        </button>
      </div>

      {actionNotice && (
        <div
          role="status"
          className={`neu-inset-sm flex flex-col gap-2.5 rounded-2xl px-4 py-3 text-xs font-medium sm:flex-row sm:items-center sm:justify-between ${
            actionNotice.type === 'success'
              ? 'text-[#2D7A62]'
              : actionNotice.type === 'error'
                ? 'text-rose-600'
                : 'text-[#4E5066]'
          }`}
        >
          <span>{actionNotice.text}</span>
          {actionNotice.whatsappUrl && (
            <a
              href={actionNotice.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="neu-btn-success inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold text-white"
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
