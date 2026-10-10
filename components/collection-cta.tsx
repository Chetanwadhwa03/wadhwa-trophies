import { MessageCircle } from 'lucide-react';
import { whatsappUrl } from '@/lib/business';

export function CollectionCTA({ category }: { category?: string }) {
  return (
    <div className="collection-cta" data-reveal>
      <p>
        Like what you see?
        <br />
        <em>There’s more where that came from.</em>
      </p>
      <span>
        Ask us for more {category ? category.toLowerCase() : 'award'} designs and a quote
        for your occasion.
      </span>
      <a
        className="button"
        href={whatsappUrl(
          `Hello Wadhwa Trophies! I enjoyed browsing your ${category || 'award'} collection. Could you share more designs and help me with a quote?`,
        )}
        target="_blank"
        rel="noreferrer"
      >
        <MessageCircle size={18} /> Ask us on WhatsApp
      </a>
    </div>
  );
}

export function CatalogueNotice() {
  return (
    <p className="catalogue-note">
      Catalogue imagery includes visual concepts. Final design, dimensions, availability
      and pricing are confirmed with your quote. Names and logos shown are sample
      personalisation, not endorsements.
    </p>
  );
}
