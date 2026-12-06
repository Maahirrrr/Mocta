import React, { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { Link } from '../lib/router';
import { SubPageNav } from '../components/SubPageNav';

const PALETTE = [
  { name: 'Charcoal Canvas', hex: '#171716', role: 'Primary workspace & card background' },
  { name: 'Deep Ink', hex: '#0c0c0b', role: 'Outer shell & contrast recess' },
  { name: 'Elevated Surface', hex: '#20201e', role: 'Cards, inspector blocks, modals' },
  { name: 'Warm Chalk', hex: '#f7f6f2', role: 'Primary editorial type' },
  { name: 'Muted Stone', hex: '#a3a29a', role: 'Secondary labels & metadata' },
  { name: 'Cobalt Signal', hex: '#2b8bf2', role: 'Focus rings, primary CTA, falsification border' },
];

const DOWNLOADABLE_MARKS = [
  {
    label: 'Cream Logotype (Dark Background)',
    file: './brand/mocta-logo-white-transparent.png',
    bg: '#171716',
  },
  {
    label: 'Black Logotype (Light Background)',
    file: './brand/mocta-logo-black-transparent.png',
    bg: '#f7f6f2',
  },
  {
    label: 'Compact Icon (128px PNG)',
    file: './brand/mocta-logo-cream-128.png',
    bg: '#171716',
  },
  {
    label: 'Vector Mark (Dark SVG)',
    file: './mocta-mark-dark.svg',
    bg: '#f7f6f2',
  },
];

export const BrandPage: React.FC = () => {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const copyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      window.setTimeout(() => setCopiedHex(null), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <>
      <SubPageNav />
      <div className="sheet-pad py-[clamp(48px,6vw,88px)] text-[#f7f6f2] space-y-12">
        <div className="max-w-[780px] space-y-4">
          <p className="text-[13px] uppercase tracking-[0.08em] text-[#2b8bf2] font-medium">
            BRAND SYSTEM · MOCTA
          </p>
          <h1 className="font-serif-editorial text-[clamp(32px,4.4vw,58px)] leading-[0.98] tracking-[-0.03em]">
            Mocta — AI that refuses to agree with you.
          </h1>
          <p className="text-[16.5px] text-[#a3a29a] leading-relaxed">
            Built with the clarity of drafting paper and editorial print: sharp, warm, and honest. Challenge ideas mercilessly, respect people completely.
          </p>
        </div>

        {/* Palette */}
        <section className="space-y-4">
          <h2 className="font-serif-editorial text-[28px]">Color Palette</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PALETTE.map((swatch) => (
              <button
                key={swatch.hex}
                type="button"
                onClick={() => copyHex(swatch.hex)}
                className="rounded-xl border border-[#2d2d2a] bg-[#1a1a18] p-4 text-left flex items-center gap-4 hover:border-[#2b8bf2] transition-colors"
              >
                <span
                  className="w-12 h-12 rounded-lg border border-white/15 shrink-0"
                  style={{ backgroundColor: swatch.hex }}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[15px] font-medium text-[#f7f6f2]">{swatch.name}</span>
                    <span className="text-[12px] font-mono text-[#2b8bf2] inline-flex items-center gap-1">
                      {copiedHex === swatch.hex ? (
                        <>
                          <Check className="w-3 h-3" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          {swatch.hex}
                        </>
                      )}
                    </span>
                  </div>
                  <p className="text-[12.5px] text-[#a3a29a] mt-1">{swatch.role}</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Typography & Voice */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-[#2d2d2a] bg-[#1a1a18] p-6 space-y-3">
            <h2 className="font-serif-editorial text-[26px]">Typography</h2>
            <p className="text-[14.5px] text-[#a3a29a] leading-relaxed">
              <strong className="text-[#f7f6f2]">Newsreader</strong> for headlines, philosopher names, and Blindspot Sheet verdict numerals.{' '}
              <strong className="text-[#f7f6f2]">Inter Tight</strong> for body copy, controls, and clean UI precision.
            </p>
          </div>

          <div className="rounded-xl border border-[#2d2d2a] bg-[#1a1a18] p-6 space-y-3">
            <h2 className="font-serif-editorial text-[26px]">Do &amp; Don’t Rules</h2>
            <ul className="space-y-1.5 text-[14px] text-[#a3a29a] list-disc pl-4">
              <li><strong className="text-[#f7f6f2]">Do:</strong> Keep generous padding around marks on flat matte surfaces.</li>
              <li><strong className="text-[#f7f6f2]">Do:</strong> Lead copy with concrete questions and testable checks.</li>
              <li><strong className="text-[#f7f6f2]">Don’t:</strong> Add neon purple gradients, fake metrics, or hostile insults.</li>
            </ul>
          </div>
        </section>

        {/* Marks Download */}
        <section className="space-y-4">
          <h2 className="font-serif-editorial text-[28px]">Downloadable Marks &amp; Assets</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {DOWNLOADABLE_MARKS.map((mark) => (
              <div
                key={mark.file}
                className="rounded-xl border border-[#2d2d2a] bg-[#1a1a18] overflow-hidden flex flex-col justify-between"
              >
                <div
                  className="h-32 flex items-center justify-center p-6"
                  style={{ backgroundColor: mark.bg }}
                >
                  <img src={mark.file} alt={mark.label} className="max-h-14 max-w-full object-contain" />
                </div>
                <div className="p-4 flex flex-col gap-3">
                  <span className="text-[13.5px] font-medium text-[#f7f6f2]">{mark.label}</span>
                  <a
                    href={mark.file}
                    download
                    className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#2b8bf2] hover:underline"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download file</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="pt-2 flex flex-wrap gap-4 text-[14.5px]">
          <Link to="/engine" className="text-[#2b8bf2] hover:underline">
            Open Live Engine -&gt;
          </Link>
          <Link to="/" className="text-[#a3a29a] hover:text-[#f7f6f2]">
            Back to overview
          </Link>
        </div>
      </div>
    </>
  );
};
