'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Trophy, PenTool, Scissors, PackageCheck, Star } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });


const steps = [
  {
    icon: Trophy,
    title: 'Tell us about your event.',
    detail:
      'Share your occasion, quantity, budget and event date. Tell us what you have in mind & we’ll take it from there.',
    tag: '01 / UNDERSTAND YOUR EVENT',
  },
  {
    icon: PenTool,
    title: 'Let’s plan every recognition.',
    detail:
      'From winner and runner-up trophies to participant medals and special awards, we’ll help you plan the right recognition for every part of your event.',
    tag: '02 / PLAN YOUR AWARDS',
  },
  {
    icon: Scissors,
    title: 'Make every detail yours.',
    detail:
      'Share your names, logos and messages. We’ll work with you on the design and personalisation to make every award reflect your event.',
    tag: '03 / DESIGN & PERSONALISE',
  },
  {
    icon: PackageCheck,
    title: 'Crafted through trusted partners.',
    detail:
      'Backed by a trusted manufacturing network, we coordinate production, customisation and finishing to bring your approved designs to life.',
    tag: '04 / PRODUCTION & FULFILMENT',
  },
  {
    icon: Star,
    title: 'Your experience means everything.',
    detail:
      'Seeing your event come together makes our work worthwhile. If you loved the experience, we’d be grateful if you shared your honest feedback on Google.',
    tag: '05 / YOUR FEEDBACK',
  },
];


export function ProcessStory() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const context = gsap.context(() => {
        const section = root.current!;
        section.classList.add('process-enhanced');
        const panels = gsap.utils.toArray<HTMLElement>('.process-panel', section);
        const parts = (panel: HTMLElement) =>
          gsap.utils.toArray<HTMLElement>(
            '.process-icon, .eyebrow, h3, .process-detail',
            panel,
          );
        // Only the first pointer is visible when the section locks in place.
        gsap.set(panels.slice(1), { autoAlpha: 0 });
        gsap.set(panels.slice(1).flatMap(parts), { autoAlpha: 0, y: 28 });

        const timeline = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: {
            trigger: section,
            start: 'top top+=80',
            end: () =>
              `+=${Math.max(window.innerHeight, 700) * (panels.length - 1) * 0.9}`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) =>
              setActive(
                Math.min(
                  panels.length - 1,
                  Math.round(self.progress * (panels.length - 1)),
                ),
              ),
          },
        });
        // Short hold on the first pointer so the screen "locks" before anything moves.
        timeline.to({}, { duration: 0.35 });
        for (let i = 1; i < panels.length; i++) {
          const outgoing = panels[i - 1];
          const incoming = panels[i];
          timeline.addLabel(`step${i}`);
          // Fade the current pointer out (drifting slightly upward)...
          timeline.to(
            parts(outgoing),
            { autoAlpha: 0, y: -28, duration: 0.5, stagger: 0.04 },
            `step${i}`,
          );
          timeline.to(outgoing, { autoAlpha: 0, duration: 0.01 }, `step${i}+=0.55`);
          // ...then fade the next pointer in (rising from below), line by line.
          timeline.set(incoming, { autoAlpha: 1 }, `step${i}+=0.55`);
          timeline.to(
            parts(incoming),
            { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.08 },
            `step${i}+=0.55`,
          );
          // Hold so each pointer can be read before the next transition.
          timeline.to({}, { duration: 0.6 });
        }
      }, root);
      return () => {
        context.revert();
        root.current?.classList.remove('process-enhanced');
      };
    });
    return () => media.revert();
  }, []);
  return (
    <section id="how-it-works" ref={root} className="process-story section-pad">
      <div className="section-heading centered">
        <p className="eyebrow">MADE PERSONAL, STEP BY STEP</p>
        <h2>
          From your idea.
          <br />
          <em>To their proudest moment.</em>
        </h2>
      </div>
      <div className="process-layout">
        <div className="process-rail" aria-hidden="true">
          {steps.map((_, index) => (
            <span key={index} className={index === active ? 'active' : ''}>
              0{index + 1}
            </span>
          ))}
        </div>
        <div className="process-stage">
          {steps.map((step, index) => (
            <article className="process-panel" key={step.tag}>
              <span className="process-number" aria-hidden="true">
                0{index + 1}
              </span>
              <div className="process-icon">
                <step.icon size={34} strokeWidth={1.2} aria-hidden="true" />
              </div>
              <p className="eyebrow">{step.tag}</p>
              <h3>{step.title}</h3>
              <p className="process-detail">{step.detail}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
