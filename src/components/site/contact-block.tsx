import { Mail, MapPin, Phone } from 'lucide-react';
import { getSettings } from '@/lib/db';
import type { Locale } from '@/lib/i18n/config';
import { siteDict } from '@/lib/i18n/server';
import { buttonClass } from '@/components/ui/basic';
import { ContactForm } from './contact-form';

export async function ContactBlock({ locale, heading: Heading = 'h2' }: { locale: Locale; heading?: 'h1' | 'h2' }) {
  const t = siteDict(locale).contact;
  const s = await getSettings();
  const lines = [[Mail, s.contact_email, `mailto:${s.contact_email}`], [Phone, s.contact_phone, `tel:${s.contact_phone.replace(/[^\d+]/g, '')}`], [MapPin, s.contact_address, null]] as const;
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr]">
      <div>
        <Heading className="text-3xl md:text-4xl">{t.title}</Heading>
        <p className="mt-3 text-lg text-ink-soft">{t.lead}</p>
        <ul className="mt-6 space-y-3">
          {lines.filter(([, text]) => text).map(([Glyph, text, href]) => (
            <li key={text} className="flex items-center gap-3"><Glyph className="size-5 text-leaf" aria-hidden />{href ? <a href={href} dir="ltr" className="hover:underline">{text}</a> : text}</li>
          ))}
        </ul>
        {s.whatsapp_number && <a href={`https://wa.me/${s.whatsapp_number}`} target="_blank" rel="noreferrer" className={`${buttonClass('secondary')} mt-6`}>{t.whatsapp}</a>}
      </div>
      <div className="card p-5 md:p-7"><ContactForm t={t} /></div>
    </div>
  );
}
