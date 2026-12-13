"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { Banner } from "@ecommerce/types";

const AUTOPLAY_MS = 5000;
const TRANSITION_MS = 700;
const SWIPE_THRESHOLD = 50;

// Next's image optimizer only fetches from the hosts in next.config.ts, and refuses local
// addresses (the API's uploads in development). Other images load straight in the browser.
const OPTIMIZED_HOSTS = new Set([
  "images.unsplash.com",
  new URL(process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api")
    .hostname,
]);
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);
function unoptimized(src: string) {
  try {
    const { hostname } = new URL(src);
    return LOCAL_HOSTS.has(hostname) || !OPTIMIZED_HOSTS.has(hostname);
  } catch {
    return false; // a path on this site
  }
}

// The home page slider. Slides are managed in the admin panel (Hero Slides) and come from the API.
export default function HeroSlider({ slides }: { slides: Banner[] }) {
  const count = slides.length;
  // Clone the last slide in front and the first slide behind, so the track can
  // keep sliding in one direction and then jump silently back to the real slide.
  const track = count > 1 ? [slides[count - 1], ...slides, slides[0]] : slides;
  // Position on the track: 1..count are real slides, 0 and count+1 are clones.
  const [pos, setPos] = useState(count > 1 ? 1 : 0);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);
  const busy = useRef(false);
  const dragStart = useRef<number | null>(null);

  const active = count > 1 ? (pos - 1 + count) % count : 0;

  const posRef = useRef(pos);
  useEffect(() => {
    posRef.current = pos;
  }, [pos]);

  // Ignore clicks while a slide is still moving, so the track never overshoots the clones.
  const go = useCallback(
    (target: number) => {
      if (count < 2 || busy.current || target === posRef.current) return;
      busy.current = true;
      setAnimate(true);
      setPos(target);
    },
    [count],
  );

  const next = useCallback(() => go(posRef.current + 1), [go]);
  const prev = useCallback(() => go(posRef.current - 1), [go]);

  // After sliding onto a clone, jump to the matching real slide without animation.
  function onTransitionEnd() {
    busy.current = false;
    if (count > 1 && (pos === 0 || pos === count + 1)) {
      setAnimate(false);
      setPos(pos === 0 ? count : 1);
    }
  }

  // Re-enable the transition on the frame after a silent jump.
  useEffect(() => {
    if (animate) return;
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => setAnimate(true)),
    );
    return () => cancelAnimationFrame(id);
  }, [animate]);

  // Autoplay; paused on hover/focus and while the tab is hidden.
  useEffect(() => {
    if (paused || count < 2) return;
    const t = setInterval(() => {
      if (!document.hidden) next();
    }, AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [paused, next, pos, count]);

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
    <section
      className="container-x pt-4 sm:pt-6"
      aria-roledescription="carousel"
      aria-label="Featured"
    >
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
            transition: animate
              ? `transform ${TRANSITION_MS}ms cubic-bezier(0.65, 0, 0.35, 1)`
              : "none",
          }}
          onTransitionEnd={(e) =>
            e.target === e.currentTarget && onTransitionEnd()
          }
        >
          {track.map((slide, i) => {
            const isActive = i === pos;
            const isClone = count > 1 && (i === 0 || i === count + 1);
            const isFirst = i === (count > 1 ? 1 : 0);
            const imageClass = `object-cover transition-transform duration-[6000ms] ease-out ${isActive ? "scale-105" : "scale-100"}`;
            const hasText = Boolean(
              slide.eyebrow ||
              slide.title ||
              slide.subtitle ||
              (slide.ctaLabel && slide.ctaUrl),
            );
            return (
              <div
                key={i}
                className="relative h-[320px] w-full shrink-0 sm:h-[420px] lg:h-[480px]"
                aria-hidden={!isActive || isClone}
                role="group"
                aria-roledescription="slide"
                aria-label={
                  isClone ? undefined : `${count > 1 ? i : i + 1} of ${count}`
                }
              >
                <Image
                  src={slide.imageUrl}
                  alt={hasText ? "" : (slide.title ?? "")}
                  fill
                  sizes="(max-width: 1280px) 100vw, 1280px"
                  preload={isFirst && !slide.mobileImageUrl}
                  loading={isFirst ? undefined : "eager"}
                  unoptimized={unoptimized(slide.imageUrl)}
                  draggable={false}
                  className={`${imageClass} ${slide.mobileImageUrl ? "hidden sm:block" : ""}`}
                />
                {/* Phones get the taller mobile image when the admin added one */}
                {slide.mobileImageUrl && (
                  <Image
                    src={slide.mobileImageUrl}
                    alt=""
                    fill
                    sizes="100vw"
                    loading={isFirst ? undefined : "eager"}
                    unoptimized={unoptimized(slide.mobileImageUrl)}
                    draggable={false}
                    className={`${imageClass} sm:hidden`}
                  />
                )}
                {/* Soft shade in the lower-left corner only, so the photo stays the focus */}
                {hasText && (
                  <div className="absolute inset-0 bg-gradient-to-tr from-black/60 via-black/10 to-transparent" />
                )}

                <div className="relative flex h-full items-end px-6 pb-12 sm:px-14 sm:pb-16">
                  <div
                    className={`flex max-w-md flex-col items-start transition-all duration-700 ease-out ${
                      isActive
                        ? "translate-y-0 opacity-100 delay-300"
                        : "translate-y-4 opacity-0"
                    }`}
                  >
                    {slide.eyebrow && (
                      <span className="mb-4 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.3em] text-white/80">
                        <span className="h-px w-8 bg-white/60" />
                        {slide.eyebrow}
                      </span>
                    )}
                    {slide.title &&
                      (isFirst ? (
                        <h1 className="text-3xl font-semibold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
                          {slide.title}
                        </h1>
                      ) : (
                        <h2 className="text-3xl font-semibold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
                          {slide.title}
                        </h2>
                      ))}
                    {slide.subtitle && (
                      <p className="mt-3 text-sm text-white/85 sm:text-base">
                        {slide.subtitle}
                      </p>
                    )}
                    {slide.ctaLabel && slide.ctaUrl && (
                      <Link
                        href={slide.ctaUrl}
                        tabIndex={isActive && !isClone ? 0 : -1}
                        draggable={false}
                        className="group/cta mt-7 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-ink transition hover:bg-white/90"
                      >
                        {slide.ctaLabel}
                        <ArrowRight
                          size={16}
                          className="transition-transform group-hover/cta:translate-x-0.5"
                        />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {count > 1 && (
          <>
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

            <div className="absolute bottom-6 right-6 flex gap-2 sm:bottom-8 sm:right-14">
              {slides.map((_, i) => (
                <button
                  key={i}
                  aria-label={`Go to slide ${i + 1}`}
                  aria-current={i === active}
                  onClick={() => i !== active && go(i + 1)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === active
                      ? "w-7 bg-white"
                      : "w-1.5 bg-white/50 hover:bg-white/80"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
