'use client'; 

import { useState } from 'react';
import { business, whatsappUrl } from '@/lib/business';
import type { ReviewData } from '@/lib/reviews';
import { media } from '@/lib/media';

export function Reviews({ data }: { data: ReviewData }) {
  const [paused, setPaused] = useState(false);
  return (
    <section className="reviews section-pad" id="reviews">
      <div className="section-heading centered" data-reveal>
        <div>
          <p className="eyebrow">THE PEOPLE BEHIND THE CELEBRATIONS</p>
          <h2>
            Their moments.
            <br />
            <em>Their words.</em>
          </h2>
        </div>
        <div className="google-rating">
          <img
            className="google-logo"
            src={media('google-maps.svg')}
            alt="Google Maps"
            height={18}
          />
          <a
            className="text-link"
            href={business.google}
            target="_blank"
            rel="noreferrer"
          >
            Read reviews on Google
          </a>
        </div>
      </div>
      {data.reviews.length > 0 ? (
        <>
          <div className={`review-window ${paused ? 'paused' : ''}`}>
            <div className="review-track">
              {[0, 1].map((copy) => (
                <div
                  className="review-group"
                  key={copy}
                  aria-hidden={copy === 1 ? true : undefined}
                  inert={copy === 1 ? true : undefined}
                >
                  {Array.from(
                    { length: Math.max(4, data.reviews.length) },
                    (_, i) => data.reviews[i % data.reviews.length],
                  ).map((review, i) => (
                    <article
                      className="review-card"
                      key={`${review.name}-${i}`}
                      aria-hidden={i >= data.reviews.length ? true : undefined}
                      inert={i >= data.reviews.length ? true : undefined}
                    >
                      <p className="stars" aria-label={`${review.stars} out of 5 stars`}>
                        {'★'.repeat(Math.round(review.stars))}
                      </p>
                      <p className="review-text">
                        {review.review || 'This customer left a star rating.'}
                      </p>
                      <div className="review-author">
                        <span>{review.name.slice(0, 1)}</span>
                        <div>
                          <a
                            href={review.reviewUrl || business.google}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {review.name}
                          </a>
                          <small>
                            {review.date ? `${review.date} · ` : ''}Google review
                          </small>
                        </div>
                      </div>
                      <a
                        className="text-link"
                        href={review.reviewUrl || business.google}
                        target="_blank"
                        rel="noreferrer"
                      >
                        View review
                      </a>
                    </article>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <button className="text-button" onClick={() => setPaused(!paused)}>
            {paused ? 'Resume' : 'Pause'} review movement
          </button>
        </>
      ) : (
        <div className="review-invitation">
          <span className="quote-mark">“</span>
          <p>
            Awards mark the achievement.
            <br />
            Your experience matters just as much.
          </p>
          <a
            className="button button-outline"
            href={business.google}
            target="_blank"
            rel="noreferrer"
          >
            Meet us on Google
          </a>
        </div>
      )}
      <div className="review-cta" data-reveal>
        <h3>Your celebration could be next.</h3>
        <p>Let’s make something worth talking about.</p>
        <a
          className="button button-outline"
          href={whatsappUrl(
            'Hello Wadhwa Trophies! I would love to order awards for my next celebration. Can you help me choose?',
          )}
          target="_blank"
          rel="noreferrer"
        >
          Make your moment
        </a>
      </div>
    </section>
  );
}
