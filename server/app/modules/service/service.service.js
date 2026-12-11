const { prisma } = require('../../../lib/prisma');
const AppError = require('../../error/AppError');

const CORE_SERVICES = [
  {
    slug: 'civil-construction',
    title: 'Civil & Structural Construction',
    badge: 'Civil & Structural',
    route: '/services/civil-construction',
    isCore: true,
    defaultImg: '/uploads/2026/06/afg.jpeg',
    defaultColor: '#0d5c3a',
  },
  {
    slug: 'total-hvac-solution',
    title: 'Total HVAC & Sterile Cleanrooms',
    badge: 'HVAC & Cleanrooms',
    route: '/services/total-hvac-solution',
    isCore: true,
    defaultImg: '/uploads/2026/06/vadim-babenko-IUuVB1nLsQU-unsplash.jpg',
    defaultColor: '#1e40af',
  },
  {
    slug: 'sandwich-panel-installation',
    title: 'Sandwich Panels & Cold Storages',
    badge: 'Thermal Cold Chain',
    route: '/services/sandwich-panel-installation',
    isCore: true,
    defaultImg: '/uploads/2026/06/WhatsApp-Image-2026-05-11-at-3.26.50-PM.jpeg',
    defaultColor: '#0d5c3a',
  },
  {
    slug: 'thai-aluminum-glass-works',
    title: 'Thai Aluminium & Glass Works',
    badge: 'Architectural Facades',
    route: '/services/thai-aluminum-glass-works',
    isCore: true,
    defaultImg: '/uploads/2026/06/adfgh.jpeg',
    defaultColor: '#1e40af',
  },
];

function extractImgUrl(val, fallback) {
  if (!val) return fallback;
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val.url) return val.url;
  return fallback;
}

function hydrateCoreServicesFromPage(servicesPage) {
  const s1 = servicesPage?.sections?.[1]?.settings || {};
  return CORE_SERVICES.map((core, idx) => {
    const titleKey = `text_${idx * 2 + 1}`;
    const descKey = `text_${idx * 2 + 2}`;
    const imgKey = `img_${idx + 1}`;
    const bgKey = `btn_${idx * 2 + 1}_bg`;
    const waKey = `btn_${idx * 2 + 2}_url`;
    const badgeKey = `badge_${idx + 1}`;
    return {
      slug: core.slug,
      title: s1[titleKey] || core.title,
      badge: s1[badgeKey] || core.badge,
      desc: s1[descKey] || '',
      img: extractImgUrl(s1[imgKey], core.defaultImg),
      accentColor: s1[bgKey] || core.defaultColor,
      waUrl: s1[waKey] || 'https://wa.me/+8801406080220',
      route: core.route,
      isCore: true,
    };
  });
}

function slugifyService(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const ServiceService = {
  slugifyService,

  /** Returns core (hydrated from DB) and custom engineering services from Neon PostgreSQL. */
  async getAllServices() {
    const [servicesPage, custom] = await Promise.all([
      prisma.cmsPage.findUnique({ where: { slug: 'services' } }),
      prisma.customService.findMany({ orderBy: { createdAt: 'asc' } }),
    ]);
    return {
      coreServices: hydrateCoreServicesFromPage(servicesPage),
      customServices: custom,
    };
  },

  /** Creates a custom engineering division, sub-page, and nav/footer links in PostgreSQL. */
  async createService(body) {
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

    const existingPage = await prisma.cmsPage.findUnique({ where: { slug: cleanSlug } });
    if (existingPage) {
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

    const newService = await prisma.customService.create({
      data: {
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
      },
    });

    const allCustom = await prisma.customService.findMany({ orderBy: { createdAt: 'asc' } });

    const servicesPage = await prisma.cmsPage.findUnique({ where: { slug: 'services' } });
    if (servicesPage) {
      const sections = Array.isArray(servicesPage.sections) ? [...servicesPage.sections] : [];
      if (sections[1]) {
        sections[1] = {
          ...sections[1],
          settings: {
            ...(sections[1].settings || {}),
            extra_services: allCustom,
          },
        };
        await prisma.cmsPage.update({
          where: { slug: 'services' },
          data: { sections },
        });
      }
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

    const detailSections = [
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
    ];

    const createdPage = await prisma.cmsPage.create({
      data: {
        slug: cleanSlug,
        title: cleanTitle,
        route: `/services/${cleanSlug}`,
        isServiceDetail: true,
        sections: detailSections,
        seedSections: detailSections,
      },
    });

    const siteConfig = await prisma.siteConfig.findUnique({ where: { id: 'global' } });
    if (siteConfig) {
      const navbar = siteConfig.navbar && typeof siteConfig.navbar === 'object' ? { ...siteConfig.navbar } : {};
      const footer = siteConfig.footer && typeof siteConfig.footer === 'object' ? { ...siteConfig.footer } : {};

      if (Array.isArray(navbar.links)) {
        navbar.links = navbar.links.map((navItem) => {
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

      const extraFooter = Array.isArray(footer.extraServices) ? footer.extraServices : [];
      footer.extraServices = [
        ...extraFooter.filter((s) => s.href !== `/services/${cleanSlug}`),
        { label: cleanTitle, href: `/services/${cleanSlug}` },
      ];

      await prisma.siteConfig.update({
        where: { id: 'global' },
        data: { navbar, footer },
      });
    }

    return {
      service: newService,
      customServices: allCustom,
      page: createdPage,
    };
  },

  /** Updates either a Core Division or a Custom Service in Neon PostgreSQL and syncs navbar/footer/pages. */
  async updateService(slug, body) {
    const { title, badge, desc, img, accentColor, waUrl } = body || {};
    const coreIdx = CORE_SERVICES.findIndex((c) => c.slug === slug);

    if (coreIdx !== -1) {
      const coreDef = CORE_SERVICES[coreIdx];
      const servicesPage = await prisma.cmsPage.findUnique({ where: { slug: 'services' } });
      const hydrated = hydrateCoreServicesFromPage(servicesPage)[coreIdx];

      const nextTitle = title !== undefined ? String(title).trim() : hydrated.title;
      if (!nextTitle) throw new AppError(400, 'Service title is required');
      const nextBadge = badge !== undefined ? String(badge).trim() || coreDef.badge : hydrated.badge;
      const nextDesc = desc !== undefined ? String(desc).trim() : hydrated.desc;
      const nextImg = img !== undefined ? String(img).trim() || coreDef.defaultImg : hydrated.img;
      const nextColor =
        accentColor && /^#[0-9a-fA-F]{6}$/.test(accentColor) ? accentColor : hydrated.accentColor;
      const nextWa = waUrl !== undefined ? String(waUrl).trim() || hydrated.waUrl : hydrated.waUrl;

      if (servicesPage) {
        const sections = Array.isArray(servicesPage.sections) ? [...servicesPage.sections] : [];
        if (sections[1]) {
          const titleKey = `text_${coreIdx * 2 + 1}`;
          const descKey = `text_${coreIdx * 2 + 2}`;
          const imgKey = `img_${coreIdx + 1}`;
          const bgKey = `btn_${coreIdx * 2 + 1}_bg`;
          const waKey = `btn_${coreIdx * 2 + 2}_url`;
          const badgeKey = `badge_${coreIdx + 1}`;
          sections[1] = {
            ...sections[1],
            settings: {
              ...(sections[1].settings || {}),
              [titleKey]: nextTitle,
              [descKey]: nextDesc,
              [imgKey]: { url: nextImg, id: '' },
              [bgKey]: nextColor,
              [waKey]: nextWa,
              [badgeKey]: nextBadge,
            },
          };
          await prisma.cmsPage.update({ where: { slug: 'services' }, data: { sections } });
        }
      }

      const detailPage = await prisma.cmsPage.findUnique({ where: { slug } });
      if (detailPage) {
        const dSections = Array.isArray(detailPage.sections) ? [...detailPage.sections] : [];
        if (dSections[0]) {
          dSections[0] = {
            ...dSections[0],
            settings: {
              ...(dSections[0].settings || {}),
              text_1: nextTitle,
              ...(nextDesc ? { text_2: nextDesc } : {}),
              img_1: { url: nextImg, id: '' },
              btn_3_bg: nextColor,
              btn_3_url: nextWa,
            },
          };
        }
        await prisma.cmsPage.update({
          where: { slug },
          data: { title: nextTitle, sections: dSections },
        });
      }

      const siteConfig = await prisma.siteConfig.findUnique({ where: { id: 'global' } });
      if (siteConfig) {
        const navbar = siteConfig.navbar && typeof siteConfig.navbar === 'object' ? { ...siteConfig.navbar } : {};
        if (Array.isArray(navbar.links)) {
          navbar.links = navbar.links.map((navItem) => {
            if (navItem.href === '/services' || navItem.label === 'Services') {
              return {
                ...navItem,
                children: (navItem.children || []).map((ch) =>
                  ch.href === coreDef.route ? { ...ch, label: nextTitle, subtitle: nextBadge } : ch
                ),
              };
            }
            return navItem;
          });
          await prisma.siteConfig.update({ where: { id: 'global' }, data: { navbar } });
        }
      }

      const all = await this.getAllServices();
      return {
        service: all.coreServices[coreIdx],
        ...all,
      };
    }

    const existing = await prisma.customService.findUnique({ where: { slug } });
    if (!existing) {
      throw new AppError(404, `Service '${slug}' not found`);
    }

    const nextTitle = title !== undefined ? String(title).trim() : existing.title;
    if (!nextTitle) throw new AppError(400, 'Service title is required');
    const nextBadge = badge !== undefined ? String(badge).trim() || 'Specialized Division' : existing.badge;
    const nextDesc = desc !== undefined ? String(desc).trim() : existing.desc;
    const nextImg = img !== undefined ? String(img).trim() || existing.img : existing.img;
    const nextColor =
      accentColor && /^#[0-9a-fA-F]{6}$/.test(accentColor) ? accentColor : existing.accentColor;
    const nextWa = waUrl !== undefined ? String(waUrl).trim() || existing.waUrl : existing.waUrl;

    const updated = await prisma.customService.update({
      where: { slug },
      data: {
        title: nextTitle,
        badge: nextBadge,
        desc: nextDesc,
        img: nextImg,
        accentColor: nextColor,
        waUrl: nextWa,
      },
    });

    const allCustom = await prisma.customService.findMany({ orderBy: { createdAt: 'asc' } });

    const servicesPage = await prisma.cmsPage.findUnique({ where: { slug: 'services' } });
    if (servicesPage) {
      const sections = Array.isArray(servicesPage.sections) ? [...servicesPage.sections] : [];
      if (sections[1]) {
        sections[1] = {
          ...sections[1],
          settings: {
            ...(sections[1].settings || {}),
            extra_services: allCustom,
          },
        };
        await prisma.cmsPage.update({ where: { slug: 'services' }, data: { sections } });
      }
    }

    const detailPage = await prisma.cmsPage.findUnique({ where: { slug } });
    if (detailPage) {
      const dSections = Array.isArray(detailPage.sections) ? [...detailPage.sections] : [];
      if (dSections[0]) {
        dSections[0] = {
          ...dSections[0],
          settings: {
            ...(dSections[0].settings || {}),
            text_1: nextTitle,
            text_2: nextDesc,
            img_1: { url: nextImg, id: '' },
            btn_3_text: `WhatsApp ${nextBadge} Inquiry →`,
            btn_3_url: nextWa,
            btn_3_bg: nextColor,
          },
        };
      }
      await prisma.cmsPage.update({
        where: { slug },
        data: { title: nextTitle, sections: dSections },
      });
    }

    const siteConfig = await prisma.siteConfig.findUnique({ where: { id: 'global' } });
    if (siteConfig) {
      const navbar = siteConfig.navbar && typeof siteConfig.navbar === 'object' ? { ...siteConfig.navbar } : {};
      const footer = siteConfig.footer && typeof siteConfig.footer === 'object' ? { ...siteConfig.footer } : {};
      const route = `/services/${slug}`;

      if (Array.isArray(navbar.links)) {
        navbar.links = navbar.links.map((navItem) => {
          if (navItem.href === '/services' || navItem.label === 'Services') {
            return {
              ...navItem,
              children: (navItem.children || []).map((ch) =>
                ch.href === route ? { ...ch, label: nextTitle, subtitle: nextBadge } : ch
              ),
            };
          }
          return navItem;
        });
      }
      if (Array.isArray(footer.extraServices)) {
        footer.extraServices = footer.extraServices.map((s) =>
          s.href === route ? { ...s, label: nextTitle } : s
        );
      }

      await prisma.siteConfig.update({ where: { id: 'global' }, data: { navbar, footer } });
    }

    const all = await this.getAllServices();
    return {
      service: updated,
      ...all,
    };
  },

  /** Removes a custom service division, sub-page, and nav/footer entries from PostgreSQL. */
  async deleteService(slug) {
    if (CORE_SERVICES.some((c) => c.slug === slug)) {
      throw new AppError(400, 'Core flagship divisions cannot be deleted, only edited in the Pages studio.');
    }

    const existing = await prisma.customService.findUnique({ where: { slug } });
    if (!existing) {
      throw new AppError(404, 'Custom service not found');
    }

    await prisma.customService.delete({ where: { slug } });
    await prisma.cmsPage.deleteMany({ where: { slug } });

    const after = await prisma.customService.findMany({ orderBy: { createdAt: 'asc' } });

    const servicesPage = await prisma.cmsPage.findUnique({ where: { slug: 'services' } });
    if (servicesPage) {
      const sections = Array.isArray(servicesPage.sections) ? [...servicesPage.sections] : [];
      if (sections[1]) {
        sections[1] = {
          ...sections[1],
          settings: {
            ...(sections[1].settings || {}),
            extra_services: after,
          },
        };
        await prisma.cmsPage.update({
          where: { slug: 'services' },
          data: { sections },
        });
      }
    }

    const siteConfig = await prisma.siteConfig.findUnique({ where: { id: 'global' } });
    if (siteConfig) {
      const navbar = siteConfig.navbar && typeof siteConfig.navbar === 'object' ? { ...siteConfig.navbar } : {};
      const footer = siteConfig.footer && typeof siteConfig.footer === 'object' ? { ...siteConfig.footer } : {};

      if (Array.isArray(navbar.links)) {
        navbar.links = navbar.links.map((navItem) => {
          if (navItem.href === '/services' || navItem.label === 'Services') {
            return {
              ...navItem,
              children: (navItem.children || []).filter((ch) => ch.href !== `/services/${slug}`),
            };
          }
          return navItem;
        });
      }

      if (Array.isArray(footer.extraServices)) {
        footer.extraServices = footer.extraServices.filter((s) => s.href !== `/services/${slug}`);
      }

      await prisma.siteConfig.update({
        where: { id: 'global' },
        data: { navbar, footer },
      });
    }

    return { customServices: after };
  },
};

module.exports = { ServiceService, CORE_SERVICES };
