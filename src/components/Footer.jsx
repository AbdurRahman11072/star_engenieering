'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  ShieldCheck,
  FileSpreadsheet,
  Radio,
  MapPin,
  PhoneCall,
  ArrowRight,
  ArrowUp,
  ChevronRight,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { submitInquiryAction } from '@/actions/inquiry.actions';

const RIBBON_ICONS = [CheckCircle2, ShieldCheck, FileSpreadsheet, Radio];

export default function Footer({ siteSettings }) {
  const pathname = usePathname();
  const [inquiryInput, setInquiryInput] = useState('');
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 380);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (pathname && (pathname.startsWith('/cms') || pathname.startsWith('/dashboard'))) {
    return null;
  }

  const s = siteSettings || {};
  const f = s.footer || {};
  const logoUrl = s.logoUrl || '/uploads/2026/05/logo-tr.png';
  const phone = s.phone || '+8801406080220';
  const address = s.address || 'B/9, South Banasree, Dhaka-1219, Bangladesh';
  const brandTitle = f.brandTitle || 'Star Engineering';
  const brandSub = f.brandSub || 'Corporation • Bangladesh';
  const desc =
    f.description ||
    'Premier multi-disciplinary engineering contractor delivering heavy RCC framing, ISO pharmaceutical cleanrooms, walk-in cold storage facilities, and modern architectural glass facades nationwide.';
  const copyright =
    f.copyright || `© ${new Date().getFullYear()} Star Engineering Corporation. All rights reserved.`;
  const statusText = f.statusText || 'Deployment Standby Nationwide';
  const badges = f.badges || ['BNBC 2020 Compliant', 'ISO 9001:2015 Ready', 'PWD & RAJUK Standard'];
  const ribbon = f.ribbon || [
    { title: '50+ Turnkey Deliveries', subtitle: 'Industrial, Commercial & Civic' },
    { title: 'BNBC 2020 & ISO Standards', subtitle: 'Strict Structural & MEP Compliance' },
    { title: 'Fast BOQ & Tender Audit', subtitle: 'Quotes Reviewed in 24–48 Hours' },
    { title: 'Engineering Squad Standby', subtitle: 'Dhaka HQ & Nationwide Deployment' },
  ];

  const handleFooterTender = async (e) => {
    e.preventDefault();
    const val = inquiryInput.trim();
    if (!val) return;
    await submitInquiryAction({
      name: 'Footer Tender Gateway Visitor',
      phone: val,
      discipline: 'Direct Tender Gateway',
      message: `Quick footer tender inquiry: ${val}`,
    }).catch(() => {});
    const text = encodeURIComponent(
      `Hello Star Engineering, I would like to request a tender review/BOQ for: ${val}`
    );
    window.open(`https://wa.me/${phone.replace(/[^0-9+]/g, '')}?text=${text}`, '_blank');
    setInquiryInput('');
  };

  return (
    <>
      <footer className="relative isolate overflow-hidden border-t border-emerald-500/25 bg-[#04100b] text-slate-300 bg-architectural-grid-dark">
        {/* Top Radial Emerald Ambient Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 -z-10 h-[360px] w-[1100px] -translate-x-1/2 bg-[radial-gradient(ellipse_at_50%_0%,rgba(16,185,129,0.14)_0%,transparent_70%)]"
        />

        {/* 1. Pre-Footer Authority Bento Strip */}
        <div className="border-b border-white/10 bg-[#061911]/80 backdrop-blur-md">
          <div className="mx-auto grid max-w-[1380px] grid-cols-1 gap-4 px-5 py-5 sm:grid-cols-2 lg:grid-cols-4 sm:px-8">
            {ribbon.map((item, idx) => {
              const IconComp = RIBBON_ICONS[idx % RIBBON_ICONS.length];
              return (
                <div
                  key={idx}
                  className="flex items-center gap-3.5 rounded-2xl border border-white/[0.07] bg-white/[0.03] px-4 py-3 transition-colors hover:border-emerald-400/30 hover:bg-white/[0.06]"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-400/15 text-emerald-300">
                    <IconComp className="size-4" />
                  </span>
                  <div className="leading-tight">
                    <div className="text-sm font-bold text-white">{item.title}</div>
                    <div className="mt-0.5 text-xs text-slate-400">{item.subtitle}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. Main 4-Column Architectural Grid */}
        <div className="mx-auto max-w-[1380px] px-5 py-14 sm:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
            {/* Col 1: Brand Identity */}
            <div className="lg:col-span-4">
              <Link href="/" className="inline-flex items-center gap-3.5 no-underline">
                <img
                  src={logoUrl}
                  alt={brandTitle}
                  className="size-12 rounded-2xl bg-white p-1.5 object-contain shadow-[0_0_20px_rgba(16,185,129,0.35)]"
                />
                <div>
                  <h3 className="font-serif text-2xl font-bold leading-none text-white m-0">
                    {brandTitle}
                  </h3>
                  <span className="mt-1 block text-[11px] font-bold uppercase tracking-[0.15em] text-emerald-400">
                    {brandSub}
                  </span>
                </div>
              </Link>

              <p className="mt-4 text-sm leading-relaxed text-slate-400">{desc}</p>

              <div className="mt-5 space-y-2.5 text-sm">
                <div className="flex items-start gap-2.5 text-slate-300">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-emerald-400" />
                  <span>{address}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <PhoneCall className="size-4 shrink-0 text-emerald-400" />
                  <a
                    href={`https://wa.me/${phone.replace(/[^0-9+]/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono font-bold text-emerald-300 no-underline hover:text-white"
                  >
                    {phone}
                  </a>
                </div>
              </div>
            </div>

            {/* Col 2: Engineering Disciplines */}
            <div className="lg:col-span-3">
              <h4 className="text-xs font-extrabold uppercase tracking-[0.14em] text-white">
                Engineering Disciplines
              </h4>
              <div className="mt-2 h-0.5 w-8 rounded-full bg-emerald-500" />
              <ul className="mt-5 space-y-3 list-none p-0 m-0">
                {[
                  { label: 'Civil & Heavy RCC Framing', href: '/services/civil-construction' },
                  { label: 'Total HVAC & Cleanroom Systems', href: '/services/total-hvac-solution' },
                  { label: 'Sandwich Panels & Cold Rooms', href: '/services/sandwich-panel-installation' },
                  { label: 'Thai Aluminium & Curtain Wall', href: '/services/thai-aluminum-glass-works' },
                  ...(Array.isArray(f.extraServices) ? f.extraServices : []),
                  { label: 'Landmark Project Portfolio', href: '/projects' },
                ].map((l, i) => (
                  <li key={i}>
                    <Link
                      href={l.href}
                      className="group inline-flex items-center gap-2 text-sm text-slate-400 no-underline transition-colors hover:text-emerald-300"
                    >
                      <ChevronRight className="size-3.5 text-emerald-500 transition-transform group-hover:translate-x-0.5" />
                      <span>{l.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 3: Company & Governance */}
            <div className="lg:col-span-2">
              <h4 className="text-xs font-extrabold uppercase tracking-[0.14em] text-white">
                Company &amp; Works
              </h4>
              <div className="mt-2 h-0.5 w-8 rounded-full bg-emerald-500" />
              <ul className="mt-5 space-y-3 list-none p-0 m-0">
                {[
                  { label: 'About Star Engineering', href: '/about-us' },
                  { label: 'All Engineering Services', href: '/services' },
                  { label: 'Site Supervision Gallery', href: '/gallery' },
                  { label: 'Technical Resources & Docs', href: '/resources' },
                  { label: 'Submit Tender Drawings', href: '/contact-us' },
                ].map((l, i) => (
                  <li key={i}>
                    <Link
                      href={l.href}
                      className="group inline-flex items-center gap-2 text-sm text-slate-400 no-underline transition-colors hover:text-emerald-300"
                    >
                      <ChevronRight className="size-3.5 text-emerald-500 transition-transform group-hover:translate-x-0.5" />
                      <span>{l.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 4: Direct Tender Gateway Card */}
            <div className="lg:col-span-3">
              <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-5 backdrop-blur-md">
                <h4 className="text-xs font-extrabold uppercase tracking-[0.14em] text-white m-0">
                  Direct Tender Gateway
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  Send your phone number or tender scope directly to our senior structural &amp; MEP engineers in Dhaka.
                </p>
                <form onSubmit={handleFooterTender} className="mt-4 space-y-2.5">
                  <Input
                    id="footer-tender-input"
                    name="tenderInquiry"
                    type="text"
                    value={inquiryInput}
                    onChange={(e) => setInquiryInput(e.target.value)}
                    placeholder="Phone or project scope..."
                    required
                    className="border-white/15 bg-black/40 text-white placeholder:text-slate-500 focus-visible:ring-emerald-500"
                  />
                  <Button type="submit" variant="emerald" className="w-full">
                    <span>Dispatch to Engineering</span>
                    <ArrowRight className="size-4" />
                  </Button>
                </form>
                <div className="mt-3 flex items-center gap-2 text-[11px] font-medium text-emerald-300/90">
                  <CheckCircle2 className="size-3.5 shrink-0 text-emerald-400" />
                  <span>Transparent BOQ turnaround in 24–48h</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Bottom Legal & Standards Bar */}
        <div className="border-t border-white/10 bg-[#020805] py-5">
          <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-4 px-5 sm:px-8">
            <div className="text-xs text-slate-500">{copyright}</div>

            <div className="flex flex-wrap items-center gap-2">
              {badges.map((b, i) => (
                <Badge
                  key={i}
                  variant="dark"
                  className="border-white/10 bg-white/5 text-[10px] font-semibold text-slate-300"
                >
                  {b}
                </Badge>
              ))}
            </div>

            <div className="flex items-center gap-2 pr-12 text-xs font-semibold text-emerald-300">
              <span className="size-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
              <span>{statusText}</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Animated Back-to-Top Button */}
      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.8, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 16 }}
            whileHover={{ scale: 1.08, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Scroll back to top"
            className="fixed right-6 bottom-6 z-[990] flex size-12 items-center justify-center rounded-full bg-gradient-to-br from-[#0d5c3a] to-[#10b981] text-white shadow-[0_10px_28px_rgba(16,185,129,0.45)] border border-white/20 cursor-pointer"
          >
            <ArrowUp className="size-5" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
