import React from 'react';
import { Hero } from '../components/Hero';
import { IntroSection } from '../components/IntroSection';
import { HomePositioningSections } from '../components/HomePositioningSections';
import { EngineShowcaseSection } from '../components/EngineShowcaseSection';
import { FeaturesSection } from '../components/FeaturesSection';
import { CapabilitiesSection } from '../components/CapabilitiesSection';
import { ProcessPricingSection } from '../components/ProcessPricingSection';
import { HomeFaqSection } from '../components/HomeFaqSection';

export const HomePage: React.FC = () => {
  return (
    <>
      <Hero />
      <IntroSection />
      <EngineShowcaseSection />
      <HomePositioningSections />
      <FeaturesSection />
      <CapabilitiesSection />
      <ProcessPricingSection />
      <HomeFaqSection />
    </>
  );
};
