import { Phone, MapPin, ChevronDown } from 'lucide-react';
import { Navigation } from '@/components/navigation';
import { Footer } from '@/components/footer';
import { CollectionGrid } from '@/components/collection-grid';
import { PageMotion, WhatsAppFloat } from '@/components/motion';
import { ProcessStory } from '@/components/process-story';
import { Video } from '@/components/video';
import { EnquiryForm } from '@/components/enquiry-form';
import { SplashScreen } from '@/components/splash-screen';
import { Reviews } from '@/components/reviews';
import { business, siteUrl } from '@/lib/business';
import { getReviews } from '@/lib/reviews';
import { media } from '@/lib/media';

export const metadata = { alternates: { canonical: '/' } };


const faq = [
  [
    'Can you help plan awards for our entire event?',
    'Absolutely. Tell us about your event, and we’ll help plan the recognition across categories — from winner and runner-up trophies to participant medals and special awards. We’ll help bring the entire requirement together.',
  ],
  [
    'Can you customise awards with our name and logo?',
    'Yes. Share your event details, names, logo and preferred style. We’ll work with you on the design and confirm the personalisation details along with your quote.',
  ],
  [
    'Which materials and award options do you offer?',
    'Our range includes wooden, fibre, acrylic and crystal trophies and mementos, along with cups and medals. We’ll help you explore options that suit your event, preferences and budget.',
  ],
  [
    'Can you handle bulk trophy and medal orders?',
    'Yes. We coordinate bulk award requirements through our trusted manufacturing network. Share your quantity, designs and event date so we can discuss suitable options and confirm production timelines.',
  ],
  [
    'How quickly can my order be ready?',
    'Timing depends on the quantity, design and personalisation requirements. Share your event date when enquiring, especially for urgent orders, so we can confirm a realistic delivery or pickup timeline.',
  ],
  [
    'How do I place an order and get a quote?',
    'Choose a design from our collection or share your idea with us on WhatsApp. Include your quantity, event date and personalisation requirements. We’ll discuss the available options, pricing and order details with you before production.',
  ],
];


export default function Home() {
  const reviews = getReviews();
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Store',
    name: business.name,
    description: business.description,
    url: siteUrl(),
    telephone: business.phoneHref,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'G-1/555, Dal Mill Rd, Phase 1, Uttam Nagar, Delhi, 110059',
      addressLocality: 'New Delhi',
      addressRegion: 'Delhi',
      postalCode: '110059',
      addressCountry: 'IN',
    },
    areaServed: 'New Delhi',
    hasMap: business.google,
    sameAs: [business.instagram, business.facebook, business.google],
  };
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SplashScreen />
      <Navigation />
      <main id="main">
        <section className="hero">
          <Video
            src={media('medals-film.mp4')}
            poster={media('award-05-studio.webp')}
            label="Medals in the spotlight"
            priority
          />
          <div className="hero-shade" />
          <div className="hero-inner">
            <h1 className="hero-rotating-heading">
              <span className="hero-message hero-message-1">
                For moments
                <br />
                <em>worth remembering.</em>
              </span>

              <span className="hero-message hero-message-2">
                Your event.
                <br />
                <em>Every recognition,</em>
                <br />
                <em>thoughtfully customised.</em>
              </span>

              <span className="hero-message hero-message-3">
                Backed by a
                <br />
                <em>trusted manufacturing network.</em>
              </span>
            </h1>
            <a className="button button-outline" href="#collection">
              Discover the collection
            </a>
            <p className="hero-footnote">SPORTS · CORPORATE · ACADEMIC · CELEBRATIONS</p>
          </div>
          <a className="scroll-cue" href="#collection">
            <ChevronDown size={16} /> SCROLL TO DISCOVER
          </a>
        </section>
        <CollectionGrid />
        <Reviews data={reviews} />
        <ProcessStory />
        <section id="faq" className="faq section-pad">
          <div data-reveal>
            <h2>
              A few things
              <br />
              <em>you might ask.</em>
            </h2>
          </div>
          <div>
            {faq.map(([question, answer]) => (
              <details key={question}>
                <summary>
                  {question}
                  <span aria-hidden="true">+</span>
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
        <section id="contact" className="contact section-pad">
          <div className="contact-copy" data-reveal>
            <p className="eyebrow">COME SAY HELLO</p>
            <h2>
              You’ve come this far.
              <br />
              <em>Come feel the quality.</em>
            </h2>
            <a className="contact-line" href={`tel:${business.phoneHref}`}>
              <Phone size={20} />
              <span>
                {business.phone}
                <small>Call us to discuss your order</small>
              </span>
            </a>
            <a
              className="contact-line"
              href={business.google}
              target="_blank"
              rel="noreferrer"
            >
              <MapPin size={21} />
              <span>
                {business.address}
                <small>Open Google Maps for directions</small>
              </span>
            </a>
            <p className="fine-print">
              Please call before visiting to confirm availability.
            </p>
          </div>
          <EnquiryForm />
        </section>
      </main>
      <Footer />
      <WhatsAppFloat />
      <PageMotion />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
        }}
      />
    </>
  );
}
