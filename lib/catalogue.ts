import { media } from './media';

export type Category = 'Sports' | 'Corporate' | 'Academic' | 'Medals';
export type Product = {
  id: string;
  name: string;
  category: Category;
  image: string;
  description: string;
};

const names: Record<number, [string, Category]> = {
  0: ['Classic medal collection', 'Medals'],
  1: ['Championship medal collection', 'Medals'],
  2: ['Laurel medal collection', 'Medals'],
  3: ['Victory medal collection', 'Medals'],
  4: ['Graduate medal collection', 'Medals'],
  5: ['Ribbon medal collection', 'Medals'],
  6: ['Royal achievement plaques', 'Academic'],
  7: ['Rising star awards', 'Academic'],
  8: ['Distinction memento', 'Academic'],
  9: ['Classic shield memento', 'Academic'],
  10: ['Excellence presentation plaque', 'Academic'],
  11: ['Shining star plaque', 'Academic'],
  12: ['Celebration memento', 'Academic'],
  13: ['Laurel recognition plaque', 'Academic'],
  14: ['Milestone award collection', 'Academic'],
  15: ['Champion’s crown cup', 'Sports'],
  16: ['Grand tournament tower', 'Sports'],
  17: ['Victory cup collection', 'Sports'],
  18: ['Championship ribbon cup', 'Sports'],
  19: ['Golden microphone award', 'Sports'],
  20: ['Cricket champion awards', 'Sports'],
  21: ['Stars of the tournament', 'Sports'],
  22: ['Badminton player awards', 'Sports'],
  23: ['The tournament cup', 'Sports'],
  24: ['Elite championship cup', 'Sports'],
  25: ['Partnership crystal award', 'Corporate'],
  26: ['Crystal wave award', 'Corporate'],
  27: ['Service milestone award', 'Corporate'],
  28: ['Diamond pinnacle awards', 'Corporate'],
  29: ['Crystal recognition tower', 'Corporate'],
  30: ['Golden legacy award', 'Corporate'],
  31: ['Crystal octagon memento', 'Corporate'],
  32: ['Crystal keepsake block', 'Corporate'],
  33: ['Crystal shield award', 'Corporate'],
  34: ['Crystal diamond memento', 'Corporate'],
  35: ['Crystal cricket memento', 'Corporate'],
  36: ['Tournament cup selection', 'Sports'],
  37: ['Wooden presentation memento', 'Academic'],
  38: ['Round crystal memento', 'Corporate'],
};

const studioImages = new Set([0, 1, 2, 3, 4, 5, 36, 37, 38]);

export const products: Product[] = Object.entries(names).map(
  ([index, [name, category]]) => ({
    id: `WT-${String(Number(index) + 1).padStart(3, '0')}`,
    name,
    category,
    image: media(
      `award-${index.padStart(2, '0')}${studioImages.has(Number(index)) ? '-studio' : ''}.webp`,
    ),
    description:
      'Personalise with your event, recipient name and logo. Ask us for available sizes, finishes and a quote.',
  }),
);

export const categories: Category[] = ['Sports', 'Corporate', 'Academic', 'Medals'];
