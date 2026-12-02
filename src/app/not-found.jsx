import React from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { siteService } from '@/services/site.service';

export default async function NotFoundPage() {
  const siteSettings = await siteService.getSiteSettings();

  return (
    <>
      <Navbar siteSettings={siteSettings} />
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-28 text-center">
        <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1 text-xs font-bold uppercase tracking-widest text-[#0d5c3a]">
          404 • Route Not Found
        </span>
        <h1 className="mt-5 font-serif text-4xl font-bold text-[#082117] sm:text-5xl">
          Engineering Page Not Found
        </h1>
        <p className="mt-3 max-w-md text-sm text-slate-600">
          The page or division route you requested may have moved or been updated inside Star Engineering Studio.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-11 items-center rounded-full bg-[#0d5c3a] px-6 text-sm font-bold text-white no-underline transition hover:bg-[#082117]"
          >
            Return to Home
          </Link>
          <Link
            href="/services"
            className="inline-flex h-11 items-center rounded-full border border-slate-300 bg-white px-6 text-sm font-bold text-[#082117] no-underline transition hover:border-emerald-500"
          >
            Explore Services
          </Link>
        </div>
      </main>
      <Footer siteSettings={siteSettings} />
    </>
  );
}
