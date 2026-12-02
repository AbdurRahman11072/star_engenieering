import React from 'react';
import PageRenderer from '@/components/PageRenderer';
import { pageService } from '@/services/page.service';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const page = await pageService.getPageBySlug('home');
  return <PageRenderer page={page} />;
}
