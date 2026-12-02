'use client';

/**
 * Adapted from 21st.dev Minimalist Spotlight Hero with Kinetic Typography (id: 45143)
 * Enhanced with architectural blueprint grid, GSAP floating 3D showcase frame,
 * Framer Motion word-by-word blur-to-clear kinetic headline, and CMS color bindings.
 */
import React, { useEffect, useMemo, useRef } from 'react';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ArrowRight, ShieldCheck, Clock, Layers, Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { MagneticWrapper } from '@/components/ui/gsap-animations';
import { cn } from '@/lib/utils';

export function SpotlightHero({
  badgeText,
  headingLine1,
  headingHighlight,
  headingColor = '#082117',
  description,
  heroImage,
  imageBadge,
  imageCaption,
  primaryBtnText,
  primaryBtnUrl,
  primaryBtnBg = '#0d5c3a',
  primaryBtnTextColor = '#ffffff',
  secondaryBtnText,
  secondaryBtnUrl,
  secondaryBtnBg = '#ffffff',
  secondaryBtnTextColor = '#0f2b48',
  ratingTitle,
  ratingDesc,
  metrics = [],
  className,
}) {
  const prefersReducedMotion = useReducedMotion();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const showcaseRef = useRef(null);
  const floatingBadgeRef = useRef(null);

  const handleMouseMove = (e) => {
    if (prefersReducedMotion) return;
    const { left, top } = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - left);
    mouseY.set(e.clientY - top);
  };

  const spotlightBackground = useMotionTemplate`radial-gradient(620px circle at ${mouseX}px ${mouseY}px, rgba(16, 185, 129, 0.14), transparent 78%)`;

  const line1Words = useMemo(() => (headingLine1 || '').trim().split(/\s+/).filter(Boolean), [headingLine1]);
  const line2Words = useMemo(() => (headingHighlight || '').trim().split(/\s+/).filter(Boolean), [headingHighlight]);

  // GSAP subtle architectural float & entrance on right visual showcase
  useEffect(() => {
    if (prefersReducedMotion || !showcaseRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        showcaseRef.current,
        { opacity: 0, scale: 0.94, y: 28 },
        { opacity: 1, scale: 1, y: 0, duration: 1.05, ease: 'power3.out', delay: 0.15 }
      );
      if (floatingBadgeRef.current) {
        gsap.to(floatingBadgeRef.current, {
          y: -8,
          duration: 2.8,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }
    });
    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const metricIcons = [Clock, Layers, ShieldCheck];

  return (
    <section
      aria-label="Hero Section"
      onMouseMove={handleMouseMove}
      className={cn(
        'group relative isolate overflow-hidden bg-architectural-grid py-10 sm:py-14 lg:py-16',
        className
      )}
    >
      {/* Top Ambient Architectural Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/3 -z-10 h-[360px] w-[640px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 -z-10 h-[300px] w-[460px] rounded-full bg-blue-600/6 blur-[110px]"
      />

      {/* 21st.dev Mouse-Reactive Ambient Spotlight */}
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: spotlightBackground }}
        />
      )}

      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Kinetic Typography + Actions + Metrics */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
            >
              <Badge variant="emerald" className="mb-4 py-1 px-3.5 shadow-sm backdrop-blur-sm">
                <span className="size-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                <span>{badgeText || 'Star Engineering Corporation • Dhaka, BD'}</span>
              </Badge>
            </motion.div>

            {/* 21st.dev Word-by-Word Kinetic Blur Reveal Headline */}
            <h1
              style={{ color: headingColor }}
              className="sec-heading-balance font-serif text-[clamp(2.4rem,1.45rem+3vw,4.1rem)] font-bold leading-[1.06] tracking-[-0.02em]"
            >
              <span className="block">
                {line1Words.map((word, idx) => (
                  <motion.span
                    key={`l1-${word}-${idx}`}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 18, filter: 'blur(8px)' }
                    }
                    animate={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 1, y: 0, filter: 'blur(0px)' }
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0.15 : 0.5,
                      delay: prefersReducedMotion ? 0 : idx * 0.07,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="mr-[0.24em] inline-block last:mr-0"
                  >
                    {word}
                  </motion.span>
                ))}
              </span>
              <span className="mt-1 block italic">
                {line2Words.map((word, idx) => (
                  <motion.span
                    key={`l2-${word}-${idx}`}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 18, filter: 'blur(8px)' }
                    }
                    animate={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 1, y: 0, filter: 'blur(0px)' }
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0.15 : 0.52,
                      delay: prefersReducedMotion ? 0 : (line1Words.length + idx) * 0.07,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="mr-[0.24em] inline-block bg-gradient-to-r from-[#0d5c3a] via-[#10b981] to-[#1e40af] bg-clip-text text-transparent last:mr-0"
                  >
                    {word}
                  </motion.span>
                ))}
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: prefersReducedMotion ? 0 : 0.32 }}
              className="sec-prose-pretty mt-4 max-w-[54ch] text-base leading-[1.65] text-slate-600 sm:text-[1.06rem]"
            >
              {description}
            </motion.p>

            {/* Primary & Secondary Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: prefersReducedMotion ? 0 : 0.42 }}
              className="mt-7 flex flex-wrap items-center gap-3.5"
            >
              <MagneticWrapper>
                <a
                  href={primaryBtnUrl || '#'}
                  target={primaryBtnUrl?.startsWith('http') ? '_blank' : undefined}
                  rel="noreferrer"
                  style={{
                    backgroundColor: primaryBtnBg,
                    color: primaryBtnTextColor,
                  }}
                  className="group/cta inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full px-7 py-3 text-sm font-bold no-underline shadow-[0_14px_30px_-10px_rgba(13,92,58,0.4)] transition-all hover:brightness-105"
                >
                  <span>{primaryBtnText || 'Instant WhatsApp Inquiry'}</span>
                  <span className="flex size-6 items-center justify-center rounded-full bg-white/15 transition-transform duration-200 group-hover/cta:translate-x-0.5">
                    <ArrowRight className="size-3.5" />
                  </span>
                </a>
              </MagneticWrapper>

              <a
                href={secondaryBtnUrl || '#pillars-section'}
                style={{
                  backgroundColor: secondaryBtnBg,
                  color: secondaryBtnTextColor,
                }}
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-slate-300/90 px-6 py-3 text-sm font-semibold no-underline shadow-sm transition-all hover:border-emerald-600/40 hover:shadow-md"
              >
                {secondaryBtnText || 'Explore 4 Pillars ↓'}
              </a>
            </motion.div>

            {/* 3 Engineering Metric Bento Pills */}
            <motion.div
              initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: prefersReducedMotion ? 0 : 0.52 }}
              className="mt-8 grid max-w-xl grid-cols-1 gap-3 sm:grid-cols-3"
            >
              {metrics.map((m, i) => {
                const IconComp = metricIcons[i % metricIcons.length];
                return (
                  <div
                    key={i}
                    className="group/metric relative overflow-hidden rounded-2xl border border-slate-200/85 bg-white/95 p-3.5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={cn(
                          'font-serif text-xl font-bold leading-none sm:text-2xl',
                          i === 1 ? 'text-[#1e40af]' : 'text-[#0d5c3a]'
                        )}
                      >
                        {m.value}
                      </span>
                      <IconComp className="size-3.5 text-slate-400 transition-colors group-hover/metric:text-emerald-600" />
                    </div>
                    <div className="mt-1 text-xs font-semibold tracking-wide text-slate-500">
                      {m.label}
                    </div>
                  </div>
                );
              })}
            </motion.div>
          </div>

          {/* Right Column: Clean Self-Contained Architectural Showcase Frame */}
          <div className="relative lg:col-span-5" ref={showcaseRef}>
            <div className="relative rounded-[1.75rem] border border-slate-200/90 bg-white p-2.5 shadow-[0_24px_60px_-16px_rgba(8,33,23,0.16)]">
              <div className="relative h-[360px] sm:h-[410px] w-full overflow-hidden rounded-[1.35rem] bg-[#082117]">
                <img
                  src={heroImage}
                  alt={headingLine1 || 'Star Engineering Corporation'}
                  className="block h-full w-full object-cover transition-transform duration-700 ease-out hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04100b]/85 via-[#04100b]/15 to-transparent" />

                {/* Top-Right Blueprint Telemetry Chip */}
                <div className="absolute top-3.5 right-3.5 flex items-center gap-2 rounded-full border border-white/20 bg-[#04100b]/75 px-3 py-1 text-[10.5px] font-mono font-semibold uppercase tracking-wider text-emerald-300 backdrop-blur-md">
                  <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>{imageBadge || 'BNBC 2020 • ISO 14644'}</span>
                </div>

                {/* Clean Docked Glassmorphism Rating & Discipline Strip */}
                <div
                  ref={floatingBadgeRef}
                  className="absolute inset-x-3.5 bottom-3.5 rounded-2xl border border-white/20 bg-white/95 p-3.5 shadow-lg backdrop-blur-xl"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-0.5" aria-label="5 out of 5 stars">
                        {[0, 1, 2, 3, 4].map((starIdx) => (
                          <Star key={starIdx} className="size-3.5 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                      <span className="text-xs font-extrabold text-slate-900">
                        {ratingTitle || '5.0 Rated Partner'}
                      </span>
                    </div>
                    <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-[#0d5c3a]">
                      {imageCaption || 'Turnkey Civil • MEP • Glazing'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 m-0">{ratingDesc}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
