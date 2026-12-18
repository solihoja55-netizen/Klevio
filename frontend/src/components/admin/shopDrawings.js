import { ACCESSORIES } from '@/components/character/accessories';
import { BADGE_CODES } from '@/components/character/Badge';
import { BACKGROUNDS, FRAMES } from '@/components/character/decor';

// Все рисунки, которые сайт умеет надевать на героя. Код начинается с типа: hat-cap
export const DRAWINGS = [
  ...Object.keys(FRAMES),
  ...Object.keys(BACKGROUNDS),
  ...BADGE_CODES,
  ...Object.keys(ACCESSORIES),
].map((image) => ({ image, type: image.split('-')[0] }));
