import { getApiV1Base } from '@/lib/api';

async function fetchPublicCollection(endpoint, tag) {
  try {
    const res = await fetch(`${getApiV1Base()}${endpoint}`, {
      next: { tags: [tag] },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const payload = await res.json();
    return payload?.data ?? null;
  } catch {
    return null;
  }
}

export const contentService = {
  getServices: () => fetchPublicCollection('/services', 'Services'),
  getGallery: () => fetchPublicCollection('/gallery', 'Gallery'),
  getProjects: () => fetchPublicCollection('/projects', 'Projects'),
  getResources: () => fetchPublicCollection('/resources', 'Resources'),
  getMedia: () => fetchPublicCollection('/media', 'Media'),
};
