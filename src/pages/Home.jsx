import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Lock, Scale, Wallet } from 'lucide-react';

export default function Home() {
  useEffect(() => {
    document.title = 'TakeHome Pay Studio — US, UK, Canada & Australia Salary After-Tax Calculator';
  }, []);

  return (
    <div className="space-y-12">
      <section className="max-w-3xl space-y-4 pt-4">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-[11px] font-semibold text-indigo-700">
          <Lock size={12} /> 2025/2026 tax brackets · Browser-local · No signup
        </span>
        <h1 className="font-display text-5xl leading-[1.02] text-[#111827] sm:text-7xl">
          Know what actually lands in your bank account.
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-[#475569]">
          Visual paycheck breakdowns, exact tax-bracket ladders, pre-tax 401(k)/pension savings, and side-by-side job offer comparisons for the US, UK, Canada, and Australia.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link to="/paycheck-calculator" className="inline-flex items-center gap-2 rounded-full bg-[#4f46e5] px-6 py-3 text-sm font-bold text-white hover:bg-[#4338ca]">
            Calculate Take-Home Pay <ArrowRight size={15} />
          </Link>
          <Link to="/compare-offers" className="inline-flex items-center gap-2 rounded-full border border-[#111827]/15 bg-white px-6 py-3 text-sm font-semibold text-[#111827]">
            Compare Two Job Offers
          </Link>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-3">
        {[
          ['/paycheck-calculator', Wallet, 'After-Tax Breakdown', 'Paycheck & Bracket Ladder', 'See net monthly, biweekly, weekly, and hourly pay alongside the exact dollars taxed in every income bracket.'],
          ['/compare-offers', Scale, 'Career Moves', 'Job Offer Comparator', 'Compare a $95k Texas offer against $108k California (or any two salaries & states) to see true net gain.'],
          ['/hourly-to-salary', Clock, 'Quick Convert', 'Hourly ↔ Salary Converter', 'Convert hourly wages, overtime, or part-time hours into annual gross and estimated after-tax take-home pay.'],
        ].map(([to, Icon, tag, title, desc]) => (
          <Link key={to} to={to} className="group rounded-2xl border border-[#111827]/10 bg-white p-6 transition hover:-translate-y-0.5 hover:border-indigo-400/50 hover:shadow-lg">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 group-hover:bg-[#4f46e5] group-hover:text-white">
              <Icon size={19} />
            </div>
            <div className="mt-4 text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-600">{tag}</div>
            <h2 className="mt-1 text-lg font-bold text-[#111827]">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">{desc}</p>
            <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#111827] group-hover:text-indigo-600">
              Open tool <ArrowRight size={13} />
            </div>
          </Link>
        ))}
      </section>

      <section className="border-t border-[#111827]/10 pt-8">
        <div className="mb-3 text-sm font-bold text-[#111827]">Paycheck Calculators by Country</div>
        <div className="flex flex-wrap gap-2">
          {[['us', 'United States (Federal + State + FICA)'], ['uk', 'United Kingdom (PAYE + NI)'], ['canada', 'Canada (Federal + Prov + CPP/EI)'], ['australia', 'Australia (Stage 3 + Medicare)']].map(([s, l]) => (
            <Link key={s} to={`/paycheck/${s}`} className="rounded-full border border-[#111827]/12 bg-white px-4 py-2 text-xs font-semibold text-[#334155] hover:border-indigo-500 hover:text-indigo-600">
              {l}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
