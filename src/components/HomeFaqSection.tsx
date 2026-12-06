import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface FaqItem {
  id: string;
  q: string;
  a: string;
}

export const HOME_FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-store-ideas',
    q: 'Does Mocta store my ideas?',
    a: 'Your conversations, docs, and Blindspot Sheets stay locally inside your browser storage unless you actively share or export them. When using hosted demo mode without your own key, requests pass statelessly through our worker proxy for inference and are not written to a training database.',
  },
  {
    id: 'faq-model',
    q: 'Which AI model does it use?',
    a: 'You can pick your preferred model in Workspace Settings or bring your own OpenRouter, Groq, Google Gemini, OpenAI, or Anthropic key (held only in session storage for the open tab). Hosted trial turns route through our proxy with a fast high-reasoning default.',
  },
  {
    id: 'faq-insult',
    q: 'Will it just insult my idea?',
    a: 'No. Mocta attacks flawed reasoning and missing evidence, never you as a person. You can switch Directness between Gentle, Direct, and Blunt inside Settings, and greetings or simple questions receive a normal human answer rather than interrogation.',
  },
  {
    id: 'faq-byok',
    q: 'Can I use my own API key?',
    a: 'Yes. Open Settings -> API & Keys and paste any free-tier OpenRouter, Groq, or Google AI Studio key (or paid OpenAI / Anthropic key). Your key stays strictly in your tab sessionStorage and bypasses daily proxy caps.',
  },
  {
    id: 'faq-prompting-chatgpt',
    q: 'How is this different from telling ChatGPT "be critical"?',
    a: 'Custom prompts inside general chat tools still drift back toward politeness over several turns, mix conversation with tracking, and bury takeaways in scrolling prose. Mocta separates the live debate from a structured Blindspot Sheet, forces a 48-hour falsification test, and exports a clean portable brief.',
  },
  {
    id: 'faq-no-account',
    q: 'Can I use it without creating an account?',
    a: 'Yes. There is no signup wall, no password, and no cookies needed to test an idea or run a council debate. You can also erase all local threads and settings in one click under Settings -> Memory.',
  },
  {
    id: 'faq-export-handoff',
    q: 'How do I move the output into ChatGPT, Claude, Cursor, or Gemini?',
    a: 'Click End Convo in the Blindspot Sheet panel at any time. Choose Execution, Strategy, or Critique style and pick your target format (ChatGPT, Claude, Cursor, Gemini, or Generic), then copy the brief, download a .PNG Share Card, or export .MD / .JSON.',
  },
  {
    id: 'faq-pro-advice',
    q: 'Is this professional legal, medical, or investment advice?',
    a: 'No. Mocta is an AI thinking tool for stress-testing hypotheses and spotting weak premises. It can make mistakes and does not replace a licensed lawyer, doctor, chartered accountant, or qualified advisor. If someone indicates self-harm or immediate distress, Mocta stops critiquing and provides 112 and Tele-MANAS (14416) support resources.',
  },
];

export const HomeFaqSection: React.FC = () => {
  const [openId, setOpenId] = useState<string | null>(HOME_FAQ_ITEMS[0].id);

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="w-full py-[clamp(56px,7vw,92px)] border-t border-[#2d2d2a] text-[#f7f6f2]"
    >
      <div className="sheet-pad grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-4 space-y-3">
          <p className="text-[13px] font-medium uppercase tracking-[0.08em] text-[#2b8bf2]">
            Questions
          </p>
          <h2
            id="faq-heading"
            className="font-serif-editorial text-[clamp(28px,3.4vw,44px)] leading-[1.04] tracking-[-0.025em]"
          >
            Straight answers before you start
          </h2>
        </div>

        <div className="lg:col-span-8 divide-y divide-[#2d2d2a] border-t border-b border-[#2d2d2a]">
          {HOME_FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `${item.id}-panel`;
            return (
              <div key={item.id}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="w-full py-4 px-1 text-left flex items-center justify-between gap-4 hover:text-[#2b8bf2] transition-colors"
                  >
                    <span className="text-[16px] font-medium text-[#f7f6f2]">{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#a3a29a] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#2b8bf2]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                {isOpen && (
                  <div
                    id={panelId}
                    className="pb-4 px-1 text-[14.5px] text-[#a3a29a] leading-relaxed max-w-[66ch]"
                  >
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
