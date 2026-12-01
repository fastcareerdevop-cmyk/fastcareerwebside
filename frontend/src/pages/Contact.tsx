import { motion } from 'framer-motion';
import { Mail, MessageCircle, Phone } from 'lucide-react';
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

export const Contact = () => (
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
        <div className="grid gap-4 sm:grid-cols-3">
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
