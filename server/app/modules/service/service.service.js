const { readDb, writeDb } = require('../../../lib/db');
const AppError = require('../../error/AppError');

const CORE_SERVICES = [
  {
    slug: 'civil-construction',
    title: 'Civil & Structural Construction',
    badge: 'Civil & Structural',
    route: '/services/civil-construction',
    isCore: true,
  },
  {
    slug: 'total-hvac-solution',
    title: 'Total HVAC & Sterile Cleanrooms',
    badge: 'HVAC & Cleanrooms',
    route: '/services/total-hvac-solution',
    isCore: true,
  },
  {
    slug: 'sandwich-panel-installation',
    title: 'Sandwich Panels & Cold Storages',
    badge: 'Thermal Cold Chain',
    route: '/services/sandwich-panel-installation',
    isCore: true,
  },
  {
    slug: 'thai-aluminum-glass-works',
    title: 'Thai Aluminium & Glass Works',
    badge: 'Architectural Facades',
    route: '/services/thai-aluminum-glass-works',
    isCore: true,
  },
];

function slugifyService(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const ServiceService = {
  slugifyService,

  /** Returns core and custom engineering services. */
  getAllServices() {
    const db = readDb();
    const custom = Array.isArray(db.customServices) ? db.customServices : [];
    return {
      coreServices: CORE_SERVICES,
      customServices: custom,
    };
  },

  /** Creates a custom engineering division, sub-page, and nav/footer links. */
  createService(body) {
    const db = readDb();
    const {
      title,
      slug,
      badge,
      desc,
      img,
      accentColor,
      waUrl,
      cap1Title,
      cap1Desc,
      cap2Title,
      cap2Desc,
      cap3Title,
      cap3Desc,
    } = body || {};

    if (!title || !String(title).trim()) {
      throw new AppError(400, 'Service title is required');
    }

    const cleanTitle = String(title).trim();
    const cleanSlug = slugifyService(slug || cleanTitle);
    if (!cleanSlug || cleanSlug.length < 2) {
      throw new AppError(400, 'Please provide a valid URL slug (e.g. fire-safety-systems)');
    }
    if (db.pages?.[cleanSlug]) {
      throw new AppError(409, `A page or service with slug "${cleanSlug}" already exists`);
    }

    const cleanBadge = (badge && String(badge).trim()) || 'Specialized Division';
    const cleanDesc =
      (desc && String(desc).trim()) ||
      `Turnkey ${cleanTitle.toLowerCase()} engineered, fabricated, and commissioned across Bangladesh.`;
    const cleanImg = (img && String(img).trim()) || '/uploads/2026/06/construction-team-1024x576-1.jpg';
    const cleanColor = /^#[0-9a-fA-F]{6}$/.test(accentColor || '') ? accentColor : '#0d5c3a';
    const defaultWa = `https://wa.me/+8801406080220?text=${encodeURIComponent(
      `Hello Star Engineering, I am inquiring about ${cleanTitle}`
    )}`;
    const cleanWa = (waUrl && String(waUrl).trim()) || defaultWa;

    const newService = {
      id: 'srv_' + Date.now(),
      slug: cleanSlug,
      title: cleanTitle,
      badge: cleanBadge,
      desc: cleanDesc,
      img: cleanImg,
      accentColor: cleanColor,
      waUrl: cleanWa,
      route: `/services/${cleanSlug}`,
      isCore: false,
      createdAt: new Date().toISOString(),
    };

    db.customServices = [...(Array.isArray(db.customServices) ? db.customServices : []), newService];

    if (db.pages?.services?.sections?.[1]) {
      db.pages.services.sections[1].settings = {
        ...db.pages.services.sections[1].settings,
        extra_services: db.customServices,
      };
      db.pages.services.updatedAt = new Date().toISOString();
    }

    const c1T = (cap1Title && String(cap1Title).trim()) || `${cleanTitle} Design & BOQ`;
    const c1D =
      (cap1Desc && String(cap1Desc).trim()) ||
      'Complete engineering drawings, load analysis, and transparent item-by-item BOQ within 24–48 hours.';
    const c2T = (cap2Title && String(cap2Title).trim()) || 'Turnkey Fabrication & Supply';
    const c2D =
      (cap2Desc && String(cap2Desc).trim()) ||
      'Certified industrial materials, precision installation, and strict site safety supervision.';
    const c3T = (cap3Title && String(cap3Title).trim()) || 'Testing, QA & Commissioning';
    const c3D =
      (cap3Desc && String(cap3Desc).trim()) ||
      'Full performance verification, regulatory compliance sign-off, and long-term maintenance support.';

    db.pages[cleanSlug] = {
      id: Date.now(),
      slug: cleanSlug,
      title: cleanTitle,
      route: `/services/${cleanSlug}`,
      isServiceDetail: true,
      updatedAt: new Date().toISOString(),
      sections: [
        {
          id: `${cleanSlug}_hero`,
          title: '1. Discipline Hero Banner',
          widgetType: 'sec_smart_section',
          settings: {
            text_1: cleanTitle,
            text_2: cleanDesc,
            img_1: { url: cleanImg, id: '' },
            btn_3_text: `WhatsApp ${cleanBadge} Inquiry →`,
            btn_3_url: cleanWa,
            btn_3_bg: cleanColor,
            btn_3_color: '#ffffff',
          },
          fields: [
            { key: 'text_1', label: 'Hero Heading', type: 'text', group: 'Hero' },
            { key: 'text_2', label: 'Hero Subtitle', type: 'textarea', group: 'Hero' },
            { key: 'img_1', label: 'Hero Showcase Image', type: 'image', group: 'Images' },
            { key: 'btn_3_text', label: 'Primary Button Text', type: 'text', group: 'Buttons & Colors' },
            { key: 'btn_3_url', label: 'Primary Button URL', type: 'url', group: 'Buttons & Colors' },
            { key: 'btn_3_bg', label: 'Primary Button Color', type: 'color', group: 'Buttons & Colors' },
          ],
        },
        {
          id: `${cleanSlug}_caps`,
          title: '2. Sub-Systems & Capabilities',
          widgetType: 'sec_smart_section',
          settings: {
            text_1: `Engineered ${cleanTitle} Capabilities`,
            text_2: 'Delivered by senior Star Engineering specialists under a single turnkey milestone contract.',
            text_3: c1T,
            text_4: c1D,
            text_5: c2T,
            text_6: c2D,
            text_7: c3T,
            text_8: c3D,
          },
          fields: [
            { key: 'text_1', label: 'Section Heading', type: 'text', group: 'Header' },
            { key: 'text_2', label: 'Section Subtitle', type: 'textarea', group: 'Header' },
            { key: 'text_3', label: 'Capability 1 Title', type: 'text', group: 'Capabilities' },
            { key: 'text_4', label: 'Capability 1 Description', type: 'textarea', group: 'Capabilities' },
            { key: 'text_5', label: 'Capability 2 Title', type: 'text', group: 'Capabilities' },
            { key: 'text_6', label: 'Capability 2 Description', type: 'textarea', group: 'Capabilities' },
            { key: 'text_7', label: 'Capability 3 Title', type: 'text', group: 'Capabilities' },
            { key: 'text_8', label: 'Capability 3 Description', type: 'textarea', group: 'Capabilities' },
          ],
        },
        {
          id: `${cleanSlug}_qa`,
          title: '3. QA & Compliance Standards',
          widgetType: 'sec_smart_section',
          settings: {
            text_1: 'Zero Compromise on Engineering Quality',
            text_2: 'Every installation passes multi-stage field inspection before milestone handover.',
            text_3: 'BNBC 2020 & International Code-Compliant Engineering Design',
            text_4: '24–48 Hour Transparent Engineering BOQ & CAD Review',
            text_5: 'Verified Industrial-Grade Materials & Factory QA Certificates',
            text_6: '3-Tier Milestone Contract with On-Site Commissioning Sign-Off',
          },
          fields: [
            { key: 'text_1', label: 'QA Heading', type: 'text', group: 'QA' },
            { key: 'text_2', label: 'QA Subtitle', type: 'textarea', group: 'QA' },
            { key: 'text_3', label: 'Standard 1', type: 'text', group: 'QA' },
            { key: 'text_4', label: 'Standard 2', type: 'text', group: 'QA' },
            { key: 'text_5', label: 'Standard 3', type: 'text', group: 'QA' },
            { key: 'text_6', label: 'Standard 4', type: 'text', group: 'QA' },
          ],
        },
        {
          id: `${cleanSlug}_case`,
          title: '4. Reference Execution Highlight',
          widgetType: 'sec_smart_section',
          settings: {
            text_1: `${cleanTitle} Field Execution`,
            text_2: 'Nationwide Industrial & Commercial Deployment',
            text_3: cleanDesc,
            img_1: { url: cleanImg, id: '' },
            btn_1_text: 'Explore Full Project Portfolio →',
            btn_1_url: '/projects',
          },
          fields: [
            { key: 'text_1', label: 'Case Study Heading', type: 'text', group: 'Case Study' },
            { key: 'text_2', label: 'Case Study Subtitle', type: 'text', group: 'Case Study' },
            { key: 'text_3', label: 'Case Study Summary', type: 'textarea', group: 'Case Study' },
            { key: 'img_1', label: 'Case Study Image', type: 'image', group: 'Case Study' },
          ],
        },
        {
          id: `${cleanSlug}_faq`,
          title: '5. Technical FAQs',
          widgetType: 'sec_smart_section',
          settings: {
            text_1: 'Frequently Asked Technical Questions',
            text_2: `How quickly can Star Engineering prepare a BOQ for ${cleanTitle}?`,
            text_3: 'Do you handle both engineering design and on-site installation?',
            text_4: 'How are contract milestones structured during execution?',
          },
          fields: [
            { key: 'text_1', label: 'FAQ Heading', type: 'text', group: 'FAQ' },
            { key: 'text_2', label: 'Question 1', type: 'text', group: 'FAQ' },
            { key: 'text_3', label: 'Question 2', type: 'text', group: 'FAQ' },
            { key: 'text_4', label: 'Question 3', type: 'text', group: 'FAQ' },
          ],
        },
        {
          id: `${cleanSlug}_cta`,
          title: '6. Bottom Tender CTA',
          widgetType: 'sec_smart_section',
          settings: {
            text_1: `Have Drawings for ${cleanTitle}?`,
            text_2: 'Send your layout or project requirements for a 24–48h technical BOQ.',
            btn_1_text: 'WhatsApp Drawings (+8801406080220) →',
            btn_1_url: cleanWa,
            btn_2_text: 'Contact Head Office',
            btn_2_url: '/contact-us',
          },
          fields: [
            { key: 'text_1', label: 'CTA Heading', type: 'text', group: 'CTA' },
            { key: 'text_2', label: 'CTA Subtitle', type: 'textarea', group: 'CTA' },
            { key: 'btn_1_text', label: 'Primary Button Text', type: 'text', group: 'CTA' },
            { key: 'btn_1_url', label: 'Primary Button Link', type: 'url', group: 'CTA' },
          ],
        },
      ],
    };

    if (Array.isArray(db.siteSettings?.navbar?.links)) {
      db.siteSettings.navbar.links = db.siteSettings.navbar.links.map((navItem) => {
        if (navItem.href === '/services' || navItem.label === 'Services') {
          const children = Array.isArray(navItem.children) ? [...navItem.children] : [];
          if (!children.some((ch) => ch.href === `/services/${cleanSlug}`)) {
            children.push({
              label: cleanTitle,
              href: `/services/${cleanSlug}`,
              subtitle: cleanBadge,
            });
          }
          return { ...navItem, children };
        }
        return navItem;
      });
    }

    if (db.siteSettings?.footer) {
      const extraFooter = Array.isArray(db.siteSettings.footer.extraServices)
        ? db.siteSettings.footer.extraServices
        : [];
      db.siteSettings.footer.extraServices = [
        ...extraFooter.filter((s) => s.href !== `/services/${cleanSlug}`),
        { label: cleanTitle, href: `/services/${cleanSlug}` },
      ];
    }

    writeDb(db);
    return {
      service: newService,
      customServices: db.customServices,
      page: db.pages[cleanSlug],
    };
  },

  /** Removes a custom service division, sub-page, and nav/footer entries. */
  deleteService(slug) {
    const db = readDb();
    if (CORE_SERVICES.some((c) => c.slug === slug)) {
      throw new AppError(400, 'Core flagship divisions cannot be deleted, only edited in the Pages studio.');
    }

    const before = Array.isArray(db.customServices) ? db.customServices : [];
    const after = before.filter((s) => s.slug !== slug);
    if (after.length === before.length) {
      throw new AppError(404, 'Custom service not found');
    }

    db.customServices = after;
    delete db.pages[slug];

    if (db.pages?.services?.sections?.[1]) {
      db.pages.services.sections[1].settings = {
        ...db.pages.services.sections[1].settings,
        extra_services: after,
      };
      db.pages.services.updatedAt = new Date().toISOString();
    }

    if (Array.isArray(db.siteSettings?.navbar?.links)) {
      db.siteSettings.navbar.links = db.siteSettings.navbar.links.map((navItem) => {
        if (navItem.href === '/services' || navItem.label === 'Services') {
          return {
            ...navItem,
            children: (navItem.children || []).filter((ch) => ch.href !== `/services/${slug}`),
          };
        }
        return navItem;
      });
    }

    if (db.siteSettings?.footer?.extraServices) {
      db.siteSettings.footer.extraServices = db.siteSettings.footer.extraServices.filter(
        (s) => s.href !== `/services/${slug}`
      );
    }

    writeDb(db);
    return { customServices: after };
  },
};

module.exports = { ServiceService, CORE_SERVICES };
