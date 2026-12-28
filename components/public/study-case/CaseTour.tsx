'use client';
import Image from 'next/image';
import { useEffect, useRef, type CSSProperties } from 'react';
import { cameraTransform, type Camera, type CaseTour as Tour } from '@/lib/case-story';

// Keep in step with the media query that reveals .case-tour-stage in case-story.css.
const STAGE_QUERY = '(min-width: 960px) and (prefers-reduced-motion: no-preference) and (scripting: enabled)';
const STACKED_QUERY = '(max-width: 959.98px) and (prefers-reduced-motion: no-preference)';
// Phones frame a tighter region so the interface text stays readable.
const PHONE_QUERY = '(max-width: 639.98px)';
// Timeline units are viewport heights: each step is 80dvh tall in case-story.css and its move spans 50.
const STEP_LENGTH = 80;
const MOVE_LENGTH = 50;

const cssTransform = (camera: Camera) => {
  const { xPercent, yPercent, scale } = cameraTransform(camera);
  return `translate(${xPercent}%, ${yPercent}%) scale(${scale})`;
};

export function CaseTour({ tour }: { tour: Tour }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    let disposed = false, revert = () => {};
    void (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
      const section = root.current;
      if (disposed || !section) return;
      gsap.registerPlugin(ScrollTrigger);
      const media = gsap.matchMedia();

      media.add(STAGE_QUERY, () => {
        const steps = gsap.utils.toArray<HTMLElement>('.case-tour-step', section);
        const layers = gsap.utils.toArray<HTMLElement>('.case-tour-stage img', section);
        const lastShot = new Map<number, Camera>();
        // GSAP reads the server-rendered percentages as pixels, so restate the opening shots before any move records them.
        layers.forEach((layer, image) => {
          const opening = tour.steps.find(step => step.image === image);
          if (opening) gsap.set(layer, { x: 0, y: 0, ...cameraTransform(opening.wide) });
        });
        // One timeline for every move: separate scrubs fight over a shared layer when the reader jumps several steps.
        const timeline = gsap.timeline({
          defaults: { ease: 'none', duration: MOVE_LENGTH },
          scrollTrigger: { trigger: steps[1], start: 'top 80%', endTrigger: steps[steps.length - 1], end: 'top 30%', scrub: .35 },
        });
        tour.steps.forEach((step, index) => {
          const previous = tour.steps[index - 1];
          const from = lastShot.get(step.image) ?? { ...step.wide, zoom: Math.max(1, step.wide.zoom * .8) };
          lastShot.set(step.image, step.wide);
          if (!previous) return;
          const start = (index - 1) * STEP_LENGTH;
          timeline.fromTo(layers[step.image], cameraTransform(from), { ...cameraTransform(step.wide), immediateRender: false }, start);
          if (step.image !== previous.image) {
            const upper = Math.max(step.image, previous.image);
            timeline.fromTo(layers[upper], { opacity: step.image === upper ? 0 : 1 }, { opacity: step.image === upper ? 1 : 0, duration: MOVE_LENGTH / 2, immediateRender: false }, start + MOVE_LENGTH / 4);
          }
        });
      });

      media.add({ stacked: STACKED_QUERY, phone: PHONE_QUERY }, context => {
        if (!context.conditions?.stacked) return;
        const shot = context.conditions.phone ? 'close' : 'wide';
        gsap.utils.toArray<HTMLElement>('.case-tour-shot img', section).forEach((image, index) => {
          gsap.fromTo(image, { x: 0, y: 0, xPercent: 0, yPercent: 0, scale: 1 }, {
            ...cameraTransform(tour.steps[index][shot]), ease: 'none',
            scrollTrigger: { trigger: image.parentElement, start: 'top 85%', end: 'top 35%', scrub: .35 },
          });
        });
      });
      revert = () => media.revert();
    })();
    return () => { disposed = true; revert(); };
  }, [tour]);

  return <section ref={root} className="case-tour" aria-label="Dashboard walkthrough">
    <div className="case-tour-stage" role="img" aria-label={tour.label}>
      {tour.images.map((image, index) => {
        const opening = tour.steps.find(step => step.image === index);
        return <Image key={image.src} src={image.src} width={image.width} height={image.height} alt="" unoptimized
          style={{ transform: opening && cssTransform(opening.wide), opacity: index === tour.steps[0].image ? 1 : 0 }} />;
      })}
    </div>
    <div className="case-tour-steps">
      {tour.steps.map(step => <article className="case-tour-step" key={step.id}>
        <h2>{step.title}</h2>
        <p lang="id">{step.body}</p>
        <div className="case-tour-shot">
          <Image src={tour.images[step.image].src} width={tour.images[step.image].width} height={tour.images[step.image].height} alt={step.alt} unoptimized
            style={{ '--wide': cssTransform(step.wide), '--close': cssTransform(step.close) } as CSSProperties} />
        </div>
      </article>)}
    </div>
  </section>;
}
