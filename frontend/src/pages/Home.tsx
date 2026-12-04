import { Link } from 'react-router-dom';
import { Hero } from './home/Hero';
import { TrustStats } from './home/TrustStats';
import { EmployerSection } from './home/EmployerSection';
import { CandidateSection } from './home/CandidateSection';
import { CoreExpertiseSection, CampusVenuesSection } from './home/ExpertiseSection';
import { ServicesSection } from './home/ServicesSection';
import { ProcessSection } from './home/ProcessSection';
import { TestimonialSection } from './home/TestimonialSection';
import { FAQSection } from './home/FAQSection';
import { CTASection } from './home/CTASection';

export const Home = () => {
  return (
    <div className="w-full bg-white">
      {/* 1. Hero Section */}
      <Hero />

      {/* 2. Trust Stats & Placement Metrics */}
      <TrustStats />

      {/* 3. Image 2: Are You a Corporate? / Why FAST Careers? */}
      <EmployerSection />

      {/* 4. Image 1: Start Your Finance Career with India's Top Corporates (For CA Candidates) */}
      <CandidateSection />

      <section aria-labelledby="ca-jobs-heading" className="border-y border-slate-200 bg-slate-50 px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <h2 id="ca-jobs-heading" className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            CA Jobs for Freshers and Experienced Professionals
          </h2>
          <p className="mt-3 max-w-2xl text-slate-600">
            Explore Chartered Accountant jobs in India. Browse current openings by city, or find CA industrial training vacancies.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/jobs" className="rounded-full bg-[#191C1F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">
              Browse CA Jobs
            </Link>
            <Link to="/ca-it" className="rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 hover:border-blue-600 hover:text-blue-700">
              Explore CA Industrial Training
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Image 3: Our Core Expertise (Dark Section) */}
      <CoreExpertiseSection />

      {/* 7. Image 4: End-to-End Talent Solutions & 3 Specialized Delivery Frameworks */}
      <ServicesSection />

      {/* 8. Image 5: Venues across 9 Cities & How Does FAST CA CAMPUS Work? */}
      <CampusVenuesSection />
      <ProcessSection />

      {/* Testimonials, leadership, campus gallery and FAQ */}
      <TestimonialSection />
      <CTASection />
      <FAQSection />
    </div>
  );
};
