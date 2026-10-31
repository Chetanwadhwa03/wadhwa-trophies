import { type Category, products } from './catalogue';
import { media } from './media';

export type Collection = {
  slug: string;
  name: Category;
  subtitle: string;
  description: string;
  image: string;
  video?: string;
};

// Add a video path to Sports/Academic when the new films are ready.
export const collections: Collection[] = [
  {
    slug: 'sports',
    name: 'Sports',
    subtitle: 'For the love of the game.',
    description:
      'Tournament cups, player awards and trophies for the moments that decide the match. From the first whistle to the final celebration.',
    image: media('award-36-studio.webp'),
  },
  {
    slug: 'corporate',
    name: 'Corporate',
    subtitle: 'Extraordinary work. Lasting recognition.',
    description:
      'Crystal awards, presentation pieces and mementos that put people and their achievements in the spotlight.',
    image: media('award-34.webp'),
    video: media('crystal-film.mp4'),
  },
  {
    slug: 'academic',
    name: 'Academic',
    subtitle: 'Big dreams deserve their moment.',
    description:
      'Celebrate academic achievement, creative talent and every meaningful milestone with a personalised award.',
    image: media('award-07.webp'),
  },
  {
    slug: 'medals',
    name: 'Medals',
    subtitle: 'Every effort deserves recognition.',
    description:
      'Medals for the winners, the teams and everyone who showed up and gave their best. Explore finishes and personalisation options.',
    image: media('award-05-studio.webp'),
    video: media('medals-film.mp4'),
  },
];

export function findCollection(slug: string) {
  return collections.find((collection) => collection.slug === slug);
}

export function collectionProducts(name: Category) {
  return products.filter((product) => product.category === name);
}
