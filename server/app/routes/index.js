const { Router } = require('express');

const { AuthRoutes } = require('../modules/auth/auth.routes');
const { SiteRoutes } = require('../modules/site/site.routes');
const { PageRoutes } = require('../modules/page/page.routes');
const { MediaRoutes } = require('../modules/media/media.routes');
const { InquiryRoutes } = require('../modules/inquiry/inquiry.routes');
const { GalleryRoutes } = require('../modules/gallery/gallery.routes');
const { ServiceRoutes } = require('../modules/service/service.routes');
const { ProjectRoutes } = require('../modules/project/project.routes');
const { ResourceRoutes } = require('../modules/resource/resource.routes');
const { HealthRoutes } = require('../modules/health/health.routes');

const router = Router();

/**
 * Mounted at /api/v1 by server/index.js.
 * Each feature lives in server/app/modules/{feature}/{feature}.{routes,controller,service}.js
 */
const moduleRoutes = [
  { path: '/health', route: HealthRoutes },
  { path: '/auth', route: AuthRoutes },
  { path: '/site', route: SiteRoutes },
  { path: '/pages', route: PageRoutes },
  { path: '/media', route: MediaRoutes },
  { path: '/inquiries', route: InquiryRoutes },
  { path: '/gallery', route: GalleryRoutes },
  { path: '/services', route: ServiceRoutes },
  { path: '/projects', route: ProjectRoutes },
  { path: '/resources', route: ResourceRoutes },
];

moduleRoutes.forEach(({ path, route }) => router.use(path, route));

module.exports = { RootRoutes: router };
