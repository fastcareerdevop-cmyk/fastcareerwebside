import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, MessageCircle, Phone } from 'lucide-react';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import api from '../services/api';
import { ExecutiveLeadershipCards } from '../components/ExecutiveLeadershipCards';

const contactOptions = [
  {
    label: 'WhatsApp',
    detail: '+91 92291 13040',
    href: 'https://wa.me/919229113040?text=Hello%20FAST%20Careers%2C%20I%20would%20like%20to%20inquire%20about%20recruitment%20services.',
    icon: MessageCircle,
    opensInNewTab: true,
  },
  {
    label: 'Email',
    detail: 'contact@fast-india.com',
    href: 'mailto:contact@fast-india.com',
    icon: Mail,
  },
  {
    label: 'Call',
    detail: '+91 92291 13040',
    href: 'tel:+919229113040',
    icon: Phone,
  },
];

function ContactEnquiryForm({ employer }: { employer: boolean }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;

    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    if (employer) fields.message = 'I would like to discuss recruitment services for my organization.';
    setStatus('sending');
    try {
      await api.post('/contact', fields, { timeout: 45_000 });
      form.reset();
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  }

  return (
    <section aria-labelledby="contact-form-title" className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
      <h2 id="contact-form-title" className="text-2xl font-black text-slate-900">{employer ? 'Employer enquiry' : 'Send us an enquiry'}</h2>
      {!employer && (
        <p className="mt-2 text-sm text-slate-600">
          Ask about CA placements, industrial training or hiring. All fields are required except company.
        </p>
      )}
      <form onSubmit={handleSubmit} className="mt-6">
        <fieldset disabled={status === 'sending'}>
          <div className="grid gap-x-5 sm:grid-cols-2">
            <Input id="contact-name" name="name" label="Full name" autoComplete="name" required maxLength={100} pattern=".*\S.*" />
            <Input id="contact-email" name="email" label="Email address" type="email" autoComplete="email" required maxLength={254} />
            <Input id="contact-phone" name="phone" label={employer ? "Mobile number" : "Phone number"} type="tel" autoComplete="tel" required maxLength={30} />
            <Input id="contact-company" name="company" label={employer ? "Organization name" : "Company (optional)"} autoComplete="organization" required={employer} maxLength={150} />
          </div>
          {!employer && (
            <>
              <label htmlFor="contact-message" className="mb-1 block text-sm font-medium text-slate-900">Message</label>
              <textarea
                id="contact-message"
                name="message"
                rows={5}
                required
                maxLength={3000}
                className="w-full rounded-md border border-gray-300 px-4 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </>
          )}
          <Button type="submit" className="mt-4" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending…' : 'Send enquiry'}
          </Button>
        </fieldset>
        {status === 'sent' && <p role="status" className="mt-3 text-sm font-medium text-emerald-700">Your enquiry was sent successfully.</p>}
        {status === 'error' && (
          <p role="alert" className="mt-3 text-sm text-red-700">
            We couldn’t send your enquiry. Please try again or use the email or WhatsApp contact option.
          </p>
        )}
      </form>
    </section>
  );
}

export const Contact = () => {
  const [searchParams] = useSearchParams();
  const employer = searchParams.get('type') === 'employer';

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-slate-50 via-white to-slate-50 text-slate-900 pt-32 sm:pt-36 pb-12 px-4 border-b border-slate-200">
        <div className="max-w-7xl mx-auto text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-3xl sm:text-5xl lg:text-6xl font-black mb-4 tracking-tight text-slate-900"
          >
            Contact <span className="text-blue-700">FAST CAREERS</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto font-normal"
          >
            Whether you're an employer looking for exceptional Chartered Accountants, or a candidate seeking placement assistance, our leadership is just a call or message away.
          </motion.p>
        </div>
      </section>

      <section className="bg-gray-50 px-4 py-16">
        <div className="mx-auto max-w-7xl">
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-8">
            <ContactEnquiryForm key={String(employer)} employer={employer} />
            <div className="grid gap-4">
              {contactOptions.map(({ label, detail, href, icon: Icon, opensInNewTab }) => (
                <a
                  key={label}
                  href={href}
                  target={opensInNewTab ? '_blank' : undefined}
                  rel={opensInNewTab ? 'noopener noreferrer' : undefined}
                  className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
                >
                  <span className="shrink-0 rounded-xl bg-blue-50 p-3 text-blue-600">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-bold text-slate-900">{label}</span>
                    <span className="break-all text-sm text-slate-600">{detail}</span>
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* Executive Leadership Direct Contacts */}
          <div className="mt-14">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3.5 py-1 rounded-full border border-blue-200 uppercase tracking-wider">
                Direct Leadership Access
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
                Executive Leadership Contacts
              </h2>
              <p className="text-slate-600 text-sm mt-1">
                Reach out directly to our directors for corporate partnerships and candidate placement mandates.
              </p>
            </div>

            <ExecutiveLeadershipCards />
          </div>
        </div>
      </section>
    </div>
  );
};
