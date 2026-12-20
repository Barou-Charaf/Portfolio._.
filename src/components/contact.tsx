'use client';
import { useEffect, useRef, useState } from 'react';
import { Mail, Copy, Check, Send, MapPin } from 'lucide-react';
import { Github, Linkedin } from '@/components/ui/brand-icons';
import { Button } from '@/components/ui/button';
import { dict } from '@/lib/i18n';
import type { Locale, Profile } from '@/lib/types';
import { safeUrl } from '@/lib/utils';
export function Contact({ profile, locale }: { profile: Profile; locale: Locale }) {
  const t = dict(locale),
    [copied, setCopied] = useState(false),
    [result, setResult] = useState(''),
    [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState<Record<string, { message: string }>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setResult(profile.email);
    }
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    const form = event.currentTarget;
    setIsSubmitting(true);
    setErrors({});
    setResult('');
    setSuccess(false);
    try {
      // Validation is shared with the server, but its code is needed only on submission.
      const { contactSchema } = await import('@/lib/contact-schema');
      const parsed = contactSchema.safeParse({
        ...Object.fromEntries(new FormData(form)),
        startedAt: startedAt.current,
      });
      if (!parsed.success) {
        const next: Record<string, { message: string }> = {};
        for (const issue of parsed.error.issues) {
          const field = String(issue.path[0]);
          next[field] ||= { message: issue.message };
        }
        setErrors(next);
        const first = form.elements.namedItem(String(parsed.error.issues[0].path[0]));
        if (first instanceof HTMLElement) first.focus();
        return;
      }
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error);
      setSuccess(true);
      setResult(t.sent);
      form.reset();
      startedAt.current = Date.now();
    } catch (error) {
      setResult(error instanceof Error ? error.message : 'Unable to send message.');
    } finally {
      setIsSubmitting(false);
    }
  }
  return (
    <div className="contact-layout">
      <div className="contact-copy">
        <p className="section-kicker">
          <span /> {t.contact}
        </p>
        <h2>{t.contactTitle}</h2>
        <p className="muted">{t.contactDesc}</p>
        <a href={`mailto:${profile.email}`} className="email-link">
          <Mail size={20} />
          {profile.email}
        </a>
        <button className="copy-button" onClick={copy}>
          {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? t.copied : t.copy}
        </button>
        <div className="contact-socials">
          {safeUrl(profile.github) && (
            <a href={profile.github} target="_blank" rel="noreferrer">
              <Github size={18} />
              GitHub
            </a>
          )}
          {safeUrl(profile.linkedin) && (
            <a href={profile.linkedin} target="_blank" rel="noreferrer">
              <Linkedin size={18} />
              LinkedIn
            </a>
          )}
        </div>
        <p className="location-line">
          <MapPin size={15} />
          {profile.location}
        </p>
        {profile.available && (
          <div className="availability-card">
            <i className="status-dot" />
            <div>
              <strong>{t.availabilityLabel}</strong>
              <p>{locale === 'fr' ? profile.availability_fr : profile.availability}</p>
            </div>
          </div>
        )}
      </div>
      <form className="contact-form" method="post" onSubmit={submit} noValidate>
        <noscript>
          <p className="muted">
            {locale === 'fr'
              ? 'Activez JavaScript pour ce formulaire, ou contactez-moi par e-mail.'
              : 'Enable JavaScript for this form, or contact me by email.'}
          </p>
        </noscript>
        <div className="form-row">
          {(['name', 'email'] as const).map((key) => (
            <label key={key}>
              {t[key]}
              <input
                name={key}
                type={key === 'email' ? 'email' : 'text'}
                autoComplete={key === 'email' ? 'email' : 'name'}
                aria-invalid={!!errors[key]}
                aria-describedby={errors[key] ? `contact-${key}-error` : undefined}
                placeholder={
                  key === 'email' ? 'you@company.com' : locale === 'fr' ? 'Votre nom' : 'Jane Smith'
                }
              />
              {errors[key] && (
                <span id={`contact-${key}-error`} className="form-error">
                  {errors[key]?.message}
                </span>
              )}
            </label>
          ))}
        </div>
        <label>
          {t.subject}
          <input
            name="subject"
            aria-invalid={!!errors.subject}
            aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
            placeholder={
              locale === 'fr' ? 'Parlons de votre opportunité' : 'Let’s talk about an opportunity'
            }
          />
          {errors.subject && (
            <span id="contact-subject-error" className="form-error">
              {errors.subject.message}
            </span>
          )}
        </label>
        <label>
          {t.message}
          <textarea
            name="message"
            aria-invalid={!!errors.message}
            aria-describedby={errors.message ? 'contact-message-error' : undefined}
            rows={5}
            placeholder={
              locale === 'fr'
                ? 'Parlez-moi de votre projet…'
                : 'Tell me a little about what you have in mind…'
            }
          />
          {errors.message && (
            <span id="contact-message-error" className="form-error">
              {errors.message.message}
            </span>
          )}
        </label>
        <label className="honeypot" aria-hidden="true">
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
        <Button type="submit" disabled={isSubmitting}>
          <Send size={16} />
          {isSubmitting ? t.sending : t.send}
        </Button>
        <p className="form-note">
          {locale === 'fr'
            ? 'Vos coordonnées servent uniquement à répondre à votre message.'
            : 'Your details are used only to respond to your message.'}
        </p>
        {result && (
          <p role="status" className={success ? 'form-success' : 'form-error'}>
            {result}
          </p>
        )}
      </form>
    </div>
  );
}
