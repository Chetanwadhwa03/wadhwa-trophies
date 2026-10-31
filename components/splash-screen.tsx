'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { media } from '@/lib/media';

const sessionKey = 'wadhwa-welcome-seen';

export function SplashScreen() {
  const [visible, setVisible] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    try {
      if (sessionStorage.getItem(sessionKey) && !started.current) return;
      sessionStorage.setItem(sessionKey, 'true');
    } catch {
      // Storage can be unavailable in privacy modes; the timed exit still works.
    }
    started.current = true;
    setVisible(true);
    const timeout = window.setTimeout(() => setVisible(false), 2200);
    const dismissOnKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Tab') setVisible(false);
    };
    window.addEventListener('keydown', dismissOnKey);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener('keydown', dismissOnKey);
    };
  }, []);

  if (!visible) return null;
  return (
    <aside className="welcome-splash" aria-label="Welcome to Wadhwa Trophies">
      <div className="welcome-content">
        <div className="welcome-trophy">
          <Image src={media('award-30.webp')} alt="" width={220} height={260} priority />
        </div>
        <p className="welcome-name">Wadhwa Trophies</p>
        <p className="welcome-caption">MADE FOR YOUR MOMENT</p>
      </div>
      <button className="welcome-skip" onClick={() => setVisible(false)}>
        Skip introduction
      </button>
    </aside>
  );
}
