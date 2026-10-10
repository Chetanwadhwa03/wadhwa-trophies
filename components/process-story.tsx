'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Trophy, PenTool, Scissors, PackageCheck, Star } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const steps = [
  {
    icon: Trophy,
    title: 'Find the one.',
    detail:
      'Choose a model you love. Tell us the quantity, occasion and date — we’ll help you get the details right.',
    tag: '01 / CHOOSE YOUR MODEL',
  },
  {
    icon: PenTool,
    title: 'Make it yours.',
    detail:
      'Share your names, logo and message. Our graphic designer brings your content together into a design made for your occasion.',
    tag: '02 / DESIGN TOGETHER',
  },
  {
    icon: Scissors,
    title: 'Precision takes over.',
    detail:
      'Your artwork is printed and cut by professionals, with attention to the little details that make the finished award stand out.',
    tag: '03 / PRINT & CUT',
  },
  {
    icon: PackageCheck,
    title: 'Ready for the big moment.',
    detail:
      'We carefully apply the design, finish your awards and arrange delivery or pickup. Next stop: the presentation.',
    tag: '04 / FINISH & DELIVER',
  },
  {
    icon: Star,
    title: 'Your winner gets a trophy.\nWe hope for five stars.',
    detail:
      'If we’ve earned that smile, tell Google about it. Your honest review helps our small business reach its next big moment.',
    tag: '05 / THE HAPPY ENDING',
  },
];

export function ProcessStory() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add(
      '(min-width: 800px) and (min-height: 650px) and (prefers-reduced-motion: no-preference)',
      () => {
        const context = gsap.context(() => {
          const section = root.current!;
          section.classList.add('process-enhanced');
          const panels = gsap.utils.toArray<HTMLElement>('.process-panel', section);
          gsap.set(panels.slice(1), { yPercent: 110, autoAlpha: 0 });
          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: 'top 80px',
              end: '+=280%',
              pin: true,
              scrub: 0.65,
              anticipatePin: 1,
              onUpdate: (self) =>
                setActive(Math.min(4, Math.floor(self.progress * 4.999))),
            },
          });
          timeline.to({}, { duration: 0.3 });
          for (let i = 1; i < panels.length; i++) {
            timeline
              .to(panels[i - 1], {
                yPercent: -90,
                autoAlpha: 0,
                duration: 0.65,
                ease: 'power1.inOut',
              })
              .to(
                panels[i],
                { yPercent: 0, autoAlpha: 1, duration: 0.65, ease: 'power1.inOut' },
                '<',
              )
              .to({}, { duration: 0.35 });
          }
          timeline.to({}, { duration: 0.35 });
        }, root);
        return () => {
          context.revert();
          root.current?.classList.remove('process-enhanced');
        };
      },
    );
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
