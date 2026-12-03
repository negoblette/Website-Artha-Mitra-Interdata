'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

export default function LifeAtAmi({ data }) {
  const photos = data.images || [];
  const [activeIndex, setActiveIndex] = useState(0);

  const getWrappedIndex = (index) => {
    if (!photos.length) return 0;
    return (index + photos.length) % photos.length;
  };

  const stripSlots = [
    { offset: -2, x: '-112%', scale: 0.9, zIndex: 1, opacity: 0.76 },
    { offset: -1, x: '-65%', scale: 0.99, zIndex: 2, opacity: 0.9 },
    { offset: 0, x: '0%', scale: 1.12, zIndex: 5, opacity: 1 },
    { offset: 1, x: '65%', scale: 0.99, zIndex: 2, opacity: 0.9 },
    { offset: 2, x: '112%', scale: 0.9, zIndex: 1, opacity: 0.76 },
  ];

  useEffect(() => {
    if (photos.length <= 1) return;

    const timerId = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % photos.length);
    }, 2600);

    return () => window.clearInterval(timerId);
  }, [photos.length]);

  return (
    <section className="relative isolate overflow-hidden py-[clamp(3.5rem,8vh,6rem)]" style={{ background: 'linear-gradient(180deg, rgba(243,244,248,0.6) 0%, rgba(235,238,250,0.85) 40%, rgba(235,238,250,0.85) 60%, rgba(243,244,248,0.6) 100%)' }}>
      {/* Subtle dot accent – top only */}
      <div className="pointer-events-none absolute left-0 right-0 top-0 h-40 bg-[repeating-radial-gradient(ellipse_at_center,rgba(124,140,232,0.15)_0px,rgba(124,140,232,0.15)_1.5px,transparent_1.5px,transparent_28px)] opacity-25" />

      <div className="relative z-10 mx-auto w-full max-w-5xl px-4 text-center sm:px-6">
        <h2 className="text-5xl font-black text-[rgba(13,27,94)] md:text-5xl">Life At AMI</h2>

        {/* Phones/tablets: the strip is clipped at the page margin (same 16px / 24px side spacing as the
            cards above and below) instead of at the screen edge. The vertical padding + negative bottom
            margin keep the photo shadows inside the clipping area without moving the layout.
            Desktop (lg+) keeps the original, unclipped strip. */}
        <div className="mx-auto mt-4 -mb-4 w-full max-w-[92vw] overflow-hidden py-4 [-webkit-mask-image:linear-gradient(to_right,transparent,#000_14px,#000_calc(100%-14px),transparent)] [mask-image:linear-gradient(to_right,transparent,#000_14px,#000_calc(100%-14px),transparent)] lg:mt-8 lg:mb-0 lg:overflow-visible lg:py-0 lg:[-webkit-mask-image:none] lg:[mask-image:none]">
          {/* Phones/tablets: larger photos (46vw / 30vw wide instead of 20vw) and a centred strip.
              Desktop (lg+) keeps the original size and offset exactly. */}
          <div className="relative mx-auto h-[33vw] w-full sm:h-[22vw] lg:h-[24vh] lg:w-[118%] lg:max-w-[92vw] lg:-translate-x-[9%]">
            {stripSlots.map((slot, slotIndex) => {
              const photoIndex = getWrappedIndex(activeIndex + slot.offset);
              const isActive = slot.offset === 0;

              return (
                <button
                  key={`${photoIndex}-${slotIndex}`}
                  type="button"
                  onClick={() => setActiveIndex(photoIndex)}
                  className="absolute left-1/2 top-1/2 aspect-[5/3] w-[46vw] overflow-hidden rounded-xl border border-[#c9d2ff] bg-[#dfe6ff] shadow-[0_10px_22px_rgba(10,11,133,0.16)] transition-all duration-500 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] sm:w-[30vw] lg:w-[20vw]"
                  style={{
                    transform: `translate(-50%, -50%) translateX(${slot.x}) scale(${slot.scale})`,
                    zIndex: slot.zIndex,
                    opacity: slot.opacity,
                  }}
                  aria-label={`Select life image ${photoIndex + 1}`}
                  aria-current={isActive}
                >
                  <Image
                    src={photos[photoIndex]}
                    alt={`${data.title} ${photoIndex + 1}`}
                    fill
                    sizes="(min-width: 1024px) 24vw, (min-width: 640px) 34vw, 52vw"
                    className={`object-cover transition-transform duration-700 ${isActive ? 'scale-100' : 'scale-105'}`}
                    priority={photoIndex === 0}
                  />
                  <span className={`absolute inset-0 bg-gradient-to-t from-black/30 to-transparent transition-opacity duration-500 ${isActive ? 'opacity-72' : 'opacity-42'}`} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Each dot sits in a 24px tap area (padding + negative margin keeps the visual spacing tight) */}
        <div className="mt-[max(2rem,3vh)] flex justify-center gap-3.5">
          {photos.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActiveIndex(i)}
              className="group -m-[7px] p-[7px]"
              aria-label={`Go to slide ${i + 1}`}
              aria-current={activeIndex === i}
            >
              <span
                className={`block rounded-full transition-all duration-300 ${activeIndex === i ? 'h-2.5 w-7 bg-[#0a0b85]' : 'h-2.5 w-2.5 bg-[#0a0b85]/35 group-hover:bg-[#0a0b85]/55'}`}
              />
            </button>
          ))}
        </div>

        <p className="mx-auto mt-7 max-w-3xl text-sm leading-relaxed text-black/80 md:text-base">{data.description}</p>
      </div>
    </section>
  );
}
