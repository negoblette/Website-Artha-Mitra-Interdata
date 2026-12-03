import { getContent } from '@/lib/content';
import { isSectionVisible } from '@/lib/sectionVisibility';
import InsightHero from '@/components/insight/InsightHero';
import ArticlesSection from '@/components/insight/ArticlesSection';
import InsightNewsSection from '@/components/insight/InsightNewsSection';

// Cached page (ISR): re-rendered at most every 60 seconds, and immediately when content is saved
// in the admin (see lib/revalidateSite.js). Replaces force-dynamic, which rendered every visit from scratch.
export const revalidate = 60;

export const metadata = {
  title: 'Insight — Artha Mitra Interdata',
  description: 'Articles, news, and insights about IT infrastructure, cybersecurity, and technology trends from Artha Mitra Interdata.',
};

export default function InsightPage() {
  // Ambil semua konten halaman Insight dari data JSON melalui helper content.
  const data = getContent('insight');

  return (
    <>
      {/* Section hero utama halaman Insight. */}
      {isSectionVisible(data, 'hero') && <InsightHero data={data.hero} />}

      {/* Section artikel dengan featured article, filter kategori, dan pagination. */}
      {isSectionVisible(data, 'articles') && <ArticlesSection data={data.articles} />}

      {/* Section news/latest updates dengan filter kategori dan pagination. */}
      {isSectionVisible(data, 'news') && <InsightNewsSection data={data.news} />}
    </>
  );
}
