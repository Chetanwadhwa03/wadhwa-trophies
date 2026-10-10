'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Search } from 'lucide-react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { type Product } from '@/lib/catalogue';
import { whatsappUrl } from '@/lib/business';

export function Catalogue({
  products,
  category,
}: {
  products: Product[];
  category: string;
}) {
  const [search, setSearch] = useState('');
  const filtered = products.filter((product) =>
    `${product.name} ${product.id}`.toLowerCase().includes(search.toLowerCase()),
  );
  useEffect(() => {
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(frame);
  }, [search]);
  return (
    <div className="category-catalogue">
      <div className="catalogue-controls">
        <p className="catalogue-count" role="status">
          {filtered.length} {category.toLowerCase()} designs · Personalisation available
        </p>
        <label className="catalogue-search">
          <Search size={18} aria-hidden="true" />
          <input
            aria-label={`Search ${category.toLowerCase()} awards`}
            placeholder="Find your award"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
      </div>
      <div className="product-grid">
        {filtered.map((product) => (
          <article className="product-card" key={product.id}>
            <a
              className="product-image"
              href={whatsappUrl(
                `Hello! I’m interested in ${product.name} (${product.id}) from your ${category} collection. Please share available sizes, personalisation options and pricing.`,
              )}
              target="_blank"
              rel="noreferrer"
              aria-label={`Enquire about ${product.name}`}
            >
              <Image
                src={product.image}
                alt={product.name}
                fill
                sizes="(max-width: 600px) 90vw, (max-width: 1000px) 44vw, 28vw"
              />
              <span className="product-enquire">Enquire on WhatsApp</span>
            </a>
            <div className="product-meta">
              <span>{product.category}</span>
              <span>{product.id}</span>
            </div>
            <h3>{product.name}</h3>
            <p>Customised for your occasion</p>
          </article>
        ))}
      </div>
      {!filtered.length && (
        <div className="empty-state">
          <h3>No matching designs</h3>
          <p>Try a different name, or ask us about a custom design.</p>
          <button className="button button-outline" onClick={() => setSearch('')}>
            Clear search
          </button>
        </div>
      )}
    </div>
  );
}
