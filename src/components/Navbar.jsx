'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  Menu,
  X,
  Building2,
  Wind,
  Snowflake,
  Layers,
  Sliders,
  ArrowUpRight,
} from 'lucide-react';
import { ScrollProgressBar, MagneticWrapper } from '@/components/ui/gsap-animations';
import { cn } from '@/lib/utils';

const SERVICE_ICONS = [Building2, Wind, Snowflake, Layers];
const SERVICE_SUBTITLES = [
  'Heavy RCC, piling & seismic towers',
  'ISO 14644 cleanrooms, VRF & chillers',
  'PUF/PIR cold storage & roof cladding',
  'Unitized curtain walls & spider glass',
];

export default function Navbar({ siteSettings }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (pathname && (pathname.startsWith('/cms') || pathname.startsWith('/dashboard'))) {
    return null;
  }

  const s = siteSettings || {};
  const nav = s.navbar || {};
  const title = s.siteTitle || 'Star Engineering Corporation';
  const brandSubline = s.brandTagline || 'Civil • HVAC • Cleanroom • Glazing';
  const logoUrl = s.logoUrl || '/uploads/2026/05/logo-tr.png';
  const ctaText = nav.ctaText || 'Request a Quote';
  const ctaUrl = nav.ctaUrl || '/contact-us';
  const ctaBg = nav.ctaBgColor && nav.ctaBgColor !== '#ffffff' ? nav.ctaBgColor : '#082117';
  const ctaColor = nav.ctaBgColor && nav.ctaBgColor !== '#ffffff' ? nav.ctaTextColor || '#ffffff' : '#ffffff';

  const links = nav.links || [
    { label: 'Home', href: '/' },
    { label: 'About Us', href: '/about-us' },
    {
      label: 'Services',
      href: '/services',
      children: [
        { label: 'Civil Construction', href: '/services/civil-construction' },
        { label: 'Total HVAC Solution', href: '/services/total-hvac-solution' },
        { label: 'Sandwich Panel Installation', href: '/services/sandwich-panel-installation' },
        { label: 'Thai Aluminum & Glass Works', href: '/services/thai-aluminum-glass-works' },
      ],
    },
    { label: 'Gallery', href: '/gallery' },
    { label: 'Projects', href: '/projects' },
    { label: 'Resources', href: '/resources' },
    { label: 'Contact Us', href: '/contact-us' },
  ];

  const isActive = (href) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname?.startsWith(href + '/');
  };

  return (
    <>
      <ScrollProgressBar />
      <header
        className={cn(
          'sticky top-0 z-[1000] w-full transition-all duration-300',
          scrolled
            ? 'border-b border-slate-200/80 bg-white/90 py-2.5 shadow-[0_8px_30px_rgb(0,0,0,0.05)] backdrop-blur-xl'
            : 'border-b border-transparent bg-white/75 py-3.5 backdrop-blur-md'
        )}
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-5 sm:px-8">
          {/* Brand Logo & Title */}
          <Link href="/" className="group flex shrink-0 items-center gap-3 no-underline">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-sm transition-transform duration-300 group-hover:scale-105">
              <img src={logoUrl} alt={title} className="h-full w-full object-contain" />
            </div>
            <div className="flex flex-col">
              <span className="whitespace-nowrap font-sans text-[0.98rem] font-extrabold tracking-tight text-[#082117] transition-colors group-hover:text-[#0d5c3a] xl:text-[1.05rem]">
                {title}
              </span>
              <span className="hidden whitespace-nowrap text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-700 xl:block">
                {brandSubline}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Pill Bar */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-0.5 rounded-full border border-slate-200/80 bg-slate-100/80 p-1 backdrop-blur-md"
          >
            {links.map((item, idx) => {
              const active = isActive(item.href);

              if (item.children && item.children.length > 0) {
                return (
                  <div
                    key={idx}
                    className="relative"
                    onMouseEnter={() => setServicesOpen(true)}
                    onMouseLeave={() => setServicesOpen(false)}
                  >
                    <Link
                      href={item.href}
                      className={cn(
                        'relative z-10 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold no-underline transition-colors',
                        active ? 'text-[#082117]' : 'text-slate-600 hover:text-slate-900'
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="sec-nav-pill"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                          className="absolute inset-0 -z-10 rounded-full bg-white shadow-sm ring-1 ring-slate-200/80"
                        />
                      )}
                      <span>{item.label}</span>
                      <ChevronDown
                        className={cn(
                          'size-3.5 transition-transform duration-200',
                          servicesOpen && 'rotate-180'
                        )}
                      />
                    </Link>

                    <AnimatePresence>
                      {servicesOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.98 }}
                          transition={{ duration: 0.18, ease: 'easeOut' }}
                          className="absolute top-full left-1/2 z-50 w-[520px] -translate-x-1/2 pt-3"
                        >
                          <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white/98 p-3 shadow-[0_28px_60px_-15px_rgba(8,33,23,0.2)] backdrop-blur-xl">
                            <div className="grid grid-cols-2 gap-2">
                              {item.children.map((sub, sIdx) => {
                                const IconComp = SERVICE_ICONS[sIdx % SERVICE_ICONS.length];
                                const subActive = isActive(sub.href);
                                return (
                                  <Link
                                    key={sIdx}
                                    href={sub.href}
                                    className={cn(
                                      'group/sub flex items-start gap-3 rounded-2xl p-3 no-underline transition-all',
                                      subActive
                                        ? 'bg-emerald-500/10 text-[#0d5c3a]'
                                        : 'hover:bg-slate-50 text-slate-800'
                                    )}
                                  >
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-[#0d5c3a] transition-transform group-hover/sub:scale-105">
                                      <IconComp className="size-4" />
                                    </span>
                                    <div>
                                      <div className="text-sm font-bold leading-snug text-slate-900 group-hover/sub:text-[#0d5c3a]">
                                        {sub.label}
                                      </div>
                                      <div className="mt-0.5 text-xs text-slate-500">
                                        {sub.subtitle || SERVICE_SUBTITLES[sIdx] || 'Turnkey engineering execution'}
                                      </div>
                                    </div>
                                  </Link>
                                );
                              })}
                            </div>
                            <div className="mt-2 flex items-center justify-between rounded-2xl bg-[#082117] px-4 py-2.5 text-xs text-emerald-100">
                              <span>Single-source turnkey delivery across Bangladesh</span>
                              <Link
                                href="/services"
                                className="inline-flex items-center gap-1 font-bold text-emerald-300 no-underline hover:text-white"
                              >
                                <span>All Services</span>
                                <ArrowUpRight className="size-3.5" />
                              </Link>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }

              return (
                <Link
                  key={idx}
                  href={item.href}
                  className={cn(
                    'relative z-10 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-semibold no-underline transition-colors',
                    active ? 'text-[#082117]' : 'text-slate-600 hover:text-slate-900'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="sec-nav-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-full bg-white shadow-sm ring-1 ring-slate-200/80"
                    />
                  )}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden lg:flex shrink-0 items-center gap-2.5">
            <MagneticWrapper strength={0.18}>
              <Link
                href={ctaUrl}
                style={{ backgroundColor: ctaBg, color: ctaColor }}
                className="inline-flex min-h-10 whitespace-nowrap items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold no-underline shadow-md transition-all hover:brightness-110"
              >
                <span>{ctaText}</span>
                <ArrowUpRight className="size-4 shrink-0" />
              </Link>
            </MagneticWrapper>
          </div>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Navigation Menu"
            aria-expanded={mobileOpen}
            className="inline-flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-900 shadow-sm lg:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>

        {/* Mobile Animated Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="overflow-hidden border-t border-slate-200 bg-white lg:hidden"
            >
              <div className="space-y-2 px-6 py-5">
                {links.map((item, idx) => (
                  <div key={idx}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        'block rounded-xl px-3 py-2.5 text-base font-bold no-underline',
                        isActive(item.href)
                          ? 'bg-emerald-500/10 text-[#0d5c3a]'
                          : 'text-slate-800 hover:bg-slate-50'
                      )}
                    >
                      {item.label}
                    </Link>
                    {item.children && (
                      <div className="mt-1 ml-4 space-y-1 border-l-2 border-emerald-500/25 pl-3">
                        {item.children.map((sub, sIdx) => (
                          <Link
                            key={sIdx}
                            href={sub.href}
                            onClick={() => setMobileOpen(false)}
                            className="block py-1.5 text-sm font-medium text-slate-600 no-underline hover:text-[#0d5c3a]"
                          >
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-100">
                  <Link
                    href={ctaUrl}
                    onClick={() => setMobileOpen(false)}
                    style={{ backgroundColor: ctaBg, color: ctaColor }}
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold no-underline shadow-md"
                  >
                    <span>{ctaText}</span>
                    <ArrowUpRight className="size-4" />
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
