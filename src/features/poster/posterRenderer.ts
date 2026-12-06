import type { PosterRenderInput, PosterRenderResult, PosterTemplateConfig } from '../../types/poster';
import { sanitizeMemberName } from '../../utils/validation';
import { ensureFontsReady, fitTextToBox } from './fontManager';
import { computeCoverCrop, DEFAULT_FRAMING } from './imageProcessor';
import { DEFAULT_TEMPLATE_ID, getPosterTemplate, POSTER_COPY } from './posterConfig';

function drawWarmCloudBackground(ctx: CanvasRenderingContext2D, template: PosterTemplateConfig): void {
  const { width, height } = template;

  // Base warm ivory canvas
  ctx.fillStyle = '#FCF9F6';
  ctx.fillRect(0, 0, width, height);

  // Top-left warm peach ambient glow
  const topGlow = ctx.createRadialGradient(140, 180, 40, 220, 260, 760);
  topGlow.addColorStop(0, 'rgba(241, 206, 174, 0.85)');
  topGlow.addColorStop(0.5, 'rgba(245, 220, 198, 0.42)');
  topGlow.addColorStop(1, 'rgba(252, 249, 246, 0)');
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, width, height);

  // Bottom-right warm peach ambient glow
  const bottomGlow = ctx.createRadialGradient(width - 120, height - 180, 40, width - 160, height - 220, 720);
  bottomGlow.addColorStop(0, 'rgba(240, 204, 170, 0.78)');
  bottomGlow.addColorStop(0.55, 'rgba(245, 220, 198, 0.35)');
  bottomGlow.addColorStop(1, 'rgba(252, 249, 246, 0)');
  ctx.fillStyle = bottomGlow;
  ctx.fillRect(0, 0, width, height);

  // Soft white cloud mist puffs across the center & lower half
  const clouds: Array<[number, number, number, number]> = [
    [540, 620, 440, 0.85],
    [260, 820, 380, 0.8],
    [820, 740, 360, 0.78],
    [540, 980, 460, 0.92],
    [180, 1180, 340, 0.85],
  ];

  for (const [cx, cy, r, alpha] of clouds) {
    const puff = ctx.createRadialGradient(cx, cy, r * 0.12, cx, cy, r);
    puff.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
    puff.addColorStop(0.65, `rgba(255, 255, 255, ${alpha * 0.45})`);
    puff.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = puff;
    ctx.fillRect(0, 0, width, height);
  }
}

function buildNameHashtag(memberName: string): string {
  const cleaned = sanitizeMemberName(memberName);
  if (!cleaned) return '#BIRTHDAY';
  const hasLatin = /[a-zA-Z]/.test(cleaned);
  const tagBody = (hasLatin ? cleaned.toUpperCase() : cleaned).replace(/\s+/g, '_');
  return `#${tagBody}`;
}

function drawTopHashtags(
  ctx: CanvasRenderingContext2D,
  memberName: string,
  template: PosterTemplateConfig
): void {
  const centerX = template.width / 2;
  const startY = 112;
  const lineGap = 26;
  const tags = [buildNameHashtag(memberName), ...POSTER_COPY.hashtags];

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#8F8882';
  ctx.font = '500 18px "Plus Jakarta Sans", "Noto Sans Malayalam", system-ui, sans-serif';
  if ('letterSpacing' in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '2.5px';
  }

  tags.forEach((tag, idx) => {
    ctx.fillText(tag, centerX, startY + idx * lineGap, template.width - template.safeMargin * 2);
  });
  ctx.restore();
}

function drawBackdropHappyBirthday(ctx: CanvasRenderingContext2D, template: PosterTemplateConfig): void {
  const centerX = template.width / 2;

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.globalAlpha = 0.86;

  const textGrad = ctx.createLinearGradient(0, 250, 0, 820);
  textGrad.addColorStop(0, '#E0B289');
  textGrad.addColorStop(0.5, '#D29B6B');
  textGrad.addColorStop(1, '#DFB38C');
  ctx.fillStyle = textGrad;

  // Giant ultra-condensed "HAPPY"
  ctx.font = '400 340px "Six Caps", "Bebas Neue", sans-serif';
  if ('letterSpacing' in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '6px';
  }
  ctx.fillText('HAPPY', centerX, 496, 740);

  // Giant ultra-condensed "BIRTHDAY"
  ctx.font = '400 296px "Six Caps", "Bebas Neue", sans-serif';
  if ('letterSpacing' in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '4px';
  }
  ctx.fillText('BIRTHDAY', centerX, 756, 860);
  ctx.restore();
}

function drawForegroundCloudMist(ctx: CanvasRenderingContext2D, template: PosterTemplateConfig): void {
  const { width, height } = template;
  const mistPuffs: Array<[number, number, number, number]> = [
    [320, 880, 300, 0.72],
    [540, 915, 340, 0.85],
    [760, 875, 290, 0.68],
  ];

  ctx.save();
  for (const [cx, cy, r, alpha] of mistPuffs) {
    const grad = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
    grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
    grad.addColorStop(0.6, `rgba(255, 255, 255, ${alpha * 0.45})`);
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 520, width, height - 520);
  }
  ctx.restore();
}

function drawFeatheredMemberPortrait(
  ctx: CanvasRenderingContext2D,
  photo: HTMLImageElement,
  input: PosterRenderInput,
  template: PosterTemplateConfig
): void {
  const frameW = 500;
  const frameH = 650;
  const frameX = (template.width - frameW) / 2;
  const frameY = 278;

  const offscreen = document.createElement('canvas');
  offscreen.width = frameW;
  offscreen.height = frameH;
  const octx = offscreen.getContext('2d');
  if (!octx) return;

  const framing = input.framing ?? DEFAULT_FRAMING;
  const crop = computeCoverCrop(photo.naturalWidth, photo.naturalHeight, frameW, frameH, framing);

  octx.imageSmoothingEnabled = true;
  octx.imageSmoothingQuality = 'high';
  octx.drawImage(photo, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, frameW, frameH);

  // Softly feather outer edges & bottom into the dreamy cloud backdrop
  octx.globalCompositeOperation = 'destination-in';

  // Vertical top & bottom mist fade
  const vertMask = octx.createLinearGradient(0, 0, 0, frameH);
  vertMask.addColorStop(0, 'rgba(0,0,0,0)');
  vertMask.addColorStop(0.1, 'rgba(0,0,0,1)');
  vertMask.addColorStop(0.74, 'rgba(0,0,0,1)');
  vertMask.addColorStop(1, 'rgba(0,0,0,0)');
  octx.fillStyle = vertMask;
  octx.fillRect(0, 0, frameW, frameH);

  // Subtle horizontal edge feathering so rectangular photos blend smoothly
  const horizMask = octx.createLinearGradient(0, 0, frameW, 0);
  horizMask.addColorStop(0, 'rgba(0,0,0,0)');
  horizMask.addColorStop(0.09, 'rgba(0,0,0,1)');
  horizMask.addColorStop(0.91, 'rgba(0,0,0,1)');
  horizMask.addColorStop(1, 'rgba(0,0,0,0)');
  octx.fillStyle = horizMask;
  octx.fillRect(0, 0, frameW, frameH);

  ctx.save();
  ctx.drawImage(offscreen, frameX, frameY);
  ctx.restore();
}

function drawMemberNameAndBranding(
  ctx: CanvasRenderingContext2D,
  memberName: string,
  logo: HTMLImageElement | null,
  template: PosterTemplateConfig
): void {
  const { width } = template;
  const centerX = width / 2;
  const maxTextWidth = width - template.safeMargin * 2 - 40;

  // 1. Member Name in warm script signature (with Malayalam/Unicode fallback)
  const cleanedName = sanitizeMemberName(memberName);
  const hasNonLatin = /[^\u0000-\u024F\s]/.test(cleanedName);
  const nameFontFamily = hasNonLatin
    ? '"Noto Sans Malayalam", "Plus Jakarta Sans", sans-serif'
    : '"Alex Brush", "Sacramento", "Noto Sans Malayalam", cursive';

  const nameLayout = fitTextToBox(ctx, cleanedName, {
    maxWidth: maxTextWidth,
    maxLines: 2,
    maxFontSize: hasNonLatin ? 62 : 94,
    minFontSize: 36,
    fontFamily: nameFontFamily,
    fontWeight: hasNonLatin ? 700 : 400,
    lineHeightRatio: 1.12,
  });

  const nameStartY = nameLayout.lines.length > 1 ? 972 : 994;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#A97443';
  ctx.font = `${hasNonLatin ? 700 : 400} ${nameLayout.fontSize}px ${nameFontFamily}`;
  nameLayout.lines.forEach((line, idx) => {
    ctx.fillText(line, centerX, nameStartY + idx * nameLayout.lineHeight);
  });
  ctx.restore();

  // 2. Official SMYM Chemmalamattom Circular Logo + Flanking Lines + Name + Subtitle
  const logoDiameter = 74;
  const logoRadius = logoDiameter / 2;
  const logoCy = 1118;

  if (logo) {
    // Horizontal flanking lines on left and right of the logo
    const lineGap = 22;
    const lineLength = 116;
    ctx.save();
    ctx.strokeStyle = 'rgba(169, 116, 67, 0.6)';
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    ctx.moveTo(centerX - logoRadius - lineGap - lineLength, logoCy);
    ctx.lineTo(centerX - logoRadius - lineGap, logoCy);
    ctx.moveTo(centerX + logoRadius + lineGap, logoCy);
    ctx.lineTo(centerX + logoRadius + lineGap + lineLength, logoCy);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.shadowColor = 'rgba(58, 50, 45, 0.14)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    ctx.beginPath();
    ctx.arc(centerX, logoCy, logoRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, logoCy, logoRadius - 1.5, 0, Math.PI * 2);
    ctx.clip();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    const drawSize = logoDiameter * 1.03;
    ctx.drawImage(logo, centerX - drawSize / 2, logoCy - drawSize / 2, drawSize, drawSize);
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, logoCy, logoRadius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(169, 116, 67, 0.75)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // SMYM CHEMMALAMATTOM
  const orgShortY = logo ? 1192 : 1148;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#2C2623';
  ctx.font = '700 25px "Plus Jakarta Sans", system-ui, sans-serif';
  if ('letterSpacing' in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '4px';
  }
  ctx.fillText(POSTER_COPY.organizationShort, centerX, orgShortY);

  // Syro Malabar Youth Movement
  ctx.fillStyle = '#6F6862';
  ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
  if ('letterSpacing' in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '1.2px';
  }
  ctx.fillText(POSTER_COPY.organizationFull, centerX, orgShortY + 34);
  ctx.restore();
}

/**
 * Renders a 1080 x 1350 PNG poster directly via the HTML Canvas API
 * using the warm cloud editorial template with SMYM Chemmalamattom branding.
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

  drawWarmCloudBackground(ctx, template);
  drawTopHashtags(ctx, input.memberName, template);
  drawBackdropHappyBirthday(ctx, template);
  drawFeatheredMemberPortrait(ctx, input.photoSource, input, template);
  drawForegroundCloudMist(ctx, template);
  drawMemberNameAndBranding(ctx, input.memberName, input.logoSource, template);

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
