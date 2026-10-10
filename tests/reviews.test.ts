import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getReviews, reviewsSchema } from '../lib/reviews';

test('local reviews validate names, text, star range and safe source links', () => {
  assert.doesNotThrow(() => getReviews());
  const entry = {
    name: 'Test only',
    review: 'Layout validation, not a real review.',
    stars: 4,
  };
  assert.equal(reviewsSchema.parse({ reviews: [entry] }).reviews.length, 1);
  for (const stars of [0, 6, 4.5, '5']) {
    assert.equal(
      reviewsSchema.safeParse({ reviews: [{ ...entry, stars }] }).success,
      false,
    );
  }
  assert.equal(
    reviewsSchema.safeParse({ reviews: [{ ...entry, reviewUrl: 'javascript:alert(1)' }] })
      .success,
    false,
  );
});
