import React from 'react';
import { cookies } from 'next/headers';
import CmsStudioClient from '@/components/CmsStudioClient';
import { getApiV1Base } from '@/lib/api';
import { siteService } from '@/services/site.service';
import { pageService } from '@/services/page.service';
import { contentService } from '@/services/content.service';

export const dynamic = 'force-dynamic';

export default async function DashboardPage({ searchParams }) {
  const sp = (await searchParams) || {};
  const initialPageSlug = sp.page || 'home';
  const initialTab = sp.tab || (sp.page ? 'pages' : 'overview');

  let initialAuthenticated = false;
  let initialInquiries = [];
  let initialData = null;

  try {
    const cookieStore = await cookies();
    const cookieHeader = cookieStore.toString();
    if (cookieHeader.includes('sec_token=')) {
      const meRes = await fetch(`${getApiV1Base()}/auth/me`, {
        headers: { Cookie: cookieHeader },
        cache: 'no-store',
      });
      if (meRes.ok) {
        initialAuthenticated = true;
        const [
          pagesList,
          siteSettings,
          mediaList,
          inqRes,
          servicesData,
          galleryData,
          projectsData,
          resourcesData,
          currentPage,
        ] = await Promise.all([
          pageService.getPagesList(),
          siteService.getSiteSettings(),
          contentService.getMedia(),
          fetch(`${getApiV1Base()}/inquiries`, {
            headers: { Cookie: cookieHeader },
            cache: 'no-store',
          }),
          contentService.getServices(),
          contentService.getGallery(),
          contentService.getProjects(),
          contentService.getResources(),
          pageService.getPageBySlug(initialPageSlug),
        ]);

        if (inqRes.ok) {
          const inqJson = await inqRes.json().catch(() => null);
          initialInquiries = inqJson?.data || [];
        }

        initialData = {
          pagesList: pagesList || [],
          siteSettings: siteSettings || null,
          mediaList: mediaList || [],
          inquiriesList: initialInquiries,
          servicesData: servicesData || { coreServices: [], customServices: [] },
          galleryItems: galleryData?.items || [],
          projectItems: projectsData?.items || [],
          resourcesList: resourcesData?.items || [],
          currentPage: currentPage || null,
        };
      }
    }
  } catch {
    // Fall back gracefully to client login
  }

  return (
    <CmsStudioClient
      initialAuthenticated={initialAuthenticated}
      initialPageSlug={initialPageSlug}
      initialTab={initialTab}
      initialData={initialData}
    />
  );
}
