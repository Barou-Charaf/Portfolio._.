import 'server-only';
import { NextResponse } from 'next/server';
export function checkOrigin(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin || origin !== new URL(request.url).origin) throw new Error('Invalid origin');
}
export function apiError(error: unknown) {
  const message = error instanceof Error ? error.message : 'Unexpected error';
  const status =
    message === 'Unauthorized'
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
