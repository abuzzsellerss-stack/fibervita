import { NextResponse } from 'next/server';
import { SITE_URL } from '../../lib/seo';

const DISALLOWED_PATHS = ['/api/', '/admin', '/login', '/checkout/', '/coming-soon'];
const ALLOWED_PATHS = [
  '/',
  '/orange',
  '/strawberry',
  '/plain',
  '/guides',
  '/about',
  '/terms',
  '/privacy-policy',
  '/refund-policy',
  '/shipping-policy',
  '/contact',
  '/api/meta-catalog',
  '/api/home-markdown',
  '/.well-known/mcp/server-card.json',
];
const USER_AGENTS = [
  '*',
  'OAI-SearchBot',
  'ChatGPT-User',
  'GPTBot',
  'PerplexityBot',
  'ClaudeBot',
  'Google-Extended',
];

export function GET() {
  const blocks = USER_AGENTS.map((ua) => {
    const lines = [
      `User-Agent: ${ua}`,
      ...ALLOWED_PATHS.map((p) => `Allow: ${p}`),
      ...DISALLOWED_PATHS.map((p) => `Disallow: ${p}`),
    ];
    return lines.join('\n');
  });

  const body = [
    '# Content usage signals for automated agents and search engines',
    'Content-Signal: search=yes, ai-input=yes, ai-train=no',
    '',
    ...blocks,
    '',
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    `Host: ${SITE_URL}`,
    '',
  ].join('\n');

  return new NextResponse(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}

