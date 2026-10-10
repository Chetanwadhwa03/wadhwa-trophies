import { Navigation } from '@/components/navigation';
import { Footer } from '@/components/footer';
import { business } from '@/lib/business';

export const metadata = { title: 'Privacy', alternates: { canonical: '/privacy' } };

export default function Privacy() {
  return (
    <>
      <Navigation />
      <main className="prose section-pad">
        <div>
          <p className="eyebrow">WADHWA TROPHIES</p>
          <h1>Privacy policy.</h1>
          <p>
            At Wadhwa Trophies, we respect your privacy and are committed to protecting the personal information you share with us when you visit our website or place an order for custom awards, trophies, and corporate gifts.
          </p>

          <h2>1. Information We Collect</h2>
          <p>
            When you interact with us via our website, phone, or WhatsApp, we may collect:
          </p>
          <ul>
            <li>Your Name and Contact Information (Phone number, Email address, Delivery address).</li>
            <li>Organization, School, College, or Academy name.</li>
            <li>Customization details, logos, text, or artwork provided by you for printing on trophies, medals, and badges.</li>
          </ul>

          <h2>2. How We Use Your Information</h2>
          <p>
            We use the collected information solely for:
          </p>
          <ul>
            <li>Processing and fulfilling your trophy and award orders.</li>
            <li>Communicating regarding design approvals, delivery timelines, and quotations.</li>
            <li>Improving our products, customer service, and website experience.</li>
          </ul>

          <h2>3. Data Security</h2>
          <p>
            We take appropriate security measures to protect your personal information and event data. We do not sell, trade, or rent your personal details or custom brand logos to third parties.
          </p>

          <h2>4. Contact Us</h2>
          <p>
            If you have any questions about this Privacy Policy, you can reach us d via our official contact number{' '}
            <a className="text-link" href={`tel:${business.phoneHref}`}>
              {business.phone}
            </a>
            .
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
