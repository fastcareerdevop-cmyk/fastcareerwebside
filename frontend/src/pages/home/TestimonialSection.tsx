import { Quote } from 'lucide-react';

const testimonials = [
  {
    quote: "FAST CA CAMPUS provided us with an outstanding pool of pre-screened CA freshers and rankers. The event was seamlessly coordinated across multiple interview panels, saving our recruitment team weeks of operational effort.",
    name: "Head of Talent Acquisition",
    designation: "Leading Indian FMCG Conglomerate",
    company: "Campus Recruiter Partner"
  },
  {
    quote: "Registering on FAST Careers right after my CA Final results was the best decision. I got shortlisted and interviewed by premier corporate recruiters during the Mumbai CA Campus drive and secured an offer in Corporate Finance.",
    name: "Chartered Accountant (AIR Ranker)",
    designation: "Placed at Leading Advisory Firm",
    company: "FAST CA Campus Alum"
  },
  {
    quote: "For lateral finance mandates requiring specific audit exposure or industry experience, FAST Careers' candidate shortlisting is remarkably precise. Their trained HR team truly understands CA profiles.",
    name: "VP - Human Resources",
    designation: "Premier Private Banking & Financial Services",
    company: "Lateral Hiring Partner"
  }
];

export const TestimonialSection = () => (
  <section id="reviews" className="border-b border-slate-200 bg-slate-50 px-4 py-14 sm:px-6 sm:py-20" aria-labelledby="reviews-title">
    <div className="mx-auto max-w-7xl">
      <div className="mb-8 text-center">
        <h2 id="reviews-title" className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Trusted by Recruiters &amp; Candidates
        </h2>
        <p className="mt-3 text-sm text-slate-600">18+ years of CA placements across India.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {testimonials.map(({ name, designation, company, quote }) => (
          <figure key={name} className="m-0 flex h-full flex-col rounded-2xl border border-blue-100 bg-gradient-to-br from-white to-blue-50 p-5 shadow-sm sm:p-6">
            <figcaption className="flex items-center gap-3 border-b border-blue-100 pb-4">
              <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-blue-100 text-sm font-bold text-blue-800">
                {name.split(/\s+/).slice(0, 2).map((word) => word[0]).join('')}
              </span>
              <div>
                <p className="font-bold text-slate-900">{name}</p>
                <p className="mt-0.5 text-xs font-medium text-slate-600">{designation}</p>
                <p className="mt-1 text-xs font-semibold text-blue-700">{company}</p>
              </div>
            </figcaption>
            <blockquote className="mt-4 flex gap-2 text-sm leading-relaxed text-slate-700">
              <Quote size={16} className="mt-0.5 shrink-0 text-blue-700" aria-hidden="true" />
              <p>{quote}</p>
            </blockquote>
          </figure>
        ))}
      </div>
    </div>
  </section>
);
