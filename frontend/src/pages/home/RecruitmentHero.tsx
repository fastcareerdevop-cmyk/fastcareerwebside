import { ArrowDownRight, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const RecruitmentHero = () => (
  <section className="fast-page-hero border-b border-slate-200 bg-accent-light">
    <div className="fast-container grid items-center gap-8 lg:grid-cols-[1fr_1.04fr] lg:gap-14">
      <div>
        <p className="mb-4 text-xs font-bold uppercase tracking-[.16em] text-primary">
          Chartered Accountant Recruitment
        </p>
        <h1 className="max-w-[12ch] text-[clamp(2.45rem,5.7vw,5rem)] font-black leading-[1.02] tracking-[-.06em] text-[var(--fast-ink)]">
          Connecting CA Talent with the <span className="text-primary">Right Opportunities</span>
        </h1>
        <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">
          Discover career opportunities, connect with leading organizations and take the next step in your professional journey with FAST Careers.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <Link to="/register" className="fast-action fast-action-solid">
            Register as CA Candidate <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link to="/register?type=employer" className="fast-action fast-action-outline">
            Corporate Recruitment
          </Link>
        </div>
        <a href="#opportunities" className="mt-4 inline-flex items-center gap-1.5 py-2 text-sm font-semibold text-primary hover:underline">
          Explore Opportunities <ArrowDownRight size={16} aria-hidden="true" />
        </a>
      </div>
      <picture className="overflow-hidden rounded-2xl bg-white shadow-card sm:rounded-[1.75rem]">
        <img
          src="/fast-careers-recruitment.webp"
          alt="Finance professionals meeting in a corporate office"
          width={1100}
          height={821}
          fetchPriority="high"
          className="aspect-[4/3] w-full object-cover"
        />
      </picture>
    </div>
  </section>
);
