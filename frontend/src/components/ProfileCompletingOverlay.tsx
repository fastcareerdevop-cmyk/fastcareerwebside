import { useEffect, useState } from 'react';
import { COMPANY_TILES } from './RecruiterMarquee';

const TICK_MS = 200;
const TICKS_PER_COMPANY = 4;
const VISIBLE_COMPANIES = 3;

/**
 * Full-screen message shown while a candidate profile is saved. The save reports no progress of its
 * own, so the line slows down as it nears 90% and only reaches 100% once `done` is set.
 */
export const ProfileCompletingOverlay = ({ done }: { done: boolean }) => {
  const [ticks, setTicks] = useState(0);

  useEffect(() => {
    if (done) return;
    const timer = setInterval(() => setTicks(value => value + 1), TICK_MS);
    return () => clearInterval(timer);
  }, [done]);

  const progress = done ? 100 : Math.round(90 * (1 - Math.exp(-(ticks * TICK_MS) / 2500)));
  const firstCompany = Math.floor(ticks / TICKS_PER_COMPANY);
  const companies = Array.from(
    { length: VISIBLE_COMPANIES },
    (_, index) => COMPANY_TILES[(firstCompany + index) % COMPANY_TILES.length],
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 text-center shadow-2xl sm:p-9">
        <img src="/logo.png" alt="FAST Careers" width={459} height={197} className="mx-auto mb-5 h-16 w-auto object-contain motion-safe:animate-pulse sm:h-20" />

        <div role="alert">
          <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
            {done ? 'Your CA Profile is Complete!' : 'Your CA Profile is Being Completed'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {done ? 'Taking you to your dashboard.' : 'Please wait while we save your details. You will be taken to your dashboard shortly.'}
          </p>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <div
            role="progressbar"
            aria-label="Profile completion"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200"
          >
            <div className="h-full rounded-full bg-green-600 transition-all duration-300 ease-out" style={{ width: `${progress}%` }} />
          </div>
          <span className="w-10 text-right text-sm font-bold text-slate-700">{progress}%</span>
        </div>

        <div aria-hidden="true" className="mt-6">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Our past corporate recruiters</p>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {companies.map(company => (
              <div
                key={company.id}
                className="flex h-16 min-w-0 flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-1.5 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-right-4 motion-safe:duration-300"
              >
                {company.logo}
                <span className="mt-0.5 max-w-full truncate text-[10px] font-semibold text-slate-500">{company.badge || company.category}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-5 rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
          Please do not close or refresh this page.
        </p>
      </div>
    </div>
  );
};
