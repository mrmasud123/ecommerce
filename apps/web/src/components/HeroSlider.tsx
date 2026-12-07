"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, CookingPot, Headphones, Lamp, Smartphone, Watch, Gift } from "lucide-react";
import { heroSlides } from "@/lib/data";

// Floating icons shown on the right until the client's banner photos arrive.
const placeholderArt = [
  { Icon: Smartphone, className: "left-[12%] top-[14%] h-24 w-24 bg-sky-100 text-sky-600" },
  { Icon: CookingPot, className: "right-[10%] top-[8%] h-28 w-28 bg-amber-100 text-amber-600" },
  { Icon: Headphones, className: "left-[30%] bottom-[10%] h-20 w-20 bg-violet-100 text-violet-500" },
  { Icon: Lamp, className: "right-[28%] top-[42%] h-20 w-20 bg-emerald-100 text-emerald-600" },
  { Icon: Watch, className: "right-[6%] bottom-[12%] h-24 w-24 bg-rose-100 text-rose-500" },
  { Icon: Gift, className: "left-[4%] top-[52%] h-16 w-16 bg-lime-100 text-lime-700" },
];

export default function HeroSlider() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % heroSlides.length), 6000);
    return () => clearInterval(t);
  }, []);

  const slide = heroSlides[index];

  return (
    <section className="container-x pt-4 sm:pt-6">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-light via-white to-amber-50">
        <div className="grid items-center gap-6 px-6 py-10 sm:px-14 sm:py-16 lg:grid-cols-2">
          <div key={index} className="animate-fade-slide flex flex-col items-start gap-5">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand shadow-sm">
              {slide.eyebrow}
            </span>
            <h1 className="text-3xl font-extrabold leading-tight text-ink sm:text-5xl">{slide.title}</h1>
            <p className="max-w-md text-sm text-ink/70 sm:text-base">{slide.subtitle}</p>
            <Link
              href={slide.cta.href}
              className="rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand/30 transition hover:bg-brand-dark"
            >
              {slide.cta.label}
            </Link>
          </div>

          <div className="relative hidden aspect-[4/3] lg:block">
            {slide.image ? (
              <Image src={slide.image} alt="" fill sizes="600px" className="rounded-2xl object-cover" priority />
            ) : (
              placeholderArt.map(({ Icon, className }, i) => (
                <span
                  key={i}
                  className={`absolute flex items-center justify-center rounded-3xl shadow-sm ${className} ${
                    i % 2 ? "animate-float-b" : "animate-float-a"
                  }`}
                >
                  <Icon size={36} strokeWidth={1.5} />
                </span>
              ))
            )}
          </div>
        </div>

        <button
          aria-label="Previous slide"
          onClick={() => setIndex((i) => (i - 1 + heroSlides.length) % heroSlides.length)}
          className="absolute left-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow hover:bg-white sm:flex"
        >
          <ChevronLeft size={18} />
        </button>
        <button
          aria-label="Next slide"
          onClick={() => setIndex((i) => (i + 1) % heroSlides.length)}
          className="absolute right-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow hover:bg-white sm:flex"
        >
          <ChevronRight size={18} />
        </button>

        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
          {heroSlides.map((_, i) => (
            <button
              key={i}
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`h-1.5 rounded-full transition-all ${i === index ? "w-6 bg-brand" : "w-1.5 bg-ink/20"}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
