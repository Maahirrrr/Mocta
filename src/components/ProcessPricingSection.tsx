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
    id: 'memory',
    label: 'Pattern & Blindspot Memory',
    price: 12,
    summary: 'Tracks recurring cognitive traps across months',
  },
  {
    id: 'pitch',
    label: 'Pitch & Memo Stress-Test',
    price: 19,
    summary: 'Upload decks or memos to surface investor objections',
  },
  {
    id: 'handoff-pro',
    label: 'Custom Studio Prompt Schemas',
    price: 25,
    summary: 'Tailored End-Convo prompt templates for Cursor & Claude',
  },
];

export const ProcessPricingSection: React.FC = () => {
  const [tier, setTier] = useState<'solo' | 'founder' | 'lab'>('founder');
  const [selectedAddons, setSelectedAddons] = useState<string[]>(['memory']);

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const basePrices: Record<'solo' | 'founder' | 'lab', { price: number; name: string; cadence: string }> = {
    solo: { price: 15, name: 'Solo Thinker', cadence: '/ mo' },
    founder: { price: 29, name: 'Founder Pro', cadence: '/ mo' },
    lab: { price: 490, name: 'Custom Studio Audit', cadence: ' sprint' },
  };

  const addonTotal = addons
    .filter((a) => selectedAddons.includes(a.id))
    .reduce((sum, a) => sum + a.price, 0);
  const total = basePrices[tier].price + addonTotal;

  const chosenNames = addons
    .filter((a) => selectedAddons.includes(a.id))
    .map((a) => a.label)
    .join(', ');

  const mailSubject = encodeURIComponent(`Mocta Plan: ${basePrices[tier].name}`);
  const mailBody = encodeURIComponent(
    `Plan: ${basePrices[tier].name}\nModules: ${chosenNames || 'Core'}\nEstimate: $${total.toLocaleString()}${basePrices[tier].cadence}\n\nWhat I want to test with Mocta:`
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
              className="font-serif-editorial text-[clamp(38px,4.2vw,58px)] leading-[0.98] tracking-[-0.03em] text-[#14161c] max-w-[13ch]"
            >
              Plans for deep thinking
            </h2>
            <p className="text-[17px] text-[#7b7f8a] leading-relaxed max-w-[30ch]">
              Run local tests free above, or configure hosted blindspot tracking and founder pitch stress-testing.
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
                  { id: 'solo', title: 'Solo Thinker', price: '$15/mo' },
                  { id: 'founder', title: 'Founder Pro', price: '$29/mo' },
                  { id: 'lab', title: 'Custom Lab', price: '$490' },
                ] as const
              ).map((item) => {
                const isSelected = tier === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTier(item.id)}
                    className={`p-4 text-left border transition-colors duration-150 ${
                      isSelected
                        ? 'bg-[#2b8bf2] border-[#2b8bf2] text-[#ffffff]'
                        : 'bg-[#ffffff] border-[#e6e7ea] text-[#14161c] hover:bg-[#f6f7f9]'
                    }`}
                  >
                    <span className="block text-[13.5px] font-medium">
                      {item.title}
                    </span>
                    <span className="font-serif-editorial text-[32px] leading-none tabular block mt-2">
                      {item.price}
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
                        +${addon.price}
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
                  Selected setup
                </span>
                <span className="font-serif-editorial text-[40px] leading-none tabular text-[#14161c]">
                  ${total.toLocaleString()}
                  <span>{basePrices[tier].cadence}</span>
                </span>
              </div>

              <a
                href={`mailto:hello@mocta.design?subject=${mailSubject}&body=${mailBody}`}
                className="bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] px-7 py-3.5 text-[15px] font-medium inline-flex items-center justify-center gap-2 transition-colors duration-150"
              >
                <span>Request Early Access</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
