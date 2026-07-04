import { MetadataRoute } from 'next';
import { prisma } from '@/lib/db';
import { DATA } from '@/data/resume';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = DATA.url.endsWith('/') ? DATA.url.slice(0, -1) : DATA.url;

  // Fetch all published blogs
  let blogs: any[] = [];
  try {
    blogs = await prisma.blog.findMany({
      where: { status: 'Published' },
      select: { slug: true, updatedAt: true },
    });
  } catch (error) {
    console.error('Sitemap generation error:', error);
  }

  const blogUrls = blogs.map((blog) => ({
    url: `${baseUrl}/blog/${blog.slug}`,
    lastModified: new Date(blog.updatedAt),
    changeFrequency: 'weekly' as const,
    priority: 0.6,
  }));

  const routes = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 1.0,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 0.8,
    },
  ];

  return [...routes, ...blogUrls];
}
