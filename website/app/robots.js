import { SITE_URL } from '../lib/seo';

const DISALLOWED_PATHS = ['/api/', '/admin', '/login', '/checkout/', '/coming-soon'];
const ALLOWED_PATHS = [
  '/',
  '/orange',
  '/strawberry',
  '/plain',
  '/guides',
  '/terms',
  '/privacy-policy',
  '/refund-policy',
  '/shipping-policy',
  '/contact',
  '/api/meta-catalog',
];
const AI_BOT_AGENTS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'GPTBot',
  'PerplexityBot',
  'ClaudeBot',
  'Google-Extended',
];

export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ALLOWED_PATHS,
        disallow: DISALLOWED_PATHS,
      },
      ...AI_BOT_AGENTS.map((userAgent) => ({
        userAgent,
        allow: ALLOWED_PATHS,
        disallow: DISALLOWED_PATHS,
      })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}

