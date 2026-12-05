import type { PosterTemplateConfig, PosterTemplateId } from '../../types/poster';

/**
 * Centralized asset paths.
 * Replace public/assets/smym-logo.png with the official SMYM logo file
 * without modifying any component or rendering code.
 */
export const POSTER_ASSETS = {
  smymLogo: '/assets/smym-logo.webp',
  posterBackground: '/assets/poster-background.png',
} as const;

export const POSTER_DIMENSIONS = {
  width: 1080,
  height: 1350,
  aspectRatio: 4 / 5,
} as const;

export const POSTER_COPY = {
  heading: 'HAPPY BIRTHDAY',
  organizationShort: 'SMYM',
  organizationFull: 'Syro Malabar Youth Movement',
} as const;

export const DEFAULT_TEMPLATE_ID: PosterTemplateId = 'classic-navy-gold';

export const POSTER_TEMPLATES: Record<PosterTemplateId, PosterTemplateConfig> = {
  'classic-navy-gold': {
    id: 'classic-navy-gold',
    name: 'Editorial Collage',
    width: POSTER_DIMENSIONS.width,
    height: POSTER_DIMENSIONS.height,
    safeMargin: 44,
    palette: {
      canvasBgTop: '#FFFFFF',
      canvasBgBottom: '#F8FAFC',
      cardSurface: '#FFFFFF',
      primaryNavy: '#111827',
      accentGold: '#F59E0B',
      accentGoldLight: '#F59E0B',
      textPrimary: '#111827',
      textSecondary: '#475569',
      textOnDark: '#FFFFFF',
      frameBorder: '#1E293B',
    },
  },
};

export function getPosterTemplate(templateId: PosterTemplateId = DEFAULT_TEMPLATE_ID): PosterTemplateConfig {
  return POSTER_TEMPLATES[templateId];
}
