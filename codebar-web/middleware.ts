import { NextResponse, type NextRequest } from 'next/server';
import { DEFAULT_LOCALE, LOCALES } from './lib/locales';

export function middleware(request: NextRequest) {
  const preferred = request.headers.get('accept-language')?.slice(0, 2).toLowerCase();
  const locale = LOCALES.find((candidate) => candidate === preferred) ?? DEFAULT_LOCALE;
  return NextResponse.redirect(new URL(`/${locale}`, request.url));
}

export const config = { matcher: '/' };
