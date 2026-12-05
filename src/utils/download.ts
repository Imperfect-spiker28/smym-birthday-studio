import { sanitizeMemberName } from './validation';

/**
 * Generates a clean, filesystem-safe PNG filename such as:
 * SMYM_Birthday_Maria_Joseph.png
 */
export function buildPosterFilename(memberName: string): string {
  const cleaned = sanitizeMemberName(memberName);
  if (!cleaned) {
    return 'SMYM_Birthday_Poster.png';
  }

  const safeSlug = cleaned
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, '')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '');

  return safeSlug ? `SMYM_Birthday_${safeSlug}.png` : 'SMYM_Birthday_Poster.png';
}

export function downloadPosterBlob(blob: Blob, memberName: string): string {
  const filename = buildPosterFilename(memberName);
  const objectUrl = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Revoke after browser initiates download
  window.setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, 1500);

  return filename;
}
