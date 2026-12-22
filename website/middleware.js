import { NextResponse } from 'next/server';

const HOMEPAGE_LINK_HEADER =
  '</llms.txt>; rel="alternate"; type="text/plain", </api/home-markdown>; rel="alternate"; type="text/markdown", </.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json"';

export function middleware(request) {
  if (request.nextUrl.pathname !== '/') {
    return NextResponse.next();
  }

  const accept = (request.headers.get('accept') || '').toLowerCase();
  if (accept.includes('text/markdown')) {
    const url = request.nextUrl.clone();
    url.pathname = '/api/home-markdown';
    return NextResponse.rewrite(url);
  }

  const response = NextResponse.next();
  response.headers.set('Link', HOMEPAGE_LINK_HEADER);
  response.headers.append('Vary', 'Accept');
  return response;
}

export const config = {
  matcher: ['/'],
};

