import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link, useNavigate } from '../lib/router';
import { PHILOSOPHER_LIST } from '../lib/philosophers';
import { VoiceChatDisclosure } from './VoiceChatDisclosure';
import {
  createThread,
  loadThreads,
  saveActiveThreadId,
  saveThreads,
} from '../lib/workspaceStore';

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
    label: 'Audit our paid pilot retention numbers',
    text: 'We closed 6 paid clinic pilots at ₹18,000/month via direct demos. Where could this still fail?',
  },
];

export const EngineShowcaseSection: React.FC = () => {
  const navigate = useNavigate();

  const participants = PHILOSOPHER_LIST.map((p) => ({
    profile: p,
    active: ['socrates', 'aristotle', 'nietzsche', 'vedanta', 'charvaka'].includes(p.id),
  }));

  const launchWithPrompt = (seedTitle: string, promptText?: string) => {
    if (promptText) {
      const threads = loadThreads();
      const fresh = createThread({
        title: seedTitle,
        mode: 'council',
        useSampleSeed: false,
      });
      // Save draft prompt in sessionStorage so Arena pre-fills it immediately
      try {
        window.sessionStorage.setItem('mocta_prefill_prompt_v1', promptText);
      } catch {
        // ignore
      }
      saveThreads([fresh, ...threads]);
      saveActiveThreadId(fresh.id);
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
            <p className="text-[13px] font-medium uppercase tracking-[0.08em] text-[#2b8bf2]">
              DEDICATED FULL-PAGE ARENA · ZERO SYCOPHANCY
            </p>
            <h2
              id="arena-portal-heading"
              className="font-serif-editorial text-[clamp(34px,4vw,56px)] leading-[1.02] tracking-[-0.03em] text-[#f7f6f2] max-w-[15ch]"
            >
              Convene the council in full view
            </h2>
            <p className="text-[17px] text-[#a3a29a] leading-relaxed max-w-[48ch]">
              The dialectical workspace lives on its own distraction-free full-screen canvas—complete with pinned thread history, project doc grounding, custom personas, and free-tier Hermes / OpenRouter / Groq / Gemini support.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <Link
                to="/engine"
                className="min-h-[50px] px-6 py-3 bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] text-[15.5px] font-medium inline-flex items-center gap-2.5 transition-colors"
              >
                <span>Open Dialectical Arena</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/engines"
                className="min-h-[50px] px-5 py-3 border border-[#2d2d2a] bg-[#20201e] hover:bg-[#282825] text-[#f7f6f2] text-[15px] font-medium inline-flex items-center transition-colors"
              >
                Inspect 9 Philosophers
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <VoiceChatDisclosure
              participants={participants}
              isThinking={true}
              modelLabel="Hermes 3 405B · Council Preview"
              defaultOpen={true}
            />

            <div className="border border-[#2d2d2a] bg-[#1b1b19] p-4 sm:p-5 space-y-3">
              <span className="text-[12.5px] uppercase tracking-[0.08em] text-[#a3a29a] block">
                Jump directly into `/engine` with a starter thesis
              </span>
              <div className="flex flex-col gap-2">
                {QUICK_THESES.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => launchWithPrompt(item.label, item.text)}
                    className="min-h-[44px] px-3.5 py-2.5 border border-[#2d2d2a] bg-[#141413] hover:border-[#2b8bf2] hover:bg-[#20201e] text-left text-[14.5px] text-[#f7f6f2] flex items-center justify-between gap-3 transition-colors"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="w-4 h-4 text-[#2b8bf2] shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
