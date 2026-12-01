import { useState } from 'react';
import { Pause, Play, Quote } from 'lucide-react';

const testimonials = [
  {
    quote: 'FAST CA CAMPUS provided us with an outstanding pool of pre-screened CA freshers and rankers.',
    name: 'Head of Talent Acquisition',
    designation: 'Leading Indian FMCG Conglomerate',
    initials: 'HR',
  },
  {
    quote: 'I got shortlisted and interviewed by premier corporate recruiters during the Mumbai CA Campus drive and secured an offer in Corporate Finance.',
    name: 'Chartered Accountant (AIR Ranker)',
    designation: 'FAST CA Campus Alum',
    initials: 'CA',
  },
  {
    quote: 'FAST Careers’ candidate shortlisting is remarkably precise. Their trained HR team truly understands CA profiles.',
    name: 'VP - Human Resources',
    designation: 'Premier Private Banking & Financial Services',
    initials: 'VP',
  },
];

const reviewRows = [testimonials, [...testimonials.slice(1), testimonials[0]]];

export const TestimonialSection = () => {
  const [paused, setPaused] = useState(false);

  return (
    <section id="reviews" className="border-b border-slate-200 bg-slate-50 py-14 sm:py-20" aria-labelledby="reviews-title">
      <div className="mb-7 px-4 text-center">
        <h2 id="reviews-title" className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Trusted by Recruiters &amp; Candidates
        </h2>
        <p className="mt-3 text-sm text-slate-600">18+ years of CA placements across India.</p>
      </div>

      <div className="fast-review-carousel mx-auto max-w-[86rem] space-y-4" data-paused={paused}>
        {reviewRows.map((reviews, rowIndex) => (
          <div
            key={rowIndex}
            aria-hidden={rowIndex > 0 || undefined}
            className={`fast-review-row overflow-hidden ${rowIndex > 0 ? 'fast-review-repeat' : ''}`}
          >
            <div className={`fast-review-track ${rowIndex === 0 ? 'animate-marquee' : 'animate-marquee-reverse'}`}>
              {[0, 1].map((copy) => (
                <div key={copy} aria-hidden={copy > 0 || undefined} className={`fast-review-group ${copy > 0 ? 'fast-review-repeat' : ''}`}>
                  {reviews.map(({ name, designation, initials, quote }) => (
                    <figure key={name} className="fast-review-card m-0 rounded-2xl border border-blue-100 bg-gradient-to-br from-white to-blue-50 p-4 shadow-sm sm:p-5">
                      <figcaption className="flex items-center gap-3 border-b border-blue-100 pb-3">
                        <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-blue-100 text-xs font-bold text-blue-800">
                          {initials}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{name}</p>
                          <p className="mt-1 text-xs text-slate-600">{designation}</p>
                        </div>
                      </figcaption>
                      <blockquote className="mt-3 flex gap-2 text-sm leading-relaxed text-slate-700">
                        <Quote size={15} className="mt-0.5 shrink-0 text-blue-700" aria-hidden="true" />
                        <p>{quote}</p>
                      </blockquote>
                    </figure>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="fast-review-controls mt-5 flex justify-center">
        <button
          type="button"
          aria-controls="reviews"
          onClick={() => setPaused((current) => !current)}
          className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
          {paused ? 'Resume reviews' : 'Pause reviews'}
        </button>
      </div>
    </section>
  );
};
