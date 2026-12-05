export type PosterTemplateId = 'classic-navy-gold';

export interface PhotoFraming {
  /** Horizontal focal offset in [-1, 1], where 0 is centered */
  offsetX: number;
  /** Vertical focal offset in [-1, 1], where 0 is centered */
  offsetY: number;
  /** Zoom multiplier >= 1.0 */
  zoom: number;
}

export interface PosterRenderInput {
  memberName: string;
  photoSource: HTMLImageElement;
  logoSource: HTMLImageElement | null;
  framing?: PhotoFraming;
  templateId?: PosterTemplateId;
}

export interface PosterRenderResult {
  dataUrl: string;
  blob: Blob;
  width: number;
  height: number;
  renderedAt: number;
}

export interface PosterTemplateConfig {
  id: PosterTemplateId;
  name: string;
  width: number;
  height: number;
  safeMargin: number;
  palette: {
    canvasBgTop: string;
    canvasBgBottom: string;
    cardSurface: string;
    primaryNavy: string;
    accentGold: string;
    accentGoldLight: string;
    textPrimary: string;
    textSecondary: string;
    textOnDark: string;
    frameBorder: string;
  };
}
