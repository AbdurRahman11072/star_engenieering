import React from 'react';
import { notFound } from 'next/navigation';
import PageRenderer from '@/components/PageRenderer';
import { pageService } from '@/services/page.service';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const page = await pageService.getPageBySlug(slug);
  if (!page) return {};
  return {
    title: `${page.title} | Engineering Services | Star Engineering Corporation`,
  };
}

export default async function ServiceDetailPage({ params }) {
  const { slug } = await params;
  const page = await pageService.getPageBySlug(slug);

  if (!page) {
    notFound();
  }

  return <PageRenderer page={page} />;
}
