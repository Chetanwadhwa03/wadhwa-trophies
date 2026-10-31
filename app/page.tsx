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
    'Can you customise awards with our name and logo?',
    'Yes. Tell us your event, names, logo and preferred style. We’ll discuss the design and confirm the personalisation details with your quote.',
  ],
  [
    'Which materials do you offer?',
    'Our range includes wooden, fibre, acrylic and crystal trophies and mementos, along with cups and medals. Ask us which options suit your event and budget.',
  ],
  [
    'Can you supply an entire tournament?',
    'Yes. We can help plan awards from the first match to the final: individual performers, participant medals, runner-up awards and the winning cup. Large tournament cups are available up to 3 feet.',
  ],
  [
    'How quickly can my order be ready?',
    'Timing depends on the quantity, design and personalisation. Share your event date when enquiring, especially for urgent orders, so we can confirm a realistic delivery or pickup date.',
  ],
  [
    'How do I order and get a price?',
    'Choose a catalogue design or share your idea on WhatsApp. Include the quantity, event date and personalisation requirements. We’ll confirm the available options, final price and order details before production.',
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
      streetAddress: 'G-1/376, Ground Floor, Street 7, Dal Mill Road, Uttam Nagar',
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
            <h1>
              For moments
              <br />
              <em>worth remembering.</em>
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
