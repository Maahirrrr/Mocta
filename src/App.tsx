import React, { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

import { RouterProvider, useLocation } from './lib/router';
import { EngineSessionProvider } from './lib/engineContext';
import { HomePage } from './pages/HomePage';
import { EnginesPage } from './pages/EnginesPage';
import { ArenaPage } from './pages/ArenaPage';
import { PricingRoadmapPage } from './pages/PricingRoadmapPage';
import { CompliancePage } from './pages/CompliancePage';
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';
import { CtaFooter } from './components/CtaFooter';

const RouteEffects: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));

    if (calm || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-in'));
      return;
    }

    const revealVisible = () => {
      const limit = window.innerHeight * 1.4;
      for (const el of revealEls) {
        if (!el.classList.contains('is-in')) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= limit) {
            el.classList.add('is-in');
          }
        }
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '350px 0px 350px 0px', threshold: 0.01 }
    );
    revealEls.forEach((el) => io.observe(el));
    revealVisible();
    window.addEventListener('scroll', revealVisible, { passive: true });

    return () => {
      io.disconnect();
      window.removeEventListener('scroll', revealVisible);
    };
  }, [pathname]);

  return null;
};

const ActiveView: React.FC = () => {
  const { pathname } = useLocation();

  switch (pathname) {
    case '/engines':
      return <EnginesPage />;
    case '/engine':
      return <ArenaPage />;
    case '/pricing':
      return <PricingRoadmapPage />;
    case '/compliance':
      return <CompliancePage />;
    case '/privacy':
      return <PrivacyPage />;
    case '/terms':
      return <TermsPage />;
    case '/':
    default:
      return <HomePage />;
  }
};

export const App: React.FC = () => {
  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouchDevice =
      window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
    if (calm || isTouchDevice) return;

    const lenis = new Lenis({
      lerp: 0.08,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.5,
      infinite: false,
    });

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const anchor = target.closest('a');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (href && href.startsWith('#') && !href.startsWith('#/') && href.length > 1) {
        const el = document.querySelector(href);
        if (el) {
          e.preventDefault();
          lenis.scrollTo(el as HTMLElement, { offset: -12, duration: 1.0 });
        }
      }
    };

    document.addEventListener('click', handleAnchorClick);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('click', handleAnchorClick);
      lenis.destroy();
    };
  }, []);

  return (
    <RouterProvider>
      <EngineSessionProvider>
        <RouteEffects />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-[#2b8bf2] focus:text-[#ffffff] focus:px-4 focus:py-2.5 focus:text-[14px] focus:font-medium"
        >
          Skip to content
        </a>
        <div className="min-h-screen min-h-[100svh] bg-[#0c0c0b] font-sans text-[#f7f6f2]">
          <div className="mocta-sheet">
            <main id="main-content" tabIndex={-1}>
              <ActiveView />
            </main>
            <CtaFooter />
          </div>
        </div>
      </EngineSessionProvider>
    </RouterProvider>
  );
};

export default App;
