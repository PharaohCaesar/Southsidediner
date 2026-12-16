'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { SITE } from '@/lib/site';

// The original Southside film from the old site (sandwich board out front, the griddle, plates
// going out), as a silent looping background. Trimmed to end before the white logo card so the
// headline never sits on white. Pauses for reduced motion; a pause button is always there
// (moving content longer than five seconds needs one).

export function VideoHero() {
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) v.pause();
    const sync = () => setPaused(v.paused);
    v.addEventListener('play', sync);
    v.addEventListener('pause', sync);
    sync();
    return () => {
      v.removeEventListener('play', sync);
      v.removeEventListener('pause', sync);
    };
  }, []);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) void v.play();
    else v.pause();
  };

  return (
    <section className="relative bg-ink text-white" aria-label="Southside Diner">
      <div
        data-hero-video
        className="relative aspect-video w-full overflow-hidden sm:aspect-auto sm:h-[calc(100svh-70px)] sm:max-h-[880px] sm:min-h-[540px]"
      >
        <video
          ref={video}
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/video/hero-poster.jpg"
          aria-hidden
          tabIndex={-1}
        >
          <source src="/video/hero.mp4" type="video/mp4" />
          <source src="/video/hero.webm" type="video/webm" />
        </video>
        {/* warm vignette: on phones it only blends the film into the copy below; from sm up the copy sits on it */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(22,18,15,.9)_0%,transparent_25%)] sm:bg-[linear-gradient(to_top,rgba(22,18,15,.92)_0%,rgba(22,18,15,.45)_42%,rgba(22,18,15,.1)_75%)]" />
        <button
          type="button"
          onClick={toggle}
          aria-label={paused ? 'Play the background video' : 'Pause the background video'}
          className="absolute right-3 top-3 z-[1] grid h-10 w-10 place-items-center rounded-full bg-black/45 text-white/85 backdrop-blur transition hover:bg-black/70 hover:text-white sm:right-6 sm:top-6"
        >
          {paused ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M7 4.5v15l13-7.5z" /></svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>
          )}
        </button>
      </div>

      {/* copy: below the film on phones so it stays visible, overlaid on it from sm up */}
      <div className="relative px-4 pb-8 pt-1 sm:pointer-events-none sm:absolute sm:inset-x-0 sm:bottom-0 sm:px-8 sm:pb-12 sm:pt-0 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <p className="font-script text-2xl text-mustard sm:text-3xl">Family owned in Parma since {SITE.since}</p>
          <h1 className="mt-1 font-display text-[12vw] leading-[.9] uppercase tracking-[.02em] sm:text-7xl lg:text-8xl">
            <span className="neon" style={{ ['--neon-color' as string]: 'var(--neon-blue)' }}>
              Rise and shine,
            </span>
            <br />
            <span className="text-cream">Parma.</span>
          </h1>
          <p className="mt-3 max-w-xl text-base text-white/80 sm:text-lg">
            Breakfast and lunch made from scratch every morning.{' '}
            <span className="whitespace-nowrap">{SITE.hoursSummary}.</span>
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3 sm:pointer-events-auto">
            <a
              href={SITE.akeltOrigin}
              data-akelt-order="/"
              data-bell
              className="group inline-flex min-h-[54px] items-center gap-2.5 rounded-full bg-cherry pl-5 pr-6 font-display text-xl uppercase tracking-[.12em] text-white shadow-[0_0_0_2px_rgba(255,255,255,.15),0_0_24px_rgba(200,16,46,.75)] transition hover:-translate-y-0.5 hover:bg-[#e01636] hover:shadow-[0_0_0_2px_rgba(255,255,255,.25),0_0_36px_rgba(255,47,109,.9)] sm:min-h-[58px] sm:text-[22px]"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition group-hover:-rotate-12" aria-hidden>
                <path d="M4 18h16M5 18a7 7 0 0 1 14 0M12 8V6M10 6h4" />
              </svg>
              Order online
            </a>
            <Link
              href="/menu"
              className="inline-flex min-h-[54px] items-center rounded-full border border-white/30 px-5 text-sm font-semibold text-white/90 backdrop-blur transition hover:border-mustard hover:text-mustard sm:min-h-[58px]"
            >
              See the menu
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
