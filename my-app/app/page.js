import { getContent } from '@/lib/content';
import { resolveReferences } from '@/lib/referenceResolver';
import { isSectionVisible } from '@/lib/sectionVisibility';
import HeroSection from '@/components/home/HeroSection';
import HowItWorksSection from '@/components/home/HowItWorksSection';
import OfferingsSection from '@/components/home/OfferingsSection';
import TestimonialsSection from '@/components/home/TestimonialsSection';
import NewsSection from '@/components/home/NewsSection';
import ContactSection from '@/components/home/ContactSection';
import WhatsAppButton from '@/components/WhatsAppButton';

// Cached page (ISR): re-rendered at most every 60 seconds, and immediately when content is saved
// in the admin (see lib/revalidateSite.js). Replaces force-dynamic, which rendered every visit from scratch.
export const revalidate = 60;

export default async function Home() {
  const homepageData = getContent('homepage');
  const global = getContent('global');

  // resolved reference
  const resolvedHomepage = await resolveReferences(homepageData);

  return (
    <div>
      {isSectionVisible(homepageData, 'hero') && <HeroSection data={resolvedHomepage.hero} />}
      {isSectionVisible(homepageData, 'howItWorks') && <HowItWorksSection data={resolvedHomepage.howItWorks} />}
      {isSectionVisible(homepageData, 'offerings') && <OfferingsSection data={resolvedHomepage.offerings} />}
      {isSectionVisible(homepageData, 'testimonials') && <TestimonialsSection data={resolvedHomepage.testimonials} />}
      {isSectionVisible(homepageData, 'news') && <NewsSection data={resolvedHomepage.news} />}
      {isSectionVisible(homepageData, 'contactSection') && <ContactSection data={resolvedHomepage.contactSection} contact={global.contact} socials={global.footer?.socials} whatsapp={global.whatsapp} />}
      {global.whatsapp && <WhatsAppButton phoneNumber={global.whatsapp} />}
    </div>
  );
}
