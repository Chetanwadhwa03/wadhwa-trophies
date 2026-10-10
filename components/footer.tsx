import { Instagram, Facebook, MapPin, Phone } from 'lucide-react';
import { Brand } from './brand';
import { business } from '@/lib/business';

export function Footer() {
  return (
    <footer className="footer section-pad">
      <div className="footer-top">
        <div>
          <Brand />
          <p>
            For the moments
            <br />
            that deserve to last.
          </p>
        </div>
        <div>
          <h3>Explore</h3>
          <a href="/#collection">Trophies & mementos</a>
          <a href="/collections/sports">Tournament awards</a>
          <a href="/#contact">Custom enquiries</a>
        </div>
        <div>
          <h3>Find us</h3>
          <a href={business.google} target="_blank" rel="noreferrer">
            <MapPin size={16} /> Uttam Nagar, New Delhi
          </a>
          <a href={`tel:${business.phoneHref}`}>
            <Phone size={16} /> {business.phone}
          </a>
          <div className="social-links">
            <a
              href={business.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label="Wadhwa Trophies on Instagram"
            >
              <Instagram size={21} />
            </a>
            <a
              href={business.facebook}
              target="_blank"
              rel="noreferrer"
              aria-label="Wadhwa Trophies on Facebook"
            >
              <Facebook size={21} />
            </a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Wadhwa Trophies. All rights reserved.</span>
        <a href="/privacy">Privacy</a>
        <a href="/terms">Terms</a>
        <span>MADE FOR YOUR MOMENT.</span>
      </div>
    </footer>
  );
}
