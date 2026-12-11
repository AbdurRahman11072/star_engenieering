const { prisma } = require('../../../lib/prisma');

const DEFAULT_NAVBAR = {
  ctaText: 'Request a Quote',
  ctaUrl: '/contact-us',
  ctaBgColor: '#082117',
  ctaTextColor: '#ffffff',
  links: [
    { label: 'Home', href: '/' },
    { label: 'About Us', href: '/about-us' },
    {
      label: 'Services',
      href: '/services',
      children: [
        { label: 'Civil Construction', href: '/services/civil-construction' },
        { label: 'Total HVAC Solution', href: '/services/total-hvac-solution' },
        { label: 'Sandwich Panel Installation', href: '/services/sandwich-panel-installation' },
        { label: 'Thai Aluminum & Glass Works', href: '/services/thai-aluminum-glass-works' },
      ],
    },
    { label: 'Gallery', href: '/gallery' },
    { label: 'Projects', href: '/projects' },
    { label: 'Resources', href: '/resources' },
    { label: 'Contact Us', href: '/contact-us' },
  ],
};

const SiteService = {
  /** Returns global site settings stored in Neon PostgreSQL (`SiteConfig`). */
  async getSiteSettings() {
    let config = await prisma.siteConfig.findUnique({ where: { id: 'global' } });
    if (!config) {
      config = await prisma.siteConfig.create({
        data: {
          id: 'global',
          navbar: DEFAULT_NAVBAR,
          footer: {},
        },
      });
    }
    return config;
  },

  /** Updates allowed fields in `SiteConfig` and returns the persisted record. */
  async updateSiteSettings(body) {
    const payload = body || {};
    const current = await this.getSiteSettings();
    const data = {
      siteTitle: payload.siteTitle ?? current.siteTitle,
      brandTagline: payload.brandTagline ?? current.brandTagline,
      tagline: payload.tagline ?? current.tagline,
      logoUrl: payload.logoUrl ?? current.logoUrl,
      phone: payload.phone ?? current.phone,
      whatsapp: payload.whatsapp ?? current.whatsapp,
      email: payload.email ?? current.email,
      address: payload.address ?? current.address,
      warehouseAddress: payload.warehouseAddress ?? current.warehouseAddress,
      ceoName: payload.ceoName ?? current.ceoName,
      navbar: payload.navbar !== undefined ? payload.navbar : current.navbar,
      footer: payload.footer !== undefined ? payload.footer : current.footer,
    };

    return prisma.siteConfig.upsert({
      where: { id: 'global' },
      update: data,
      create: { id: 'global', ...data },
    });
  },
};

module.exports = { SiteService };
