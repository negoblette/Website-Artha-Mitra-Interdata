import { getContent } from '@/lib/content';
import { isSectionVisible } from '@/lib/sectionVisibility';
import SolutionHero from '@/components/solution/SolutionHero';
import SolutionGrid from '@/components/solution/SolutionGrid';
import ServicesGrid from '@/components/solution/ServicesGrid';
import WhyChoose from '@/components/solution/WhyChoose';

// Cached page (ISR): re-rendered at most every 60 seconds, and immediately when content is saved
// in the admin (see lib/revalidateSite.js). Replaces force-dynamic, which rendered every visit from scratch.
export const revalidate = 60;

export const metadata = {
  title: 'Solutions & Services — Artha Mitra Interdata',
  description: 'Explore our IT infrastructure and security solutions, professional services, and technology partnerships.',
};

export default function SolutionPage() {
  const data = getContent('solution');

  return (
    <div className="relative z-10">
      {isSectionVisible(data, 'hero') && <SolutionHero data={data.hero} />}
      {isSectionVisible(data, 'solutions') && <SolutionGrid solutions={data.solutions} />}
      {isSectionVisible(data, 'services') && <ServicesGrid services={data.services} />}
      {isSectionVisible(data, 'whyChoose') && <WhyChoose data={data.whyChoose} />}
    </div>
  );
}
