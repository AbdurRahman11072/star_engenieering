# AGENTS.md — Star Engineering Hybrid Platform

## Quick Commands
```bash
npm install       # Install monorepo dependencies at root
npm run dev       # Start hybrid dev server (Express + Next.js on PORT=3000)
npm run build     # Generate Prisma Client + Next.js production build
npm start         # Start production hybrid server (node server/index.js)
npm run push      # Push Prisma schema to Neon PostgreSQL
npm run seed      # Seed initial CMS records into Neon PostgreSQL
```

## Hybrid Conventions
- **Single Process, Single Port**: `server/index.js` mounts `/uploads`, `/health`, `/api/v1/*`, `/robots.txt`, `/sitemap.xml`, and hands everything else to Next.js LAST (`app.all(/.*/)`).
- **Backend Modules**: `server/app/modules/{feature}/{feature}.{service,controller,routes}.js`. Controllers wrap handlers in `asyncHandler` and reply via `sendResponse`. Services throw `AppError` and persist data to Neon PostgreSQL via `server/lib/prisma.js` (`@prisma/adapter-pg`).
- **Cloud Storage**: Uploaded documents (`/api/v1/resources`) and media library assets (`/api/v1/media`) upload to Cloudinary via `server/app/utils/cloudinary.js`, cleaning up temporary Multer files afterward.
- **Auth & Sessions**: Login sets an `httpOnly` cookie (`sec_token`) on the same origin; `authMiddleware(['administrator'])` accepts either the cookie or `Authorization: Bearer`.
- **Frontend Fetching**:
  - Server Components (`src/app/**`) read via `src/services/*.service.js` with `next: { tags }` (`getApiV1Base()` resolves `http://127.0.0.1:${PORT}/api/v1` on SSR and `/api/v1` in browsers).
  - Mutations run via `'use server'` Server Actions (`src/actions/*.actions.js`) forwarding cookies and triggering `revalidateTag(...)` / `revalidatePath(...)`, or via `apiFetch(...)` for multipart `FormData` uploads followed by `revalidateCmsCacheAction(...)`.
- **Route Groups**: Public routes live under `src/app/(public)/` framed by `(public)/layout.jsx`. The CMS dashboard lives under `src/app/dashboard/` with SSR cookie pre-hydration. `/cms` redirects to `/dashboard`.
