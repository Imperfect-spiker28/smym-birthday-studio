import { removeBackground } from '@imgly/background-removal';
import { loadImageElement } from './imageProcessor';

/**
 * Checks whether an image already has a transparent background (e.g. a cutout PNG)
 * by sampling a 16x16 grid of pixels.
 */
export function hasExistingTransparency(img: HTMLImageElement): boolean {
  const sampleSize = 64;
  const canvas = document.createElement('canvas');
  canvas.width = sampleSize;
  canvas.height = sampleSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
  const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize);

  let transparentPixels = 0;
  const totalPixels = sampleSize * sampleSize;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 240) {
      transparentPixels++;
    }
  }

  return transparentPixels / totalPixels > 0.05;
}

/**
 * Removes the background of an uploaded member photograph locally in the browser
 * using @imgly/background-removal and returns a transparent PNG HTMLImageElement.
 */
export async function removePhotoBackground(
  file: File
): Promise<{ img: HTMLImageElement; objectUrl: string }> {
  const cutoutBlob = await removeBackground(file, {
    output: {
      format: 'image/png',
      quality: 1,
    },
  });

  const objectUrl = URL.createObjectURL(cutoutBlob);
  try {
    const img = await loadImageElement(objectUrl);
    return { img, objectUrl };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}
