import { FilesetResolver, ImageSegmenter } from '@mediapipe/tasks-vision';
import type { PhotoFraming } from '../../types/poster';
import { DEFAULT_FRAMING, loadImageElement } from './imageProcessor';

const MAX_SEGMENTATION_DIM = 768;
const MEDIAPIPE_WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm';
const MULTICLASS_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite';
const FALLBACK_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite';

let segmenterPromise: Promise<{ segmenter: ImageSegmenter; isMulticlass: boolean }> | null = null;

async function createSegmenter(
  modelUrl: string,
  delegate: 'GPU' | 'CPU'
): Promise<ImageSegmenter> {
  const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);
  return ImageSegmenter.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: modelUrl,
      delegate,
    },
    runningMode: 'IMAGE',
    outputCategoryMask: false,
    outputConfidenceMasks: true,
  });
}

async function getSegmenter(): Promise<{ segmenter: ImageSegmenter; isMulticlass: boolean }> {
  if (!segmenterPromise) {
    segmenterPromise = createSegmenter(MULTICLASS_MODEL_URL, 'GPU')
      .then((segmenter) => ({ segmenter, isMulticlass: true }))
      .catch(() =>
        createSegmenter(MULTICLASS_MODEL_URL, 'CPU').then((segmenter) => ({
          segmenter,
          isMulticlass: true,
        }))
      )
      .catch(() =>
        createSegmenter(FALLBACK_MODEL_URL, 'GPU').then((segmenter) => ({
          segmenter,
          isMulticlass: false,
        }))
      )
      .catch(() =>
        createSegmenter(FALLBACK_MODEL_URL, 'CPU').then((segmenter) => ({
          segmenter,
          isMulticlass: false,
        }))
      )
      .catch((err) => {
        segmenterPromise = null;
        throw err;
      });
  }
  return segmenterPromise;
}

/**
 * Preloads the lightweight (~250 KB) MediaPipe SelfieSegmenter model and WASM
 * runtime on app mount so portrait background removal completes in under 1 second.
 */
export function warmupBackgroundRemoval(): void {
  void getSegmenter().catch(() => {
    // Non-fatal; will retry on upload if needed
  });
}

/**
 * Checks whether an image already has a transparent background (e.g. a cutout PNG)
 * by sampling a 64x64 grid of pixels.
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

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function snapStep(value: number, min: number, max: number): number {
  const clamped = Math.max(min, Math.min(max, value));
  return Math.round(clamped * 20) / 20;
}

function computeAutoFraming(
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  imgW: number,
  imgH: number,
  targetW = 500,
  targetH = 650
): PhotoFraming {
  if (maxX <= minX || maxY <= minY) {
    return DEFAULT_FRAMING;
  }

  const boxW = maxX - minX;
  const boxH = maxY - minY;
  const srcRatio = imgW / imgH;
  const targetRatio = targetW / targetH;

  const baseH = srcRatio > targetRatio ? imgH : imgW / targetRatio;
  const baseW = srcRatio > targetRatio ? imgH * targetRatio : imgW;

  // Zoom so the person fills ~82% of frame height without cropping shoulders
  const desiredSh = boxH / 0.82;
  const desiredSw = boxW / 0.88;
  const rawZoom = Math.min(baseH / desiredSh, baseW / desiredSw);
  const zoom = snapStep(rawZoom, 1, 1.85);

  const sw = baseW / zoom;
  const sh = baseH / zoom;

  const personCenterX = (minX + maxX) / 2;
  const desiredSx = personCenterX - sw / 2;
  const desiredSy = minY - sh * 0.06; // 6% headroom above head

  const maxOffsetX = (imgW - sw) / 2;
  const maxOffsetY = (imgH - sh) / 2;

  const offsetX = maxOffsetX > 1 ? snapStep((desiredSx - maxOffsetX) / maxOffsetX, -1, 1) : 0;
  const offsetY = maxOffsetY > 1 ? snapStep((desiredSy - maxOffsetY) / maxOffsetY, -1, 1) : 0;

  return { offsetX, offsetY, zoom };
}

/**
 * Removes the background of an uploaded member photograph locally in the browser
 * using MediaPipe SelfieSegmenter and returns a transparent PNG HTMLImageElement
 * along with automatically computed portrait framing.
 */
export async function removePhotoBackground(
  imgElement: HTMLImageElement
): Promise<{ img: HTMLImageElement; objectUrl: string; autoFraming: PhotoFraming }> {
  const { segmenter, isMulticlass } = await getSegmenter();

  const { naturalWidth: w, naturalHeight: h } = imgElement;
  const scale = Math.min(1, MAX_SEGMENTATION_DIM / Math.max(w, h));
  const targetW = Math.max(1, Math.round(w * scale));
  const targetH = Math.max(1, Math.round(h * scale));

  const origCanvas = document.createElement('canvas');
  origCanvas.width = targetW;
  origCanvas.height = targetH;
  const origCtx = origCanvas.getContext('2d');
  if (!origCtx) {
    throw new Error('Could not initialize canvas for background removal.');
  }
  origCtx.imageSmoothingEnabled = true;
  origCtx.imageSmoothingQuality = 'high';
  origCtx.drawImage(imgElement, 0, 0, targetW, targetH);

  // Composite onto a light neutral backdrop for segmentation so transparent
  // corners (e.g. circular avatar PNGs) don't appear as black artifacts to the model
  const segCanvas = document.createElement('canvas');
  segCanvas.width = targetW;
  segCanvas.height = targetH;
  const segCtx = segCanvas.getContext('2d');
  if (!segCtx) {
    throw new Error('Could not initialize segmentation canvas.');
  }
  segCtx.fillStyle = '#F8FAFC';
  segCtx.fillRect(0, 0, targetW, targetH);
  segCtx.drawImage(origCanvas, 0, 0);

  let autoFraming: PhotoFraming = DEFAULT_FRAMING;

  const result = segmenter.segment(segCanvas);
  try {
    const mask = result.confidenceMasks?.[0];
    if (!mask) {
      throw new Error('Segmentation did not return a confidence mask.');
    }

    const maskData = mask.getAsFloat32Array();
    const maskW = mask.width;
    const maskH = mask.height;

    // For selfie_multiclass, confidenceMasks[0] is background probability -> invert to get foreground
    const fgMask = new Float32Array(maskData.length);
    if (isMulticlass) {
      for (let i = 0; i < maskData.length; i++) {
        fgMask[i] = 1 - maskData[i];
      }
    } else {
      fgMask.set(maskData);
    }

    // Remove isolated background speckles at mask resolution (3x3 median-like support check)
    const cleanedMask = new Float32Array(fgMask.length);
    for (let y = 0; y < maskH; y++) {
      for (let x = 0; x < maskW; x++) {
        const val = fgMask[y * maskW + x];
        if (val < 0.45) {
          cleanedMask[y * maskW + x] = val;
          continue;
        }
        let strongNeighbors = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const ny = Math.max(0, Math.min(maskH - 1, y + dy));
          for (let dx = -1; dx <= 1; dx++) {
            const nx = Math.max(0, Math.min(maskW - 1, x + dx));
            if (fgMask[ny * maskW + nx] >= 0.55) {
              strongNeighbors++;
            }
          }
        }
        cleanedMask[y * maskW + x] = strongNeighbors >= 4 ? val : 0;
      }
    }

    const imageData = origCtx.getImageData(0, 0, targetW, targetH);
    const pixels = imageData.data;

    let minX = targetW;
    let maxX = 0;
    let minY = targetH;
    let maxY = 0;

    // Apply bilinearly interpolated foreground alpha mask and track person bounds
    for (let y = 0; y < targetH; y++) {
      const fy = (y * (maskH - 1)) / Math.max(1, targetH - 1);
      const y0 = Math.floor(fy);
      const y1 = Math.min(maskH - 1, y0 + 1);
      const wy = fy - y0;

      for (let x = 0; x < targetW; x++) {
        const fx = (x * (maskW - 1)) / Math.max(1, targetW - 1);
        const x0 = Math.floor(fx);
        const x1 = Math.min(maskW - 1, x0 + 1);
        const wx = fx - x0;

        const c00 = cleanedMask[y0 * maskW + x0];
        const c10 = cleanedMask[y0 * maskW + x1];
        const c01 = cleanedMask[y1 * maskW + x0];
        const c11 = cleanedMask[y1 * maskW + x1];
        const confidence =
          (c00 * (1 - wx) + c10 * wx) * (1 - wy) + (c01 * (1 - wx) + c11 * wx) * wy;

        const alpha = Math.round(smoothstep(0.46, 0.78, confidence) * 255);
        const idx = (y * targetW + x) * 4;
        const finalAlpha = Math.min(pixels[idx + 3], alpha);
        pixels[idx + 3] = finalAlpha;

        if (finalAlpha > 150) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    origCtx.putImageData(imageData, 0, 0);
    autoFraming = computeAutoFraming(minX, maxX, minY, maxY, targetW, targetH);
  } finally {
    result.close();
  }

  const cutoutBlob = await new Promise<Blob>((resolve, reject) => {
    origCanvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to export cutout PNG.'));
      },
      'image/png',
      1
    );
  });

  const objectUrl = URL.createObjectURL(cutoutBlob);
  try {
    const img = await loadImageElement(objectUrl);
    return { img, objectUrl, autoFraming };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}
