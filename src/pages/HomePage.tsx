import React from 'react';
import { Hero } from '../components/Hero';
import { IntroSection } from '../components/IntroSection';
import { EngineShowcaseSection } from '../components/EngineShowcaseSection';
import { FeaturesSection } from '../components/FeaturesSection';
import { CapabilitiesSection } from '../components/CapabilitiesSection';
import { ProcessPricingSection } from '../components/ProcessPricingSection';

export const HomePage: React.FC = () => {
  return (
    <>
      <Hero />
      <IntroSection />
      <EngineShowcaseSection />
      <FeaturesSection />
      <CapabilitiesSection />
      <ProcessPricingSection />
    </>
  );
};
