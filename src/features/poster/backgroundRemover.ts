import { FilesetResolver, ImageSegmenter } from '@mediapipe/tasks-vision';
import { loadImageElement } from './imageProcessor';

const MAX_SEGMENTATION_DIM = 768;
const MEDIAPIPE_WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm';
const SELFIE_SEGMENTER_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite';

let segmenterPromise: Promise<ImageSegmenter> | null = null;

async function createSegmenter(delegate: 'GPU' | 'CPU'): Promise<ImageSegmenter> {
  const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);
  return ImageSegmenter.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: SELFIE_SEGMENTER_MODEL_URL,
      delegate,
    },
    runningMode: 'IMAGE',
    outputCategoryMask: false,
    outputConfidenceMasks: true,
  });
}

async function getSegmenter(): Promise<ImageSegmenter> {
  if (!segmenterPromise) {
    segmenterPromise = createSegmenter('GPU')
      .catch(() => createSegmenter('CPU'))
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

/**
 * Removes the background of an uploaded member photograph locally in the browser
 * using MediaPipe SelfieSegmenter and returns a transparent PNG HTMLImageElement.
 */
export async function removePhotoBackground(
  imgElement: HTMLImageElement
): Promise<{ img: HTMLImageElement; objectUrl: string }> {
  const segmenter = await getSegmenter();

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

  const result = segmenter.segment(segCanvas);
  try {
    const mask = result.confidenceMasks?.[0];
    if (!mask) {
      throw new Error('Segmentation did not return a confidence mask.');
    }

    const maskData = mask.getAsFloat32Array();
    const maskW = mask.width;
    const maskH = mask.height;

    const imageData = origCtx.getImageData(0, 0, targetW, targetH);
    const pixels = imageData.data;

    // Apply bilinearly interpolated foreground alpha mask for smooth, accurate edges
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

        const c00 = maskData[y0 * maskW + x0];
        const c10 = maskData[y0 * maskW + x1];
        const c01 = maskData[y1 * maskW + x0];
        const c11 = maskData[y1 * maskW + x1];
        const confidence =
          (c00 * (1 - wx) + c10 * wx) * (1 - wy) + (c01 * (1 - wx) + c11 * wx) * wy;

        const alpha = Math.round(smoothstep(0.35, 0.68, confidence) * 255);
        const idx = (y * targetW + x) * 4;
        pixels[idx + 3] = Math.min(pixels[idx + 3], alpha);
      }
    }

    origCtx.putImageData(imageData, 0, 0);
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
    return { img, objectUrl };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}
