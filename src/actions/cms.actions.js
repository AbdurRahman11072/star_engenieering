'use server';

import { cookies } from 'next/headers';
import { revalidatePath, revalidateTag } from 'next/cache';
import { getApiV1Base } from '@/lib/api';

async function forwardCookieHeader() {
  try {
    const store = await cookies();
    return store.toString();
  } catch {
    return '';
  }
}

async function mutateWithAuth(endpoint, { method = 'POST', body, tags = [], paths = [] } = {}) {
  const cookieHeader = await forwardCookieHeader();
  const res = await fetch(`${getApiV1Base()}${endpoint}`, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(cookieHeader ? { Cookie: cookieHeader } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  const payload = await res.json().catch(() => null);
  if (!res.ok || payload?.success === false) {
    return {
      success: false,
      statusCode: res.status,
      message: payload?.message || `Action failed (${res.status})`,
    };
  }

  tags.forEach((t) => revalidateTag(t));
  paths.forEach((p) => revalidatePath(p));

  return {
    success: true,
    message: payload?.message || 'Saved successfully',
    data: payload?.data,
  };
}

/** Revalidates SSR caches after multipart uploads (Media / Resources) done from Client Components. */
export async function revalidateCmsCacheAction(tags = [], paths = ['/']) {
  tags.forEach((t) => revalidateTag(t));
  paths.forEach((p) => revalidatePath(p));
  return { success: true };
}

export async function savePageAction(slug, pageData) {
  return mutateWithAuth(`/pages/${encodeURIComponent(slug)}`, {
    method: 'PUT',
    body: pageData,
    tags: ['Pages', `Page:${slug}`],
    paths: ['/', `/${slug}`, '/services'],
  });
}

export async function resetPageAction(slug) {
  return mutateWithAuth(`/pages/${encodeURIComponent(slug)}/reset`, {
    method: 'POST',
    tags: ['Pages', `Page:${slug}`],
    paths: ['/', `/${slug}`],
  });
}

export async function saveSiteSettingsAction(siteSettings) {
  return mutateWithAuth('/site', {
    method: 'PUT',
    body: siteSettings,
    tags: ['SiteConfig'],
    paths: ['/'],
  });
}

export async function createServiceAction(servicePayload) {
  return mutateWithAuth('/services', {
    method: 'POST',
    body: servicePayload,
    tags: ['Services', 'Pages', 'Page:services', 'SiteConfig'],
    paths: ['/services', '/'],
  });
}

export async function updateServiceAction(slug, servicePayload) {
  return mutateWithAuth(`/services/${encodeURIComponent(slug)}`, {
    method: 'PUT',
    body: servicePayload,
    tags: ['Services', 'Pages', 'Page:services', `Page:${slug}`, 'SiteConfig'],
    paths: ['/services', `/services/${slug}`, '/'],
  });
}

export async function deleteServiceAction(slug) {
  return mutateWithAuth(`/services/${encodeURIComponent(slug)}`, {
    method: 'DELETE',
    tags: ['Services', 'Pages', 'Page:services', 'SiteConfig'],
    paths: ['/services', '/'],
  });
}

export async function createGalleryItemAction(galleryPayload) {
  return mutateWithAuth('/gallery', {
    method: 'POST',
    body: galleryPayload,
    tags: ['Gallery', 'Pages', 'Page:gallery'],
    paths: ['/gallery'],
  });
}

export async function updateGalleryItemAction(id, galleryPayload) {
  return mutateWithAuth(`/gallery/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: galleryPayload,
    tags: ['Gallery', 'Pages', 'Page:gallery'],
    paths: ['/gallery'],
  });
}

export async function deleteGalleryItemAction(id) {
  return mutateWithAuth(`/gallery/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    tags: ['Gallery', 'Pages', 'Page:gallery'],
    paths: ['/gallery'],
  });
}

export async function createProjectAction(projectPayload) {
  return mutateWithAuth('/projects', {
    method: 'POST',
    body: projectPayload,
    tags: ['Projects', 'Pages', 'Page:projects'],
    paths: ['/projects'],
  });
}

export async function updateProjectAction(id, projectPayload) {
  return mutateWithAuth(`/projects/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: projectPayload,
    tags: ['Projects', 'Pages', 'Page:projects'],
    paths: ['/projects'],
  });
}

export async function deleteProjectAction(id) {
  return mutateWithAuth(`/projects/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    tags: ['Projects', 'Pages', 'Page:projects'],
    paths: ['/projects'],
  });
}

export async function deleteResourceAction(id) {
  return mutateWithAuth(`/resources/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    tags: ['Resources', 'Pages', 'Page:resources'],
    paths: ['/resources'],
  });
}

export async function updateInquiryStatusAction(id, status) {
  return mutateWithAuth(`/inquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: { status },
    tags: ['Inquiries'],
  });
}

export async function deleteInquiryAction(id) {
  return mutateWithAuth(`/inquiries/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    tags: ['Inquiries'],
  });
}
