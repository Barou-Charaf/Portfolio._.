import 'server-only';
import { BodyTooLargeError } from './request-body';
import { NextResponse } from 'next/server';
import { isAllowedOrigin } from './request-origin';
export function checkOrigin(request: Request) {
  if (!isAllowedOrigin(request, process.env.NEXT_PUBLIC_SITE_URL))
    throw new Error('Invalid origin');
}
export function apiError(error: unknown) {
  const message = error instanceof Error ? error.message : 'Unexpected error';
  const status =
    error instanceof BodyTooLargeError
      ? 413
      : message === 'Unauthorized'
        ? 401
        : message === 'Forbidden' || message === 'Invalid origin'
          ? 403
          : message === 'Service unavailable'
            ? 503
            : 400;
  return NextResponse.json(
    { error: status === 503 ? 'Supabase is not configured.' : message },
    { status },
  );
}
