import type { PhotoFraming } from '../../types/poster';

export const DEFAULT_FRAMING: PhotoFraming = {
  offsetX: 0,
  offsetY: -0.15, // Slight upward bias favors faces in portraits
  zoom: 1,
};

/**
 * Loads an image from an Object URL or static path and decodes it off-main-thread
 * when supported to keep the UI responsive for large photos.
 */
export async function loadImageElement(src: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.crossOrigin = 'anonymous';

  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Failed to load image. The file may be corrupted or unreadable.'));
    img.src = src;
  });

  if (typeof img.decode === 'function') {
    try {
      await img.decode();
    } catch {
      // Some browsers throw on decode() for certain valid SVGs/images even after onload; ignore if naturalWidth > 0
      if (img.naturalWidth === 0) {
        throw new Error('Image could not be decoded.');
      }
    }
  }

  if (img.naturalWidth === 0 || img.naturalHeight === 0) {
    throw new Error('Image has invalid dimensions.');
  }

  return img;
}

export async function loadImageFromFile(file: File): Promise<{ img: HTMLImageElement; objectUrl: string }> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    return { img, objectUrl };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

export interface CoverCropRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

/**
 * Computes a source crop rectangle that fills the target frame (targetW x targetH)
 * using object-fit: cover semantics without ever stretching or distorting the photo.
 */
export function computeCoverCrop(
  srcW: number,
  srcH: number,
  targetW: number,
  targetH: number,
  framing: PhotoFraming = DEFAULT_FRAMING
): CoverCropRect {
  const zoom = Math.max(1, Math.min(2.5, framing.zoom));
  const srcRatio = srcW / srcH;
  const targetRatio = targetW / targetH;

  let baseW: number;
  let baseH: number;

  if (srcRatio > targetRatio) {
    // Source is wider than target: height is the limiting dimension
    baseH = srcH;
    baseW = srcH * targetRatio;
  } else {
    // Source is taller or equal: width is the limiting dimension
    baseW = srcW;
    baseH = srcW / targetRatio;
  }

  const sw = baseW / zoom;
  const sh = baseH / zoom;

  const maxOffsetX = (srcW - sw) / 2;
  const maxOffsetY = (srcH - sh) / 2;

  const clampedX = Math.max(-1, Math.min(1, framing.offsetX));
  const clampedY = Math.max(-1, Math.min(1, framing.offsetY));

  const sx = (srcW - sw) / 2 + clampedX * maxOffsetX;
  const sy = (srcH - sh) / 2 + clampedY * maxOffsetY;

  return {
    sx: Math.max(0, Math.min(srcW - sw, sx)),
    sy: Math.max(0, Math.min(srcH - sh, sy)),
    sw,
    sh,
  };
}
