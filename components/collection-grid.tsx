import Image from 'next/image';
import Link from 'next/link';
import { collections } from '@/lib/collections';
import { Video } from './video';
import { CatalogueNotice, CollectionCTA } from './collection-cta';

export function CollectionGrid() {
  return (
    <section id="collection" className="collection section-pad">
      <div className="section-heading centered" data-reveal>
        <h2>
          An award for
          <br />
          <em>every kind of extraordinary.</em>
        </h2>
      </div>
      <div className="collection-grid">
        {collections.map((collection, index) => (
          <article className="collection-tile" key={collection.slug} data-reveal>
            <div className="collection-cover">
              {collection.video ? (
                <Video
                  src={collection.video}
                  poster={collection.image}
                  label={`${collection.name} collection film`}
                />
              ) : (
                <Image
                  src={collection.image}
                  alt={`${collection.name} award collection`}
                  fill
                  sizes="(max-width: 700px) 90vw, 44vw"
                />
              )}
            </div>
            <Link
              href={`/collections/${collection.slug}`}
              className="collection-tile-link"
              aria-label={`Explore ${collection.name} collection`}
            >
              <span className="tile-index">0{index + 1}</span>
              <div className="tile-copy">
                <h3>{collection.name}</h3>
                <p>{collection.subtitle}</p>
                <span className="tile-hover">Look into this category</span>
              </div>
            </Link>
          </article>
        ))}
      </div>
      <CollectionCTA />
      <CatalogueNotice />
    </section>
  );
}
