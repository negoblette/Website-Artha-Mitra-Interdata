'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import NavigationProgress from '@/components/NavigationProgress';

export default function LayoutShell({ globalData, children }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith('/admin');

  useEffect(() => {
    if (isAdmin) return;

    let rafId = 0;
    let lateInitTimer;
    let targets = [];

    // Lighter reveal: no blur filter (expensive to paint on phones), a short 24px slide and 0.45s.
    // With "reduce motion" enabled, sections are shown as-is without any animation.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const reveal = (el) => {
      el.classList.add('in-view');
      el.style.opacity = '1';
      el.style.transform = 'translate3d(0, 0, 0)';
    };

    const checkInView = () => {
      const triggerPoint = window.innerHeight * 0.88;

      targets.forEach((el) => {
        if (el.dataset.revealed === 'true') return;

        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerPoint) {
          el.dataset.revealed = 'true';
          reveal(el);
        }
      });
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        checkInView();
        rafId = 0;
      });
    };

    const initReveal = () => {
      targets = Array.from(document.querySelectorAll('main section:not([data-no-reveal="true"])'));
      if (!targets.length) return;

      const triggerPoint = window.innerHeight * 0.88;
      let hiddenCount = 0;

      targets.forEach((el) => {
        // Each section is prepared once. (The second, delayed init used to hide every section again,
        // making already-visible sections disappear and fade in a second time.)
        if (el.dataset.revealInit === 'true') return;
        el.dataset.revealInit = 'true';

        // Sections already on screen when the page opens (e.g. the hero) stay visible. Hiding
        // server-rendered content that is already displayed made it flash, and kept the browser from
        // recording the page's Largest Contentful Paint.
        if (el.getBoundingClientRect().top <= triggerPoint) {
          el.dataset.revealed = 'true';
          return;
        }

        const delay = Math.min(hiddenCount * 0.03, 0.12);
        const fromLeft = hiddenCount % 2 === 0;
        const startX = fromLeft ? -24 : 24;
        hiddenCount += 1;

        el.classList.add('scroll-reveal');
        el.style.opacity = '0';
        el.style.transform = `translate3d(${startX}px, 0, 0)`;
        el.style.transition = 'opacity 0.45s cubic-bezier(0.22, 1, 0.36, 1), transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)';
        el.style.transitionDelay = `${delay}s`;
        el.dataset.revealed = 'false';
      });

      checkInView();
    };

    initReveal();
    lateInitTimer = window.setTimeout(initReveal, 220);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.clearTimeout(lateInitTimer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pathname, isAdmin]);

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Keyboard users can jump past the navbar straight to the page content */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-[#0a0b85] focus:shadow-lg focus:outline-2 focus:outline-[#0a0b85]"
      >
        Skip to content
      </a>
      <NavigationProgress />
      <Navbar data={globalData} />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">{children}</main>
      <Footer
        data={globalData.footer}
        companyName={globalData.companyName}
        logo={globalData.logo}
        tagline={globalData.tagline}
        contact={globalData.contact}
      />
      {globalData.whatsapp && pathname !== '/' && (
        <WhatsAppButton phoneNumber={globalData.whatsapp} />
      )}
    </div>
  );
}
