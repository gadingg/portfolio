import { siteURL } from '@/lib/site-url';
import { MetadataRoute } from 'next';
import { getPublishedProjects } from '@/lib/db/public-projects';
import type { Project } from '@/types/portfolio';
export const dynamic='force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteURL();
  let projects: Project[] = [];

  try {
    projects = await getPublishedProjects();
  } catch (error) {
    console.error('Sitemap project lookup failed; returning the homepage entry only.', error);
  }

  const projectUrls = projects.map((p) => ({
    url: `${baseUrl}/work/${p.slug}`,
    ...(p.updated_at||p.created_at?{lastModified:new Date(p.updated_at||p.created_at)}:{}),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 1.0,
    },
    {
      url: `${baseUrl}/works`,
      changeFrequency: 'weekly' as const,
      priority: 0.95,
    },
    ...['webapp','design','video'].map(slug=>({url:`${baseUrl}/${slug}`,changeFrequency:'weekly' as const,priority:0.9})),
    {
      url: `${baseUrl}/cv`,
      changeFrequency: 'monthly' as const,
      priority: 0.85,
    },
    ...projectUrls,
  ];
}
