import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from '../lib/router';

export const HomePositioningSections: React.FC = () => {
  return (
    <>
      {/* 1. Why this exists + Problem bullets */}
      <section
        aria-labelledby="why-exists-heading"
        className="w-full py-[clamp(56px,7vw,96px)] border-t border-[#2d2d2a] text-[#f7f6f2]"
      >
        <div className="sheet-pad grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-[13px] font-medium uppercase tracking-[0.08em] text-[#2b8bf2]">
              Why this exists
            </p>
            <h2
              id="why-exists-heading"
              className="font-serif-editorial text-[clamp(30px,3.6vw,50px)] leading-[1.0] tracking-[-0.03em] text-[#f7f6f2]"
            >
              Most AI makes weak plans sound smart
            </h2>
            <p className="text-[16px] text-[#a3a29a] leading-relaxed">
              Research published by{' '}
              <a
                href="https://news.stanford.edu/stories/2026/03/ai-advice-sycophantic-models-research"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#f7f6f2] underline hover:text-[#2b8bf2]"
              >
                Stanford in <em>Science</em> (March 2026)
              </a>{' '}
              found mainstream AI models affirm users 49% more often than humans do in advice scenarios (see also{' '}
              <a
                href="https://arxiv.org/abs/2510.01395"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#f7f6f2] underline hover:text-[#2b8bf2]"
              >
                arXiv:2510.01395
              </a>
              ). When you are betting months of runway or study time, an agreeable assistant is expensive.
            </p>
          </div>

          <div className="lg:col-span-7 border-t border-[#2d2d2a]">
            {[
              {
                num: '01',
                title: 'Yes-man assistants validate flawed plans early',
                body: 'Standard chatbots praise weak assumptions on turn one, so builders write code or pitch before seeing any proof of demand.',
              },
              {
                num: '02',
                title: 'Honest critics are rare at 2 a.m.',
                body: 'Friends stay polite to keep peace, and mentors are unavailable right when you need someone to poke holes in an argument.',
              },
              {
                num: '03',
                title: 'Verification dies inside single chat tabs',
                body: 'Even if you uncover a flaw inside one session, the clarity stays trapped there instead of transferring into ChatGPT, Claude, Cursor, or Gemini.',
              },
            ].map((item) => (
              <div
                key={item.num}
                className="py-5 border-b border-[#2d2d2a] grid grid-cols-12 gap-4 items-start"
              >
                <span className="col-span-2 sm:col-span-1 font-mono text-[13px] text-[#2b8bf2] pt-1">
                  {item.num}
                </span>
                <div className="col-span-10 sm:col-span-11 space-y-1">
                  <h3 className="text-[16.5px] font-medium text-[#f7f6f2]">{item.title}</h3>
                  <p className="text-[14.5px] text-[#a3a29a] leading-relaxed">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Who it's for */}
      <section
        aria-labelledby="who-for-heading"
        className="w-full py-[clamp(56px,7vw,92px)] border-t border-[#2d2d2a] text-[#f7f6f2]"
      >
        <div className="sheet-pad">
          <div className="mb-8 space-y-2">
            <p className="text-[13px] font-medium uppercase tracking-[0.08em] text-[#2b8bf2]">
              Who it’s for
            </p>
            <h2
              id="who-for-heading"
              className="font-serif-editorial text-[clamp(28px,3.2vw,44px)] leading-[1.04] tracking-[-0.025em]"
            >
              Built for people whose bets actually cost something
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                role: 'Founders',
                line: 'Test pricing, distribution, and moat assumptions with a 48-hour falsification experiment before building for three months.',
                linkLabel: 'Startup stress-test guide',
                to: '/guides/stress-test-startup-idea',
              },
              {
                role: 'Students',
                line: 'Defend hackathon pitches, MBA case proposals, or research theses against steelmanned counterarguments instead of empty praise.',
                linkLabel: 'Learn steelmanning',
                to: '/guides/steelman-argument',
              },
              {
                role: 'Builders',
                line: 'Run a Pre-mortem on technical scope, buy-vs-build choices, and adoption risks before dropping verified context into Cursor.',
                linkLabel: 'Run a pre-mortem',
                to: '/guides/premortem-template',
              },
            ].map((card) => (
              <div
                key={card.role}
                className="rounded-xl border border-[#2d2d2a] bg-[#1a1a18] p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-2.5">
                  <h3 className="font-serif-editorial text-[26px] leading-none text-[#f7f6f2]">
                    {card.role}
                  </h3>
                  <p className="text-[14.5px] text-[#a3a29a] leading-relaxed">{card.line}</p>
                </div>
                <Link
                  to={card.to}
                  className="text-[13.5px] font-medium text-[#2b8bf2] hover:underline inline-flex items-center gap-1"
                >
                  <span>{card.linkLabel}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Mocta vs a yes-man AI comparison table */}
      <section
        aria-labelledby="comparison-heading"
        className="w-full py-[clamp(56px,7vw,92px)] border-t border-[#2d2d2a] text-[#f7f6f2]"
      >
        <div className="sheet-pad">
          <div className="mb-8 space-y-2 max-w-[54ch]">
            <p className="text-[13px] font-medium uppercase tracking-[0.08em] text-[#2b8bf2]">
              Comparison
            </p>
            <h2
              id="comparison-heading"
              className="font-serif-editorial text-[clamp(28px,3.2vw,44px)] leading-[1.04] tracking-[-0.025em]"
            >
              Mocta vs a yes-man AI
            </h2>
          </div>

          <div className="overflow-x-auto border border-[#2d2d2a] bg-[#1a1a18] rounded-xl">
            <table className="w-full text-left border-collapse min-w-[540px]">
              <thead>
                <tr className="border-b border-[#2d2d2a] bg-[#141413]">
                  <th scope="col" className="py-3.5 px-4 text-[13px] font-medium text-[#a3a29a]">
                    Dimension
                  </th>
                  <th scope="col" className="py-3.5 px-4 text-[13.5px] font-semibold text-[#f7f6f2]">
                    Mocta
                  </th>
                  <th scope="col" className="py-3.5 px-4 text-[13.5px] font-medium text-[#a3a29a]">
                    Typical General AI
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2d2d2a] text-[14px]">
                {[
                  [
                    'Default stance',
                    'Challenges premises politely and exposes weak logic on turn one.',
                    'Starts with validation ("Great idea!") unless repeatedly coached.',
                  ],
                  [
                    'Perspectives',
                    'Four explicit lenses (First-Principles, Steelman, Behavioral, Pre-mortem) plus Council roundtable.',
                    'Single blended tone that drifts back toward agreement.',
                  ],
                  [
                    'Structured output',
                    'Live Blindspot Sheet + one concrete 48-hour falsification test.',
                    'Long wall of balanced bullet lists you skim and forget.',
                  ],
                  [
                    'Portability',
                    'End Convo exports a crisp brief formatted for ChatGPT, Claude, Cursor, or Gemini + PNG card.',
                    'Insights stay buried inside a long chat history.',
                  ],
                  [
                    'Account & privacy',
                    'No account required; chats stay in browser storage with one-click Delete.',
                    'Account mandatory; conversations retained on provider servers by default.',
                  ],
                ].map(([dim, mocta, other]) => (
                  <tr key={dim}>
                    <th scope="row" className="py-3.5 px-4 font-medium text-[#f7f6f2] align-top">
                      {dim}
                    </th>
                    <td className="py-3.5 px-4 text-[#e9e8e2] align-top">{mocta}</td>
                    <td className="py-3.5 px-4 text-[#a3a29a] align-top">{other}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
};
