import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function CmsRedirectPage({ searchParams }) {
  const sp = (await searchParams) || {};
  const qs = new URLSearchParams();
  if (sp.page) qs.set('page', sp.page);
  if (sp.tab) qs.set('tab', sp.tab);
  const query = qs.toString();
  redirect(query ? `/dashboard?${query}` : '/dashboard');
}
