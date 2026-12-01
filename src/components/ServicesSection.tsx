import React, { useState, useEffect, useRef } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';

interface ServiceItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  deliverables: string[];
  videoSrc: string;
  posterSrc: string;
}

const servicesData: ServiceItem[] = [
  {
    id: 'landing-pages',
    title: 'Landing pages',
    subtitle: 'Conversion UX',
    description:
      'Campaign pages grounded in behavioral psychology so visitors grasp the offer and act fast.',
    deliverables: ['Decision Mapping', 'Direct Copy', 'Speed Tuning'],
    videoSrc:
      'https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985%2F68bef694221ab31dc7a0898e_Home-artdirection-transcode.webm',
    posterSrc:
      'https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985%2F68bef694221ab31dc7a0898e_Home-artdirection-poster-00001.jpg',
  },
  {
    id: 'branding',
    title: 'Branding',
    subtitle: 'Fine-arts craft',
    description:
      'Original marks, drawn studies, and typography systems built from manual draftsmanship.',
    deliverables: ['Drawn Logos', 'Type Systems', 'Visual Guidelines'],
    videoSrc:
      'https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985%2F68bef76a17912168bc67811f_Home-branding-transcode.webm',
    posterSrc:
      'https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985%2F68bef76a17912168bc67811f_Home-branding-poster-00001.jpg',
  },
  {
    id: 'websites',
    title: 'Websites',
    subtitle: 'Design & Code',
    description:
      'Fast production websites in React or Webflow built around clean structure and SEO.',
    deliverables: ['React & Webflow', 'CMS Setup', 'Technical SEO'],
    videoSrc:
      'https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985%2F68bef7ea54539b4433a39276_Webflow-home-transcode.webm',
    posterSrc:
      'https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985%2F68bef7ea54539b4433a39276_Webflow-home-poster-00001.jpg',
  },
  {
    id: 'apps',
    title: 'Web & mobile apps',
    subtitle: 'Product UI',
    description:
      'Clear dashboards, booking portals, and software interfaces engineered for low cognitive load.',
    deliverables: ['Product Flows', 'UI Kits', 'Full-Stack Code'],
    videoSrc:
      'https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985%2F68bef86a1717db6af24e06f2_UI-UX-Home-transcode.webm',
    posterSrc:
      'https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985%2F68bef86a1717db6af24e06f2_UI-UX-Home-poster-00001.jpg',
  },
  {
    id: 'motion',
    title: 'GSAP animations',
    subtitle: 'Transitions',
    description:
      'Scroll choreography and tactile UI feedback tuned for desktop and phone frame rates.',
    deliverables: ['Scroll Physics', 'Lenis Inertia', 'Micro-Interactions'],
    videoSrc:
      'https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985%2F69f31d237bb976aa6e0bc834_Scene-1_webm.webm',
    posterSrc:
      'https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985%2F69f31d237bb976aa6e0bc834_Scene-1_poster.0000000.jpg',
  },
  {
    id: 'advertising',
    title: 'Advertising',
    subtitle: 'Campaign Assets',
    description:
      'Focused launch visuals and motion cutdowns shaped to win attention in three seconds.',
    deliverables: ['Launch Reels', 'Social Creative', 'Pitch Decks'],
    videoSrc:
      'https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985%2F68df9e1b94554da67438cec0_Ads-service-homeV3-transcode.mp4',
    posterSrc:
      'https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985%2F68df9e1b94554da67438cec0_Ads-service-homeV3-poster-00001.jpg',
  },
  {
    id: 'ai-systems',
    title: 'AI workflows',
    subtitle: 'Automation',
    description:
      'Custom quote builders, intake agents, and automated pipelines integrated into your business.',
    deliverables: ['Quote Builders', 'Intake Agents', 'API Pipelines'],
    videoSrc:
      'https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985%2F68befca9c05567e63bc4d4a0_seo%20content%20home-transcode.webm',
    posterSrc:
      'https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985%2F68befca9c05567e63bc4d4a0_seo%20content%20home-poster-00001.jpg',
  },
];

export const ServicesSection: React.FC = () => {
  const [activeId, setActiveId] = useState<string>('landing-pages');
  const [mobileOpenId, setMobileOpenId] = useState<string | null>(null);
  const [showAllDrawer, setShowAllDrawer] = useState(false);
  const previewVideoRef = useRef<HTMLVideoElement>(null);

  const activeService =
    servicesData.find((s) => s.id === activeId) || servicesData[0];

  useEffect(() => {
    const vid = previewVideoRef.current;
    if (!vid) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      vid.pause();
      return;
    }
    vid.load();
    vid.play().catch(() => {});
  }, [activeId]);

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="w-full py-[clamp(56px,7vw,96px)] bg-[#ffffff] text-[#14161c] border-t border-[#e6e7ea]"
    >
      <div className="sheet-pad">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end mb-10 md:mb-12">
          <div className="md:col-span-7">
            <h2
              id="services-heading"
              data-reveal
              className="font-serif-editorial text-[clamp(34px,3.75vw,54px)] leading-[1.02] tracking-[-0.03em] text-[#14161c]"
            >
              What we build
            </h2>
          </div>
          <div className="md:col-span-5">
            <p
              data-reveal
              style={{ ['--rd' as string]: '70ms' }}
              className="text-[17px] text-[#7b7f8a] leading-relaxed"
            >
              Websites, branding, apps, and AI systems shipped for launch.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* 7 Interactive Services Index */}
          <div className="lg:col-span-7 flex flex-col border-t border-[#e6e7ea]">
            {servicesData.map((service, idx) => {
              const isSelected = activeId === service.id;
              const isMobileOpen = mobileOpenId === service.id;
              return (
                <div
                  key={service.id}
                  data-reveal
                  style={{ ['--rd' as string]: `${idx * 40}ms` }}
                  className="w-full border-b border-[#e6e7ea]"
                >
                  <button
                    type="button"
                    onMouseEnter={() => setActiveId(service.id)}
                    onFocus={() => setActiveId(service.id)}
                    onClick={() => {
                      setActiveId(service.id);
                      setMobileOpenId(isMobileOpen ? null : service.id);
                    }}
                    aria-expanded={isMobileOpen}
                    className={`w-full text-left px-4 py-5 flex items-center justify-between gap-4 transition-colors duration-200 ${
                      isSelected
                        ? 'bg-[#f6f7f9] text-[#14161c]'
                        : 'bg-[#ffffff] text-[#7b7f8a] hover:bg-[#fafbfc] hover:text-[#14161c]'
                    }`}
                  >
                    <span className="font-serif-editorial text-[clamp(24px,2.5vw,34px)] leading-none tracking-[-0.025em] text-inherit flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className={`w-1.5 h-1.5 transition-colors duration-200 ${
                          isSelected ? 'bg-[#2b8bf2]' : 'bg-transparent'
                        }`}
                      />
                      <span>{service.title}</span>
                    </span>

                    <span className="flex items-center gap-3 shrink-0">
                      <span className="text-[13.5px] text-[#7b7f8a]">
                        {service.subtitle}
                      </span>
                      <ArrowUpRight
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isSelected
                            ? 'text-[#2b8bf2] translate-x-0.5 -translate-y-0.5'
                            : 'text-[#7b7f8a]'
                        }`}
                        aria-hidden="true"
                      />
                    </span>
                  </button>

                  {isMobileOpen && (
                    <div className="lg:hidden bg-[#f6f7f9] px-4 pb-5 pt-2 flex flex-col gap-3">
                      <img
                        src={service.posterSrc}
                        alt={`${service.title} preview frame`}
                        width={640}
                        height={400}
                        loading="lazy"
                        className="w-full aspect-video object-cover bg-[#e6e7ea]"
                      />
                      <p className="text-[15.5px] text-[#14161c] leading-relaxed">
                        {service.description}
                      </p>
                      <p className="text-[13.5px] text-[#7b7f8a]">
                        {service.deliverables.join(' · ')}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Sticky Preview Panel (Desktop) */}
          <div
            data-reveal
            style={{ ['--rd' as string]: '100ms' }}
            className="hidden lg:flex lg:col-span-5 flex-col border border-[#e6e7ea] bg-[#ffffff] p-6 sticky top-6"
          >
            <div className="w-full aspect-[4/3] bg-[#f4f5f7] overflow-hidden mb-5">
              <video
                ref={previewVideoRef}
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                poster={activeService.posterSrc}
                aria-hidden="true"
                className="w-full h-full object-cover"
              >
                <source src={activeService.videoSrc} type="video/webm" />
                <source src={activeService.videoSrc} type="video/mp4" />
              </video>
            </div>

            <div className="flex items-baseline justify-between gap-4 mb-2.5">
              <h3 className="font-serif-editorial text-[26px] leading-none text-[#14161c]">
                {activeService.title}
              </h3>
              <span className="text-[13.5px] text-[#2b8bf2] font-medium">
                {activeService.subtitle}
              </span>
            </div>

            <p className="text-[15.5px] text-[#14161c] leading-relaxed mb-3.5">
              {activeService.description}
            </p>

            <p className="text-[13.5px] text-[#7b7f8a] mb-5">
              {activeService.deliverables.join(' · ')}
            </p>

            <a
              href="#pricing"
              className="self-start text-[14px] font-medium text-[#2b8bf2] hover:text-[#1f78dc] underline underline-offset-4 transition-colors duration-150"
            >
              Scope {activeService.title}
            </a>
          </div>
        </div>

        {/* Action Row + Deliverables Matrix Drawer */}
        <div className="mt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <p className="text-[15.5px] text-[#7b7f8a]">
            Fixed pricing. Weekly sprints.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setShowAllDrawer(!showAllDrawer)}
              className="border border-[#e6e7ea] bg-[#ffffff] hover:bg-[#f6f7f9] text-[#14161c] text-[14.5px] font-medium px-5 py-3 inline-flex items-center gap-2 whitespace-nowrap transition-colors duration-150"
            >
              <span>{showAllDrawer ? 'Hide matrix' : 'All deliverables'}</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  showAllDrawer ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            <a
              href="#pricing"
              className="bg-[#2b8bf2] hover:bg-[#1f78dc] text-[#ffffff] font-medium text-[14.5px] px-6 py-3 inline-flex items-center gap-1.5 whitespace-nowrap transition-colors duration-150"
            >
              <span>Scope build</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        {showAllDrawer && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 border border-[#e6e7ea] divide-y md:divide-y-0 md:divide-x divide-[#e6e7ea] bg-[#ffffff]">
            <div className="p-6">
              <h3 className="font-serif-editorial text-[22px] text-[#14161c] mb-3">
                Fine-Arts &amp; Brand
              </h3>
              <ul className="space-y-1.5 text-[14.5px] text-[#7b7f8a]">
                <li>Original logotypes</li>
                <li>Typography &amp; color rules</li>
                <li>Custom illustration kits</li>
              </ul>
            </div>
            <div className="p-6">
              <h3 className="font-serif-editorial text-[22px] text-[#14161c] mb-3">
                Conversion UX &amp; Apps
              </h3>
              <ul className="space-y-1.5 text-[14.5px] text-[#7b7f8a]">
                <li>Behavioral funnel audits</li>
                <li>Startup landing pages</li>
                <li>React &amp; mobile builds</li>
              </ul>
            </div>
            <div className="p-6">
              <h3 className="font-serif-editorial text-[22px] text-[#14161c] mb-3">
                AI &amp; Product Lab
              </h3>
              <ul className="space-y-1.5 text-[14.5px] text-[#7b7f8a]">
                <li>Quote &amp; intake workflows</li>
                <li>Custom LLM integrations</li>
                <li>Internal software tools</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
