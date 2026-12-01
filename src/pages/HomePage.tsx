import React from 'react';
import { Hero } from '../components/Hero';
import { IntroSection } from '../components/IntroSection';
import { DialecticalEngine } from '../components/DialecticalEngine';
import { FeaturesSection } from '../components/FeaturesSection';
import { CapabilitiesSection } from '../components/CapabilitiesSection';
import { ProcessPricingSection } from '../components/ProcessPricingSection';

export const HomePage: React.FC = () => {
  return (
    <>
      <Hero />
      <IntroSection />
      <DialecticalEngine />
      <FeaturesSection />
      <CapabilitiesSection />
      <ProcessPricingSection />
    </>
  );
};
