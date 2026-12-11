const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const next = require('next');

const { envConfig } = require('./app/config/envConfig');
const { RootRoutes } = require('./app/routes');
const { HealthRoutes } = require('./app/modules/health/health.routes');
const { apiLimiter } = require('./app/middleware/rateLimiter');
const globalErrorHandler = require('./app/middleware/globalErrorHandler');
const notFound = require('./app/middleware/notFound');
const { prisma } = require('./lib/prisma');

/**
 * Hybrid entry point (one process, one port):
 *   - Express owns  /api/v1/*  (Neon Postgres + Cloudinary API), /api/health and static /uploads/*
 *   - Next.js App Router renders everything else (public site + /dashboard)
 */
const dev = !envConfig.IS_PROD;
const nextApp = next({ dev, dir: envConfig.ROOT });
const handleNext = nextApp.getRequestHandler();

nextApp
  .prepare()
  .then(async () => {
    await prisma.$connect();
    console.log('> Connected to Neon PostgreSQL via Prisma');

    const app = express();
    app.disable('x-powered-by');
    app.set('trust proxy', 1);

    app.use(cors({ origin: true, credentials: true }));
    app.use(cookieParser());

    // Static starter assets bundled inside public/uploads
    app.use('/uploads', express.static(envConfig.UPLOADS_DIR, { maxAge: envConfig.IS_PROD ? '7d' : 0 }));

    // Health probes (uptime monitors / Docker / Render / reverse proxy)
    app.use('/health', HealthRoutes);
    app.use('/api/health', HealthRoutes);

    // REST API: security headers + rate limiting + JSON body parsing only apply under /api
    app.use('/api', helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' } }));
    app.use('/api', apiLimiter);
    app.use('/api', express.json({ limit: '10mb' }));
    app.use('/api', express.urlencoded({ extended: true, limit: '10mb' }));
    app.use('/api/v1', RootRoutes);

    // Unknown /api paths get a JSON 404 instead of the Next.js HTML page
    app.use('/api', notFound);
    app.use(globalErrorHandler);

    // Dynamic SEO routes (robots.txt + sitemap.xml queried from Neon PostgreSQL)
    const getBaseUrl = (req) => {
      const configured = (process.env.NEXT_PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');
      if (configured) return configured;
      const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
      const host = req.headers['x-forwarded-host'] || req.get('host') || `localhost:${envConfig.PORT}`;
      return `${proto}://${host}`;
    };

    app.get('/robots.txt', (req, res) => {
      const baseUrl = getBaseUrl(req);
      const txt = [
        'User-agent: *',
        'Allow: /',
        'Disallow: /dashboard',
        'Disallow: /cms',
        'Disallow: /api/',
        `Sitemap: ${baseUrl}/sitemap.xml`,
        '',
      ].join('\n');
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.status(200).send(txt);
    });

    app.get('/sitemap.xml', async (req, res) => {
      const baseUrl = getBaseUrl(req);
      const pages = await prisma.cmsPage
        .findMany({ select: { route: true, updatedAt: true } })
        .catch(() => []);
      const urls = pages
        .filter((p) => p?.route)
        .map((p) => {
          const lastmod = p.updatedAt ? new Date(p.updatedAt).toISOString() : new Date().toISOString();
          const priority = p.route === '/' ? '1.0' : p.route.startsWith('/services/') ? '0.8' : '0.9';
          return `  <url>\n    <loc>${baseUrl}${p.route}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <priority>${priority}</priority>\n  </url>`;
        })
        .join('\n');
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.status(200).send(xml);
    });

    // Everything else -> Next.js (must be the LAST middleware)
    app.all(/.*/, (req, res) => handleNext(req, res));

    const server = app.listen(envConfig.PORT, () => {
      console.log(`> Star Engineering (Express + Next.js + Neon Postgres + Cloudinary) running on http://localhost:${envConfig.PORT}`);
      console.log(`> API: http://localhost:${envConfig.PORT}/api/v1  |  Dashboard: http://localhost:${envConfig.PORT}/dashboard`);
    });

    const shutdown = async (signal) => {
      console.log(`\n${signal} received. Shutting down gracefully...`);
      server.close(async () => {
        await prisma.$disconnect().catch(() => {});
        process.exit(0);
      });
      setTimeout(() => process.exit(1), 10000).unref();
    };
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  })
  .catch(async (err) => {
    await prisma.$disconnect().catch(() => {});
    console.error('Error starting server', err);
    process.exit(1);
  });
