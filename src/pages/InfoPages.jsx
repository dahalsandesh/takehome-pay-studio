import React, { useEffect } from 'react';

export function AboutPage() {
  useEffect(() => { document.title = 'About — TakeHome Pay Studio'; }, []);
  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="font-display text-4xl text-[#111827]">About TakeHome Pay Studio</h1>
      <p className="text-sm leading-relaxed text-[#475569]">
        TakeHome Pay Studio provides fast, transparent paycheck and tax-bracket visualizations for workers, freelancers, and job seekers in the United States, United Kingdom, Canada, and Australia.
      </p>
      <p className="text-sm leading-relaxed text-[#475569]">
        All calculations use published 2025/2026 headline federal tax bands and payroll rates for planning purposes only. Local city taxes, student loans, health insurance premiums, and specific filing credits are not modeled unless adjusted manually. This tool is not formal tax advice.
      </p>
    </div>
  );
}

export function PrivacyPage() {
  useEffect(() => { document.title = 'Privacy Policy — TakeHome Pay Studio'; }, []);
  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="font-display text-4xl text-[#111827]">Privacy Policy</h1>
      <p className="text-sm leading-relaxed text-[#475569]">
        Every calculation runs 100% locally in your web browser. We do not require accounts, do not collect salaries, and do not transmit your financial inputs to any server.
      </p>
    </div>
  );
}
