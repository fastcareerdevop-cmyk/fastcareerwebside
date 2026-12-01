import { Hero } from './home/Hero';
import { RecruitmentHero } from './home/RecruitmentHero';
import { CareerResources, OpportunitySections } from './home/OpportunitySections';
import { TrustStats } from './home/TrustStats';
import { EmployerSection } from './home/EmployerSection';
import { CandidateSection } from './home/CandidateSection';
import { CoreExpertiseSection, CampusVenuesSection } from './home/ExpertiseSection';
import { RecruitersSection } from './home/RecruitersSection';
import { ServicesSection } from './home/ServicesSection';
import { ProcessSection } from './home/ProcessSection';
import { TestimonialSection } from './home/TestimonialSection';
import { FAQSection } from './home/FAQSection';
import { CTASection } from './home/CTASection';

export const Home = () => (
  <div className="w-full bg-white">
    <RecruitmentHero />
    <TrustStats />
    <OpportunitySections />
    <EmployerSection />
    <CandidateSection />
    <RecruitersSection />
    <CoreExpertiseSection />
    <ServicesSection />
    <ProcessSection />
    <CampusVenuesSection />
    <Hero />
    <CTASection />
    <TestimonialSection />
    <CareerResources />
    <FAQSection />
  </div>
);
