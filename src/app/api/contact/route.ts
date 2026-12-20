import { NextResponse } from 'next/server';
import { createHmac } from 'node:crypto';
import { isAllowedOrigin } from '@/lib/request-origin';
import { BodyTooLargeError, readLimitedText } from '@/lib/request-body';
import { contactSchema } from '@/lib/contact-schema';
import { configured, serviceClient } from '@/lib/supabase/server';
export async function POST(request: Request) {
  if (!isAllowedOrigin(request, process.env.NEXT_PUBLIC_SITE_URL))
    return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))
    return NextResponse.json({ error: 'Expected JSON' }, { status: 415 });
  if (!configured() || !process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.CONTACT_HASH_SECRET)
    return NextResponse.json(
      { error: 'Messaging is not configured yet. Please contact me by email.' },
      { status: 503 },
    );
  if (Number(request.headers.get('content-length') || 0) > 20000)
    return NextResponse.json({ error: 'Message too large' }, { status: 413 });
  try {
    const raw = await readLimitedText(request, 20000);
    if (raw.length > 20000)
      return NextResponse.json({ error: 'Message too large' }, { status: 413 });
    const parsed = contactSchema.safeParse(JSON.parse(raw));
    if (!parsed.success)
      return NextResponse.json(
        { error: 'Please check all fields. Your message must contain 20–5,000 characters.' },
        { status: 400 },
      );
    const input = parsed.data;
    if (Date.now() - input.startedAt < 2000 || input.startedAt > Date.now())
      return NextResponse.json({ error: 'Please take a moment and try again.' }, { status: 400 });
    // Vercel overwrites x-vercel-forwarded-for. Local deployment shares a conservative fallback bucket.
    const ip =
      (process.env.VERCEL === '1' &&
        request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim()) ||
      'local';
    const key = createHmac('sha256', process.env.CONTACT_HASH_SECRET).update(ip).digest('hex');
    const { error } = await serviceClient().rpc('submit_contact', {
      p_key: key,
      p_name: input.name,
      p_email: input.email,
      p_subject: input.subject,
      p_message: input.message,
    });
    if (error)
      return NextResponse.json(
        {
          error: error.message.includes('Rate limit')
            ? 'Too many messages. Please try again in an hour.'
            : 'Unable to deliver your message. Please use email.',
        },
        {
          status: error.message.includes('Rate limit') ? 429 : 503,
          headers: error.message.includes('Rate limit') ? { 'Retry-After': '3600' } : undefined,
        },
      );
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof BodyTooLargeError)
      return NextResponse.json({ error: 'Message too large' }, { status: 413 });
    return NextResponse.json({ error: 'Invalid request. Please try again.' }, { status: 400 });
  }
}
