import { buildPosterFilename, downloadPosterBlob } from './download';
import { sanitizeMemberName } from './validation';

export type ShareOutcome =
  | { status: 'shared_with_image'; message: string }
  | { status: 'fallback_downloaded'; filename: string; whatsappUrl: string; message: string }
  | { status: 'cancelled'; message: string }
  | { status: 'error'; message: string };

export function buildBirthdayCaption(memberName: string): string {
  const cleaned = sanitizeMemberName(memberName) || 'Friend';
  return `Happy Birthday, ${cleaned}! 🎂\n\nWith love,\nSMYM | Syro Malabar Youth Movement`;
}

export function buildWhatsAppTextUrl(caption: string): string {
  return `https://wa.me/?text=${encodeURIComponent(caption)}`;
}

/**
 * Attempts to share the generated PNG file directly via Web Share API.
 * If file sharing is unsupported on the current device/browser, downloads the PNG
 * and provides a WhatsApp link with instructions to attach the downloaded image.
 */
export async function sharePosterToWhatsApp(
  blob: Blob,
  memberName: string
): Promise<ShareOutcome> {
  const caption = buildBirthdayCaption(memberName);
  const filename = buildPosterFilename(memberName);
  const file = new File([blob], filename, { type: 'image/png' });

  const canShareFiles =
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [file] });

  if (canShareFiles) {
    try {
      await navigator.share({
        title: `Birthday Poster — ${sanitizeMemberName(memberName)}`,
        text: caption,
        files: [file],
      });
      return {
        status: 'shared_with_image',
        message: 'Poster shared via system share sheet.',
      };
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return {
          status: 'cancelled',
          message: 'Share was cancelled.',
        };
      }
      // Fall through to download + WhatsApp text fallback if share fails
    }
  }

  // Fallback: download the high-res PNG and open WhatsApp with the caption
  downloadPosterBlob(blob, memberName);
  const whatsappUrl = buildWhatsAppTextUrl(caption);

  return {
    status: 'fallback_downloaded',
    filename,
    whatsappUrl,
    message: `Direct image sharing is not supported in this browser. "${filename}" has been downloaded — open WhatsApp and attach the image manually.`,
  };
}
