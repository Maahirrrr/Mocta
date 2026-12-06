import React from 'react';
import { AlertTriangle } from 'lucide-react';

export const LEGAL_DRAFT = true;

interface LegalDraftBannerProps {
  version?: string;
  lastUpdated?: string;
}

export const LegalDraftBanner: React.FC<LegalDraftBannerProps> = ({
  version = 'v0.9 Draft',
  lastUpdated = 'December 2026',
}) => {
  if (!LEGAL_DRAFT) return null;
  return (
    <div
      role="note"
      className="mb-8 rounded-xl border border-[#d9603a]/50 bg-[#231915] p-4 sm:p-5 flex items-start gap-3 text-[14px] text-[#f2d0c2]"
    >
      <AlertTriangle className="w-4 h-4 text-[#f2b39c] shrink-0 mt-0.5" aria-hidden="true" />
      <div className="space-y-1">
        <p className="font-medium text-[#f7f6f2]">
          Draft, pending legal review · {version} · Last updated {lastUpdated}
        </p>
        <p className="text-[13px] text-[#e3c2b3] leading-relaxed">
          This document describes Mocta’s actual current technical behavior and contains{' '}
          <code className="text-[#f7f6f2]">[PLACEHOLDER]</code> entity/contact fields to be finalized by qualified Indian legal counsel prior to collecting paid INR subscriptions.
        </p>
      </div>
    </div>
  );
};
