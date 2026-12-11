'use client';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Copy, Check, Send, MapPin } from 'lucide-react';
import { Github, Linkedin } from '@/components/ui/brand-icons';
import { Button } from '@/components/ui/button';
import { contactSchema } from '@/lib/validation';
import { dict } from '@/lib/i18n';
import type { Locale, Profile } from '@/lib/types';
import { safeUrl } from '@/lib/utils';
import { TypingHeading } from './typing-heading';
export function Contact({ profile, locale }: { profile: Profile; locale: Locale }) {
  const t = dict(locale),
    [copied, setCopied] = useState(false),
    [result, setResult] = useState(''),
    [success, setSuccess] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
  } = useForm<z.infer<typeof contactSchema>>({
    resolver: zodResolver(contactSchema),
    defaultValues: { startedAt: 0, website: '' },
  });
  useEffect(() => {
    setValue('startedAt', Date.now());
  }, [setValue]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setResult(profile.email);
    }
  }
  async function submit(values: z.infer<typeof contactSchema>) {
    setResult('');
    setSuccess(false);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error);
      setSuccess(true);
      setResult(t.sent);
      reset({
        name: '',
        email: '',
        subject: '',
        message: '',
        website: '',
        startedAt: values.startedAt,
      });
    } catch (error) {
      setResult(error instanceof Error ? error.message : 'Unable to send message.');
    }
  }
  return (
    <div className="contact-layout">
      <div className="contact-copy">
        <p className="section-kicker">
          <span /> {t.contact}
        </p>
        <TypingHeading text={t.contactTitle} />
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
      <form className="contact-form" onSubmit={handleSubmit(submit)} noValidate>
        <div className="form-row">
          {(['name', 'email'] as const).map((key) => (
            <label key={key}>
              {t[key]}
              <input
                {...register(key)}
                type={key === 'email' ? 'email' : 'text'}
                autoComplete={key === 'email' ? 'email' : 'name'}
                aria-invalid={!!errors[key]}
                placeholder={
                  key === 'email' ? 'you@company.com' : locale === 'fr' ? 'Votre nom' : 'Jane Smith'
                }
              />
              {errors[key] && <span className="form-error">{errors[key]?.message}</span>}
            </label>
          ))}
        </div>
        <label>
          {t.subject}
          <input
            {...register('subject')}
            aria-invalid={!!errors.subject}
            placeholder={
              locale === 'fr' ? 'Parlons de votre opportunité' : 'Let’s talk about an opportunity'
            }
          />
          {errors.subject && <span className="form-error">{errors.subject.message}</span>}
        </label>
        <label>
          {t.message}
          <textarea
            {...register('message')}
            aria-invalid={!!errors.message}
            rows={5}
            placeholder={
              locale === 'fr'
                ? 'Parlez-moi de votre projet…'
                : 'Tell me a little about what you have in mind…'
            }
          />
          {errors.message && <span className="form-error">{errors.message.message}</span>}
        </label>
        <label className="honeypot" aria-hidden="true">
          Website
          <input {...register('website')} tabIndex={-1} autoComplete="off" />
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
