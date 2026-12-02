import { getApiV1Base } from '@/lib/api';

export const pageService = {
  /** Fetches CMS page summaries with section counts. */
  async getPagesList() {
    try {
      const res = await fetch(`${getApiV1Base()}/pages`, {
        next: { tags: ['Pages'] },
        cache: 'no-store',
      });
      if (!res.ok) throw new Error('Failed to fetch pages list');
      const payload = await res.json();
      return payload?.data ?? [];
    } catch (err) {
      console.warn('Pages list fallback:', err.message);
      return [];
    }
  },

  /** Fetches a hydrated CMS page by slug (used by public SSR routes & CMS Studio). */
  async getPageBySlug(slug) {
    try {
      const res = await fetch(`${getApiV1Base()}/pages/${encodeURIComponent(slug)}`, {
        next: { tags: ['Pages', `Page:${slug}`] },
        cache: 'no-store',
      });
      if (!res.ok) return null;
      const payload = await res.json();
      return payload?.data ?? null;
    } catch (err) {
      console.warn(`Page '${slug}' fallback:`, err.message);
      return null;
    }
  },
};
