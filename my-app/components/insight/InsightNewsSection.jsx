'use client';
import { useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Newspaper, ChevronDown, Calendar, ExternalLink } from 'lucide-react';
import AnimatedSection from '@/components/AnimatedSection';

// Cards per page by breakpoint. Subscribing to media queries (instead of every resize event) means the
// current page is no longer reset to 1 when a phone's address bar shows or hides while scrolling.
const PAGE_SIZE_QUERIES = [["(min-width: 1024px)",6]];
const SMALLEST_PAGE_SIZE = 4;

function getPageSize() {
  const match = PAGE_SIZE_QUERIES.find(([query]) => window.matchMedia(query).matches);
  return match ? match[1] : SMALLEST_PAGE_SIZE;
}

function subscribePageSize(callback) {
  const mediaQueries = PAGE_SIZE_QUERIES.map(([query]) => window.matchMedia(query));
  mediaQueries.forEach((mq) => mq.addEventListener('change', callback));
  return () => mediaQueries.forEach((mq) => mq.removeEventListener('change', callback));
}


const EXPANDED_NEWS_CONTENT_HEIGHT = 240;
const NEWS_SOURCE_ROW_HEIGHT = 44;

function NewsCard({ item, index }) {
  // State untuk membuka/menutup konten panjang pada kartu news.
  const [expanded, setExpanded] = useState(false);

  return (
      <AnimatedSection delay={index * 0.08}>
      <motion.div
        layout
        whileHover={{ y: -4 }}
        transition={{ duration: 0.2 }}
        className="w-full"
      >
      <article
        className="gradient-border group relative flex min-h-[240px] flex-col overflow-hidden rounded-2xl bg-[linear-gradient(135deg,rgb(20,40,120)_0%,rgb(15,30,95)_45%,rgb(10,20,70)_100%)] p-6 shadow-[0_24px_70px_rgba(15,23,42,0.16)] transition-shadow duration-300 group-hover:shadow-[0_30px_85px_rgba(10,20,70,0.28)] sm:p-7"
      >
          {/* Layer dekoratif kartu news: shimmer, gradient, dan aksen blur. */}
          <div className="absolute inset-0 hidden shimmer opacity-0 transition-opacity duration-500 md:block group-hover:opacity-100" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.14),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(132,169,255,0.14),transparent_30%),linear-gradient(135deg,rgba(255,255,255,0.04),transparent_58%)]" />
          <div className="pointer-events-none absolute -right-10 top-6 hidden h-28 w-28 rounded-full bg-[#8eb1ff]/12 blur-3xl opacity-70 transition-opacity duration-500 md:block group-hover:opacity-100" />
          <div className="pointer-events-none absolute -left-10 bottom-0 hidden h-24 w-24 rounded-full bg-white/10 blur-3xl opacity-70 transition-opacity duration-500 md:block group-hover:opacity-100" />

          {/* Konten utama kartu news: kategori, tanggal, judul, ringkasan, dan detail expand. */}
          <div className="relative flex flex-1 flex-col">
            <div className="flex items-center gap-3 mb-3">
              <span className="glass-card items-center gap-1.5 rounded-full border border-white/18 bg-white/14 px-2.5 py-1 text-[12px] font-semibold uppercase tracking-wider text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-sm">
                {item.category}
              </span>
              {item.date && (
                <span className="flex items-center gap-1 text-[12px] text-white/88">
                  <Calendar className="w-3 h-3" />
                  {new Date(item.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                </span>
              )}
            </div>

            <div className="mb-2 flex items-start justify-between gap-4">
              <h3 className="line-clamp-2 min-h-[3.5rem] text-[#eef3ff] font-semibold text-base group-hover:text-white transition-colors">
                {item.title}
              </h3>
              <Newspaper size={16} className="text-[#eef3ff] group-hover:text-white transition-colors flex-shrink-0 mt-1" />
            </div>

            <div className="flex flex-1 flex-col">
              <p className="text-sm leading-relaxed text-white/92 line-clamp-2">
                {item.excerpt}
              </p>

              {/* Konten tambahan news yang muncul saat kartu dibuka. */}
              <AnimatePresence initial={false}>
                {expanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: EXPANDED_NEWS_CONTENT_HEIGHT, opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 grid h-full min-h-0 grid-rows-[minmax(0,1fr)_auto] border-t border-white/10 pt-4">
                      {item.content && (
                        <p className="article-card-scrollbar min-h-0 overflow-y-auto pr-2 text-sm leading-relaxed text-white/88">
                          {item.content}
                        </p>
                      )}
                      <div
                        className="mt-4 mb-5 flex items-center"
                        style={{ height: NEWS_SOURCE_ROW_HEIGHT }}
                      >
                        {item.source && (
                          <span className="inline-flex min-w-0 max-w-full items-center gap-2 rounded-full border border-[#dbeafe]/30 bg-[#dbeafe]/18 px-3 py-2 text-[12px] font-semibold text-white shadow-[0_10px_24px_rgba(8,9,110,0.2)] backdrop-blur-md">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/18">
                              <ExternalLink className="h-3 w-3 text-[#eff6ff]" />
                            </span>
                            <span className="truncate text-white">Source: {item.source}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Tombol toggle untuk membuka atau menutup detail news. */}
            <button
              className="mt-auto pt-3 flex items-center gap-1 text-xs text-[#eef3ff] transition-colors hover:text-white"
              onClick={(e) => {
                e.stopPropagation();
                setExpanded((current) => !current);
              }}
              type="button"
            >
              <span className={`transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}>
                <ChevronDown className="w-3 h-3" />
              </span>
              {expanded ? 'Show less' : 'Read more'}
            </button>
          </div>
        </article>
      </motion.div>
    </AnimatedSection>
  );
}

export default function InsightNewsSection({ data }) {
  // State filter kategori, pagination news, dan pagination daftar kategori.
  const [activeCategory, setActiveCategory] = useState('All');
  const [requestedPage, setCurrentPage] = useState(1);
  const [categoryPage, setCategoryPage] = useState(1);
  const itemsPerPage = useSyncExternalStore(subscribePageSize, getPageSize, () => 6);
  const categoriesPerPage = 5;

  // Normalisasi item news: hanya item berslug yang dipakai, lalu dedupe berdasarkan slug.
  const items = Array.from(
    new Map(
      (data?.items ?? [])
        .filter((item) => item?.slug)
        .map((item) => [
          item.slug,
          {
            ...item,
            category: typeof item.category === 'string' ? item.category.trim() : item.category,
          },
        ]),
    ).values(),
  );

  // Daftar kategori dibuat dari data news dan diawali opsi "All".
  const categories = ['All', ...new Set(items.map((item) => item.category).filter(Boolean))];
  const totalCategoryPages = Math.max(1, Math.ceil(categories.length / categoriesPerPage));
  const paginatedCategories = categories.slice(
    (categoryPage - 1) * categoriesPerPage,
    categoryPage * categoriesPerPage,
  );

  // Filter news berdasarkan kategori aktif.
  const filteredItems =
    activeCategory === 'All'
      ? items
      : items.filter((item) => item.category === activeCategory);

  // Hitung halaman news dan ambil item yang tampil di halaman aktif.
  const totalPages = Math.max(1, Math.ceil(filteredItems.length / itemsPerPage));
  // Keep the page valid when the page size changes (e.g. rotating a tablet)
  const currentPage = Math.min(requestedPage, totalPages);
  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );


  return (
    <section className="relative py-24 overflow-hidden">
      {/* Background dekoratif section news menggunakan ornamen SVG khusus Insight. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[920px] overflow-hidden sm:h-[840px] lg:h-[1200px]">
        <Image
          src="/decor/Insight_news.svg"
          alt=""
          aria-hidden="true"
          fill
          sizes="100vw"
          className="pointer-events-none h-full w-full object-cover opacity-100 mix-blend-multiply"
          priority
        />
      </div>
      <div className="absolute inset-x-0 top-0 z-10 h-[920px] overflow-hidden sm:h-[840px] lg:h-[1200px]">
        <div className="absolute inset-0 bg-gradient-to-b from-white/6 via-[#fafbfc]/8 to-[#f6f7fa]/12" />
        <div className="absolute inset-0 grid-pattern opacity-[0.02]" />
      </div>
      <div className="absolute bottom-0 right-0 z-10 h-96 w-96 rounded-full bg-cyan-900/5 blur-[120px]" />

      <div className="relative z-20 mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-20">
        {/* Header section News. */}
        <AnimatedSection>
          <div className="mb-8 sm:mb-10 text-left">
            <div className="mb-1">
              <h2 className="font-black tracking-tight text-[rgb(13,27,94)] sm:text-5xl inline-block">
                {data.title}
              </h2>
            </div>
            <p className="text-[#111827] text-[13px] font-base sm:text-lg max-w-2xl">{data.subtitle}</p>
          </div>
        </AnimatedSection>

        {/* Filter kategori news, termasuk pagination kategori jika jumlahnya panjang. */}
        <div className="mb-8">
          <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.22em] text-[#010268]/70 sm:text-xs">
            Categorized by news topic
          </p>

          <div className="flex flex-wrap items-center justify-left gap-2">
            {paginatedCategories.map((category) => {
              const isActive = activeCategory === category;

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    setActiveCategory(category);
                    setCurrentPage(1);
                  }}
                  className={`rounded-full border px-3 py-2.5 sm:py-1.5 text-[12px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                    isActive
                      ? 'border-[#010268] bg-[#010268] text-white'
                      : 'border-[#010268]/10 bg-white text-[#010268] hover:bg-[#f3f5ff]'
                  }`}
                  aria-pressed={isActive}
                >
                  {category}
                </button>
              );
            })}

            {categories.length > categoriesPerPage && (
              <div className="ml-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCategoryPage((page) => Math.max(1, page - 1))}
                  disabled={categoryPage === 1}
                  className="rounded-full border border-white/50 bg-[#010268] px-4 py-1.5 text-[12px] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#2d2e7d] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Prev
                </button>

                <button
                  type="button"
                  onClick={() => setCategoryPage((page) => Math.min(totalCategoryPages, page + 1))}
                  disabled={categoryPage === totalCategoryPages}
                  className="rounded-full border border-white/50 bg-[#010268] px-4 py-1.5 text-[12px] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#2d2e7d] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Grid kartu news sesuai kategori dan halaman aktif. */}
        <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2 lg:grid-cols-3">
          {paginatedItems.map((item, i) => (
            <NewsCard key={item.slug} item={item} index={i} />
          ))}
        </div>

        {/* Kontrol pagination news hanya muncul jika data melebihi item per halaman. */}
        {filteredItems.length > itemsPerPage && (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              disabled={currentPage === 1}
              className="rounded-full border border-[#010268]/10 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#010268] transition-colors hover:bg-[#f3f5ff] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Prev
            </button>

            <div className="flex items-center gap-2">
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => {
                const isActive = page === currentPage;

                return (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`h-10 min-w-10 sm:h-9 sm:min-w-9 rounded-full px-3 text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-[#010268] text-white'
                        : 'border border-[#010268]/10 bg-white text-[#010268] hover:bg-[#f3f5ff]'
                    }`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {page}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
              disabled={currentPage === totalPages}
              className="rounded-full border border-[#010268]/10 bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#010268] transition-colors hover:bg-[#f3f5ff] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
