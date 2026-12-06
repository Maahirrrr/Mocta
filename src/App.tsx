import React, { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';

import { RouterProvider, useLocation, useNavigate } from './lib/router';
import { EngineSessionProvider } from './lib/engineContext';
import { HomePage } from './pages/HomePage';
import { EnginesPage } from './pages/EnginesPage';
import { ArenaPage } from './pages/ArenaPage';
import { PricingRoadmapPage } from './pages/PricingRoadmapPage';
import { CompliancePage } from './pages/CompliancePage';
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';
import { RefundPage } from './pages/RefundPage';
import { BrandPage } from './pages/BrandPage';
import { GuidePage } from './pages/GuidePage';
import { CtaFooter } from './components/CtaFooter';
import { initAnalytics } from './lib/analytics';
import { applyRouteSeo } from './lib/seo';

const RouteEffects: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    applyRouteSeo(pathname);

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
    case '/refund':
      return <RefundPage />;
    case '/brand':
      return <BrandPage />;
    case '/guides/stress-test-startup-idea':
      return <GuidePage slug="stress-test-startup-idea" />;
    case '/guides/premortem-template':
      return <GuidePage slug="premortem-template" />;
    case '/guides/steelman-argument':
      return <GuidePage slug="steelman-argument" />;
    case '/':
    default:
      return <HomePage />;
  }
};

const AppChrome: React.FC = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isNative = Capacitor.isNativePlatform();
  const isFullArena = pathname === '/engine';

  useEffect(() => {
    if (!isNative) return;
    StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
    StatusBar.setBackgroundColor({ color: '#141413' }).catch(() => {});
    StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
  }, [isNative]);

  useEffect(() => {
    if (!isNative) return;
    const listener = CapApp.addListener('backButton', () => {
      const evt = new CustomEvent('mocta:backbutton', { cancelable: true });
      const notCanceled = window.dispatchEvent(evt);
      if (!notCanceled) return;
      if (pathname !== '/engine') {
        navigate('/engine', { replace: true });
      } else {
        CapApp.minimizeApp().catch(() => {});
      }
    });
    return () => {
      listener.then((l) => l.remove()).catch(() => {});
    };
  }, [isNative, pathname, navigate]);

  if (isFullArena) {
    return (
      <div className="h-[100dvh] overflow-hidden flex flex-col bg-[#111110] font-sans text-[#f7f6f2]">
        <main id="main-content" tabIndex={-1} className="flex-1 min-h-0 flex flex-col">
          <ActiveView />
        </main>
      </div>
    );
  }

  if (isNative) {
    return (
      <div className="min-h-[100dvh] bg-[#141413] pb-[env(safe-area-inset-bottom)] font-sans text-[#f7f6f2]">
        <main id="main-content" tabIndex={-1}>
          <ActiveView />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen min-h-[100svh] bg-[#0c0c0b] font-sans text-[#f7f6f2]">
      <div className="mocta-sheet">
        <main id="main-content" tabIndex={-1}>
          <ActiveView />
        </main>
        <CtaFooter />
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  useEffect(() => {
    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const anchor = target.closest('a');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (href && href.startsWith('#') && !href.startsWith('#/') && href.length > 1) {
        const el = document.querySelector(href);
        if (el) {
          e.preventDefault();
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    };

    document.addEventListener('click', handleAnchorClick);
    return () => document.removeEventListener('click', handleAnchorClick);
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
        <AppChrome />
      </EngineSessionProvider>
    </RouterProvider>
  );
};

export default App;
