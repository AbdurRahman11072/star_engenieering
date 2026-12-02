'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Pause, Play, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * 1. Scroll Progress Bar
 * Uses native CSS `animation-timeline: scroll(root block)` (defined in globals.css)
 * with a lightweight JS scroll listener fallback only when native support is absent.
 */
export function ScrollProgressBar() {
  const barRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !barRef.current) return;
    const prefersReduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduce) return;

    if (!CSS.supports('animation-timeline', 'scroll()')) {
      const update = () => {
        if (!barRef.current) return;
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const pct = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
        barRef.current.style.transform = `scaleX(${pct})`;
      };
      update();
      window.addEventListener('scroll', update, { passive: true });
      return () => window.removeEventListener('scroll', update);
    }
  }, []);

  return (
    <div
      id="sec-scroll-progress"
      ref={barRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[1200] h-[3px] w-full origin-left scale-x-0 bg-gradient-to-r from-[#0d5c3a] via-[#10b981] to-[#1e40af]"
    />
  );
}

/**
 * 2. GSAP ScrollTrigger Staggered Section Reveal
 */
export function GsapSectionReveal({ children, className, staggerSelector = '.gsap-reveal-item' }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !containerRef.current) return;
    const prefersReduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduce) return;

    const ctx = gsap.context(() => {
      const items = containerRef.current.querySelectorAll(staggerSelector);
      if (items.length > 0) {
        gsap.fromTo(
          items,
          { opacity: 0, y: 32 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: containerRef.current,
              start: 'top 84%',
              once: true,
            },
          }
        );
      } else {
        gsap.fromTo(
          containerRef.current,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: containerRef.current,
              start: 'top 85%',
              once: true,
            },
          }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, [staggerSelector]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}

/**
 * 3. GSAP ScrollTrigger Scrubbed 4-Phase Process Timeline
 * Draws a live glowing emerald laser beam as the user scrolls through the 4 engineering phases.
 */
export function GsapProcessTimeline({ steps = [], headingColor = '#082117' }) {
  const wrapRef = useRef(null);
  const lineFillRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !wrapRef.current || !lineFillRef.current) return;
    const prefersReduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduce) {
      gsap.set(lineFillRef.current, { scaleY: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        lineFillRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: wrapRef.current,
            start: 'top 72%',
            end: 'bottom 68%',
            scrub: 0.5,
          },
        }
      );

      const cards = wrapRef.current.querySelectorAll('.sec-gsap-phase-card');
      cards.forEach((card, idx) => {
        gsap.fromTo(
          card,
          { opacity: 0, x: idx % 2 === 0 ? -28 : 28 },
          {
            opacity: 1,
            x: 0,
            duration: 0.7,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 85%',
              once: true,
            },
          }
        );
      });
    }, wrapRef);

    return () => ctx.revert();
  }, [steps.length]);

  return (
    <div ref={wrapRef} className="relative mx-auto max-w-5xl py-4">
      {/* Center / Left Vertical Laser Spine */}
      <div
        aria-hidden="true"
        className="absolute top-6 bottom-6 left-6 w-[2px] bg-slate-200 md:left-1/2 md:-translate-x-1/2"
      >
        <div
          ref={lineFillRef}
          className="h-full w-full origin-top scale-y-0 bg-gradient-to-b from-[#0d5c3a] via-[#10b981] to-[#1e40af] shadow-[0_0_12px_#10b981]"
        />
      </div>

      <div className="space-y-10 md:space-y-12">
        {steps.map((step, i) => {
          const isEven = i % 2 === 0;
          return (
            <div
              key={i}
              className={cn(
                'relative flex flex-col pl-16 md:pl-0 md:flex-row md:items-center',
                isEven ? 'md:justify-start' : 'md:justify-end'
              )}
            >
              {/* Center Node */}
              <div
                style={{ backgroundColor: step.color || '#0d5c3a' }}
                className="absolute top-6 left-0 z-10 flex size-12 items-center justify-center rounded-2xl font-serif text-xl font-bold text-white shadow-lg ring-4 ring-white md:left-1/2 md:-translate-x-1/2"
              >
                0{i + 1}
              </div>

              {/* Phase Card */}
              <div
                className={cn(
                  'sec-gsap-phase-card w-full md:w-[calc(50%-2.75rem)] rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-[0_14px_38px_-12px_rgba(15,43,72,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-emerald-500/50 hover:shadow-[0_24px_48px_-12px_rgba(13,92,58,0.16)]'
                )}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono text-xs font-bold uppercase tracking-widest text-slate-400">
                    Phase 0{i + 1}
                  </span>
                  <span className="text-xs font-semibold text-slate-400">{step.meta}</span>
                </div>
                <h3
                  style={{ color: headingColor }}
                  className="font-serif text-2xl font-bold leading-snug tracking-tight"
                >
                  {step.title}
                </h3>
                <p className="mt-2.5 text-[0.95rem] leading-relaxed text-slate-600">{step.desc}</p>

                <div className="mt-5 border-t border-dashed border-slate-200 pt-4">
                  <span className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] px-3.5 py-1.5 text-xs font-bold text-slate-800">
                    <CheckCircle2 className="size-3.5 text-emerald-600" />
                    <span>{step.pill}</span>
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * 4. Framer Motion Spring Magnetic CTA Wrapper
 */
export function MagneticWrapper({ children, className, strength = 0.22 }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 20, mass: 0.5 });
  const springY = useSpring(y, { stiffness: 260, damping: 20, mass: 0.5 });

  const handleMove = (e) => {
    if (reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    x.set((e.clientX - centerX) * strength);
    y.set((e.clientY - centerY) * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x: springX, y: springY }}
      className={cn('inline-block', className)}
    >
      {children}
    </motion.div>
  );
}

/**
 * 5. Accessible Architectural Capabilities Ticker
 * Includes an explicit Pause/Play button without aria-pressed (per modern-web-guidance WCAG 2.2.2).
 */
export function EngineeringTicker({ items = [] }) {
  const [paused, setPaused] = useState(false);

  const defaultItems =
    items.length > 0
      ? items
      : [
          'BNBC 2020 Seismic Structural Framing',
          'ISO 14644-1 Pharmaceutical Cleanrooms',
          'Central VRF / VRV & Chiller Plants',
          'PUF / PIR Sub-Zero Cold Chain Envelopes',
          'Unitized Curtain Walls & Spider Glazing',
          'BUET Certified Concrete & Rebar QA',
          '24–48h Transparent Engineering BOQ',
        ];

  return (
    <div className="relative border-y border-emerald-900/10 bg-[#071d14] py-2.5 text-emerald-100 overflow-hidden">
      <div className="mx-auto flex max-w-[1440px] items-center gap-4 px-4">
        <div className="relative flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
          <div className="sec-marquee-track gap-10" data-paused={paused ? 'true' : 'false'}>
            {[...defaultItems, ...defaultItems].map((label, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-3 whitespace-nowrap text-xs font-bold uppercase tracking-[0.14em] text-emerald-200/90"
              >
                <span className="size-1.5 rounded-full bg-emerald-400" />
                <span>{label}</span>
              </span>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? 'Play capabilities ticker' : 'Pause capabilities ticker'}
          title={paused ? 'Play ticker' : 'Pause ticker'}
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-emerald-200 transition-colors hover:bg-white/15 hover:text-white cursor-pointer"
        >
          {paused ? <Play className="size-3" /> : <Pause className="size-3" />}
        </button>
      </div>
    </div>
  );
}
