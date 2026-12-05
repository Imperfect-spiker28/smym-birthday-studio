import type { PhotoFraming, PosterRenderInput, PosterRenderResult, PosterTemplateConfig } from '../../types/poster';
import { sanitizeMemberName } from '../../utils/validation';
import { ensureFontsReady, fitTextToBox } from './fontManager';
import { computeCoverCrop, DEFAULT_FRAMING } from './imageProcessor';
import { DEFAULT_TEMPLATE_ID, getPosterTemplate, POSTER_COPY } from './posterConfig';

interface CollageTileSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  framing: PhotoFraming;
}

const COLLAGE_TILES: CollageTileSpec[] = [
  // Left column tiles (clear of top-left SMYM logo)
  { x: 184, y: 158, w: 206, h: 240, framing: { offsetX: -0.15, offsetY: -0.25, zoom: 1.15 } },
  { x: 156, y: 422, w: 210, h: 246, framing: { offsetX: 0.15, offsetY: -0.1, zoom: 1.2 } },
  // Right column tiles
  { x: 782, y: 108, w: 222, h: 256, framing: { offsetX: 0.1, offsetY: -0.2, zoom: 1.18 } },
  { x: 774, y: 390, w: 215, h: 246, framing: { offsetX: -0.1, offsetY: -0.15, zoom: 1.22 } },
  { x: 804, y: 660, w: 218, h: 248, framing: { offsetX: 0.05, offsetY: -0.05, zoom: 1.12 } },
];

function drawEditorialCanvasBackground(ctx: CanvasRenderingContext2D, template: PosterTemplateConfig): void {
  const { width, height, safeMargin, palette } = template;

  // Clean white editorial background
  ctx.fillStyle = palette.canvasBgTop;
  ctx.fillRect(0, 0, width, height);

  // Subtle outer hairline border
  ctx.save();
  ctx.strokeStyle = 'rgba(17, 24, 39, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(safeMargin, safeMargin, width - safeMargin * 2, height - safeMargin * 2);
  ctx.restore();

  // Minimalist geometric "x x x x" accent on left margin (editorial detail)
  ctx.save();
  ctx.fillStyle = 'rgba(17, 24, 39, 0.45)';
  ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 4; i++) {
    ctx.fillText('×', 84 + i * 20, 396);
  }
  ctx.restore();

  // Minimalist dotted grid accent on bottom-right
  ctx.save();
  ctx.fillStyle = 'rgba(245, 158, 11, 0.45)';
  const startX = 914;
  const startY = 1046;
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 4; col++) {
      ctx.beginPath();
      ctx.arc(startX + col * 18, startY + row * 18, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawGrayscaleTiles(ctx: CanvasRenderingContext2D, photo: HTMLImageElement): void {
  for (const tile of COLLAGE_TILES) {
    const crop = computeCoverCrop(photo.naturalWidth, photo.naturalHeight, tile.w, tile.h, tile.framing);

    ctx.save();
    // Clip each tile cleanly
    ctx.beginPath();
    ctx.rect(tile.x, tile.y, tile.w, tile.h);
    ctx.clip();

    // Neutral white backing for transparent PNGs
    ctx.fillStyle = '#F1F5F9';
    ctx.fillRect(tile.x, tile.y, tile.w, tile.h);

    if ('filter' in ctx) {
      ctx.filter = 'grayscale(100%) contrast(1.06) brightness(1.02)';
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(photo, crop.sx, crop.sy, crop.sw, crop.sh, tile.x, tile.y, tile.w, tile.h);

    // Subtle light veil so tiles sit behind the main portrait
    ctx.filter = 'none';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(tile.x, tile.y, tile.w, tile.h);
    ctx.restore();
  }
}

function drawMainHeroPortrait(
  ctx: CanvasRenderingContext2D,
  photo: HTMLImageElement,
  input: PosterRenderInput
): void {
  const heroW = 556;
  const heroH = 740;
  const heroX = 258;
  const heroY = 186;

  const framing = input.framing ?? DEFAULT_FRAMING;
  const crop = computeCoverCrop(photo.naturalWidth, photo.naturalHeight, heroW, heroH, framing);

  // Draw crisp color portrait with seamless bottom fade into white canvas
  ctx.save();
  ctx.beginPath();
  ctx.rect(heroX, heroY, heroW, heroH);
  ctx.clip();

  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(heroX, heroY, heroW, heroH);

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(photo, crop.sx, crop.sy, crop.sw, crop.sh, heroX, heroY, heroW, heroH);

  // Smooth bottom fade into the white canvas so HAPPY BIRTHDAY reads cleanly
  const fadeHeight = 200;
  const fadeGrad = ctx.createLinearGradient(0, heroY + heroH - fadeHeight, 0, heroY + heroH);
  fadeGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  fadeGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.72)');
  fadeGrad.addColorStop(1, 'rgba(255, 255, 255, 1)');
  ctx.fillStyle = fadeGrad;
  ctx.fillRect(heroX, heroY + heroH - fadeHeight, heroW, fadeHeight);
  ctx.restore();
}

function drawOfficialLogo(
  ctx: CanvasRenderingContext2D,
  logo: HTMLImageElement | null,
  template: PosterTemplateConfig
): void {
  if (!logo) {
    return;
  }

  // Positioned cleanly in the top-left editorial corner with clear space
  const diameter = 92;
  const radius = diameter / 2;
  const cx = template.safeMargin + 30 + radius;
  const cy = template.safeMargin + 26 + radius;

  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 1.5, 0, Math.PI * 2);
  ctx.clip();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const drawSize = diameter * 1.03;
  ctx.drawImage(logo, cx - drawSize / 2, cy - drawSize / 2, drawSize, drawSize);
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(17, 24, 39, 0.18)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawVerticalMemberName(
  ctx: CanvasRenderingContext2D,
  memberName: string
): void {
  const cleaned = sanitizeMemberName(memberName);
  // Uppercase Latin names for the editorial vertical look; preserve Malayalam/other scripts
  const hasLatin = /[a-zA-Z]/.test(cleaned);
  const displayText = hasLatin ? cleaned.toUpperCase() : cleaned;

  const maxSpan = 620;
  const layout = fitTextToBox(ctx, displayText, {
    maxWidth: maxSpan,
    maxLines: 1,
    maxFontSize: 56,
    minFontSize: 24,
    fontFamily: '"Plus Jakarta Sans", "Noto Sans Malayalam", system-ui, sans-serif',
    fontWeight: 700,
    lineHeightRatio: 1.1,
  });

  // Anchor along the left margin, rotated -90deg (bottom-to-top)
  const centerX = 104;
  const centerY = 740;

  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#18181B';
  ctx.font = `700 ${layout.fontSize}px "Plus Jakarta Sans", "Noto Sans Malayalam", system-ui, sans-serif`;
  if ('letterSpacing' in ctx && hasLatin) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
      layout.fontSize >= 44 ? '10px' : '4px';
  }
  ctx.fillText(layout.lines[0] ?? displayText, 0, 0);
  ctx.restore();
}

function drawBottomTypography(ctx: CanvasRenderingContext2D, template: PosterTemplateConfig): void {
  const { width, height, safeMargin, palette } = template;

  // Stacked editorial "HAPPY" / "BIRTHDAY" (with "DAY" in warm amber-gold)
  const textLeftX = 196;
  const happyY = 934;
  const birthdayY = 1034;

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '800 104px "Plus Jakarta Sans", system-ui, sans-serif';
  if ('letterSpacing' in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '2px';
  }

  // "HAPPY"
  ctx.fillStyle = palette.textPrimary;
  ctx.fillText('HAPPY', textLeftX, happyY);

  // "BIRTH" in charcoal/navy + "DAY" in warm amber-gold
  const birthText = 'BIRTH';
  ctx.fillStyle = palette.textPrimary;
  ctx.fillText(birthText, textLeftX, birthdayY);

  const birthWidth = ctx.measureText(birthText).width;
  ctx.fillStyle = palette.accentGold;
  ctx.fillText('DAY', textLeftX + birthWidth, birthdayY);
  ctx.restore();

  // Bottom Organization Identity: SMYM + Syro Malabar Youth Movement
  const centerX = width / 2;
  const smymY = height - safeMargin - 86;
  const orgFullY = smymY + 34;

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Subtle horizontal rule above SMYM
  ctx.strokeStyle = 'rgba(17, 24, 39, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(centerX - 110, smymY - 30);
  ctx.lineTo(centerX + 110, smymY - 30);
  ctx.stroke();

  ctx.fillStyle = palette.textPrimary;
  ctx.font = '800 28px "Plus Jakarta Sans", system-ui, sans-serif';
  if ('letterSpacing' in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '7px';
  }
  ctx.fillText(POSTER_COPY.organizationShort, centerX, smymY);

  if ('letterSpacing' in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '2px';
  }
  ctx.fillStyle = palette.textSecondary;
  ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(POSTER_COPY.organizationFull, centerX, orgFullY);
  ctx.restore();
}

/**
 * Renders a 1080 x 1350 PNG poster directly via the HTML Canvas API
 * using an editorial magazine collage layout.
 */
export async function renderBirthdayPoster(input: PosterRenderInput): Promise<PosterRenderResult> {
  const template = getPosterTemplate(input.templateId ?? DEFAULT_TEMPLATE_ID);
  await ensureFontsReady();

  const canvas = document.createElement('canvas');
  canvas.width = template.width;
  canvas.height = template.height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context.');
  }

  drawEditorialCanvasBackground(ctx, template);
  drawGrayscaleTiles(ctx, input.photoSource);
  drawMainHeroPortrait(ctx, input.photoSource, input);
  drawOfficialLogo(ctx, input.logoSource, template);
  drawVerticalMemberName(ctx, input.memberName);
  drawBottomTypography(ctx, template);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) {
          resolve(result);
        } else {
          reject(new Error('Failed to export poster as PNG.'));
        }
      },
      'image/png',
      1.0
    );
  });

  const dataUrl = canvas.toDataURL('image/png', 1.0);

  return {
    dataUrl,
    blob,
    width: template.width,
    height: template.height,
    renderedAt: Date.now(),
  };
}
