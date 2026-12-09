import { SITE_URL } from '../lib/seo';

export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/orange', '/strawberry', '/plain', '/api/meta-catalog'],
        disallow: ['/api/', '/admin', '/login', '/checkout/', '/coming-soon'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}

