import React from 'react';
import { SubPageNav } from '../components/SubPageNav';
import { DialecticalEngine } from '../components/DialecticalEngine';

export const ArenaPage: React.FC = () => {
  return (
    <>
      <SubPageNav />
      <section className="pt-12 pb-2 sheet-pad text-[#f7f6f2]">
        <p className="text-[13.5px] text-[#2b8bf2] font-medium mb-2">
          LIVE WORKSPACE · DIALECTICAL ARENA
        </p>
        <h1 className="font-serif-editorial text-[clamp(36px,4vw,56px)] leading-[1.0] tracking-[-0.03em] text-[#f7f6f2] max-w-[18ch] mb-3">
          Test a claim before committing capital or time
        </h1>
        <p className="text-[16px] text-[#a3a29a] max-w-[54ch]">
          Use one of the four lenses below, track missing evidence on the Blindspot Sheet, and click End Convo to distill a structured brief for any AI tool.
        </p>
      </section>
      <DialecticalEngine />
    </>
  );
};
