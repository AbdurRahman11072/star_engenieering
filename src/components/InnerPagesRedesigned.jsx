'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Wind,
  Snowflake,
  Layers,
  ShieldCheck,
  Clock,
  CheckCircle2,
  MapPin,
  PhoneCall,
  Mail,
  Expand,
  ChevronLeft,
  ChevronRight,
  Award,
  Sparkles,
  Send,
  Compass,
  Gauge,
  FileText,
  Download,
  BookOpen,
  Search,
  ExternalLink,
  FileSpreadsheet,
  Warehouse,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input, Textarea } from '@/components/ui/input';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@/components/ui/accordion';
import { NativeModal } from '@/components/ui/native-modal';
import { RichTextDisplay } from '@/components/ui/rich-text-editor';
import { BentoGrid, BentoCard } from '@/components/ui/bento-grid';
import { GsapSectionReveal, MagneticWrapper } from '@/components/ui/gsap-animations';
import { CtaBannerWidget } from '@/components/HomeWidgets';
import { submitInquiryAction } from '@/actions/inquiry.actions';
import { cn } from '@/lib/utils';

function getImg(s, key, fallback) {
  const v = s?.[key];
  if (!v) return fallback;
  if (typeof v === 'string') return v;
  return v.url || fallback;
}

function getBtnStyle(s, idx, defaultBg = '#0d5c3a', defaultColor = '#ffffff') {
  const bg = s?.[`btn_${idx}_bg`] || s?.style_all_btn_bg || defaultBg;
  const color = s?.[`btn_${idx}_color`] || s?.style_all_btn_color || defaultColor;
  return { backgroundColor: bg, color };
}

/**
 * Shared Inner Page Architectural Spotlight Header
 */
function InnerSpotlightHeader({
  badge,
  title,
  subtitle,
  image,
  breadcrumbs = [],
  primaryBtn,
  secondaryBtn,
  headingColor,
}) {
  return (
    <section className="relative isolate overflow-hidden bg-architectural-grid pt-10 pb-16 sm:pt-14 sm:pb-20 border-b border-slate-200/80">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/3 -z-10 h-[360px] w-[680px] -translate-x-1/2 rounded-full bg-emerald-500/12 blur-[120px]"
      />
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
        {breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs font-semibold text-slate-500">
            {breadcrumbs.map((bc, idx) => (
              <React.Fragment key={idx}>
                {bc.href ? (
                  <Link href={bc.href} className="text-slate-500 no-underline hover:text-[#0d5c3a]">
                    {bc.label}
                  </Link>
                ) : (
                  <span className="font-bold text-[#082117]">{bc.label}</span>
                )}
                {idx < breadcrumbs.length - 1 && <span>/</span>}
              </React.Fragment>
            ))}
          </nav>
        )}

        <div className={cn('grid grid-cols-1 items-center gap-10', image ? 'lg:grid-cols-12' : 'max-w-3xl')}>
          <div className={image ? 'lg:col-span-7' : ''}>
            {badge && (
              <Badge variant="emerald" className="mb-4">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                <span>{badge}</span>
              </Badge>
            )}
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              style={headingColor ? { color: headingColor } : undefined}
              className="font-serif text-[clamp(2.5rem,4.8vw,4.25rem)] font-bold leading-[1.06] tracking-tight text-[#082117]"
            >
              {title}
            </motion.h1>
            {subtitle && (
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg"
              >
                <RichTextDisplay html={subtitle} />
              </motion.div>
            )}

            {(primaryBtn || secondaryBtn) && (
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.18 }}
                className="mt-8 flex flex-wrap items-center gap-4"
              >
                {primaryBtn && (
                  <MagneticWrapper>
                    <a
                      href={primaryBtn.url || '#'}
                      target={primaryBtn.url?.startsWith('http') ? '_blank' : undefined}
                      rel="noreferrer"
                      style={primaryBtn.style}
                      className="inline-flex h-13 items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-bold no-underline shadow-lg transition-all hover:brightness-110"
                    >
                      <span>{primaryBtn.text}</span>
                      <ArrowRight className="size-4" />
                    </a>
                  </MagneticWrapper>
                )}
                {secondaryBtn && (
                  <Link
                    href={secondaryBtn.url || '#'}
                    style={secondaryBtn.style}
                    className="inline-flex h-13 items-center justify-center rounded-full border border-slate-300 bg-white px-7 py-3.5 text-sm font-semibold text-slate-800 no-underline shadow-sm transition-colors hover:border-emerald-500/50"
                  >
                    {secondaryBtn.text}
                  </Link>
                )}
              </motion.div>
            )}
          </div>

          {image && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.12 }}
              className="lg:col-span-5"
            >
              <div className="overflow-hidden rounded-[2rem] border border-slate-200/90 bg-white p-2.5 shadow-[0_28px_65px_-16px_rgba(8,33,23,0.2)]">
                <div className="relative h-[340px] sm:h-[390px] w-full overflow-hidden rounded-[1.5rem] bg-[#082117]">
                  <img
                    src={image}
                    alt={title}
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04100b]/60 via-transparent to-transparent" />
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * 1. ABOUT US PAGE (/about-us)
 */
export function AboutUsRedesigned({ page }) {
  const s0 = page.sections?.[0]?.settings || {};
  const s1 = page.sections?.[1]?.settings || {};
  const s2 = page.sections?.[2]?.settings || {};
  const s3 = page.sections?.[3]?.settings || {};
  const s4 = page.sections?.[4]?.settings || {};

  return (
    <div>
      <InnerSpotlightHeader
        badge="Corporate Profile • Dhaka, Bangladesh"
        title={s0.text_1 || 'Engineering Rigor. Turnkey Integrity.'}
        subtitle={
          s0.text_2 ||
          'Headquartered in Banasree, Dhaka, Star Engineering Corporation unites civil construction, sterile cleanrooms, thermal cold rooms, and architectural glass under one accountable roof.'
        }
        image={getImg(s0, 'img_1', '/uploads/2026/06/construction-team-1024x576-1.jpg')}
        headingColor={s0.style_heading_color}
        primaryBtn={{
          text: s0.btn_1_text || 'Speak with Executive Team',
          url: s0.btn_1_url || 'https://wa.me/+8801406080220',
          style: getBtnStyle(s0, 1, '#0d5c3a', '#ffffff'),
        }}
        secondaryBtn={{
          text: s0.btn_2_text || 'Explore Portfolio',
          url: s0.btn_2_url || '/projects',
          style: getBtnStyle(s0, 2, '#ffffff', '#0f2b48'),
        }}
      />

      {/* Executive Leadership & Division Command */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
          <GsapSectionReveal className="mx-auto mb-14 max-w-3xl text-center">
            <Badge variant="emerald" className="mb-3">
              Executive Leadership
            </Badge>
            <h2 className="font-serif text-[clamp(2.2rem,4vw,3.4rem)] font-bold text-[#082117]">
              {s1.text_1 || 'The Driving Force Behind Star Engineering'}
            </h2>
            <p className="mt-3 text-base text-slate-600">{s1.text_2}</p>
          </GsapSectionReveal>

          {/* CEO Spotlight Card */}
          <Card className="mb-10 overflow-hidden border-slate-200/90 bg-white p-6 sm:p-10 shadow-xl">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <div className="overflow-hidden rounded-3xl bg-[#082117] aspect-[4/4.3]">
                  <img
                    src={getImg(s1, 'img_1', '/uploads/2026/06/team-3.png')}
                    alt={s1.text_3 || 'Rifat Hasan'}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <div className="lg:col-span-8">
                <Badge variant="cobalt" className="mb-3">
                  Founder &amp; Chief Executive Officer
                </Badge>
                <h3 className="font-serif text-3xl font-bold text-[#082117] sm:text-4xl">
                  {s1.text_3 || 'Rifat Hasan'}
                </h3>
                <blockquote className="mt-4 border-l-4 border-emerald-500 pl-5 font-serif text-xl italic leading-relaxed text-slate-800 sm:text-2xl">
                  {s1.text_4}
                </blockquote>
                <p className="mt-4 text-base leading-relaxed text-slate-600">{s1.text_5}</p>
              </div>
            </div>
          </Card>

          {/* 3 Engineering Command Units */}
          <BentoGrid columns={3}>
            <BentoCard
              icon={<Building2 className="size-5" />}
              title={s1.text_6 || 'Structural & Civil Engineering'}
              description={s1.text_7}
            />
            <BentoCard
              icon={<Wind className="size-5" />}
              title={s1.text_8 || 'HVAC, BMS & Cleanroom Systems'}
              description={s1.text_9}
            />
            <BentoCard
              icon={<Layers className="size-5" />}
              title={s1.text_10 || 'Thermal Envelopes & Glass Works'}
              description={s1.text_11}
            />
          </BentoGrid>
        </div>
      </section>

      {/* Why Project Developers Choose Us */}
      <section className="border-y border-slate-200/80 bg-slate-50/80 py-16 sm:py-24">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <Badge variant="emerald" className="mb-3">
              Engineering Governance
            </Badge>
            <h2 className="font-serif text-[clamp(2.2rem,4vw,3.3rem)] font-bold text-[#082117]">
              {s2.text_1 || 'Why Project Developers Choose Us'}
            </h2>
          </div>

          <BentoGrid columns={4}>
            {[
              { icon: ShieldCheck, title: s2.text_2, desc: s2.text_3 },
              { icon: Gauge, title: s2.text_4, desc: s2.text_5 },
              { icon: Award, title: s2.text_6, desc: s2.text_7 },
              { icon: Clock, title: s2.text_8, desc: s2.text_9 },
            ].map((item, idx) => {
              const IconComp = item.icon;
              return (
                <BentoCard
                  key={idx}
                  icon={<IconComp className="size-5" />}
                  title={item.title}
                  description={item.desc}
                />
              );
            })}
          </BentoGrid>
        </div>
      </section>

      {/* Head Office Visit Card */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
          <Card className="overflow-hidden border-slate-200/90 bg-white p-6 sm:p-10">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <Badge variant="emerald" className="mb-3">
                  Dhaka Headquarters
                </Badge>
                <h2 className="font-serif text-3xl font-bold text-[#082117] sm:text-4xl">
                  {s3.text_1 || 'Visit Our Head Office in Banasree'}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-slate-600">{s3.text_2}</p>
                <div className="mt-5 flex flex-wrap gap-4 text-sm font-semibold text-slate-700">
                  <span className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2">
                    <MapPin className="size-4 text-[#0d5c3a]" />
                    B/9, South Banasree, Dhaka-1219
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2">
                    <PhoneCall className="size-4 text-[#0d5c3a]" />
                    +8801406080220
                  </span>
                </div>
                <div className="mt-7">
                  <a
                    href={s3.btn_1_url || 'https://wa.me/+8801406080220'}
                    target="_blank"
                    rel="noreferrer"
                    style={getBtnStyle(s3, 1, '#0d5c3a', '#ffffff')}
                    className="inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold no-underline shadow-md"
                  >
                    <span>{s3.btn_1_text || 'Schedule an Office Meeting →'}</span>
                  </a>
                </div>
              </div>
              <div className="lg:col-span-5">
                <div className="h-72 overflow-hidden rounded-2xl bg-[#082117]">
                  <img
                    src={getImg(s3, 'img_1', '/uploads/2026/06/adfgh.jpeg')}
                    alt="Head Office"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      <CtaBannerWidget
        settings={{
          badge: 'Turnkey Consultation',
          title: s4.text_1 || "Partner with Dhaka's Engineering Leaders",
          subtitle: s4.text_2,
          btn1_text: s4.btn_1_text || 'WhatsApp Founder & Team →',
          btn1_url: s4.btn_1_url || 'https://wa.me/+8801406080220',
          btn1_bg: s4.btn_1_bg || '#ffffff',
          btn1_color: s4.btn_1_color || '#0d5c3a',
          btn2_text: s4.btn_2_text || 'View FAQ & Contact Details',
          btn2_url: s4.btn_2_url || '/contact-us',
        }}
      />
    </div>
  );
}

/**
 * 2. SERVICES OVERVIEW PAGE (/services)
 */
export function ServicesRedesigned({ page }) {
  const s0 = page.sections?.[0]?.settings || {};
  const s1 = page.sections?.[1]?.settings || {};
  const s2 = page.sections?.[2]?.settings || {};
  const [activePillar, setActivePillar] = useState(0);

  const pillars = [
    {
      num: '01',
      badge: s1.badge_1 || 'Civil & Structural',
      title: s1.text_1 || 'Civil & Structural Construction',
      desc: s1.text_2,
      img: getImg(s1, 'img_1', '/uploads/2026/06/afg.jpeg'),
      primaryText: s1.btn_1_text || 'Explore Civil Scope →',
      primaryUrl: s1.btn_1_url || '/services/civil-construction',
      primaryStyle: getBtnStyle(s1, 1, '#0d5c3a', '#ffffff'),
      waText: s1.btn_2_text || 'WhatsApp Estimate',
      waUrl: s1.btn_2_url || 'https://wa.me/+8801406080220',
      icon: Building2,
    },
    {
      num: '02',
      badge: s1.badge_2 || 'HVAC & Cleanrooms',
      title: s1.text_3 || 'Total HVAC & Sterile Cleanrooms',
      desc: s1.text_4,
      img: getImg(s1, 'img_2', '/uploads/2026/06/vadim-babenko-IUuVB1nLsQU-unsplash.jpg'),
      primaryText: s1.btn_3_text || 'Explore HVAC Systems →',
      primaryUrl: s1.btn_3_url || '/services/total-hvac-solution',
      primaryStyle: getBtnStyle(s1, 3, '#1e40af', '#ffffff'),
      waText: s1.btn_4_text || 'WhatsApp Estimate',
      waUrl: s1.btn_4_url || 'https://wa.me/+8801406080220',
      icon: Wind,
    },
    {
      num: '03',
      badge: s1.badge_3 || 'Thermal Cold Chain',
      title: s1.text_5 || 'Sandwich Panels & Cold Storages',
      desc: s1.text_6,
      img: getImg(s1, 'img_3', '/uploads/2026/06/WhatsApp-Image-2026-05-11-at-3.26.50-PM.jpeg'),
      primaryText: s1.btn_5_text || 'Explore Panel Specs →',
      primaryUrl: s1.btn_5_url || '/services/sandwich-panel-installation',
      primaryStyle: getBtnStyle(s1, 5, '#0d5c3a', '#ffffff'),
      waText: s1.btn_6_text || 'WhatsApp Estimate',
      waUrl: s1.btn_6_url || 'https://wa.me/+8801406080220',
      icon: Snowflake,
    },
    {
      num: '04',
      badge: s1.badge_4 || 'Architectural Facades',
      title: s1.text_7 || 'Thai Aluminium & Glass Works',
      desc: s1.text_8,
      img: getImg(s1, 'img_4', '/uploads/2026/06/adfgh.jpeg'),
      primaryText: s1.btn_7_text || 'Explore Glazing Scope →',
      primaryUrl: s1.btn_7_url || '/services/thai-aluminum-glass-works',
      primaryStyle: getBtnStyle(s1, 7, '#1e40af', '#ffffff'),
      waText: s1.btn_8_text || 'WhatsApp Estimate',
      waUrl: s1.btn_8_url || 'https://wa.me/+8801406080220',
      icon: Layers,
    },
  ];

  const extraServices = Array.isArray(s1.extra_services) ? s1.extra_services : [];
  const dynamicPillars = extraServices.map((srv, idx) => ({
    num: String(5 + idx).padStart(2, '0'),
    badge: srv.badge || 'Specialized Division',
    title: srv.title,
    desc: srv.desc,
    img: srv.img || '/uploads/2026/06/construction-team-1024x576-1.jpg',
    primaryText: `Explore ${srv.badge || 'Service'} Scope →`,
    primaryUrl: srv.route || `/services/${srv.slug}`,
    primaryStyle: { backgroundColor: srv.accentColor || '#0d5c3a', color: '#ffffff' },
    waText: 'WhatsApp Estimate',
    waUrl: srv.waUrl || 'https://wa.me/+8801406080220',
    icon: Compass,
  }));

  const allPillars = [...pillars, ...dynamicPillars];
  const activeData = allPillars[activePillar] || allPillars[0];

  return (
    <div>
      <InnerSpotlightHeader
        badge={`${allPillars.length} Specialized Divisions • One Turnkey Contract`}
        title={s0.text_1 || 'Multidisciplinary Engineering Executed with Precision'}
        subtitle={s0.text_2}
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Services' }]}
      />

      {/* Interactive Split-Screen Sticky Stage + Bento Cards */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            {/* Sticky Visual Stage */}
            <div className="lg:sticky lg:top-28 lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-slate-200 bg-[#082117] p-3 shadow-2xl">
                <div className="relative h-[380px] sm:h-[440px] overflow-hidden rounded-2xl">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeData.img}
                      src={activeData.img}
                      alt={activeData.title}
                      initial={{ opacity: 0, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.4 }}
                      className="h-full w-full object-cover"
                    />
                  </AnimatePresence>
                  <div className="absolute inset-0 bg-gradient-to-t from-[#04100b]/90 via-[#04100b]/25 to-transparent" />
                  <div className="absolute bottom-5 right-5 left-5 text-white">
                    <Badge variant="dark" className="mb-2">
                      Division {activeData.num} • {activeData.badge}
                    </Badge>
                    <h3 className="font-serif text-2xl font-bold text-white">{activeData.title}</h3>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Interactive Cards */}
            <div className="space-y-5 lg:col-span-7">
              {allPillars.map((p, idx) => {
                const IconComp = p.icon;
                const isSelected = idx === activePillar;
                return (
                  <div
                    key={idx}
                    onMouseEnter={() => setActivePillar(idx)}
                    onClick={() => setActivePillar(idx)}
                    className={cn(
                      'rounded-3xl border bg-white p-6 sm:p-8 transition-all duration-300 cursor-pointer',
                      isSelected
                        ? 'border-emerald-500 shadow-[0_20px_50px_-12px_rgba(13,92,58,0.16)]'
                        : 'border-slate-200/90 shadow-sm hover:border-emerald-500/40'
                    )}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="flex size-11 items-center justify-center rounded-2xl bg-emerald-500/10 text-[#0d5c3a]">
                          <IconComp className="size-5" />
                        </span>
                        <span className="font-mono text-xs font-bold uppercase tracking-widest text-slate-400">
                          Division {p.num}
                        </span>
                      </div>
                      <Badge variant={idx % 2 === 0 ? 'emerald' : 'cobalt'}>{p.badge}</Badge>
                    </div>

                    <h3 className="mt-4 font-serif text-2xl font-bold text-[#082117] sm:text-3xl">
                      {p.title}
                    </h3>
                    <RichTextDisplay
                      html={p.desc}
                      className="mt-2.5 text-[0.95rem] leading-relaxed text-slate-600"
                    />

                    <div className="mt-6 flex flex-wrap items-center gap-3 pt-4 border-t border-dashed border-slate-200">
                      <Link
                        href={p.primaryUrl}
                        style={p.primaryStyle}
                        className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold no-underline shadow-md"
                      >
                        <span>{p.primaryText}</span>
                      </Link>
                      <a
                        href={p.waUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 no-underline hover:bg-slate-50"
                      >
                        <span>{p.waText}</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <CtaBannerWidget
        settings={{
          badge: 'Single-Source Execution',
          title: s2.text_1 || 'Ready to Engineer Your Next Landmark?',
          subtitle: s2.text_2,
          btn1_text: s2.btn_1_text || 'Chat on WhatsApp (+8801406080220) →',
          btn1_url: s2.btn_1_url || 'https://wa.me/+8801406080220',
          btn2_text: 'Contact Dhaka Office',
          btn2_url: '/contact-us',
        }}
      />
    </div>
  );
}

/**
 * 3. PROJECTS PORTFOLIO PAGE (/projects)
 */
export function ProjectsRedesigned({ page }) {
  const s0 = page.sections?.[0]?.settings || {};
  const s1 = page.sections?.[1]?.settings || {};
  const s2 = page.sections?.[2]?.settings || {};
  const s3 = page.sections?.[3]?.settings || {};

  const [filter, setFilter] = useState('all');

  const categories = [
    { id: 'all', label: s0.btn_1_text || 'All Engineering Disciplines' },
    { id: 'civil', label: s0.btn_2_text || 'Civil & Structural' },
    { id: 'hvac', label: s0.btn_3_text || 'HVAC & Cleanrooms' },
    { id: 'panels', label: s0.btn_4_text || 'Sandwich Panels & Cold Rooms' },
    { id: 'glass', label: s0.btn_5_text || 'Thai Aluminium & Glazing' },
  ];

  const defaultProjects = [
    {
      id: 'proj_seed_1',
      cat: 'civil',
      badge: 'Civil & Structural',
      title: s2.text_3 || 'Tanshir Condominium',
      desc: s2.text_4,
      img: getImg(s2, 'img_1', '/uploads/2026/06/afgg.jpeg'),
      btnText: s2.btn_1_text || 'Consult on Civil Scope →',
      btnUrl: s2.btn_1_url || 'https://wa.me/+8801406080220',
    },
    {
      id: 'proj_seed_2',
      cat: 'hvac',
      badge: 'HVAC & Cleanrooms',
      title: s2.text_5 || 'Sterile Cleanroom & Central HVAC',
      desc: s2.text_6,
      img: getImg(s2, 'img_2', '/uploads/2026/06/vadim-babenko-IUuVB1nLsQU-unsplash.jpg'),
      btnText: s2.btn_2_text || 'Consult on Cleanroom Scope →',
      btnUrl: s2.btn_2_url || 'https://wa.me/+8801406080220',
    },
    {
      id: 'proj_seed_3',
      cat: 'panels',
      badge: 'Cold Chain & Panels',
      title: s2.text_7 || 'Cold Chain Storage Facility',
      desc: s2.text_8,
      img: getImg(s2, 'img_3', '/uploads/2026/06/WhatsApp-Image-2026-05-11-at-3.26.50-PM.jpeg'),
      btnText: s2.btn_3_text || 'Consult on Cold Storage →',
      btnUrl: s2.btn_3_url || 'https://wa.me/+8801406080220',
    },
    {
      id: 'proj_seed_4',
      cat: 'glass',
      badge: 'Aluminium & Glazing',
      title: s2.text_9 || 'Corporate Curtain Wall Facade',
      desc: s2.text_10,
      img: getImg(s2, 'img_4', '/uploads/2026/06/adfgh.jpeg'),
      btnText: s2.btn_4_text || 'Consult on Glazing Scope →',
      btnUrl: s2.btn_4_url || 'https://wa.me/+8801406080220',
    },
    {
      id: 'proj_seed_5',
      cat: 'civil',
      badge: 'Industrial RCC & Steel',
      title: s2.text_11 || 'Industrial Factory Complex',
      desc: s2.text_12,
      img: getImg(s2, 'img_5', '/uploads/2026/06/ajkla.jpeg'),
      btnText: s2.btn_5_text || 'Consult on Industrial Scope →',
      btnUrl: s2.btn_5_url || 'https://wa.me/+8801406080220',
    },
    {
      id: 'proj_seed_6',
      cat: 'panels',
      badge: 'Thermal Cladding',
      title: s2.text_13 || 'Warehouse Thermal Envelope',
      desc: s2.text_14,
      img: getImg(s2, 'img_6', '/uploads/2026/06/alkhf.jpeg'),
      btnText: s2.btn_6_text || 'Consult on Cladding Scope →',
      btnUrl: s2.btn_6_url || 'https://wa.me/+8801406080220',
    },
  ];

  const projects =
    Array.isArray(s2.project_items) && s2.project_items.length > 0
      ? s2.project_items
      : defaultProjects;

  const filtered = filter === 'all' ? projects : projects.filter((p) => p.cat === filter);

  return (
    <div>
      <InnerSpotlightHeader
        badge="Verified Execution Archive"
        title={s0.text_1 || 'A Portfolio of Precision. Executed Across Bangladesh.'}
        subtitle={s0.text_2}
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Projects' }]}
      />

      {/* Flagship Landmark Spotlight */}
      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
          <Card className="overflow-hidden border-slate-200/90 bg-[#082117] text-white shadow-2xl">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="relative min-h-[320px] lg:col-span-6">
                <img
                  src={getImg(s1, 'img_1', '/uploads/2026/06/assdd.jpeg')}
                  alt={s1.text_1 || 'Vutail Jame Mosque'}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-col justify-center p-8 sm:p-12 lg:col-span-6">
                <Badge variant="dark" className="mb-4 w-fit">
                  Flagship Civic Landmark • Dhaka
                </Badge>
                <h2 className="font-serif text-3xl font-bold text-white sm:text-4xl">
                  {s1.text_1 || 'Vutail Jame Mosque, Dhaka'}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-slate-300">{s1.text_2}</p>
                <div className="mt-7">
                  <a
                    href={s1.btn_1_url || 'https://wa.me/+8801406080220'}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-7 py-3.5 text-sm font-bold text-[#04100b] no-underline shadow-lg transition-transform hover:-translate-y-0.5"
                  >
                    <span>{s1.btn_1_text || 'Inquire About Similar Development →'}</span>
                  </a>
                </div>
              </div>
            </div>
          </Card>

          {/* Animated Category Filter Bar */}
          <div className="mt-16 mb-10 flex flex-col items-center text-center">
            <h2 className="font-serif text-3xl font-bold text-[#082117] sm:text-4xl">
              {s2.text_1 || 'Comprehensive Project Index'}
            </h2>
            <div className="mt-6 flex flex-wrap justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
              {categories.map((c) => {
                const active = filter === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setFilter(c.id)}
                    className={cn(
                      'relative isolate rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer border-0 bg-transparent',
                      active ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="proj-filter-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 -z-10 rounded-xl bg-[#082117]"
                      />
                    )}
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filtered Project Grid */}
          <motion.div layout className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filtered.map((proj, idx) => (
                <motion.div
                  key={proj.id || `${proj.title}-${idx}`}
                  layout
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card className="group flex h-full flex-col justify-between overflow-hidden hover:-translate-y-1 hover:border-emerald-500/50">
                    <div>
                      <div className="relative h-56 overflow-hidden bg-[#0f2b48]">
                        <img
                          src={proj.img}
                          alt={proj.title}
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <Badge variant="dark" className="absolute top-3.5 left-4 bg-[#082117]/85">
                          {proj.badge}
                        </Badge>
                      </div>
                      <div className="p-6">
                        <h3 className="font-serif text-2xl font-bold text-[#082117]">
                          {proj.title}
                        </h3>
                        <RichTextDisplay
                          html={proj.desc}
                          className="mt-2 text-sm leading-relaxed text-slate-600"
                        />
                      </div>
                    </div>
                    <div className="px-6 pb-6 pt-3 border-t border-slate-100">
                      <a
                        href={proj.btnUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex w-full items-center justify-between text-sm font-bold text-[#0d5c3a] no-underline hover:text-emerald-600"
                      >
                        <span>{proj.btnText}</span>
                        <ArrowUpRight className="size-4" />
                      </a>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      <CtaBannerWidget
        settings={{
          badge: 'New Project Tender',
          title: s3.text_1 || 'Have a Landmark Project in Mind?',
          subtitle: s3.text_2,
          btn1_text: s3.btn_1_text || 'Submit Project Tender via WhatsApp →',
          btn1_url: s3.btn_1_url || 'https://wa.me/+8801406080220',
          btn2_text: s3.btn_2_text || 'Office Details & FAQ',
          btn2_url: s3.btn_2_url || '/contact-us',
        }}
      />
    </div>
  );
}

/**
 * 4. GALLERY PAGE (/gallery) — Interactive Category Filter + Native <dialog> Lightbox
 */
export function GalleryRedesigned({ page }) {
  const s0 = page.sections?.[0]?.settings || {};
  const s1 = page.sections?.[1]?.settings || {};
  const s2 = page.sections?.[2]?.settings || {};

  const [filter, setFilter] = useState('all');
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const defaultItems = [
    {
      id: 'gal_seed_1',
      cat: 'civil',
      tag: 'Civil & RCC',
      title: s1.text_1 || 'Heavy RCC Framing & Tower Cranes',
      desc: s1.text_2,
      img: getImg(s1, 'img_1', '/uploads/2026/06/afg.jpeg'),
    },
    {
      id: 'gal_seed_2',
      cat: 'civil',
      tag: 'Civil & RCC',
      title: s1.text_3 || 'Vutail Jame Mosque Domes & RCC',
      desc: s1.text_4,
      img: getImg(s1, 'img_2', '/uploads/2026/06/assdd.jpeg'),
    },
    {
      id: 'gal_seed_3',
      cat: 'hvac',
      tag: 'HVAC Cleanrooms',
      title: s1.text_5 || 'Pharma Cleanroom & HEPA Cascades',
      desc: s1.text_6,
      img: getImg(s1, 'img_3', '/uploads/2026/06/WhatsApp-Image-2026-05-11-at-3.23.23-PM.jpeg'),
    },
    {
      id: 'gal_seed_4',
      cat: 'hvac',
      tag: 'HVAC Cleanrooms',
      title: s1.text_7 || 'Central Chiller Plant & Air Trunk Lines',
      desc: s1.text_8,
      img: getImg(s1, 'img_4', '/uploads/2026/06/3.23.23-PM.jpeg'),
    },
    {
      id: 'gal_seed_5',
      cat: 'panels',
      tag: 'Sandwich Panels',
      title: s1.text_9 || 'Walk-In Freezer & PUF Envelope',
      desc: s1.text_10,
      img: getImg(s1, 'img_5', '/uploads/2026/06/WhatsApp-Image-2026-05-11-at-3.26.50-PM.jpeg'),
    },
    {
      id: 'gal_seed_6',
      cat: 'panels',
      tag: 'Sandwich Panels',
      title: s1.text_11 || 'Warehouse Insulated Roof Decking',
      desc: s1.text_12,
      img: getImg(s1, 'img_6', '/uploads/2026/06/alkhf.jpeg'),
    },
    {
      id: 'gal_seed_7',
      cat: 'glass',
      tag: 'Aluminium & Glass',
      title: s1.text_13 || 'Spider Glazing & Glass Curtain Wall',
      desc: s1.text_14,
      img: getImg(s1, 'img_7', '/uploads/2026/06/adfgh.jpeg'),
    },
    {
      id: 'gal_seed_8',
      cat: 'glass',
      tag: 'Aluminium & Glass',
      title: s1.text_15 || 'Frameless Acoustic Glass Partitions',
      desc: s1.text_16,
      img: getImg(s1, 'img_8', '/uploads/2026/06/asssdd.jpeg'),
    },
  ];

  const items =
    Array.isArray(s1.gallery_items) && s1.gallery_items.length > 0 ? s1.gallery_items : defaultItems;

  const visibleItems = filter === 'all' ? items : items.filter((it) => it.cat === filter);
  const activeItem = lightboxIdx !== null ? visibleItems[lightboxIdx] : null;

  return (
    <div>
      <InnerSpotlightHeader
        badge="Site Supervision & Field Photography"
        title={s0.text_1 || 'Architectural Craftsmanship & Execution Archive.'}
        subtitle={s0.text_2}
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Gallery' }]}
      />

      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
          {/* Filter Bar */}
          <div className="mb-10 flex flex-wrap justify-center gap-2">
            {[
              { id: 'all', label: `All Works (${items.length})` },
              { id: 'civil', label: 'Civil & RCC' },
              { id: 'hvac', label: 'HVAC Cleanrooms' },
              { id: 'panels', label: 'Sandwich Panels' },
              { id: 'glass', label: 'Aluminium & Glass' },
            ].map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setFilter(tab.id);
                    setLightboxIdx(null);
                  }}
                  className={cn(
                    'relative isolate rounded-full px-5 py-2.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer border',
                    active
                      ? 'border-transparent text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-500/40'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="gallery-tab-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 -z-10 rounded-full bg-[#0d5c3a]"
                    />
                  )}
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* 8-Card Photo Grid */}
          <motion.div layout className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <AnimatePresence mode="popLayout">
              {visibleItems.map((item, idx) => (
                <motion.div
                  key={item.id || `${item.title}-${idx}`}
                  layout
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.28 }}
                >
                  <Card
                    onClick={() => setLightboxIdx(idx)}
                    className="group flex h-full flex-col overflow-hidden cursor-pointer hover:-translate-y-1.5 hover:border-emerald-500/50"
                  >
                    <div className="relative h-56 overflow-hidden bg-[#082117]">
                      <img
                        src={item.img}
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-80" />
                      <span className="absolute top-3 left-3 rounded-full bg-black/55 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300 backdrop-blur-md">
                        {item.tag}
                      </span>
                      <span className="absolute right-3 bottom-3 flex size-9 items-center justify-center rounded-full bg-white/90 text-slate-900 opacity-0 shadow-md transition-opacity group-hover:opacity-100">
                        <Expand className="size-4" />
                      </span>
                    </div>
                    <div className="p-5">
                      <h3 className="font-serif text-xl font-bold text-[#082117]">{item.title}</h3>
                      <RichTextDisplay
                        html={item.desc}
                        className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-slate-600"
                      />
                    </div>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* Native <dialog> Lightbox Modal */}
      <NativeModal
        open={lightboxIdx !== null}
        onClose={() => setLightboxIdx(null)}
        title={activeItem?.title || 'Project Photograph'}
        subtitle={activeItem?.tag}
      >
        {activeItem && (
          <div>
            <div className="overflow-hidden rounded-2xl bg-[#04100b]">
              <img
                src={activeItem.img}
                alt={activeItem.title}
                className="max-h-[56vh] w-full object-contain"
              />
            </div>
            <RichTextDisplay
              html={activeItem.desc}
              className="mt-4 text-sm leading-relaxed text-slate-600"
            />
            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setLightboxIdx((lightboxIdx - 1 + visibleItems.length) % visibleItems.length)
                }
              >
                <ChevronLeft className="size-4" />
                <span>Previous</span>
              </Button>
              <span className="text-xs font-mono font-semibold text-slate-400">
                {lightboxIdx + 1} / {visibleItems.length}
              </span>
              <Button
                type="button"
                variant="emerald"
                size="sm"
                onClick={() => setLightboxIdx((lightboxIdx + 1) % visibleItems.length)}
              >
                <span>Next</span>
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        )}
      </NativeModal>

      <CtaBannerWidget
        settings={{
          badge: 'Technical Documentation',
          title: s2.text_1 || 'Want to Inspect Full Project Drawings & BOQs?',
          subtitle: s2.text_2,
          btn1_text: s2.btn_1_text || 'Request Drawings via WhatsApp →',
          btn1_url: s2.btn_1_url || 'https://wa.me/+8801406080220',
          btn2_text: s2.btn_2_text || 'Office Location & Inquiry',
          btn2_url: s2.btn_2_url || '/contact-us',
        }}
      />
    </div>
  );
}

/**
 * 5. CONTACT US PAGE (/contact-us) — Interactive shadcn Tender Form + Express API + Accordion
 */
export function ContactUsRedesigned({ page }) {
  const s0 = page.sections?.[0]?.settings || {};
  const s1 = page.sections?.[1]?.settings || {};
  const s2 = page.sections?.[2]?.settings || {};
  const s3 = page.sections?.[3]?.settings || {};

  const [form, setForm] = useState({
    name: '',
    company: '',
    phone: '',
    email: '',
    discipline: 'Civil & Structural Construction',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const result = await submitInquiryAction(form);
      if (result.success) {
        setSubmitted(true);
        setForm({
          name: '',
          company: '',
          phone: '',
          email: '',
          discipline: 'Civil & Structural Construction',
          message: '',
        });
      }
    } catch (_err) {
      // fallback to WhatsApp if offline
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <InnerSpotlightHeader
        badge="Dhaka Engineering Headquarters"
        title={s0.text_1 || 'Transparency First. Let’s Build With Confidence.'}
        subtitle={s0.text_2}
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Contact Us' }]}
      />

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Left: Office Details & Direct Quote Routing */}
            <div className="space-y-6 lg:col-span-5">
              <Card className="bg-[#082117] p-7 text-white">
                <Badge variant="dark" className="mb-3">
                  Head Office &amp; Dispatch
                </Badge>
                <h2 className="font-serif text-3xl font-bold text-white">
                  {s1.text_1 || 'Connect with Our Engineering Office'}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{s1.text_2}</p>

                <div className="mt-6 space-y-4 border-t border-white/10 pt-5 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-emerald-400" aria-hidden="true" />
                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                        Head Office
                      </span>
                      <span>
                        {s1.office_address || 'B/9, South Banasree, Dhaka-1219, Bangladesh'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Warehouse className="mt-0.5 size-4 shrink-0 text-emerald-400" aria-hidden="true" />
                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                        Warehouse &amp; Fabrication Yard
                      </span>
                      <span>
                        {s1.warehouse_address ||
                          'Plot 42, BSCIC Industrial Estate, Tongi, Gazipur-1710, Bangladesh'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <PhoneCall className="size-4 shrink-0 text-emerald-400" />
                    <a
                      href="https://wa.me/+8801406080220"
                      className="font-mono font-bold text-emerald-300 no-underline"
                    >
                      +8801406080220
                    </a>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="size-4 shrink-0 text-emerald-400" />
                    <span>info@starengineeringbd.com</span>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="font-serif text-2xl font-bold text-[#082117]">
                  {s1.text_3 || 'Instant WhatsApp Quote Routing'}
                </h3>
                <p className="mt-1 text-xs text-slate-500">{s1.text_4}</p>
                <div className="mt-4 space-y-2.5">
                  {[3, 4, 5, 6].map((bi) => {
                    const txt = s1[`btn_${bi}_text`];
                    const url = s1[`btn_${bi}_url`];
                    if (!txt) return null;
                    return (
                      <a
                        key={bi}
                        href={url || 'https://wa.me/+8801406080220'}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-bold text-slate-800 no-underline transition-all hover:border-emerald-500 hover:bg-emerald-50/50 hover:text-[#0d5c3a]"
                      >
                        <span>{txt}</span>
                        <ArrowUpRight className="size-4 text-emerald-600" />
                      </a>
                    );
                  })}
                </div>
              </Card>
            </div>

            {/* Right: shadcn Interactive Tender & Inquiry Form */}
            <div className="lg:col-span-7">
              <Card className="p-7 sm:p-10">
                <Badge variant="emerald" className="mb-3">
                  24–48h BOQ Turnaround
                </Badge>
                <h2 className="font-serif text-3xl font-bold text-[#082117]">
                  Submit Project Tender or Inquiry
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Logged directly into the Star Engineering CMS tender inbox for review by our senior engineers.
                </p>

                {submitted && (
                  <div className="mt-5 flex items-center gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-50 p-4 text-sm font-semibold text-[#0d5c3a]">
                    <CheckCircle2 className="size-5 shrink-0 text-emerald-600" />
                    <span>
                      Your project inquiry has been logged in our engineering system! Our team will respond within 24–48 hours.
                    </span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="inq-name" className="mb-1.5 block text-xs font-bold text-slate-700">
                        Your Name *
                      </label>
                      <Input
                        id="inq-name"
                        name="name"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Engr. / Director Name"
                      />
                    </div>
                    <div>
                      <label htmlFor="inq-company" className="mb-1.5 block text-xs font-bold text-slate-700">
                        Company / Organization
                      </label>
                      <Input
                        id="inq-company"
                        name="company"
                        value={form.company}
                        onChange={(e) => setForm({ ...form, company: e.target.value })}
                        placeholder="Developer or Plant Name"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="inq-phone" className="mb-1.5 block text-xs font-bold text-slate-700">
                        Phone / WhatsApp *
                      </label>
                      <Input
                        id="inq-phone"
                        name="phone"
                        type="tel"
                        required
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="+880 1XXX-XXXXXX"
                      />
                    </div>
                    <div>
                      <label htmlFor="inq-email" className="mb-1.5 block text-xs font-bold text-slate-700">
                        Email Address
                      </label>
                      <Input
                        id="inq-email"
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="you@company.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="inq-disc" className="mb-1.5 block text-xs font-bold text-slate-700">
                      Primary Engineering Discipline
                    </label>
                    <select
                      id="inq-disc"
                      name="discipline"
                      value={form.discipline}
                      onChange={(e) => setForm({ ...form, discipline: e.target.value })}
                      className="flex h-11 w-full rounded-xl border border-input bg-white px-4 py-2 text-sm font-medium text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <option>Civil &amp; Structural Construction</option>
                      <option>Total HVAC &amp; Pharmaceutical Cleanrooms</option>
                      <option>PUF / PIR Sandwich Panels &amp; Cold Storage</option>
                      <option>Thai Aluminium &amp; Curtain Wall Glazing</option>
                      <option>Full Multi-Disciplinary Turnkey Package</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="inq-msg" className="mb-1.5 block text-xs font-bold text-slate-700">
                      Project Location, Floor Area &amp; Scope *
                    </label>
                    <Textarea
                      id="inq-msg"
                      name="message"
                      required
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Describe site location, approximate sq.ft, target temperature/ISO class, or tender timeline..."
                    />
                  </div>

                  <Button type="submit" variant="emerald" size="xl" disabled={submitting} className="w-full">
                    <Send className="size-4" />
                    <span>{submitting ? 'Submitting Tender...' : 'Submit Tender Inquiry'}</span>
                  </Button>
                </form>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <CtaBannerWidget
        settings={{
          badge: 'Executive Engineering Desk',
          title: s3.text_1 || 'Ready to Discuss Your Project Specifications?',
          subtitle: s3.text_2,
          btn1_text: s3.btn_1_text || 'Chat with Senior Engineers (+8801406080220) →',
          btn1_url: s3.btn_1_url || 'https://wa.me/+8801406080220',
          btn2_text: s3.btn_2_text || 'Explore 4 Engineering Pillars',
          btn2_url: s3.btn_2_url || '/services',
        }}
      />
    </div>
  );
}

/**
 * 6–9. FOUR ENGINEERING DISCIPLINE DETAIL PAGES
 * (/services/civil-construction, /services/total-hvac-solution,
 *  /services/thai-aluminum-glass-works, /services/sandwich-panel-installation)
 */
export function ServiceDetailRedesigned({ page }) {
  const s0 = page.sections?.[0]?.settings || {};
  const s1 = page.sections?.[1]?.settings || {};
  const s2 = page.sections?.[2]?.settings || {};
  const s3 = page.sections?.[3]?.settings || {};
  const s4 = page.sections?.[4]?.settings || {};
  const s5 = page.sections?.[5]?.settings || {};

  // Build sub-capability cards dynamically from s1 text pairs (text_3/text_4, text_5/text_6, etc.)
  const subCards = [];
  for (let i = 3; i <= 11; i += 2) {
    if (s1[`text_${i}`]) {
      const cardIdx = (i - 1) / 2;
      subCards.push({
        title: s1[`text_${i}`],
        desc: s1[`text_${i + 1}`] || '',
        img: s1[`has_img_${cardIdx}`] === 'yes' ? getImg(s1, `img_${cardIdx}`, null) : null,
        btnText: s1[`has_btn_${cardIdx}`] === 'yes' ? s1[`btn_${cardIdx}_text`] : null,
        btnUrl: s1[`has_btn_${cardIdx}`] === 'yes' ? s1[`btn_${cardIdx}_url`] : null,
      });
    }
  }

  // Build QA / Spec points from s2
  const specPoints = [];
  for (let i = 3; i <= 12; i++) {
    if (s2[`text_${i}`]) specPoints.push(s2[`text_${i}`]);
  }

  // Build FAQs from s4
  const faqQuestions = [s4.text_2, s4.text_3, s4.text_4, s4.text_5].filter(
    (q) => q && q.includes('?')
  );
  const defaultAnswers = [
    'Every stage is supervised by senior Star Engineering site engineers with documented QA test sheets, BUET material verification, and milestone sign-offs.',
    'Yes—our in-house CAD, structural, and MEP modeling teams prepare complete shop drawings, load calculations, and transparent BOQs within 24–48 hours.',
    'All disbursements follow our transparent 3-tier milestone contract tied strictly to verified on-site engineering deliverables.',
  ];

  return (
    <div>
      <InnerSpotlightHeader
        badge={`Specialized Engineering Division • ${page.title}`}
        title={s0.text_1 || page.title}
        subtitle={s0.text_2}
        image={getImg(s0, 'img_1', '/uploads/2026/06/afg.jpeg')}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Services', href: '/services' },
          { label: page.title },
        ]}
        primaryBtn={{
          text: s0.btn_3_text || `WhatsApp ${page.title} Inquiry →`,
          url: s0.btn_3_url || 'https://wa.me/+8801406080220',
          style: getBtnStyle(s0, 3, '#0d5c3a', '#ffffff'),
        }}
        secondaryBtn={{
          text: 'All 4 Divisions',
          url: '/services',
        }}
      />

      {/* Section 2: Specialized Sub-Systems Bento Grid */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
          <GsapSectionReveal className="mx-auto mb-14 max-w-3xl text-center">
            <Badge variant="emerald" className="mb-3">
              Technical Scope &amp; Deliverables
            </Badge>
            <h2 className="font-serif text-[clamp(2.2rem,4vw,3.3rem)] font-bold text-[#082117]">
              {s1.text_1 || 'Engineered Systems & Capabilities'}
            </h2>
            <p className="mt-3 text-base text-slate-600">{s1.text_2}</p>
          </GsapSectionReveal>

          <BentoGrid columns={subCards.length === 4 ? 2 : 3}>
            {subCards.map((c, idx) => (
              <BentoCard
                key={idx}
                visual={
                  c.img ? (
                    <div className="h-48 w-full overflow-hidden rounded-2xl bg-[#082117]">
                      <img
                        src={c.img}
                        alt={c.title}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover/bento:scale-105"
                      />
                    </div>
                  ) : null
                }
                icon={!c.img ? <Compass className="size-5" /> : null}
                title={c.title}
                description={c.desc}
                href={c.btnUrl || undefined}
                cta={c.btnText || undefined}
              />
            ))}
          </BentoGrid>
        </div>
      </section>

      {/* Section 3: Dark Obsidian QA & Engineering Standards */}
      <section className="py-6 sm:py-10">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
          <div className="rounded-[2.25rem] bg-[#082117] px-6 py-14 text-white shadow-2xl sm:px-12 sm:py-18 bg-architectural-grid-dark">
            <div className="mx-auto max-w-3xl text-center">
              <Badge variant="dark" className="mb-3">
                Compliance &amp; Testing Protocol
              </Badge>
              <h2 className="font-serif text-3xl font-bold text-white sm:text-4xl">
                {s2.text_1 || 'Zero Compromise on Engineering Quality'}
              </h2>
              <p className="mt-3 text-base text-slate-300">{s2.text_2}</p>
            </div>

            {specPoints.length > 0 && (
              <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
                {specPoints.map((pt, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3.5 rounded-2xl border border-white/12 bg-white/[0.05] p-5 backdrop-blur-md"
                  >
                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-400" />
                    <span className="text-sm leading-relaxed text-slate-200">{pt}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Section 4: Featured Case Study */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
          <Card className="overflow-hidden border-slate-200/90 bg-white p-6 sm:p-10">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div className="h-80 overflow-hidden rounded-2xl bg-[#082117]">
                  <img
                    src={getImg(s3, 'img_1', '/uploads/2026/06/assdd.jpeg')}
                    alt={s3.text_1 || 'Case Study'}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <div className="lg:col-span-6">
                <Badge variant="emerald" className="mb-3">
                  Verified Field Execution
                </Badge>
                <h2 className="font-serif text-3xl font-bold text-[#082117] sm:text-4xl">
                  {s3.text_1 || 'Completed Reference Case Study'}
                </h2>
                {s3.text_2 && (
                  <h3 className="mt-3 text-lg font-bold text-[#0d5c3a]">{s3.text_2}</h3>
                )}
                {s3.text_3 && (
                  <p className="mt-2 text-base leading-relaxed text-slate-600">{s3.text_3}</p>
                )}
                <div className="mt-6">
                  <a
                    href={s3.btn_1_url || '/projects'}
                    className="inline-flex items-center gap-2 rounded-full bg-[#0d5c3a] px-6 py-3 text-sm font-bold text-white no-underline shadow-md"
                  >
                    <span>{s3.btn_1_text || 'Explore Full Project Portfolio →'}</span>
                  </a>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Section 5: Technical FAQ Accordion */}
      {faqQuestions.length > 0 && (
        <section className="pb-14">
          <div className="mx-auto max-w-4xl px-5 sm:px-8">
            <div className="mb-8 text-center">
              <Badge variant="cobalt" className="mb-3">
                Technical Clarifications
              </Badge>
              <h2 className="font-serif text-3xl font-bold text-[#082117]">
                {s4.text_1 || 'Frequently Asked Technical Questions'}
              </h2>
            </div>
            <Accordion type="single" collapsible defaultValue="faq-0" className="space-y-3">
              {faqQuestions.map((q, idx) => (
                <AccordionItem key={idx} value={`faq-${idx}`}>
                  <AccordionTrigger>{q}</AccordionTrigger>
                  <AccordionContent>
                    {defaultAnswers[idx % defaultAnswers.length]}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      )}

      {/* Section 6: Discipline CTA Banner */}
      <CtaBannerWidget
        settings={{
          badge: `${page.title} Tender Desk`,
          title: s5.text_1 || `Have Drawings for ${page.title}?`,
          subtitle: s5.text_2,
          btn1_text: s5.btn_1_text || 'WhatsApp Drawings (+8801406080220) →',
          btn1_url: s5.btn_1_url || 'https://wa.me/+8801406080220',
          btn2_text: s5.btn_2_text || 'Contact Head Office',
          btn2_url: s5.btn_2_url || '/contact-us',
        }}
      />
    </div>
  );
}

function formatBytes(bytes) {
  const n = Number(bytes) || 0;
  if (n <= 0) return 'Document';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * 10. TECHNICAL RESOURCES & DOCUMENT DOWNLOADS PAGE (/resources)
 * Customers can search, filter by engineering division, Read Online in a new browser tab (inline PDF), or Download in 1 click.
 */
export function ResourcesRedesigned({ page }) {
  const API_V1 = '/api/v1';
  const s0 = page.sections?.[0]?.settings || {};
  const s1 = page.sections?.[1]?.settings || {};

  const [docs, setDocs] = useState(() =>
    Array.isArray(page.resourcesList) ? page.resourcesList : []
  );
  const [catFilter, setCatFilter] = useState('all');
  const [query, setQuery] = useState('');

  // Sync live resources list on client mount (useful inside CMS Live Preview too)
  useEffect(() => {
    fetch(`${API_V1}/resources`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((payload) => {
        const items = payload?.data?.items;
        if (Array.isArray(items)) {
          setDocs(items);
        }
      })
      .catch(() => {});
  }, [API_V1, page?.updatedAt]);

  const resolveViewUrl = (doc) => {
    if (doc?.fileUrl?.startsWith('http')) return doc.fileUrl;
    if (doc?.id) return `${API_V1}/resources/${doc.id}/view`;
    if (!doc?.fileUrl) return '#';
    return doc.fileUrl;
  };

  const resolveDownloadUrl = (doc) => {
    if (!doc?.id) return resolveViewUrl(doc);
    return `${API_V1}/resources/${doc.id}/download`;
  };

  const categories = [
    { id: 'all', label: `All Documents (${docs.length})` },
    { id: 'corporate', label: 'Corporate & Pre-Qual' },
    { id: 'civil', label: 'Civil & Structural' },
    { id: 'hvac', label: 'HVAC & Cleanrooms' },
    { id: 'panels', label: 'Panels & Glazing' },
  ];

  const qLower = query.trim().toLowerCase();
  const filteredDocs = docs.filter((d) => {
    const matchCat = catFilter === 'all' || d.category === catFilter;
    if (!matchCat) return false;
    if (!qLower) return true;
    return (
      (d.title || '').toLowerCase().includes(qLower) ||
      (d.description || '').toLowerCase().includes(qLower) ||
      (d.badge || '').toLowerCase().includes(qLower) ||
      (d.fileExt || '').toLowerCase().includes(qLower)
    );
  });

  return (
    <div>
      <InnerSpotlightHeader
        badge={s0.badge || 'Technical Documentation & Client Downloads'}
        title={s0.text_1 || 'Engineering Specifications, Profiles & Compliance Guides.'}
        subtitle={
          s0.text_2 ||
          'Read online or download official Star Engineering pre-qualification profiles, BNBC structural checklists, ISO cleanroom standards, and technical datasheets.'
        }
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Resources' }]}
      />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
          {/* Semantic <search> Filter & Keyword Search Bar */}
          <search className="mb-10 rounded-3xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-sm">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              {/* Category Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                {categories.map((cat) => {
                  const active = catFilter === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCatFilter(cat.id)}
                      className={cn(
                        'relative isolate min-h-9 rounded-full px-4 py-2 text-xs font-bold transition-colors cursor-pointer border',
                        active
                          ? 'border-transparent text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-emerald-500/40 hover:text-slate-900'
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="resources-cat-pill"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                          className="absolute inset-0 -z-10 rounded-full bg-[#0d5c3a]"
                        />
                      )}
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              {/* Keyword Search Input */}
              <div className="relative w-full lg:w-80">
                <label htmlFor="resources-search-input" className="sr-only">
                  Search engineering documents
                </label>
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
                />
                <Input
                  id="resources-search-input"
                  name="q"
                  type="search"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search specs, BNBC, ISO, PDF..."
                  className="h-10 rounded-full pl-10 text-xs"
                />
              </div>
            </div>
          </search>

          {/* Document Cards Grid */}
          {filteredDocs.length === 0 ? (
            <Card className="p-12 text-center">
              <FileText className="mx-auto size-10 text-slate-300" aria-hidden="true" />
              <h2 className="mt-3 font-serif text-2xl font-bold text-[#082117]">
                No Matching Documents Found
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Try clearing your search filter or selecting &ldquo;All Documents&rdquo;.
              </p>
            </Card>
          ) : (
            <motion.div layout className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {filteredDocs.map((doc) => {
                  const ext = (doc.fileExt || 'PDF').toUpperCase();
                  const isSheet = ['XLS', 'XLSX', 'CSV'].includes(ext);
                  const DocIcon = isSheet ? FileSpreadsheet : FileText;

                  return (
                    <motion.article
                      key={doc.id}
                      layout
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.25 }}
                      className="group flex h-full flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_14px_38px_-14px_rgba(15,43,72,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-emerald-500/45 hover:shadow-[0_24px_48px_-14px_rgba(13,92,58,0.16)]"
                    >
                      <div>
                        {/* Top Metadata Row */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/10 text-[#0d5c3a] transition-transform duration-300 group-hover:scale-105">
                              <DocIcon className="size-5" aria-hidden="true" />
                            </span>
                            <div>
                              <span className="inline-flex items-center rounded-md bg-[#082117] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                                {ext}
                              </span>
                              <div className="mt-1 font-mono text-[11px] font-medium text-slate-400">
                                {formatBytes(doc.fileSize)}
                                {doc.version ? ` • ${doc.version}` : ''}
                              </div>
                            </div>
                          </div>

                          <Badge variant="emerald" className="text-[10px]">
                            {doc.badge || 'Technical Doc'}
                          </Badge>
                        </div>

                        {/* Title & Description */}
                        <h2 className="mt-5 font-serif text-[1.4rem] font-bold leading-snug text-[#082117]">
                          {doc.title}
                        </h2>
                        {doc.description && (
                          <p className="sec-prose-pretty mt-2 text-sm leading-relaxed text-slate-600">
                            {doc.description}
                          </p>
                        )}
                      </div>

                      {/* Side-by-Side Equal-Width Read & Download Actions */}
                      <footer className="mt-6 grid grid-cols-2 items-stretch gap-2.5 border-t border-dashed border-slate-200 pt-4">
                        <a
                          href={resolveViewUrl(doc)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Read Online: ${doc.title} (opens PDF in new tab)`}
                          className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-[#082117] no-underline transition-colors hover:border-emerald-500/50 hover:bg-emerald-50/60 hover:text-[#0d5c3a]"
                        >
                          <BookOpen className="size-3.5 shrink-0 text-[#0d5c3a]" aria-hidden="true" />
                          <span>Read Online</span>
                          <ExternalLink className="size-3 shrink-0 opacity-65" aria-hidden="true" />
                        </a>

                        <a
                          href={resolveDownloadUrl(doc)}
                          download={doc.originalName || true}
                          className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-[#0d5c3a] px-3 py-2 text-xs font-bold text-white no-underline shadow-sm transition-all hover:bg-[#082117] hover:shadow"
                        >
                          <Download className="size-3.5 shrink-0" aria-hidden="true" />
                          <span>Download</span>
                        </a>
                      </footer>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </section>

      <CtaBannerWidget
        settings={{
          badge: 'Engineering Documentation Desk',
          title: s1.text_1 || 'Need Project-Specific CAD Drawings or a Custom BOQ?',
          subtitle:
            s1.text_2 ||
            'Our structural, HVAC, and glazing engineers prepare tailored shop drawings and itemized tender estimates within 24–48 hours.',
          btn1_text: s1.btn_1_text || 'Request Custom BOQ via WhatsApp →',
          btn1_url: s1.btn_1_url || 'https://wa.me/+8801406080220',
          btn2_text: s1.btn_2_text || 'Contact Engineering Desk',
          btn2_url: s1.btn_2_url || '/contact-us',
        }}
      />
    </div>
  );
}
