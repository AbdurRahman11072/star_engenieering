# Star Engineering Corporation — Hybrid Express + Next.js 15 Platform

A single-monorepo, single-process fullstack platform combining **Express** (`/api/v1/*`, `/uploads/*`, SEO routes) and **Next.js 15 App Router** (Server Components, Server Actions, Client Interactive UI) in one server on one port (`PORT=3000`).

## Architecture
- **Hybrid Entry (`server/index.js`)**: Prepares Next.js and mounts:
  1. Static uploads (`/uploads` -> `public/uploads`)
  2. Health probes (`/health`, `/api/health`)
  3. REST API (`/api/v1/*` via `server/app/routes/index.js`) guarded by Helmet, `express-rate-limit`, `cookie-parser`, and centralized `globalErrorHandler`
  4. Dynamic SEO (`/robots.txt`, `/sitemap.xml`)
  5. Next.js request handler (`app.all(/.*/)`) as the final catch-all
- **Database & ORM (`prisma/schema.prisma`, `server/lib/prisma.js`)**:
  - **Neon PostgreSQL** via Prisma v7 + `@prisma/adapter-pg` (`SiteConfig`, `CmsPage`, `CustomService`, `ProjectItem`, `GalleryItem`, `MediaAsset`, `ResourceDocument`, `Inquiry`)
- **Cloud Storage (`server/app/utils/cloudinary.js`)**:
  - **Cloudinary** for Media Library images and Resources Portal documents (`raw` delivery proxied via `/api/v1/resources/:id/view` & `/download`)
- **Backend Modules (`server/app/modules/{feature}/`)**:
  - `auth`, `site`, `page`, `media`, `inquiry`, `gallery`, `service`, `project`, `resource`, `health`
  - Each module separates `{feature}.service.js`, `{feature}.controller.js` (`asyncHandler` + `sendResponse`), and `{feature}.routes.js` (`authMiddleware(['administrator'])`)
  - Uniform API envelope: `{ success, message, data, pagination? }`
- **Frontend (`src/`)**:
  - **Public Route Group (`src/app/(public)/`)**: SSR routes (`/`, `/[slug]`, `/services/[slug]`) framed by `(public)/layout.jsx` (`Navbar` + `Footer`)
  - **Admin Dashboard (`src/app/dashboard/`)**: Phase 2 async Server Component `page.jsx` authenticating the session cookie on SSR and hydrating `<CmsStudioClient />`
  - **Data Services (`src/services/`) & Server Actions (`src/actions/`)**: Tagged SSR fetchers (`next: { tags }`) and `'use server'` mutations forwarding cookies + calling `revalidateTag(...)` / `revalidatePath(...)`

---

## Quick Start

```bash
cp .env.example .env
# Populate DATABASE_URL (Neon PostgreSQL) and CLOUDINARY_* credentials in .env
npm install
npm run push
npm run seed
npm run build
npm start
```

For local development with auto-restart on server edits:
```bash
npm run dev
```

- **Public Website**: `http://localhost:3000/`
- **Resources & Inline PDFs**: `http://localhost:3000/resources`
- **CMS Admin Dashboard**: `http://localhost:3000/dashboard` (or `/cms` redirect)
- **REST API**: `http://localhost:3000/api/v1`
- **Health Check**: `http://localhost:3000/api/health`
