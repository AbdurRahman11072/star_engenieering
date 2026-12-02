import React from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { siteService } from '@/services/site.service';

export default async function PublicLayout({ children }) {
  const siteSettings = await siteService.getSiteSettings();

  return (
    <>
      <Navbar siteSettings={siteSettings} />
      <main className="flex-1 relative">{children}</main>
      <Footer siteSettings={siteSettings} />
    </>
  );
}
