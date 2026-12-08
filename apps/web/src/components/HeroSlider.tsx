"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { heroSlides } from "@/lib/data";

const AUTOPLAY_MS = 5000;
const TRANSITION_MS = 700;
const SWIPE_THRESHOLD = 50;

const count = heroSlides.length;
// Clone the last slide in front and the first slide behind, so the track can
// keep sliding in one direction and then jump silently back to the real slide.
const track = [heroSlides[count - 1], ...heroSlides, heroSlides[0]];

export default function HeroSlider() {
  // Position on the track: 1..count are real slides, 0 and count+1 are clones.
  const [pos, setPos] = useState(1);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);
  const busy = useRef(false);
  const dragStart = useRef<number | null>(null);

  const active = (pos - 1 + count) % count;

  const posRef = useRef(pos);
  useEffect(() => {
    posRef.current = pos;
  }, [pos]);

  // Ignore clicks while a slide is still moving, so the track never overshoots the clones.
  const go = useCallback((target: number) => {
    if (busy.current || target === posRef.current) return;
    busy.current = true;
    setAnimate(true);
    setPos(target);
  }, []);

  const next = useCallback(() => go(posRef.current + 1), [go]);
  const prev = useCallback(() => go(posRef.current - 1), [go]);

  // After sliding onto a clone, jump to the matching real slide without animation.
  function onTransitionEnd() {
    busy.current = false;
    if (pos === 0 || pos === count + 1) {
      setAnimate(false);
      setPos(pos === 0 ? count : 1);
    }
  }

  // Re-enable the transition on the frame after a silent jump.
  useEffect(() => {
    if (animate) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setAnimate(true)));
    return () => cancelAnimationFrame(id);
  }, [animate]);

  // Autoplay; paused on hover/focus and while the tab is hidden.
  useEffect(() => {
    if (paused || count < 2) return;
    const t = setInterval(() => {
      if (!document.hidden) next();
    }, AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [paused, next, pos]);

  function onPointerDown(e: React.PointerEvent) {
    dragStart.current = e.clientX;
  }
  function onPointerUp(e: React.PointerEvent) {
    if (dragStart.current === null) return;
    const dx = e.clientX - dragStart.current;
    dragStart.current = null;
    if (dx <= -SWIPE_THRESHOLD) next();
    else if (dx >= SWIPE_THRESHOLD) prev();
  }

  return (
    <section className="container-x pt-4 sm:pt-6" aria-roledescription="carousel" aria-label="Featured">
      <div
        className="group relative overflow-hidden rounded-3xl bg-brand-light"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (dragStart.current = null)}
      >
        <div
          className="flex touch-pan-y select-none motion-reduce:!transition-none"
          style={{
            transform: `translateX(-${pos * 100}%)`,
            transition: animate ? `transform ${TRANSITION_MS}ms cubic-bezier(0.65, 0, 0.35, 1)` : "none",
          }}
          onTransitionEnd={(e) => e.target === e.currentTarget && onTransitionEnd()}
        >
          {track.map((slide, i) => {
            const isActive = i === pos;
            const isClone = i === 0 || i === count + 1;
            return (
              <div
                key={i}
                className="relative h-[320px] w-full shrink-0 sm:h-[420px] lg:h-[480px]"
                aria-hidden={!isActive || isClone}
                role="group"
                aria-roledescription="slide"
                aria-label={isClone ? undefined : `${i} of ${count}`}
              >
                {slide.image && (
                  <Image
                    src={slide.image}
                    alt=""
                    fill
                    sizes="(max-width: 1280px) 100vw, 1280px"
                    preload={i === 1}
                    loading={i === 1 ? undefined : "eager"}
                    draggable={false}
                    className={`object-cover transition-transform duration-[6000ms] ease-out ${
                      isActive ? "scale-105" : "scale-100"
                    }`}
                  />
                )}
                {/* Darken the left side so the text stays readable on any photo */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-transparent" />

                <div className="relative flex h-full items-center px-6 sm:px-14">
                  <div
                    className={`flex max-w-xl flex-col items-start gap-4 transition-all duration-700 sm:gap-5 ${
                      isActive ? "translate-y-0 opacity-100 delay-300" : "translate-y-4 opacity-0"
                    }`}
                  >
                    <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-brand shadow-sm">
                      {slide.eyebrow}
                    </span>
                    {i === 1 ? (
                      <h1 className="text-2xl font-extrabold leading-tight text-white sm:text-5xl">{slide.title}</h1>
                    ) : (
                      <h2 className="text-2xl font-extrabold leading-tight text-white sm:text-5xl">{slide.title}</h2>
                    )}
                    <p className="max-w-md text-sm text-white/85 sm:text-base">{slide.subtitle}</p>
                    <Link
                      href={slide.cta.href}
                      tabIndex={isActive && !isClone ? 0 : -1}
                      draggable={false}
                      className="rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-black/20 transition hover:bg-brand-dark"
                    >
                      {slide.cta.label}
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button
          aria-label="Previous slide"
          onClick={prev}
          className="absolute left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink opacity-0 shadow transition hover:bg-white focus-visible:opacity-100 group-hover:opacity-100 sm:flex"
        >
          <ChevronLeft size={20} />
        </button>
        <button
          aria-label="Next slide"
          onClick={next}
          className="absolute right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink opacity-0 shadow transition hover:bg-white focus-visible:opacity-100 group-hover:opacity-100 sm:flex"
        >
          <ChevronRight size={20} />
        </button>

        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
          {heroSlides.map((_, i) => (
            <button
              key={i}
              aria-label={`Go to slide ${i + 1}`}
              aria-current={i === active}
              onClick={() => i !== active && go(i + 1)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === active ? "w-7 bg-white" : "w-1.5 bg-white/50 hover:bg-white/80"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
