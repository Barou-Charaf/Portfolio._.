import { NextResponse } from 'next/server';
import { configured, sessionClient, serviceClient } from '@/lib/supabase/server';
import { z } from 'zod';
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!configured() || !process.env.SUPABASE_SERVICE_ROLE_KEY)
    return new NextResponse('Media unavailable', { status: 503 });
  try {
    const id = z.uuid().parse((await params).id);
    const db = await sessionClient();
    const { data, error } = await db.from('media').select('data').eq('id', id).maybeSingle();
    if (error || !data) return new NextResponse('Not found', { status: 404 });
    const download = new URL(request.url).searchParams.get('download');
    const filename =
      download === 'en' || download === 'fr' ? `Charaf-Barou-CV_${download}.pdf` : download === '1';
    const { data: signed, error: signError } = await serviceClient()
      .storage.from('portfolio')
      .createSignedUrl(data.data.path, 120, {
        download: filename,
      });
    if (signError || !signed) return new NextResponse('Unavailable', { status: 503 });
    return NextResponse.redirect(signed.signedUrl, {
      status: 307,
      headers: { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' },
    });
  } catch {
    return new NextResponse('Not found', { status: 404 });
  }
}
