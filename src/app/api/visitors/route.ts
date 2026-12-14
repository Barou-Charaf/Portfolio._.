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
async function total(key?: string) {
  try {
    if (visitorStorage() === 'local')
      return NextResponse.json({ count: localVisitorCount(key) }, { headers });
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY)
      throw new Error('Unconfigured');
    const db = serviceClient();
    if (key) {
      const { data, error } = await db
        .rpc('record_portfolio_visitor', { p_key: key })
        .abortSignal(AbortSignal.timeout(5000));
      if (error) throw error;
      return NextResponse.json({ count: Number(data) }, { headers });
    }
    const { count, error } = await db
      .from('portfolio_visitors')
      .select('key', { count: 'exact', head: true })
      .abortSignal(AbortSignal.timeout(5000));
    if (error) throw error;
    return NextResponse.json({ count }, { headers });
  } catch {
    // Never substitute a fake total when persistence is unavailable.
    return NextResponse.json({ count: null }, { status: 503, headers });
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
