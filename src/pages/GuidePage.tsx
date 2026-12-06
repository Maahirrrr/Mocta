import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from '../lib/router';
import { SubPageNav } from '../components/SubPageNav';

interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

interface GuideDoc {
  slug: string;
  eyebrow: string;
  title: string;
  summary: string;
  readTime: string;
  prefillPrompt: string;
  sections: GuideSection[];
}

const GUIDES: Record<string, GuideDoc> = {
  'stress-test-startup-idea': {
    slug: 'stress-test-startup-idea',
    eyebrow: 'FOUNDER FIELD GUIDE',
    title: 'How to Stress-Test a Startup Idea Before Writing Code',
    summary:
      'Most failed startups do not fail because the code broke. They fail because nobody verified whether customers would pay or switch before building for six months.',
    readTime: '4 min read',
    prefillPrompt:
      'Help me isolate the single riskiest assumption in my startup idea and design a 48-hour falsification test.',
    sections: [
      {
        heading: '1. Why agreement from friends and chatbots is dangerous',
        paragraphs: [
          'Ask ten polite people what they think of a clean SaaS mockup and nine will nod and say it looks promising. Ask a standard chatbot the same question and it will almost always validate the premise, invent TAM numbers, and offer an implementation roadmap.',
          'Polite validation feels good at 11 p.m., which is exactly why founders spend twelve weeks building onboarding flows for a problem customers solve poorly with a ₹0 spreadsheet today. What you actually need before writing line one of production code is structured friction.',
        ],
      },
      {
        heading: '2. Strip the pitch down to one causal bet',
        paragraphs: [
          'Remove adjectives like "AI-powered", "seamless", or "revolutionary". Write your idea as a single falsifiable claim with four concrete slots:',
        ],
        bullets: [
          'Who hurts right now: name the exact person or role feeling pain weekly.',
          'What workaround costs them: hours wasted, errors made, or money lost using today’s manual process.',
          'What behavior changes: why they would switch away from habits they already know.',
          'Who pays and how much: ₹ or $ price anchored against something they already buy.',
        ],
      },
      {
        heading: '3. Hunt for the one load-bearing assumption',
        paragraphs: [
          'Every early plan has dozens of moving parts, yet usually only one assumption kills the business if false. Examples: "Clinic receptionists check WhatsApp faster than email, so they will install a dashboard" or "Junior engineers will pay ₹999/month out of pocket instead of asking their company."',
          'Instead of testing five features simultaneously, put all scrutiny on that single hinge. Inside Mocta, this is why the Blindspot Sheet separates secondary details from load-bearing premises.',
        ],
      },
      {
        heading: '4. Design a 48-hour falsification test (zero code allowed)',
        paragraphs: [
          'A real test can prove you wrong within two days. A vanity survey cannot, because people routinely claim they "would definitely buy" something they never open twice.',
        ],
        bullets: [
          'B2B workflow: Deliver the output manually using Google Sheets or WhatsApp for three real prospects and ask for an advance UPI deposit or LOI before automating.',
          'Consumer habit: Put five real users in front of a clickable stub with an honest price button and watch where they hesitate or close the tab.',
          'Distribution bet: Send twenty cold messages to target buyers tonight. If zero reply to a concrete outcome offer, adding extra product UI will not fix reach.',
        ],
      },
      {
        heading: '5. Carry verified clarity into execution',
        paragraphs: [
          'Once your thesis survives cross-examination or reveals an obvious gap, hit End Convo in Mocta to export a concise brief tailored for ChatGPT, Claude, Cursor, or Gemini. You enter build mode knowing exactly what must be true rather than chasing shiny features.',
        ],
      },
    ],
  },
  'premortem-template': {
    slug: 'premortem-template',
    eyebrow: 'DECISION HYGIENE',
    title: 'How to Run a 20-Minute Pre-Mortem Before You Launch',
    summary:
      'Optimistic kickoff meetings suppress doubt. A pre-mortem assumes your launch has already failed six months ahead and asks everyone to diagnose why.',
    readTime: '4 min read',
    prefillPrompt:
      'Run a ruthless 6-month pre-mortem on my launch plan: assume it failed quietly and trace the exact causes.',
    sections: [
      {
        heading: '1. Why teams rarely spot failure while planning',
        paragraphs: [
          'Once a founder or team falls in love with a plan, raising objections in a review feels disloyal. Everyone asks "how do we pull this off?" instead of "where does this quietly stall?" Psychology research by Gary Klein introduced the pre-mortem specifically to legitimize skepticism before money or time is spent.',
        ],
      },
      {
        heading: '2. Step one: Fast-forward 180 days after a silent flop',
        paragraphs: [
          'Set a timer for twenty minutes and assume the launch went live cleanly—zero major server crashes—and yet six months later adoption stalled, churn spiked, or revenue never crossed your target threshold.',
          'Notice the constraint: you may not blame bad luck or say "if it somehow fails." You speak as if the failure is already recorded history.',
        ],
      },
      {
        heading: '3. Three failure buckets to inspect separately',
        paragraphs: [
          'Most post-launch failures cluster around three unglamorous cracks:',
        ],
        bullets: [
          'Distribution failure: Nobody knew how to reach buyers cheaply after personal network favors ran out.',
          'Switching-cost failure: The product saved ten minutes a day, which was not painful enough to justify migrating old data.',
          'Unit-economics failure: Support overhead, API tokens, or manual onboarding ate every rupee earned per user.',
        ],
      },
      {
        heading: '4. Rank causes by quiet likelihood vs reversible cost',
        paragraphs: [
          'Pick the top two failure causes that would hurt silently without triggering an immediate alarm. Then attach a tiny safeguard right now: an onboarding check, an upfront deposit requirement, or an explicit stop-loss date.',
        ],
      },
      {
        heading: '5. Use Mocta’s Pre-mortem lens interactively',
        paragraphs: [
          'Open the Mocta Engine, switch your lens selector to Pre-mortem (or recruit the full Council), and paste your 3-sentence launch plan. Watch how quickly unseen operational bottlenecks surface while they are still cheap to fix.',
        ],
      },
    ],
  },
  'steelman-argument': {
    slug: 'steelman-argument',
    eyebrow: 'CRITICAL THINKING',
    title: 'Steelmanning: Make the Strongest Case Against Your Own Bet',
    summary:
      'Winning arguments against weak strawmen wastes time. Steelmanning forces you to face the sharpest possible objection an informed competitor or investor could make.',
    readTime: '3 min read',
    prefillPrompt:
      'Steelman the strongest serious argument an experienced competitor or skeptic would make against my thesis.',
    sections: [
      {
        heading: '1. Why strawmanning fools smart builders',
        paragraphs: [
          'When people say "my competitors just do it wrong" or "customers do not understand my vision yet," they are usually arguing against a weak caricature. Defeating a bad objection feels productive but leaves your actual strategy fragile against an informed critic.',
        ],
      },
      {
        heading: '2. Three rules of a genuine steelman',
        paragraphs: [
          'A real steelman represents your opponent’s view better than they could themselves—without mockery, exaggeration, or easy loopholes:',
        ],
        bullets: [
          'Assume the skeptic is smart, well-informed, and operating in good faith.',
          'Preserve every true operational fact that makes their objection inconvenient for you.',
          'Explain why your current evidence has not yet ruled out their counter-case.',
        ],
      },
      {
        heading: '3. When steelmanning saves years of work',
        paragraphs: [
          'Before quitting a salaried role, committing ₹25L to a two-year degree, or picking a technical stack for the next eighteen months, asking "what is the strongest honest argument against this move?" exposes blind spots no brainstorm ever uncovers.',
          'If your plan still holds even against its steelmanned opposition—and you have a clear rule for what would make you pivot—your conviction stops being blind faith and starts looking like real strategy.',
        ],
      },
    ],
  },
};

export const GuidePage: React.FC<{ slug: string }> = ({ slug }) => {
  const guide = GUIDES[slug] || GUIDES['stress-test-startup-idea'];
  const related = Object.values(GUIDES).filter((g) => g.slug !== guide.slug);

  const openGuideInEngine = () => {
    try {
      window.sessionStorage.setItem('mocta_prefill_prompt_v1', guide.prefillPrompt);
    } catch {
      // ignore storage block
    }
  };

  return (
    <>
      <SubPageNav />
      <article className="sheet-pad py-[clamp(48px,6vw,88px)] text-[#f7f6f2] max-w-[820px]">
        <p className="text-[13px] uppercase tracking-[0.08em] text-[#2b8bf2] font-medium mb-3">
          {guide.eyebrow} · {guide.readTime}
        </p>
        <h1 className="font-serif-editorial text-[clamp(30px,4.2vw,52px)] leading-[1.02] tracking-[-0.03em] mb-4">
          {guide.title}
        </h1>
        <p className="text-[17.5px] text-[#d8d7cf] leading-relaxed mb-8">{guide.summary}</p>

        <div className="mb-10 rounded-xl border border-[#2b8bf2]/50 bg-[#1a1a18] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[14px] font-medium text-[#f7f6f2] block">
              Try this directly on your own idea
            </span>
            <span className="text-[13px] text-[#a3a29a] block">
              Opens Mocta Engine with this framework prefilled. Free, no signup.
            </span>
          </div>
          <Link
            to="/engine"
            onClick={openGuideInEngine}
            className="rounded-lg shrink-0 min-h-[44px] px-4 py-2.5 bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] text-[14px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <span>Test your idea in Mocta</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="space-y-9 border-t border-[#2d2d2a] pt-8">
          {guide.sections.map((sec) => (
            <section key={sec.heading} className="space-y-3">
              <h2 className="font-serif-editorial text-[26px] text-[#f7f6f2]">{sec.heading}</h2>
              {sec.paragraphs.map((p, idx) => (
                <p key={idx} className="text-[15.5px] text-[#a3a29a] leading-[1.7]">
                  {p}
                </p>
              ))}
              {sec.bullets && (
                <ul className="space-y-2 pl-5 list-disc text-[15px] text-[#d8d7cf] leading-relaxed pt-1">
                  {sec.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-[#2d2d2a] space-y-4">
          <h2 className="text-[15px] font-medium text-[#f7f6f2]">More practical guides</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {related.map((item) => (
              <Link
                key={item.slug}
                to={`/guides/${item.slug}`}
                className="rounded-xl border border-[#2d2d2a] bg-[#1a1a18] hover:border-[#2b8bf2] p-4 transition-colors block"
              >
                <span className="text-[11.5px] uppercase tracking-[0.06em] text-[#2b8bf2] block mb-1">
                  {item.eyebrow}
                </span>
                <span className="text-[15px] font-medium text-[#f7f6f2] block">{item.title}</span>
              </Link>
            ))}
          </div>
        </div>
      </article>
    </>
  );
};
