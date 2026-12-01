import React, { useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';

interface Addon {
  id: string;
  label: string;
  price: number;
  summary: string;
}

const addons: Addon[] = [
  {
    id: 'illustration',
    label: 'Fine-Arts Brand Kit',
    price: 900,
    summary: 'Custom logo, type, and drawn assets',
  },
  {
    id: 'psychology',
    label: 'Behavioral UX Audit',
    price: 800,
    summary: 'Conversion teardown across flows',
  },
  {
    id: 'ai-agent',
    label: 'AI Quote & Intake Flow',
    price: 1400,
    summary: 'Automated scoping and email sync',
  },
];

export const ProcessPricingSection: React.FC = () => {
  const [engagement, setEngagement] = useState<'landing' | 'website' | 'app'>('landing');
  const [selectedAddons, setSelectedAddons] = useState<string[]>(['psychology']);

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const basePrices: Record<'landing' | 'website' | 'app', { price: number; name: string }> = {
    landing: { price: 2400, name: 'Landing Page Sprint (5 days)' },
    website: { price: 4800, name: 'Brand & Website (2 weeks)' },
    app: { price: 8500, name: 'App & AI Build (4 weeks)' },
  };

  const addonTotal = addons
    .filter((a) => selectedAddons.includes(a.id))
    .reduce((sum, a) => sum + a.price, 0);
  const total = basePrices[engagement].price + addonTotal;

  const chosenNames = addons
    .filter((a) => selectedAddons.includes(a.id))
    .map((a) => a.label)
    .join(', ');

  const mailSubject = encodeURIComponent(`Mocta Scope: ${basePrices[engagement].name}`);
  const mailBody = encodeURIComponent(
    `Package: ${basePrices[engagement].name}\nAdd-ons: ${chosenNames || 'Core'}\nEstimate: $${total.toLocaleString()}\n\nProject summary:`
  );

  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="w-full py-[clamp(56px,7vw,96px)] bg-[#ffffff] text-[#14161c] border-t border-[#e6e7ea]"
    >
      <div className="sheet-pad">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div data-reveal className="lg:col-span-5 flex flex-col gap-5">
            <h2
              id="pricing-heading"
              className="font-serif-editorial text-[clamp(38px,4.2vw,58px)] leading-[0.98] tracking-[-0.03em] text-[#14161c] max-w-[10ch]"
            >
              Scope your build
            </h2>
            <p className="text-[17px] text-[#7b7f8a] leading-relaxed max-w-[30ch]">
              Clear upfront packages for startups and small businesses ready to ship fast.
            </p>
          </div>

          <div
            data-ui
            data-reveal
            style={{ ['--rd' as string]: '90ms' }}
            className="lg:col-span-7 border border-[#e6e7ea] bg-[#fafbfc] p-6 md:p-8 flex flex-col gap-6"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(
                [
                  { id: 'landing', title: 'Landing Page', price: '$2,400' },
                  { id: 'website', title: 'Brand & Website', price: '$4,800' },
                  { id: 'app', title: 'App & AI Build', price: '$8,500' },
                ] as const
              ).map((tier) => {
                const isSelected = engagement === tier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setEngagement(tier.id)}
                    className={`p-4 text-left border transition-colors duration-150 ${
                      isSelected
                        ? 'bg-[#2b8bf2] border-[#2b8bf2] text-[#ffffff]'
                        : 'bg-[#ffffff] border-[#e6e7ea] text-[#14161c] hover:bg-[#f6f7f9]'
                    }`}
                  >
                    <span className="block text-[13.5px] font-medium">
                      {tier.title}
                    </span>
                    <span className="font-serif-editorial text-[34px] leading-none tabular block mt-2">
                      {tier.price}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-2">
              {addons.map((addon) => {
                const active = selectedAddons.includes(addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => toggleAddon(addon.id)}
                    aria-pressed={active}
                    className={`w-full p-4 text-left border flex items-center justify-between gap-4 transition-colors duration-150 ${
                      active
                        ? 'bg-[#14161c] border-[#14161c] text-[#ffffff]'
                        : 'bg-[#ffffff] border-[#e6e7ea] text-[#14161c] hover:bg-[#f6f7f9]'
                    }`}
                  >
                    <div>
                      <span className="block text-[15.5px] font-medium">
                        {addon.label}
                      </span>
                      <span
                        className={`text-[13.5px] ${
                          active ? 'text-[#a5aab5]' : 'text-[#7b7f8a]'
                        }`}
                      >
                        {addon.summary}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-medium tabular text-[14px]">
                        +${addon.price.toLocaleString()}
                      </span>
                      <span
                        className={`w-5 h-5 flex items-center justify-center ${
                          active
                            ? 'bg-[#2b8bf2] text-[#ffffff]'
                            : 'bg-[#e6e7ea] text-transparent'
                        }`}
                      >
                        {active ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : null}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#e6e7ea]">
              <div>
                <span className="text-[13.5px] text-[#7b7f8a] block">
                  Estimated total
                </span>
                <span className="font-serif-editorial text-[40px] leading-none tabular text-[#14161c]">
                  ${total.toLocaleString()}
                </span>
              </div>

              <a
                href={`mailto:hello@mocta.design?subject=${mailSubject}&body=${mailBody}`}
                className="bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] px-7 py-3.5 text-[15px] font-medium inline-flex items-center justify-center gap-2 transition-colors duration-150"
              >
                <span>Book a call</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
