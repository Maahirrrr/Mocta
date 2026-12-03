import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link, useNavigate } from '../lib/router';
import { PHILOSOPHER_LIST } from '../lib/philosophers';
import { VoiceChatDisclosure } from './VoiceChatDisclosure';

const QUICK_THESES = [
  {
    label: 'Organic SaaS growth without paid ads',
    text: 'I believe our startup can grow organically through clean design without paid acquisition.',
  },
  {
    label: 'Quit engineering job before first paying customer',
    text: 'Should I quit my salaried job before landing paying customers so I can move faster?',
  },
  {
    label: 'Audit paid pilot retention numbers',
    text: 'We closed 6 paid clinic pilots at ₹18,000/month via direct demos. Where could this still fail?',
  },
];

export const EngineShowcaseSection: React.FC = () => {
  const navigate = useNavigate();
  const [thesisDraft, setThesisDraft] = useState('');

  const participants = PHILOSOPHER_LIST.map((p) => ({
    profile: p,
    active: ['socrates', 'aristotle', 'nietzsche', 'vedanta', 'charvaka'].includes(p.id),
  }));

  const launchWithPrompt = (promptText?: string) => {
    if (promptText && promptText.trim()) {
      try {
        window.sessionStorage.setItem('mocta_prefill_prompt_v1', promptText.trim());
      } catch {
        // ignore
      }
    }
    navigate('/engine');
  };

  return (
    <section
      id="engine"
      aria-labelledby="arena-portal-heading"
      className="w-full py-[clamp(56px,7vw,96px)] text-[#f7f6f2] border-t border-[#2d2d2a]"
    >
      <div className="sheet-pad">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div data-reveal className="lg:col-span-6 space-y-5">
            <h2
              id="arena-portal-heading"
              className="font-serif-editorial text-[clamp(34px,4vw,56px)] leading-[1.02] tracking-[-0.03em] text-[#f7f6f2] max-w-[14ch]"
            >
              Convene the council
            </h2>
            <p className="text-[17px] text-[#a3a29a] leading-relaxed max-w-[44ch]">
              A dedicated arena with saved threads, project documents, custom personas, and free Hermes, Groq, or Gemini models.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <Link
                to="/engine"
                className="rounded-xl min-h-[48px] px-6 py-3 bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] text-[15px] font-medium inline-flex items-center gap-2 transition-colors"
              >
                <span>Open Arena</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/engines"
                className="rounded-xl min-h-[48px] px-5 py-3 border border-[#2d2d2a] bg-[#1a1a18] hover:border-[#f7f6f2]/40 text-[#f7f6f2] text-[15px] font-medium inline-flex items-center transition-colors"
              >
                9 Philosophers
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-3">
            <VoiceChatDisclosure
              participants={participants}
              isThinking={true}
              modelLabel="Hermes 3 405B"
              defaultOpen={true}
            />

            {/* Interactive Utility Input (MindStudio / UI-for-AI pattern) */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                launchWithPrompt(thesisDraft);
              }}
              className="rounded-xl border border-[#2d2d2a] focus-within:border-[#2b8bf2] bg-[#1b1b19] p-2 flex items-center gap-2 transition-colors"
            >
              <input
                type="text"
                value={thesisDraft}
                onChange={(e) => setThesisDraft(e.target.value)}
                placeholder="Type a thesis or decision to stress-test…"
                aria-label="Enter a thesis to test in Mocta"
                className="flex-1 min-w-0 h-10 bg-transparent px-2.5 text-[14.5px] text-[#f7f6f2] placeholder:text-[#a3a29a]/75 focus:outline-none"
              />
              <button
                type="submit"
                className="h-10 px-4 rounded-lg bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] text-[13.5px] font-medium inline-flex items-center gap-1.5 shrink-0 transition-colors"
              >
                <span>Test</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </form>

            <div className="rounded-xl border border-[#2d2d2a] divide-y divide-[#2d2d2a] bg-[#1b1b19] overflow-hidden">
              {QUICK_THESES.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => launchWithPrompt(item.text)}
                  className="w-full min-h-[46px] px-4 py-3 hover:bg-[#222220] text-left text-[14.5px] text-[#f7f6f2] flex items-center justify-between gap-3 transition-colors"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="w-4 h-4 text-[#2b8bf2] shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
