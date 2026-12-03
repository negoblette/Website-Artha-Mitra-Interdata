'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

// Only show the bar when a navigation takes longer than this. Most pages are cached and prefetched,
// so they open almost instantly; a bar that flashes for a few milliseconds feels slower, not faster.
const SHOW_DELAY_MS = 150;
const SAFETY_TIMEOUT_MS = 10000;
const FADE_OUT_MS = 450;

/**
 * Thin, brand-coloured progress bar at the top of the screen while the next page loads.
 * Navy (logo) → bright blue gradient with a softly glowing leading edge.
 */
export default function NavigationProgress() {
  const pathname = usePathname();
  const [progress, setProgress] = useState(0); // 0 = idle / hidden
  const [finishing, setFinishing] = useState(false);
  const [trackedPathname, setTrackedPathname] = useState(pathname);
  const showTimerRef = useRef(null);
  const trickleRef = useRef(null);
  const safetyRef = useRef(null);

  // Route changed: if the bar is visible, complete it (state adjusted during render,
  // React's recommended alternative to calling setState inside an effect).
  if (trackedPathname !== pathname) {
    setTrackedPathname(pathname);
    if (progress > 0 && !finishing) {
      setProgress(100);
      setFinishing(true);
    }
  }

  // A fast navigation finished before the bar was due to appear: cancel the pending start.
  useEffect(() => {
    clearTimeout(showTimerRef.current);
  }, [pathname]);

  // Start on clicks on internal links that lead to another page (capture phase: runs before
  // next/link's own click handler).
  useEffect(() => {
    const onClick = (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target.closest?.('a[href]');
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return; // same page or just a #hash

      clearTimeout(showTimerRef.current);
      showTimerRef.current = setTimeout(() => {
        // The new page may already be on screen (navigation finished in the meantime).
        if (window.location.pathname === url.pathname) return;

        clearInterval(trickleRef.current);
        clearTimeout(safetyRef.current);
        setFinishing(false);
        setProgress(14);
        // Ease towards 90% while waiting; the last stretch happens when the page arrives.
        trickleRef.current = setInterval(() => {
          setProgress((current) => (current >= 90 ? current : current + (90 - current) * 0.1));
        }, 220);
        // Never leave the bar hanging if the navigation is cancelled.
        safetyRef.current = setTimeout(() => {
          setProgress(100);
          setFinishing(true);
        }, SAFETY_TIMEOUT_MS);
      }, SHOW_DELAY_MS);
    };

    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  // After completing: fill to 100%, fade out, then reset.
  useEffect(() => {
    if (!finishing) return undefined;
    clearInterval(trickleRef.current);
    clearTimeout(safetyRef.current);
    const timer = setTimeout(() => {
      setFinishing(false);
      setProgress(0);
    }, FADE_OUT_MS);
    return () => clearTimeout(timer);
  }, [finishing]);

  useEffect(
    () => () => {
      clearTimeout(showTimerRef.current);
      clearInterval(trickleRef.current);
      clearTimeout(safetyRef.current);
    },
    []
  );

  const visible = progress > 0 && !finishing;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] transition-opacity duration-300 ease-out"
      style={{ opacity: visible ? 1 : 0, transitionDelay: finishing ? '120ms' : '0ms' }}
    >
      <div
        className="relative h-full rounded-r-full bg-[linear-gradient(90deg,#010268_0%,#1d3bd1_55%,#2f54eb_80%,#7d97ff_100%)] motion-safe:transition-[width] motion-safe:duration-300 motion-safe:ease-out"
        style={{ width: `${progress}%` }}
      >
        {/* Glowing leading edge */}
        <span className="nav-progress-glow absolute right-0 top-1/2 h-[3px] w-20 -translate-y-1/2 rounded-full bg-[linear-gradient(90deg,rgba(125,151,255,0),rgba(190,206,255,0.95))] shadow-[0_0_10px_2px_rgba(47,84,235,0.55),0_0_4px_rgba(125,151,255,0.9)]" />
      </div>
    </div>
  );
}
