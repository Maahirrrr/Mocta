import React, { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

import { Hero } from './components/Hero';
import { IntroSection } from './components/IntroSection';
import { DialecticalEngine } from './components/DialecticalEngine';
import { FeaturesSection } from './components/FeaturesSection';
import { CapabilitiesSection } from './components/CapabilitiesSection';
import { ProcessPricingSection } from './components/ProcessPricingSection';
import { CtaFooter } from './components/CtaFooter';

export const App: React.FC = () => {
  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));

    let disconnectObserver: (() => void) | undefined;
    if (calm || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-in'));
    } else {
      const revealVisible = () => {
        const limit = window.innerHeight * 1.35;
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
      disconnectObserver = () => {
        io.disconnect();
        window.removeEventListener('scroll', revealVisible);
      };
    }

    if (calm) return () => disconnectObserver?.();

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
      if (href && href.startsWith('#') && href.length > 1) {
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
      disconnectObserver?.();
    };
  }, []);

  return (
    <div className="min-h-[100svh] bg-[#bdbdbd] font-sans text-[#14161c]">
      <div className="mocta-sheet">
        <main>
          <Hero />
          <IntroSection />
          <DialecticalEngine />
          <FeaturesSection />
          <CapabilitiesSection />
          <ProcessPricingSection />
        </main>
        <CtaFooter />
      </div>
    </div>
  );
};

export default App;
