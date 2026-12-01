import React from 'react';
import { motion } from 'framer-motion';
import { Phone, Mail, Building2, MessageCircle } from 'lucide-react';

interface ExecutiveLeadershipCardsProps {
  className?: string;
  animate?: boolean;
}

export const ExecutiveLeadershipCards: React.FC<ExecutiveLeadershipCardsProps> = ({
  className = '',
  animate = true,
}) => {
  const cards = [
    {
      name: 'Sarthak Jain',
      title: 'Founder, Director & Executive Head',
      img: '/sarthak_jain.jpg',
      phone: '+91 92000 79000',
      email: 'sarthak@fast-india.com',
      whatsapp: '919200079000',
      dept: 'Executive Consultations',
      gradient: 'from-accent-light to-accent-gradientStart',
    },
    {
      name: 'Ritesh Gupta',
      title: 'Founder, Director & Corporate Head',
      img: '/ritesh_gupta_new.jpg?v=2',
      phone: '+91 92291 13040',
      email: 'ritesh@fast-india.com',
      whatsapp: '919229113040',
      dept: 'Corporate Recruitments',
      gradient: 'from-accent-light to-primary',
    },
  ];

  return (
    <div className={`mx-auto flex w-full flex-col items-center gap-3 md:flex-row md:items-stretch md:justify-center ${className}`}>
      {cards.map((c, i) => (
        <motion.div
          key={c.name}
          initial={animate ? { opacity: 0, y: 20 } : undefined}
          whileInView={animate ? { opacity: 1, y: 0 } : undefined}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: i * 0.07 }}
          className="fast-surface fast-person-card flex w-full max-w-[17rem] flex-col overflow-hidden"
        >
          <div className={`flex h-36 items-center justify-center bg-gradient-to-br ${c.gradient}`}>
            <img
              src={c.img}
              alt={c.name}
              className="h-[5.25rem] w-[5.25rem] rounded-full border-[3px] border-white bg-white object-cover object-top shadow-sm"
              loading="lazy"
            />
          </div>

          <div className="flex flex-1 flex-col px-4 py-4">
            <h3 className="text-lg font-extrabold leading-tight text-slate-900">{c.name}</h3>
            <p className="mt-1 text-xs font-medium text-slate-600">{c.title}</p>

            <div className="mt-3 space-y-2 text-sm text-slate-700">
              <a href={`mailto:${c.email}`} className="flex items-center gap-2 hover:text-blue-700">
                <Mail size={14} className="shrink-0 text-slate-500" aria-hidden="true" />
                <span className="break-all">{c.email}</span>
              </a>
              <a href={`tel:${c.phone.replace(/\s/g, '')}`} className="flex items-center gap-2 hover:text-blue-700">
                <Phone size={14} className="shrink-0 text-slate-500" aria-hidden="true" />
                <span>{c.phone}</span>
              </a>
            </div>

            <div className="mt-auto pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-600">
                  <Building2 size={12} className="shrink-0" aria-hidden="true" />
                  {c.dept}
                </span>
                <a
                  href={`https://wa.me/${c.whatsapp}?text=Hello`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-8 items-center gap-1 rounded-full bg-emerald-50 px-2.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100"
                >
                  <MessageCircle size={12} aria-hidden="true" />
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};
