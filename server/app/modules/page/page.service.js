const { prisma } = require('../../../lib/prisma');
const AppError = require('../../error/AppError');

const PageService = {
  /** Returns summary metadata for all CMS pages stored in Neon PostgreSQL. */
  async getAllPages() {
    const pages = await prisma.cmsPage.findMany({
      orderBy: { id: 'asc' },
    });
    return pages.map((p) => {
      const sections = Array.isArray(p.sections) ? p.sections : [];
      return {
        id: p.id,
        slug: p.slug,
        title: p.title,
        route: p.route,
        updatedAt: p.updatedAt,
        sectionCount: sections.length,
        sectionsSummary: sections.map((s) => ({
          id: s.id,
          title: s.title,
          widgetType: s.widgetType,
          fieldCount: (s.fields || []).length,
        })),
      };
    });
  },

  /** Returns a single hydrated page by slug, with home ticker and resources injection. */
  async getPageBySlug(slug) {
    const page = await prisma.cmsPage.findUnique({ where: { slug } });
    if (!page) {
      throw new AppError(404, `Page '${slug}' not found`);
    }

    const sections = Array.isArray(page.sections) ? JSON.parse(JSON.stringify(page.sections)) : [];

    if (slug === 'home' && sections[0]) {
      const heroFields = [...(sections[0].fields || [])];
      const extraHeroFields = [
        { key: 'image_badge', label: 'Hero Image Top-Right Badge', type: 'text', group: 'Metrics & Badges' },
        { key: 'image_caption', label: 'Hero Image Discipline Tag', type: 'text', group: 'Metrics & Badges' },
        {
          key: 'ticker_items',
          label: 'Marquee Capabilities Ticker (separate items with | or new line)',
          type: 'textarea',
          group: 'Ticker Strip',
        },
      ];
      extraHeroFields.forEach((ef) => {
        if (!heroFields.some((f) => f.key === ef.key)) {
          heroFields.push(ef);
        }
      });
      sections[0].fields = heroFields;
      if (!sections[0].settings) sections[0].settings = {};
      if (!sections[0].settings.ticker_items) {
        sections[0].settings.ticker_items = [
          'BNBC 2020 Seismic Structural Framing',
          'ISO 14644-1 Pharmaceutical Cleanrooms',
          'Central VRF / VRV & Chiller Plants',
          'PUF / PIR Sub-Zero Cold Chain Envelopes',
          'Unitized Curtain Walls & Spider Glazing',
          'BUET Certified Concrete & Rebar QA',
          '24–48h Transparent Engineering BOQ',
        ].join(' | ');
      }
    }

    if (slug === 'gallery' && sections[1]) {
      const { GalleryService } = require('../gallery/gallery.service');
      const { items } = await GalleryService.getGalleryItems();
      sections[1] = {
        ...sections[1],
        settings: {
          ...(sections[1].settings || {}),
          gallery_items: items || [],
        },
      };
    }

    if (slug === 'projects' && sections[2]) {
      const { ProjectService } = require('../project/project.service');
      const { items } = await ProjectService.getProjectItems();
      sections[2] = {
        ...sections[2],
        settings: {
          ...(sections[2].settings || {}),
          project_items: items || [],
        },
      };
    }

    if (slug === 'services' && sections[1]) {
      const customServices = await prisma.customService.findMany({
        orderBy: { createdAt: 'asc' },
      });
      sections[1] = {
        ...sections[1],
        settings: {
          ...(sections[1].settings || {}),
          extra_services: customServices,
        },
      };
    }

    const formatted = {
      id: page.id,
      slug: page.slug,
      title: page.title,
      route: page.route,
      isServiceDetail: page.isServiceDetail,
      sections,
      updatedAt: page.updatedAt,
    };

    if (slug === 'resources') {
      const { ResourceService } = require('../resource/resource.service');
      const { items } = await ResourceService.getAllResources();
      return {
        ...formatted,
        resourcesList: items || [],
      };
    }

    return formatted;
  },

  /** Replaces page configuration in Neon PostgreSQL while preserving canonical slug. */
  async updatePage(slug, payload) {
    const existing = await prisma.cmsPage.findUnique({ where: { slug } });
    if (!existing) {
      throw new AppError(404, `Page '${slug}' not found`);
    }

    const updatedPage = await prisma.cmsPage.update({
      where: { slug },
      data: {
        title: payload?.title ?? existing.title,
        route: payload?.route ?? existing.route,
        sections: payload?.sections !== undefined ? payload.sections : existing.sections,
      },
    });

    return {
      page: {
        id: updatedPage.id,
        slug: updatedPage.slug,
        title: updatedPage.title,
        route: updatedPage.route,
        isServiceDetail: updatedPage.isServiceDetail,
        sections: updatedPage.sections,
        updatedAt: updatedPage.updatedAt,
      },
    };
  },

  /** Updates a single section's title or settings inside a page. */
  async updateSection(slug, sectionId, payload) {
    const page = await prisma.cmsPage.findUnique({ where: { slug } });
    if (!page) {
      throw new AppError(404, `Page '${slug}' not found`);
    }
    const sections = Array.isArray(page.sections) ? [...page.sections] : [];
    const secIndex = sections.findIndex((s) => s.id === sectionId);
    if (secIndex === -1) {
      throw new AppError(404, `Section '${sectionId}' not found on page '${slug}'`);
    }
    const existingSec = sections[secIndex];
    sections[secIndex] = {
      ...existingSec,
      title: payload?.title !== undefined ? payload.title : existingSec.title,
      settings: {
        ...(existingSec.settings || {}),
        ...(payload?.settings || {}),
      },
    };

    const updated = await prisma.cmsPage.update({
      where: { slug },
      data: { sections },
    });

    return {
      section: sections[secIndex],
      pageUpdatedAt: updated.updatedAt,
    };
  },

  /** Resets a page back to the factory-default seed sections. */
  async resetPage(slug) {
    const existing = await prisma.cmsPage.findUnique({ where: { slug } });
    if (!existing) {
      throw new AppError(404, `Page '${slug}' not found`);
    }

    const fallbackSections = existing.seedSections;

    if (!fallbackSections) {
      throw new AppError(404, `Default seed for '${slug}' not found in database`);
    }

    const updated = await prisma.cmsPage.update({
      where: { slug },
      data: { sections: fallbackSections },
    });

    return {
      page: {
        id: updated.id,
        slug: updated.slug,
        title: updated.title,
        route: updated.route,
        isServiceDetail: updated.isServiceDetail,
        sections: updated.sections,
        updatedAt: updated.updatedAt,
      },
    };
  },
};

module.exports = { PageService };
