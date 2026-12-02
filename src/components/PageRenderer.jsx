'use client';

import React from 'react';
import Link from 'next/link';
import { Sliders } from 'lucide-react';
import {
  HeroWidget,
  PillarsWidget,
  DeliveryWidget,
  ProjectsWidget,
  IndustriesWidget,
  ReviewsWidget,
  EstimatorWidget,
  FaqWidget,
  CtaBannerWidget,
} from './HomeWidgets';
import {
  AboutUsRedesigned,
  ServicesRedesigned,
  ProjectsRedesigned,
  GalleryRedesigned,
  ContactUsRedesigned,
  ServiceDetailRedesigned,
  ResourcesRedesigned,
} from './InnerPagesRedesigned';
import SmartSectionRenderer from './SmartSectionRenderer';

const HOME_WIDGET_MAP = {
  sec_hero_widget: HeroWidget,
  sec_pillars_widget: PillarsWidget,
  sec_delivery_widget: DeliveryWidget,
  sec_projects_widget: ProjectsWidget,
  sec_industries_widget: IndustriesWidget,
  sec_reviews_widget: ReviewsWidget,
  sec_estimator_widget: EstimatorWidget,
  sec_faq_widget: FaqWidget,
  sec_cta_banner_widget: CtaBannerWidget,
};

const INNER_PAGE_MAP = {
  'about-us': AboutUsRedesigned,
  services: ServicesRedesigned,
  projects: ProjectsRedesigned,
  gallery: GalleryRedesigned,
  resources: ResourcesRedesigned,
  'contact-us': ContactUsRedesigned,
  'civil-construction': ServiceDetailRedesigned,
  'total-hvac-solution': ServiceDetailRedesigned,
  'thai-aluminum-glass-works': ServiceDetailRedesigned,
  'sandwich-panel-installation': ServiceDetailRedesigned,
};

export default function PageRenderer({ page, hideCmsFloatingBtn = false }) {
  if (!page) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 py-20 text-center">
        <h2 className="font-serif text-3xl font-bold text-[#082117]">Page Not Found</h2>
        <Link
          href="/"
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#0d5c3a] px-6 py-2.5 text-sm font-bold text-white no-underline"
        >
          &larr; Return Home
        </Link>
      </div>
    );
  }

  const isDynamicServiceDetail =
    page.isServiceDetail || (page.route?.startsWith('/services/') && page.slug !== 'services');
  const RedesignedInnerPage =
    INNER_PAGE_MAP[page.slug] || (isDynamicServiceDetail ? ServiceDetailRedesigned : null);

  return (
    <main className="relative min-h-[75vh]">
      {RedesignedInnerPage ? (
        <RedesignedInnerPage page={page} />
      ) : (
        (page.sections || []).map((section) => {
          const DedicatedComponent = HOME_WIDGET_MAP[section.widgetType];
          if (DedicatedComponent) {
            return <DedicatedComponent key={section.id} settings={section.settings} />;
          }
          return <SmartSectionRenderer key={section.id} section={section} />;
        })
      )}
    </main>
  );
}
