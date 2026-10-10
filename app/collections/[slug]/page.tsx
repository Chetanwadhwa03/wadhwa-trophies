import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Navigation } from '@/components/navigation';
import { Footer } from '@/components/footer';
import { Catalogue } from '@/components/catalogue';
import { CollectionCTA, CatalogueNotice } from '@/components/collection-cta';
import { PageMotion, WhatsAppFloat } from '@/components/motion';
import { collections, findCollection, collectionProducts } from '@/lib/collections';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return collections.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const collection = findCollection((await params).slug);
  if (!collection) return {};
  return {
    title: `${collection.name} Trophies & Awards in Delhi`,
    description: collection.description,
    alternates: { canonical: `/collections/${collection.slug}` },
    openGraph: {
      title: `${collection.name} Collection | Wadhwa Trophies`,
      description: collection.description,
    },
  };
}
export default async function CollectionPage({ params }: Props) {
  const collection = findCollection((await params).slug);
  if (!collection) notFound();
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Navigation />
      <main id="main" className="category-page section-pad">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <Link href="/#collection">Collections</Link>
          <span>/</span>
          <span aria-current="page">{collection.name}</span>
        </nav>
        <header className="category-heading" data-reveal>
          <p className="eyebrow">THE {collection.name.toUpperCase()} COLLECTION</p>
          <h1>{collection.subtitle}</h1>
          <p>{collection.description}</p>
        </header>
        <nav className="collection-switcher" aria-label="Browse other collections">
          {collections.map((item) => (
            <Link
              key={item.slug}
              href={`/collections/${item.slug}`}
              aria-current={item.slug === collection.slug ? 'page' : undefined}
            >
              {item.name}
            </Link>
          ))}
        </nav>
        <Catalogue
          products={collectionProducts(collection.name)}
          category={collection.name}
        />
        <CollectionCTA category={collection.name} />
        <CatalogueNotice />
      </main>
      <Footer />
      <WhatsAppFloat />
      <PageMotion />
    </>
  );
}
