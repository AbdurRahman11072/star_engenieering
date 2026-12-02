const { readDb, writeDb, readSeedDb } = require('../../../lib/db');
const AppError = require('../../error/AppError');

const PageService = {
  /** Returns summary metadata for all CMS pages. */
  getAllPages() {
    const db = readDb();
    return Object.values(db.pages || {}).map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      route: p.route,
      updatedAt: p.updatedAt,
      sectionCount: (p.sections || []).length,
      sectionsSummary: (p.sections || []).map((s) => ({
        id: s.id,
        title: s.title,
        widgetType: s.widgetType,
        fieldCount: (s.fields || []).length,
      })),
    }));
  },

  /** Returns a single hydrated page by slug, with home ticker and resources injection. */
  getPageBySlug(slug) {
    const db = readDb();
    const page = db.pages?.[slug];
    if (!page) {
      throw new AppError(404, `Page '${slug}' not found`);
    }

    if (slug === 'home' && Array.isArray(page.sections) && page.sections[0]) {
      const heroFields = [...(page.sections[0].fields || [])];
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
      page.sections[0].fields = heroFields;
      if (!page.sections[0].settings.ticker_items) {
        page.sections[0].settings.ticker_items = [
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

    if (slug === 'resources') {
      const { ResourceService } = require('../resource/resource.service');
      const freshDb = ResourceService.ensureResourcesInitialized();
      return {
        ...freshDb.pages.resources,
        resourcesList: freshDb.resources || [],
      };
    }

    return page;
  },

  /** Replaces page configuration while preserving canonical slug. */
  updatePage(slug, payload) {
    const db = readDb();
    if (!db.pages?.[slug]) {
      throw new AppError(404, `Page '${slug}' not found`);
    }
    const updatedPage = {
      ...db.pages[slug],
      ...(payload || {}),
      slug,
      updatedAt: new Date().toISOString(),
    };
    db.pages[slug] = updatedPage;
    writeDb(db);
    return { page: updatedPage };
  },

  /** Updates a single section's title or settings inside a page. */
  updateSection(slug, sectionId, payload) {
    const db = readDb();
    const page = db.pages?.[slug];
    if (!page) {
      throw new AppError(404, `Page '${slug}' not found`);
    }
    const secIndex = (page.sections || []).findIndex((s) => s.id === sectionId);
    if (secIndex === -1) {
      throw new AppError(404, `Section '${sectionId}' not found on page '${slug}'`);
    }
    const existingSec = page.sections[secIndex];
    page.sections[secIndex] = {
      ...existingSec,
      title: payload?.title !== undefined ? payload.title : existingSec.title,
      settings: {
        ...existingSec.settings,
        ...(payload?.settings || {}),
      },
    };
    page.updatedAt = new Date().toISOString();
    writeDb(db);
    return {
      section: page.sections[secIndex],
      pageUpdatedAt: page.updatedAt,
    };
  },

  /** Resets a page back to the factory-default seed snapshot. */
  resetPage(slug) {
    const seedDb = readSeedDb();
    if (!seedDb) {
      throw new AppError(500, 'Seed backup file not found');
    }
    if (!seedDb.pages?.[slug]) {
      throw new AppError(404, `Default seed for '${slug}' not found`);
    }
    const db = readDb();
    db.pages[slug] = {
      ...seedDb.pages[slug],
      updatedAt: new Date().toISOString(),
    };
    writeDb(db);
    return { page: db.pages[slug] };
  },
};

module.exports = { PageService };
