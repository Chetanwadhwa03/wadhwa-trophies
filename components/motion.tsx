'use client';

import { useEffect, useState } from 'react';
import gsap from 'gsap';
import { usePathname } from 'next/navigation';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MessageCircle, X } from 'lucide-react';
import { whatsappUrl } from '@/lib/business';

gsap.registerPlugin(ScrollTrigger);

export function PageMotion() {
  const pathname = usePathname();
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((element) => {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: element,
              start: 'top 98%',
              end: 'bottom 8%',
              scrub: 0.5,
            },
          })
          .fromTo(
            element,
            { opacity: 0.2, y: 26 },
            { opacity: 1, y: 0, duration: 0.22, ease: 'none' },
          )
          .to(element, { opacity: 1, duration: 0.6 })
          .to(element, { opacity: 0.2, y: -20, duration: 0.18, ease: 'none' });
      });
      if (document.querySelector('.hero-inner')) {
        gsap.to('.hero-inner', {
          opacity: 0,
          y: -55,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom 30%',
            scrub: 0.5,
          },
        });
      }
    });
    return () => media.revert();
  }, [pathname]);
  return null;
}

const prompts = [
  'Shaandaar awards, aapke budget mein.',
  'Tournament aa raha hai? Baat karein.',
  'Pasand aaya? Price poochhiye.',
];

export function WhatsAppFloat() {
  const [visible, setVisible] = useState(false);
  const [prompt, setPrompt] = useState(0);
  const [showPrompt, setShowPrompt] = useState(true);
  useEffect(() => {
    const timeout = setTimeout(() => setVisible(true), 5000);
    const interval = setInterval(
      () => setPrompt((current) => (current + 1) % prompts.length),
      9000,
    );
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, []);
  if (!visible) return null;
  return (
    <div className="whatsapp-widget">
      {showPrompt && (
        <div className="whatsapp-prompt">
          <p>{prompts[prompt]}</p>
          <button
            type="button"
            aria-label="Hide WhatsApp message"
            onClick={() => setShowPrompt(false)}
          >
            <X size={13} />
          </button>
        </div>
      )}
      <a
        className="whatsapp-float"
        href={whatsappUrl()}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with Wadhwa Trophies on WhatsApp"
      >
        <MessageCircle size={23} aria-hidden="true" />
        <span>WhatsApp us</span>
      </a>
    </div>
  );
}
