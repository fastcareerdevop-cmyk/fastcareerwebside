import { useEffect, useState } from 'react';
import { ArrowRight, BriefcaseBusiness, Calculator, FileCheck, Landmark } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const categories = [
  { name: 'Finance', summary: 'Corporate finance and advisory', icon: Landmark },
  { name: 'Accounting', summary: 'Reporting, audit and accounting', icon: Calculator },
  { name: 'Compliance', summary: 'Risk, regulation and compliance', icon: FileCheck },
  { name: 'Tech', summary: 'Technology and specialist roles', icon: BriefcaseBusiness },
];

interface Opening {
  _id: string;
  title: string;
  company: string;
  location: string;
  type: string;
}

export const OpportunitySections = () => {
  const [openings, setOpenings] = useState<Opening[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    api.get<Opening[]>('/jobs', { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setOpenings(data.slice(0, 3));
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, []);

  return (
    <div id="opportunities">
      <section className="fast-section fast-section-muted" aria-labelledby="job-categories">
        <div className="fast-container">
          <h2 id="job-categories" className="fast-section-title mb-6">Popular Job Categories</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map(({ name, summary, icon: Icon }) => (
              <Link to={`/jobs?category=${name}`} key={name} className="fast-surface fast-card-link">
                <Icon className="mb-4 text-primary" size={23} aria-hidden="true" />
                <h3 className="text-lg text-slate-900">{name}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{summary}</p>
                <ArrowRight className="mt-4 text-primary" size={17} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="fast-section border-y border-slate-200" aria-labelledby="latest-jobs">
        <div className="fast-container">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 id="latest-jobs" className="fast-section-title">Latest Job Opportunities</h2>
            <Link to="/jobs" className="fast-action fast-action-outline">Browse Jobs <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          {openings && openings.length > 0 ? (
            <div className="grid gap-3 md:grid-cols-3">
              {openings.map((job) => (
                <Link key={job._id} to={`/jobs/${job._id}`} className="fast-surface fast-card-link">
                  <p className="text-xs font-bold text-primary">{job.company}</p>
                  <h3 className="mt-2 text-xl text-slate-900">{job.title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{[job.location, job.type].filter(Boolean).join(' · ')}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary">
                    View opportunity <ArrowRight size={15} aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p role="status" className="fast-surface p-5 text-sm text-slate-600">
              {failed ? 'Latest openings could not be loaded.' : openings ? 'No new openings are listed right now.' : 'Loading latest opportunities…'}
            </p>
          )}
        </div>
      </section>
    </div>
  );
};

const resources = [
  { title: 'CA Placement Results', summary: 'Read the latest CA placement updates and hiring insights.', href: '/placement-results' },
  { title: 'CA Industrial Training', summary: 'Explore industrial training opportunities and the eligibility requirements.', href: '/ca-it' },
  { title: 'FAST CA Campus', summary: 'Find out how the campus recruitment and interview process works.', href: '/ca-campus' },
];

export const CareerResources = () => (
  <section className="fast-section fast-section-muted" aria-labelledby="career-updates">
    <div className="fast-container">
      <h2 id="career-updates" className="fast-section-title mb-6">Career News &amp; Resources</h2>
      <div className="grid gap-3 md:grid-cols-3">
        {resources.map(({ title, summary, href }) => (
          <Link key={href} to={href} className="fast-surface fast-card-link">
            <h3 className="text-xl text-slate-900">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{summary}</p>
            <ArrowRight size={18} className="mt-4 text-primary" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </div>
  </section>
);
