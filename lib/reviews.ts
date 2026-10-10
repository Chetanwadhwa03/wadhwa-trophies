import { z } from 'zod';
import content from '../data/reviews.json';

export const reviewsSchema = z.object({
  reviews: z.array(
    z.object({
      name: z.string().trim().min(1).max(120),
      review: z.string().trim().min(1).max(10000),
      stars: z.number().int().min(1).max(5),
      date: z.string().max(80).optional(),
      reviewUrl: z
        .url()
        .refine((value) => value.startsWith('https://'))
        .optional(),
    }),
  ),
});

export type ReviewData = z.infer<typeof reviewsSchema>;

// Invalid entries fail validation during the build rather than breaking live cards.
export function getReviews(): ReviewData {
  return reviewsSchema.parse(content);
}
