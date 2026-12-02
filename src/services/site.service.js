import { getApiV1Base } from '@/lib/api';

export const siteService = {
  /** Fetches global Navbar, Footer, hotline, and social settings on the server or client. */
  async getSiteSettings() {
    try {
      const res = await fetch(`${getApiV1Base()}/site`, {
        next: { tags: ['SiteConfig'] },
        cache: 'no-store',
      });
      if (!res.ok) throw new Error('Failed to fetch site settings');
      const payload = await res.json();
      return payload?.data ?? payload ?? null;
    } catch (err) {
      console.warn('Site settings fallback:', err.message);
      return null;
    }
  },
};
