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
  organizationShort: 'SMYM CHEMMALAMATTOM',
  organizationFull: 'Syro Malabar Youth Movement',
  hashtags: ['#ANOTHERYEAR', '#BIRTHDAY', '#SMYM_CHEMMALAMATTOM'],
} as const;

export const DEFAULT_TEMPLATE_ID: PosterTemplateId = 'classic-navy-gold';

export const POSTER_TEMPLATES: Record<PosterTemplateId, PosterTemplateConfig> = {
  'classic-navy-gold': {
    id: 'classic-navy-gold',
    name: 'Warm Cloud Editorial',
    width: POSTER_DIMENSIONS.width,
    height: POSTER_DIMENSIONS.height,
    safeMargin: 64,
    palette: {
      canvasBgTop: '#F7E5D4',
      canvasBgBottom: '#F9ECE0',
      cardSurface: '#FFFFFF',
      primaryNavy: '#3A322D',
      accentGold: '#C58F5E',
      accentGoldLight: '#DFB58E',
      textPrimary: '#3A322D',
      textSecondary: '#7D746D',
      textOnDark: '#FFFFFF',
      frameBorder: '#D4A579',
    },
  },
};

export function getPosterTemplate(templateId: PosterTemplateId = DEFAULT_TEMPLATE_ID): PosterTemplateConfig {
  return POSTER_TEMPLATES[templateId];
}
