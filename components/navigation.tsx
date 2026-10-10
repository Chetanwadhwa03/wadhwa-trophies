'use client';

import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Brand } from './brand';
import { whatsappUrl } from '@/lib/business';

export function Navigation() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <Brand />
      <button
        className="mobile-menu icon-button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="main-navigation"
        aria-label="Toggle menu"
      >
        {open ? <X /> : <Menu />}
      </button>
      <nav
        id="main-navigation"
        aria-label="Main navigation"
        className={open ? 'nav-links open' : 'nav-links'}
      >
        <a href="/#collection" onClick={() => setOpen(false)}>
          The collection
        </a>
        <a href="/#reviews" onClick={() => setOpen(false)}>
          Reviews
        </a>
        <a href="/#how-it-works" onClick={() => setOpen(false)}>
          How it’s made
        </a>
        <a href="/#contact" onClick={() => setOpen(false)}>
          Visit us
        </a>
        <a
          className="button button-small"
          href={whatsappUrl()}
          target="_blank"
          rel="noreferrer"
        >
          Let’s talk trophies
        </a>
      </nav>
    </header>
  );
}
