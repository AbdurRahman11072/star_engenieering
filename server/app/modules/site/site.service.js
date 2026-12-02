const { readDb, writeDb } = require('../../../lib/db');

const SiteService = {
  /** Returns the global site settings (navbar, footer, contact info). */
  getSiteSettings() {
    const db = readDb();
    return db.siteSettings;
  },

  /** Shallow-merges the payload into the site settings and persists them. */
  updateSiteSettings(body) {
    const db = readDb();
    db.siteSettings = {
      ...db.siteSettings,
      ...body,
    };
    writeDb(db);
    return db.siteSettings;
  },
};

module.exports = { SiteService };
