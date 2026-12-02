'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Building2,
  Landmark,
  Factory,
  Stethoscope,
  Snowflake,
  Compass,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Star,
  PhoneCall,
  MapPin,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@/components/ui/accordion';
import { SpotlightHero } from '@/components/ui/spotlight-hero';
import { BentoGrid, BentoCard } from '@/components/ui/bento-grid';
import {
  GsapSectionReveal,
  GsapProcessTimeline,
  MagneticWrapper,
  EngineeringTicker,
} from '@/components/ui/gsap-animations';
import { submitInquiryAction } from '@/actions/inquiry.actions';
import { cn } from '@/lib/utils';

function resolveImg(val, fallback) {
  if (!val) return fallback;
  if (typeof val === 'string') return val;
  return val.url || fallback;
}

/**
 * 1. HERO SECTION — 21st.dev Spotlight Hero + Kinetic Blur Typography + Capabilities Ticker
 */
export function HeroWidget({ settings = {} }) {
  const s = settings;
  const imgUrl = resolveImg(s.hero_image, '/uploads/2026/06/construction-team-1024x576-1.jpg');
  const btnBg = s.style_btn1_bg || s.primary_btn_bg || '#0d5c3a';
  const btnTxt = s.style_btn1_color || s.primary_btn_text_color || '#ffffff';
  const secBg = s.style_btn2_bg || s.secondary_btn_bg || '#ffffff';
  const secTxt = s.style_btn2_color || s.secondary_btn_text_color || '#0f2b48';
  const hColor = s.heading_color || '#082117';

  const metrics = [
    { value: s.metric1_val || '24–48h', label: s.metric1_lbl || 'Quote Turnaround' },
    { value: s.metric2_val || '3-Tier', label: s.metric2_lbl || 'Milestone Contract' },
    { value: s.metric3_val || '100%', label: s.metric3_lbl || 'BNBC Code Safety' },
  ];

  const tickerItems = s.ticker_items
    ? String(s.ticker_items)
        .split(/[|\n]+/)
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  return (
    <>
      <SpotlightHero
        badgeText={s.badge_text}
        headingLine1={s.heading_line1}
        headingHighlight={s.heading_highlight}
        headingColor={hColor}
        description={s.description}
        heroImage={imgUrl}
        imageBadge={s.image_badge}
        imageCaption={s.image_caption}
        primaryBtnText={s.primary_btn_text}
        primaryBtnUrl={s.primary_btn_url}
        primaryBtnBg={btnBg}
        primaryBtnTextColor={btnTxt}
        secondaryBtnText={s.secondary_btn_text}
        secondaryBtnUrl={s.secondary_btn_url}
        secondaryBtnBg={secBg}
        secondaryBtnTextColor={secTxt}
        ratingTitle={s.rating_title}
        ratingDesc={s.rating_desc}
        metrics={metrics}
      />
      <EngineeringTicker items={tickerItems} />
    </>
  );
}

/**
 * 2. FOUR PILLARS SECTION — Redesigned Architectural Subgrid Spotlight Cards
 * Responsive Grid: 1 column (< md), 2 columns on medium devices (md), 4 columns on large devices (lg)
 */
const PILLAR_ICONS = [Building2, Stethoscope, Snowflake, Landmark];

function PillarSpotlightCard({
  num,
  title,
  desc,
  img,
  division,
  sublabel,
  checks = [],
  btnText,
  btnUrl,
  waText,
  waUrl,
  accentColor = '#0d5c3a',
  primaryTextColor = '#ffffff',
  secBg = '#ffffff',
  secTextColor = '#0d5c3a',
  headingColor = '#082117',
  IconComp = Building2,
  spotlightRgb = 'rgba(16, 185, 129, 0.5)',
}) {
  const reduce = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [spotPos, setSpotPos] = useState({ x: -300, y: -300 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpotPos({
      x: e.clientX - rect.left - 150,
      y: e.clientY - rect.top - 150,
    });
  };

  return (
    <motion.article
      variants={{
        hidden: { opacity: 0, y: reduce ? 0 : 22 },
        show: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
        },
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group/pillar sec-pillars-subgrid-card relative isolate rounded-[1.75rem] border border-slate-200/90 bg-white text-slate-900 shadow-[0_14px_38px_-12px_rgba(15,43,72,0.08)] transition-all duration-300 hover:-translate-y-1.5 hover:border-emerald-500/45 hover:shadow-[0_26px_56px_-14px_rgba(13,92,58,0.18)]"
    >
      {/* Top Color-Coded Architectural Accent Line */}
      <span
        aria-hidden="true"
        style={{ backgroundColor: accentColor }}
        className="pointer-events-none absolute inset-x-6 top-0 z-20 h-[3px] rounded-b-full opacity-85 transition-all duration-300 group-hover/pillar:inset-x-0 group-hover/pillar:opacity-100"
      />

      {/* 21st.dev Cursor-Tracking Ambient Surface Spotlight */}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0 -z-10 transition-opacity duration-300',
          hovered ? 'opacity-20' : 'opacity-0'
        )}
      >
        <span
          style={{
            transform: `translate3d(${spotPos.x}px, ${spotPos.y}px, 0)`,
            width: 300,
            height: 300,
            background: `radial-gradient(circle closest-side, ${spotlightRgb}, transparent)`,
          }}
          className="absolute top-0 left-0 rounded-full"
        />
      </span>

      {/* Region 1: Compact Panoramic Architectural Media */}
      <div className="p-2 pb-0">
        <div className="relative h-32 sm:h-[136px] w-full overflow-hidden rounded-[1.15rem] bg-[#082117]">
          <img
            src={img}
            alt={title}
            className="block h-full w-full object-cover transition-transform duration-700 ease-out group-hover/pillar:scale-105"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04100b]/90 via-[#04100b]/20 to-transparent" />

          {/* Top Badges Row */}
          <div className="absolute top-2.5 right-2.5 left-2.5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#04100b]/75 px-2.5 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wider text-white backdrop-blur-md">
              <span
                style={{ backgroundColor: accentColor }}
                className="inline-flex size-3.5 items-center justify-center rounded-full font-mono text-[8.5px] font-bold text-white"
              >
                {num}
              </span>
              <span>{division}</span>
            </span>

            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-white/25 bg-white/15 text-white backdrop-blur-md transition-transform duration-300 group-hover/pillar:scale-110">
              <IconComp className="size-3.5" />
            </span>
          </div>

          {/* Bottom Telemetry Sub-Label */}
          <div className="absolute right-3 bottom-2 left-3 flex items-center gap-1.5 truncate text-[10.5px] font-semibold text-emerald-200">
            <span className="size-1.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
            <span className="truncate">{sublabel}</span>
          </div>
        </div>
      </div>

      {/* Region 2: Compact Card Header */}
      <header className="px-4 pt-2.5 pb-1">
        <h3
          style={{ color: headingColor }}
          className="font-serif text-[1.22rem] xl:text-[1.28rem] font-bold leading-[1.16] tracking-tight m-0"
        >
          {title}
        </h3>
      </header>

      {/* Region 3: Compact Card Content (2-Line Clamped Desc + 2x2 Spec Chips) */}
      <div className="flex flex-col justify-between px-4 pb-2.5">
        <p className="sec-clamp-2 text-[0.8rem] leading-[1.45] text-slate-600 m-0">{desc}</p>

        <ul className="mt-2.5 grid grid-cols-2 gap-1.5 list-none p-0 m-0">
          {checks.map((cval, ci) => (
            <li
              key={ci}
              title={cval}
              className="flex min-w-0 items-center gap-1.5 rounded-lg border border-slate-200/75 bg-slate-50/90 px-2 py-1 text-[10.5px] font-semibold text-slate-700 transition-colors group-hover/pillar:border-slate-200 group-hover/pillar:bg-slate-50"
            >
              <span
                style={{ backgroundColor: `${accentColor}18`, color: accentColor }}
                className="flex size-3.5 shrink-0 items-center justify-center rounded-full"
              >
                <Check className="size-2.5 stroke-[2.75]" />
              </span>
              <span className="truncate">{cval}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Region 4: Side-by-Side Equal-Width Action Footer */}
      <footer className="mt-auto grid grid-cols-2 items-stretch gap-1.5 border-t border-dashed border-slate-200/90 bg-slate-50/55 px-2.5 py-2.5">
        <Link
          href={btnUrl}
          title={btnText}
          style={{ backgroundColor: accentColor, color: primaryTextColor }}
          className="group/pbtn inline-flex min-h-8 w-full min-w-0 items-center justify-center gap-1 rounded-lg px-1.5 sm:px-2 py-1.5 text-center text-[10.5px] xl:text-[11px] font-bold leading-tight no-underline shadow-sm transition-all hover:brightness-110 hover:shadow"
        >
          <span className="truncate">{btnText}</span>
          <ArrowUpRight className="size-3 shrink-0 opacity-90 transition-transform duration-200 group-hover/pbtn:translate-x-0.5" />
        </Link>

        <a
          href={waUrl}
          target="_blank"
          rel="noreferrer"
          title={waText}
          style={{ backgroundColor: secBg, color: secTextColor }}
          className="inline-flex min-h-8 w-full min-w-0 items-center justify-center gap-1 rounded-lg border border-slate-200/90 px-1.5 sm:px-2 py-1.5 text-center text-[10.5px] xl:text-[11px] font-semibold leading-tight no-underline transition-colors hover:border-emerald-500/45 hover:bg-white"
        >
          <MessageSquare className="size-3 shrink-0 opacity-80" />
          <span className="truncate">{waText}</span>
        </a>
      </footer>
    </motion.article>
  );
}

export function PillarsWidget({ settings = {} }) {
  const s = settings;
  const hCol = s.style_heading_color || '#082117';
  const globalPBg = s.style_primary_btn_bg || s.all_primary_btn_bg || '';
  const globalPCol = s.style_primary_btn_color || s.all_primary_btn_color || '#ffffff';
  const globalSBg = s.style_sec_btn_bg || s.all_sec_btn_bg || '#ffffff';
  const globalSCol = s.style_sec_btn_color || s.all_sec_btn_color || '';

  return (
    <section id="pillars-section" className="py-12 sm:py-14">
      <div className="mx-auto max-w-[1420px] px-5 sm:px-8">
        <GsapSectionReveal className="mx-auto mb-8 max-w-3xl text-center">
          <Badge variant="emerald" className="mb-2.5">
            {s.section_badge || 'Full-Stack Capabilities'}
          </Badge>
          <h2
            style={{ color: hCol }}
            className="sec-heading-balance font-serif text-[clamp(2rem,1.4rem+2.2vw,3rem)] font-bold leading-[1.1] tracking-tight"
          >
            {s.section_title || 'The Four Pillars of Star Engineering'}
          </h2>
          <p className="sec-prose-pretty mt-2 text-sm leading-[1.6] text-slate-600 sm:text-[0.96rem]">
            {s.section_subtitle}
          </p>
        </GsapSectionReveal>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.12 }}
          variants={{ show: { transition: { staggerChildren: 0.08 } } }}
          className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 xl:gap-5"
        >
          {[1, 2, 3, 4].map((idx) => {
            const num = `0${idx}`;
            const title = s[`p${idx}_title`] || '';
            const desc = s[`p${idx}_desc`] || '';
            const img = resolveImg(s[`p${idx}_image`], '/uploads/2026/06/afg.jpeg');
            const division = s[`p${idx}_division`] || '';
            const sublabel = s[`p${idx}_sublabel`] || '';
            const btnText = s[`p${idx}_btn_text`] || 'Explore Scope';
            const btnUrl = s[`p${idx}_btn_url`] || '/services';
            const waText = s[`p${idx}_wa_text`] || 'WhatsApp Estimate';
            const waUrl = s[`p${idx}_wa_url`] || '#';
            const c = globalPBg || s[`p${idx}_btn_color`] || '#0d5c3a';
            const sCol = globalSCol || c;
            const checks = [1, 2, 3, 4].map((ci) => s[`p${idx}_c${ci}`]).filter(Boolean);
            const IconComp = PILLAR_ICONS[(idx - 1) % PILLAR_ICONS.length];

            return (
              <PillarSpotlightCard
                key={idx}
                num={num}
                title={title}
                desc={desc}
                img={img}
                division={division}
                sublabel={sublabel}
                checks={checks}
                btnText={btnText}
                btnUrl={btnUrl}
                waText={waText}
                waUrl={waUrl}
                accentColor={c}
                primaryTextColor={globalPCol}
                secBg={globalSBg}
                secTextColor={sCol}
                headingColor={hCol}
                IconComp={IconComp}
                spotlightRgb={
                  idx % 2 === 0 ? 'rgba(30, 64, 175, 0.45)' : 'rgba(16, 185, 129, 0.5)'
                }
              />
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

/**
 * 3. 4-PHASE DELIVERY MODEL — GSAP ScrollTrigger Scrubbed Laser Timeline
 */
export function DeliveryWidget({ settings = {} }) {
  const s = settings;
  const hCol = s.style_heading_color || '#082117';

  const steps = [1, 2, 3, 4].map((i) => ({
    title: s[`s${i}_title`] || '',
    desc: s[`s${i}_desc`] || '',
    pill: s[`s${i}_pill`] || '',
    meta: s[`s${i}_meta`] || '',
    color: s.style_badge_bg || s[`s${i}_color`] || '#0d5c3a',
  }));

  return (
    <section className="relative border-y border-slate-200/80 bg-gradient-to-b from-white via-emerald-50/30 to-slate-50/70 py-16 sm:py-24">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
        <GsapSectionReveal className="mx-auto mb-14 max-w-3xl text-center">
          <Badge variant="emerald" className="mb-4">
            {s.section_badge || 'Accountability by Design'}
          </Badge>
          <h2
            style={{ color: hCol }}
            className="font-serif text-[clamp(2.35rem,4.3vw,3.6rem)] font-bold leading-[1.1] tracking-tight"
          >
            {s.section_title || 'How Star Engineering Delivers'}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg">
            {s.section_subtitle}
          </p>
        </GsapSectionReveal>

        <GsapProcessTimeline steps={steps} headingColor={hCol} />
      </div>
    </section>
  );
}

/**
 * 4. FEATURED PROJECTS — 21st.dev Spotlight Cards + shadcn Badges
 */
export function ProjectsWidget({ settings = {} }) {
  const s = settings;
  const btnBg = s.style_btn_bg || s.all_btn_bg || '#ffffff';
  const btnCol = s.style_btn_color || s.all_btn_color || '#0f2b48';
  const linkCol = s.style_link_color || s.card_link_color || '#0d5c3a';
  const hCol = s.style_heading_color || '#082117';

  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
          <div className="max-w-2xl">
            <Badge variant="emerald" className="mb-2.5">
              {s.section_badge || 'Proven Track Record'}
            </Badge>
            <h2
              style={{ color: hCol }}
              className="sec-heading-balance font-serif text-[clamp(2rem,1.4rem+2.2vw,3rem)] font-bold leading-[1.1] tracking-tight"
            >
              {s.section_title || 'Featured Project Showcase'}
            </h2>
            <p className="sec-prose-pretty mt-2 text-sm leading-[1.6] text-slate-600 sm:text-[0.96rem]">
              {s.section_subtitle}
            </p>
          </div>

          <Link
            href={s.all_btn_url || '/projects'}
            style={{ backgroundColor: btnBg, color: btnCol }}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-300 px-5 py-2.5 text-xs sm:text-sm font-bold no-underline shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-600/40 hover:shadow-md"
          >
            <span>{s.all_btn_text || 'View All Projects'}</span>
            <ArrowUpRight className="size-4" />
          </Link>
        </div>

        <BentoGrid columns={3} className="gap-5">
          {[1, 2, 3].map((i) => {
            const img = resolveImg(s[`pr${i}_image`], '/uploads/2026/06/assdd.jpeg');
            const bg = s[`pr${i}_badge_bg`] || '#0d5c3a';

            return (
              <BentoCard
                key={i}
                className="p-0 overflow-hidden"
                visual={
                  <div className="relative h-48 w-full overflow-hidden bg-[#0f2b48] -mb-2 rounded-none">
                    <img
                      src={img}
                      alt={s[`pr${i}_title`]}
                      className="block h-full w-full object-cover transition-transform duration-700 ease-out group-hover/bento:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04100b]/80 via-transparent to-transparent" />
                    <span
                      style={{ backgroundColor: bg }}
                      className="absolute top-3 left-3.5 rounded-full px-3 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-white shadow-sm"
                    >
                      {s[`pr${i}_cat`]}
                    </span>
                    <span className="absolute bottom-3 left-3.5 flex items-center gap-1.5 text-xs font-semibold text-white">
                      <MapPin className="size-3.5 text-emerald-400" />
                      <span>{s[`pr${i}_loc`]}</span>
                    </span>
                  </div>
                }
                title={
                  <div className="px-5 pt-2">
                    <span style={{ color: hCol }} className="font-serif text-[1.35rem] font-bold">
                      {s[`pr${i}_title`]}
                    </span>
                  </div>
                }
                description={
                  <div className="px-5">
                    <p className="sec-prose-pretty text-[0.86rem] leading-[1.55] text-slate-600">
                      {s[`pr${i}_desc`]}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {[1, 2, 3].map((ti) => {
                        const tv = s[`pr${i}_t${ti}`];
                        if (!tv) return null;
                        return (
                          <span
                            key={ti}
                            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700"
                          >
                            {tv}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                }
                footer={
                  <div className="px-5 pb-4">
                    <Link
                      href={s.card_link_url || '/projects'}
                      style={{ color: linkCol }}
                      className="inline-flex w-full items-center justify-between text-xs sm:text-sm font-bold no-underline"
                    >
                      <span>{s.card_link_text || 'View Project Details'}</span>
                      <ArrowUpRight className="size-4 transition-transform group-hover/bento:translate-x-0.5 group-hover/bento:-translate-y-0.5" />
                    </Link>
                  </div>
                }
              />
            );
          })}
        </BentoGrid>
      </div>
    </section>
  );
}

/**
 * 5. SECTORS WE SERVE — Dark Obsidian 21st.dev Bento Grid
 */
const SECTOR_ICONS = [Building2, Landmark, Factory, Stethoscope, Snowflake, Compass];

export function IndustriesWidget({ settings = {} }) {
  const s = settings;
  const bg = s.style_bg_color || s.bg_color || '#082117';
  const ac = s.style_accent_color || s.accent_color || '#6ee7b7';
  const hc = s.style_heading_color || '#ffffff';

  return (
    <section className="py-6 sm:py-10">
      <div className="mx-auto max-w-[1380px] px-4 sm:px-8">
        <div
          style={{
            background: `linear-gradient(135deg, ${bg} 0%, #0a2e21 55%, #0f2b48 100%)`,
          }}
          className="relative overflow-hidden rounded-[2rem] px-6 py-11 sm:px-10 sm:py-14 shadow-[0_24px_60px_-18px_rgba(4,16,11,0.4)] bg-architectural-grid-dark"
        >
          <div className="mx-auto mb-9 max-w-3xl text-center">
            <Badge variant="dark" className="mb-2.5" style={{ color: ac }}>
              {s.section_badge || 'Sectors We Serve'}
            </Badge>
            <h2
              style={{ color: hc }}
              className="sec-heading-balance font-serif text-[clamp(1.95rem,1.35rem+2.1vw,2.9rem)] font-bold leading-[1.12] tracking-tight"
            >
              {s.section_title || 'One Engineering Partner. Every Built Environment.'}
            </h2>
            <p className="sec-prose-pretty mt-2 text-sm leading-[1.6] text-slate-300 sm:text-[0.96rem]">
              {s.section_subtitle}
            </p>
          </div>

          <BentoGrid columns={3} className="gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => {
              const IconComp = SECTOR_ICONS[(i - 1) % SECTOR_ICONS.length];
              return (
                <BentoCard
                  key={i}
                  dark
                  spotlightColor="rgba(110, 231, 183, 0.45)"
                  icon={<IconComp className="size-5" style={{ color: ac }} />}
                  badge={
                    <span className="font-mono text-[11px] font-semibold text-emerald-300/70">
                      0{i}
                    </span>
                  }
                  title={s[`ind${i}_title`]}
                  description={s[`ind${i}_desc`]}
                />
              );
            })}
          </BentoGrid>
        </div>
      </div>
    </section>
  );
}

/**
 * 6. CLIENT VOICES — Accessible 21st.dev Testimonial Carousel with Framer Motion & Pause/Play Control
 */
export function ReviewsWidget({ settings = {} }) {
  const s = settings;
  const reduce = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const bc = s.style_btn_bg || s.btn_color || '#0d5c3a';
  const btxt = s.style_btn_color || '#ffffff';
  const hc = s.style_heading_color || '#082117';

  const reviews = [1, 2, 3, 4, 5].map((i) => ({
    name: s[`rv${i}_name`] || 'Verified Client',
    role: s[`rv${i}_role`] || 'Project Partner',
    headline: s[`rv${i}_headline`] || '',
    quote: s[`rv${i}_quote`] || '',
    avatar: resolveImg(
      s[`rv${i}_avatar`],
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=180&q=80'
    ),
  }));

  useEffect(() => {
    if (paused || reduce) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % reviews.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [paused, reduce, reviews.length]);

  const current = reviews[activeIdx] || reviews[0];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Client Testimonials"
      className="py-12 sm:py-16 overflow-hidden"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        <div className="mx-auto mb-9 max-w-2xl text-center">
          <Badge variant="amber" className="mb-2.5">
            {s.section_badge || 'Client Voices'}
          </Badge>
          <h2
            style={{ color: hc }}
            className="sec-heading-balance font-serif text-[clamp(2rem,1.4rem+2.2vw,3rem)] font-bold leading-[1.1] tracking-tight"
          >
            {s.section_title || 'Our Happy Customers'}
          </h2>
          <p className="sec-prose-pretty mt-2 text-sm text-slate-600 sm:text-[0.96rem]">
            {s.section_subtitle}
          </p>
        </div>

        {/* Main Spotlight Quote Card */}
        <Card className="relative mx-auto max-w-4xl overflow-hidden border-slate-200/90 bg-white p-6 sm:p-9 shadow-[0_18px_48px_-16px_rgba(8,33,23,0.1)]">
          <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
            {/* Avatar & Credentials */}
            <div className="flex flex-col items-center text-center md:col-span-4 md:border-r md:border-slate-100 md:pr-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`av-${activeIdx}`}
                  initial={{ opacity: 0, scale: reduce ? 1 : 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: reduce ? 1 : 0.92 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col items-center"
                >
                  <img
                    src={current.avatar}
                    alt={current.name}
                    className="size-16 rounded-2xl object-cover shadow-md ring-4 ring-emerald-500/15"
                  />
                  <div className="mt-3 text-base font-bold text-slate-900">{current.name}</div>
                  <div className="mt-0.5 text-xs font-semibold text-slate-500">{current.role}</div>
                  <div className="mt-2.5 flex items-center gap-1" aria-label="5 out of 5 stars">
                    {[0, 1, 2, 3, 4].map((st) => (
                      <Star key={st} className="size-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Quote Content */}
            <div className="md:col-span-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`qt-${activeIdx}`}
                  initial={{ opacity: 0, y: reduce ? 0 : 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: reduce ? 0 : -14 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h3 style={{ color: bc }} className="font-serif text-xl font-bold sm:text-2xl">
                    &ldquo;{current.headline}&rdquo;
                  </h3>
                  <p className="sec-prose-pretty mt-3 text-[0.95rem] leading-[1.65] text-slate-600 sm:text-base">
                    {current.quote}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Controls + Avatar Selector Bar + WCAG Pause/Play */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
            <div className="flex items-center gap-2">
              {reviews.map((rv, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`Show review by ${rv.name}`}
                  style={{
                    width: idx === activeIdx ? '30px' : '9px',
                    backgroundColor: idx === activeIdx ? bc : '#cbd5e1',
                  }}
                  className="h-2 rounded-full border-0 transition-all duration-300 cursor-pointer"
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? 'Play testimonial rotation' : 'Pause testimonial rotation'}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 cursor-pointer"
              >
                {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
                <span>{paused ? 'Play' : 'Pause'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveIdx((activeIdx - 1 + reviews.length) % reviews.length)}
                aria-label="Previous testimonial"
                className="inline-flex size-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 transition-colors hover:bg-slate-50 cursor-pointer"
              >
                <ChevronLeft className="size-4" />
              </button>

              <button
                type="button"
                onClick={() => setActiveIdx((activeIdx + 1) % reviews.length)}
                aria-label="Next testimonial"
                style={{ backgroundColor: bc, color: btxt }}
                className="inline-flex size-9 items-center justify-center rounded-full border-0 shadow-sm transition-transform hover:scale-105 cursor-pointer"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
}

/**
 * 7. INTERACTIVE PROJECT SCOPE ESTIMATOR — shadcn Card + Framer Motion layoutId Pills
 */
export function EstimatorWidget({ settings = {} }) {
  const s = settings;
  const disciplines = [
    s.d1_text || 'Civil & High-Rise RCC',
    s.d2_text || 'Total HVAC & Cleanroom',
    s.d3_text || 'Sandwich Panels & Cold Room',
    s.d4_text || 'Thai Aluminium & Glass',
  ];
  const sectors = [
    s.s1_text || 'Commercial High-Rise / Plaza',
    s.s2_text || 'Industrial Factory / Shed',
    s.s3_text || 'Pharma Cleanroom / Lab',
    s.s4_text || 'Residential Condominium',
  ];

  const [selectedDisc, setSelectedDisc] = useState(0);
  const [selectedSec, setSelectedSec] = useState(0);

  const bc = s.style_btn_bg || s.btn_color || '#0d5c3a';
  const btxt = s.style_btn_color || s.btn_text_color || '#ffffff';
  const hc = s.style_heading_color || '#082117';
  const phone = s.whatsapp_phone || '+8801406080220';

  const currentDisc = disciplines[selectedDisc] || disciplines[0];
  const currentSec = sectors[selectedSec] || sectors[0];
  const waMsg = encodeURIComponent(
    `Hello Star Engineering, I would like to request a tender estimate for ${currentDisc} (${currentSec})`
  );

  const handleLogInquiry = async () => {
    await submitInquiryAction({
      name: 'Scope Estimator Visitor',
      discipline: currentDisc,
      sector: currentSec,
      message: `Configured scope via homepage estimator: ${currentDisc} • ${currentSec}`,
    }).catch(() => {});
  };

  return (
    <section className="border-y border-slate-200/80 bg-slate-50/70 py-12 sm:py-16">
      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <Card className="relative overflow-hidden border-slate-200/90 bg-white p-6 sm:p-8 shadow-[0_18px_48px_-15px_rgba(15,43,72,0.08)]">
          <div className="mx-auto mb-7 max-w-2xl text-center">
            <Badge variant="emerald" className="mb-2.5">
              <Sparkles className="size-3.5" />
              <span>{s.section_badge || 'Direct Project Calculation'}</span>
            </Badge>
            <h2
              style={{ color: hc }}
              className="sec-heading-balance font-serif text-[clamp(1.9rem,1.35rem+2vw,2.75rem)] font-bold leading-tight"
            >
              {s.section_title || 'Configure Your Project Scope'}
            </h2>
            <p className="sec-prose-pretty mt-1.5 text-sm text-slate-600">{s.section_subtitle}</p>
          </div>

          {/* Step 1 */}
          <div className="mb-6">
            <div className="mb-2.5 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-700">
              <span
                style={{ backgroundColor: bc }}
                className="flex size-5 items-center justify-center rounded-full text-[10px] text-white"
              >
                1
              </span>
              <span>Select Primary Engineering Discipline</span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {disciplines.map((d, idx) => {
                const active = idx === selectedDisc;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedDisc(idx)}
                    className={cn(
                      'relative isolate flex min-h-12 items-center rounded-xl border px-3.5 py-2.5 text-left text-xs sm:text-[13px] font-bold transition-colors cursor-pointer',
                      active
                        ? 'border-transparent text-white shadow-sm'
                        : 'border-slate-200 bg-slate-50/80 text-slate-700 hover:bg-slate-100'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="estimator-disc-pill"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                        style={{ backgroundColor: bc }}
                        className="absolute inset-0 -z-10 rounded-xl"
                      />
                    )}
                    <span>{d}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2 */}
          <div className="mb-6">
            <div className="mb-2.5 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-700">
              <span className="flex size-5 items-center justify-center rounded-full bg-[#1e40af] text-[10px] text-white">
                2
              </span>
              <span>Select Facility / Building Sector</span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {sectors.map((sec, idx) => {
                const active = idx === selectedSec;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedSec(idx)}
                    className={cn(
                      'relative isolate flex min-h-12 items-center rounded-xl border px-3.5 py-2.5 text-left text-xs sm:text-[13px] font-bold transition-colors cursor-pointer',
                      active
                        ? 'border-transparent text-white shadow-sm'
                        : 'border-slate-200 bg-slate-50/80 text-slate-700 hover:bg-slate-100'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="estimator-sec-pill"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                        className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-[#0f2b48] to-[#1e40af]"
                      />
                    )}
                    <span>{sec}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Summary & Magnetic CTA */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.04] p-4 sm:px-6">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Configured Tender Scope:
              </div>
              <div className="mt-0.5 font-serif text-lg font-bold text-[#082117] sm:text-xl">
                {currentDisc} <span className="text-emerald-600">&bull;</span> {currentSec}
              </div>
            </div>

            <MagneticWrapper strength={0.2}>
              <a
                href={`https://wa.me/${phone.replace(/[^0-9+]/g, '')}?text=${waMsg}`}
                target="_blank"
                rel="noreferrer"
                onClick={handleLogInquiry}
                style={{ backgroundColor: bc, color: btxt }}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold no-underline shadow-md transition-all hover:brightness-110"
              >
                <span>{s.btn_text || 'Submit Scope on WhatsApp'}</span>
                <ArrowRight className="size-4" />
              </a>
            </MagneticWrapper>
          </div>
        </Card>
      </div>
    </section>
  );
}

/**
 * 8. FAQ SECTION — Split Architectural Support Card + shadcn/ui Accordion
 */
export function FaqWidget({ settings = {} }) {
  const s = settings;
  const btnBg = s.style_btn_bg || s.btn_bg || '#ffffff';
  const btnCol = s.style_btn_color || s.btn_color || '#0d5c3a';
  const cardBg = s.style_card_bg || '#0d5c3a';
  const hc = s.style_heading_color || '#082117';

  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto max-w-[1260px] px-5 sm:px-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Support Column */}
          <div className="lg:col-span-5">
            <Badge variant="cobalt" className="mb-2.5">
              {s.section_badge || 'Developer Clarity'}
            </Badge>
            <h2
              style={{ color: hc }}
              className="sec-heading-balance font-serif text-[clamp(1.95rem,1.35rem+2.1vw,2.9rem)] font-bold leading-[1.12] tracking-tight"
            >
              {s.section_title || 'Frequently Asked Questions'}
            </h2>
            <p className="sec-prose-pretty mt-2 text-sm leading-[1.6] text-slate-600 sm:text-[0.96rem]">
              {s.section_subtitle}
            </p>

            <div
              style={{
                background: `linear-gradient(135deg, ${cardBg} 0%, #0f2b48 100%)`,
              }}
              className="mt-6 rounded-3xl p-6 text-white shadow-lg"
            >
              <div className="mb-2.5 inline-flex size-10 items-center justify-center rounded-xl bg-white/15">
                <MessageSquare className="size-4.5 text-emerald-300" />
              </div>
              <h3 className="font-serif text-xl font-bold text-white sm:text-2xl">
                {s.card_title || 'Still have a question?'}
              </h3>
              <p className="sec-prose-pretty mt-1.5 text-xs sm:text-sm leading-[1.6] text-emerald-100/90">
                {s.card_desc}
              </p>
              <a
                href={s.btn_url || '#'}
                target="_blank"
                rel="noreferrer"
                style={{ backgroundColor: btnBg, color: btnCol }}
                className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full py-2.5 px-5 text-sm font-bold no-underline shadow-md transition-transform hover:-translate-y-0.5"
              >
                <span>{s.btn_text || 'Chat on WhatsApp'}</span>
                <ArrowRight className="size-4" />
              </a>
            </div>
          </div>

          {/* Right shadcn Accordion */}
          <div className="lg:col-span-7">
            <Accordion type="single" collapsible defaultValue="item-1" className="space-y-3">
              {[1, 2, 3, 4].map((i) => {
                const q = s[`q${i}`];
                const a = s[`a${i}`];
                if (!q) return null;
                return (
                  <AccordionItem key={i} value={`item-${i}`}>
                    <AccordionTrigger style={{ color: hc }}>{q}</AccordionTrigger>
                    <AccordionContent>{a}</AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * 9. BOTTOM CTA BANNER — Architectural Spotlight Banner + Magnetic CTA
 */
export function CtaBannerWidget({ settings = {} }) {
  const s = settings;
  const b1Bg = s.style_btn1_bg || s.btn1_bg || '#ffffff';
  const b1Cl = s.style_btn1_color || s.btn1_color || '#0d5c3a';
  const b2Bg = s.style_btn2_bg || s.btn2_bg || 'rgba(255,255,255,0.12)';
  const b2Cl = s.style_btn2_color || s.btn2_color || '#ffffff';
  const bannerBg = s.style_banner_bg || s.banner_bg || '#0d5c3a';

  return (
    <section className="pt-2 pb-14 sm:pb-16">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
        <div
          style={{
            background: `linear-gradient(135deg, ${bannerBg} 0%, #064e3b 48%, #0f2b48 100%)`,
          }}
          className="relative overflow-hidden rounded-[2rem] px-6 py-11 text-center text-white shadow-[0_24px_60px_-15px_rgba(8,33,23,0.4)] sm:px-10 sm:py-14 bg-architectural-grid-dark"
        >
          <Badge variant="dark" className="mb-3.5 border-white/25 bg-white/10 text-emerald-100">
            {s.badge || 'Direct Engineering Hotline'}
          </Badge>

          <h2 className="sec-heading-balance mx-auto max-w-3xl font-serif text-[clamp(2rem,1.4rem+2.3vw,3.2rem)] font-bold leading-[1.08] tracking-tight text-white">
            {s.title || 'Have Drawings or a Project Tender?'}
          </h2>

          <p className="sec-prose-pretty mx-auto mt-3 max-w-2xl text-sm leading-[1.65] text-emerald-100/90 sm:text-base">
            {s.subtitle}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <MagneticWrapper>
              <a
                href={s.btn1_url || '#'}
                target={s.btn1_url?.startsWith('http') ? '_blank' : undefined}
                rel="noreferrer"
                style={{ backgroundColor: b1Bg, color: b1Cl }}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-bold no-underline shadow-lg transition-all hover:brightness-105"
              >
                <span>{s.btn1_text || 'WhatsApp Tender Submission →'}</span>
              </a>
            </MagneticWrapper>

            <Link
              href={s.btn2_url || '/contact-us'}
              style={{ backgroundColor: b2Bg, color: b2Cl }}
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/35 px-7 py-3 text-sm font-semibold no-underline backdrop-blur-md transition-colors hover:bg-white/20"
            >
              {s.btn2_text || 'Office Location & Contact'}
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs sm:text-sm font-semibold text-emerald-50 backdrop-blur-md">
              <PhoneCall className="size-3.5 text-emerald-300" />
              <span>{s.phone || '+8801406080220'}</span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs sm:text-sm font-semibold text-emerald-50 backdrop-blur-md">
              <MapPin className="size-3.5 text-emerald-300" />
              <span>{s.address || 'B/9, South Banasree, Dhaka-1219, Bangladesh'}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
