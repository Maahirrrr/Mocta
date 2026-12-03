import React from 'react';
import { DialecticalEngine } from '../components/DialecticalEngine';

export const ArenaPage: React.FC = () => {
  return (
    <div className="h-[100dvh] overflow-hidden flex flex-col bg-[#141413] text-[#f7f6f2] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <div className="flex-1 min-h-0 flex flex-col">
        <DialecticalEngine fullPage />
      </div>
    </div>
  );
};
