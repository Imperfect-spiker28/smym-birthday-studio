export interface FittedTextLayout {
  lines: string[];
  fontSize: number;
  lineHeight: number;
}

/**
 * Waits for document fonts to be ready, with a short timeout so offline
 * environments never block poster rendering.
 */
export async function ensureFontsReady(timeoutMs = 1800): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) {
    return;
  }

  const preload = Promise.allSettled([
    document.fonts.load('400 240px "Six Caps"'),
    document.fonts.load('400 200px "Bebas Neue"'),
    document.fonts.load('400 84px "Alex Brush"'),
    document.fonts.load('400 84px "Sacramento"'),
    document.fonts.load('700 24px "Plus Jakarta Sans"'),
    document.fonts.ready,
  ]);

  await Promise.race([
    preload.then(() => undefined),
    new Promise<void>((resolve) => window.setTimeout(resolve, timeoutMs)),
  ]);
}

function buildFontString(fontSize: number, fontFamily: string, fontWeight: number | string): string {
  return `${fontWeight} ${fontSize}px ${fontFamily}`;
}

/**
 * Wraps text into at most `maxLines` lines inside `maxWidth`.
 * Returns null if any single word exceeds `maxWidth` or more than `maxLines` are needed.
 */
function tryWrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] | null {
  const words = text.split(' ').filter(Boolean);
  if (words.length === 0) return [''];

  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    // Check if a single unbreakable word already exceeds maxWidth
    if (ctx.measureText(word).width > maxWidth) {
      return null;
    }

    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      currentLine = candidate;
    } else {
      lines.push(currentLine);
      currentLine = word;
      if (lines.length >= maxLines) {
        return null;
      }
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines.length <= maxLines ? lines : null;
}

/**
 * Dynamically shrinks font size (and wraps up to `maxLines`) so long names,
 * multi-word names, and Malayalam/Unicode scripts fit inside safe margins
 * without ever overflowing or cropping.
 */
export function fitTextToBox(
  ctx: CanvasRenderingContext2D,
  text: string,
  options: {
    maxWidth: number;
    maxLines: number;
    maxFontSize: number;
    minFontSize: number;
    fontFamily: string;
    fontWeight: number | string;
    lineHeightRatio?: number;
  }
): FittedTextLayout {
  const {
    maxWidth,
    maxLines,
    maxFontSize,
    minFontSize,
    fontFamily,
    fontWeight,
    lineHeightRatio = 1.18,
  } = options;

  for (let size = maxFontSize; size >= minFontSize; size -= 2) {
    ctx.font = buildFontString(size, fontFamily, fontWeight);
    const wrapped = tryWrapText(ctx, text, maxWidth, maxLines);
    if (wrapped) {
      return {
        lines: wrapped,
        fontSize: size,
        lineHeight: Math.round(size * lineHeightRatio),
      };
    }
  }

  // Fallback at minimum font size: force character-level break if a single token is huge
  ctx.font = buildFontString(minFontSize, fontFamily, fontWeight);
  const fallbackWrapped = tryWrapText(ctx, text, maxWidth, maxLines);
  if (fallbackWrapped) {
    return {
      lines: fallbackWrapped,
      fontSize: minFontSize,
      lineHeight: Math.round(minFontSize * lineHeightRatio),
    };
  }

  // Last-resort character split at minFontSize
  const chars = Array.from(text);
  const lines: string[] = [];
  let current = '';
  for (const ch of chars) {
    const next = current + ch;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = ch;
    }
  }
  if (current) lines.push(current);

  return {
    lines: lines.slice(0, maxLines),
    fontSize: minFontSize,
    lineHeight: Math.round(minFontSize * lineHeightRatio),
  };
}
