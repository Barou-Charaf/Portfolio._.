import { NextResponse } from 'next/server';
import { isAllowedOrigin } from '@/lib/request-origin';
import {
  localVisitorCount,
  visitorIdPattern,
  visitorKey,
  visitorStorage,
} from '@/lib/visitor-store';
import { serviceClient } from '@/lib/supabase/server';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'no-store' };
function validCount(value: unknown): number {
  // A null RPC result is not a real zero; never turn missing data into a fake total.
  if (typeof value !== 'number' && !(typeof value === 'string' && /^\d+$/.test(value)))
    throw new Error('INVALID_COUNT');
  const count = Number(value);
  if (!Number.isSafeInteger(count) || count < 0) throw new Error('INVALID_COUNT');
  return count;
}
async function total(key?: string) {
  const storage = visitorStorage();
  try {
    if (storage === 'local')
      return NextResponse.json({ count: validCount(localVisitorCount(key)) }, { headers });
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY)
      throw new Error('MISSING_CONFIGURATION');
    const db = serviceClient();
    if (key) {
      const { data, error } = await db
        .rpc('record_portfolio_visitor', { p_key: key })
        .abortSignal(AbortSignal.timeout(5000));
      if (error) throw error;
      return NextResponse.json({ count: validCount(data) }, { headers });
    }
    // Use GET rather than HEAD: PostgREST's missing-table 404 has no HEAD body,
    // which the SDK can normalize to a successful 204 with a null count.
    const { count, error } = await db
      .from('portfolio_visitors')
      .select('key', { count: 'exact' })
      .limit(1)
      .abortSignal(AbortSignal.timeout(5000));
    if (error) throw error;
    return NextResponse.json({ count: validCount(count) }, { headers });
  } catch (error) {
    const code =
      error && typeof error === 'object' && 'code' in error
        ? String(error.code)
        : error instanceof Error &&
            ['MISSING_CONFIGURATION', 'INVALID_COUNT'].includes(error.message)
          ? error.message
          : 'UNAVAILABLE';
    const setupRequired = [
      'PGRST202',
      'PGRST205',
      '42P01',
      '42883',
      'MISSING_CONFIGURATION',
    ].includes(code);
    // Log only a diagnostic code, never visitor identifiers, credentials or query contents.
    console.error('[visitors] Counter unavailable', {
      storage,
      code: /^[A-Z0-9_]{1,40}$/.test(code) ? code : 'UNAVAILABLE',
    });
    return NextResponse.json(
      {
        count: null,
        code: setupRequired ? 'VISITOR_SETUP_REQUIRED' : 'VISITOR_UNAVAILABLE',
        error: setupRequired
          ? 'Visitor counter setup is incomplete.'
          : 'Visitor count is temporarily unavailable.',
      },
      { status: 503, headers },
    );
  }
}
export async function GET() {
  return total();
}
export async function POST(request: Request) {
  if (!isAllowedOrigin(request, process.env.NEXT_PUBLIC_SITE_URL))
    return NextResponse.json({ error: 'Invalid origin' }, { status: 403, headers });
  try {
    if (Number(request.headers.get('content-length') || 0) > 256)
      return NextResponse.json({ error: 'Request too large' }, { status: 413, headers });
    const raw = await request.text();
    if (raw.length > 256)
      return NextResponse.json({ error: 'Request too large' }, { status: 413, headers });
    const { id } = JSON.parse(raw);
    if (typeof id !== 'string' || !visitorIdPattern.test(id))
      return NextResponse.json({ error: 'Invalid visitor' }, { status: 400, headers });
    if (/bot|crawler|spider|headless/i.test(request.headers.get('user-agent') || ''))
      return total();
    return total(visitorKey(id));
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400, headers });
  }
}
