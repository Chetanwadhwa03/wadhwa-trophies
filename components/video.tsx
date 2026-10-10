'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

export function Video({
  src,
  poster,
  label,
  priority = false,
}: {
  src: string;
  poster: string;
  label: string;
  priority?: boolean;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const manualPause = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const current = video.current;
    if (!current) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (
          entry.isIntersecting &&
          !preference.matches &&
          !connection?.saveData &&
          !manualPause.current
        ) {
          current.play().catch(() => {});
        } else {
          current.pause();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(current);
    const respectPreference = () => {
      if (preference.matches) current.pause();
    };
    preference.addEventListener('change', respectPreference);
    return () => {
      observer.disconnect();
      preference.removeEventListener('change', respectPreference);
    };
  }, []);

  return (
    <div className="ambient-video">
      <video
        ref={video}
        loop
        muted
        playsInline
        preload={priority ? 'metadata' : 'none'}
        poster={poster}
        aria-label={label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      >
        <source src={src} type="video/mp4" />
      </video>
      <button
        className="film-control"
        type="button"
        aria-label={`${playing ? 'Pause' : 'Play'} ${label}`}
        onClick={() => {
          manualPause.current = playing;
          if (playing) video.current?.pause();
          else video.current?.play().catch(() => {});
        }}
      >
        {playing ? <Pause size={15} /> : <Play size={15} />}
        <span>{playing ? 'Pause film' : 'Play film'}</span>
      </button>
    </div>
  );
}
