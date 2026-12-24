import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export const config = { matcher: ['/'] };

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = '/journal';
  return NextResponse.rewrite(url);
}
