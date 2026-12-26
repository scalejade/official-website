import createMiddleware from 'next-intl/middleware';
import { NextRequest } from 'next/server';

const intlMiddleware = createMiddleware({
  locales: ['en', 'id'],
  defaultLocale: 'en',
  localePrefix: 'as-needed',
  localeDetection: false,
  // The library would send a Link header claiming that every page exists in both
  // languages. Each page states its own languages in its metadata instead.
  alternateLinks: false
});

export default function middleware(request: NextRequest) {
  return intlMiddleware(request);
}

export const config = {
  // Skip all paths that should not be internationalized. /admin is English-only
  // and has its own root layout (src/app/admin). The social card has no file
  // extension, so it is named here; without this it is rewritten and returns 404.
  matcher: ['/((?!api|admin|_next|opengraph-image|.*\\..*).*)']
};