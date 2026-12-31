import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { COUNTRIES, calcTakeHome, fmtMoney } from '../lib/tax.js';
import FaqSection from '../components/FaqSection.jsx';

const FAQS = [
  {
    q: 'What is the difference between marginal and effective tax rate?',
    a: 'Your marginal tax rate only applies to your last dollar of taxable income. Your effective tax rate is the total taxes you actually pay divided by your total gross salary — it is always lower than your top marginal bracket.',
  },
  {
    q: 'How do pre-tax contributions (401(k), Pension, RRSP) lower my taxes?',
    a: 'Every pre-tax dollar contributed reduces your taxable income before income tax brackets are applied. At a 22% marginal bracket, putting $10,000 into a pre-tax plan saves roughly $2,200+ in federal income tax alone.',
  },
  {
    q: 'Are state and provincial tax percentages exact?',
    a: 'No — state/provincial presets use realistic effective-rate planning averages (e.g., 0% for TX/FL/WA, ~7.8% for CA). You can type any custom effective rate to match your exact paycheck stub.',
  },
  {
    q: 'Does this calculator store or send my salary data?',
    a: 'Never. All calculations happen entirely in your browser with zero tracking cookies, zero logins, and zero backend uploads.',
  },
];

export default function PaycheckPage() {
  const { country: param } = useParams();
  const initialCountry = COUNTRIES[param] ? param : 'us';
  const [country, setCountry] = useState(initialCountry);
  const cfg = COUNTRIES[country];

  const [grossAnnual, setGrossAnnual] = useState(cfg.defaultGross);
  const [regionId, setRegionId] = useState(cfg.regions[0].id);
  const [customRate, setCustomRate] = useState('');
  const [filing, setFiling] = useState('single');
  const [pretaxPct, setPretaxPct] = useState(6);

  useEffect(() => {
    const next = COUNTRIES[param] ? param : 'us';
    setCountry(next);
    setGrossAnnual(COUNTRIES[next].defaultGross);
    setRegionId(COUNTRIES[next].regions[0].id);
    setCustomRate('');
    document.title = `${COUNTRIES[next].label} Salary After-Tax Paycheck Calculator — TakeHome Pay Studio`;
  }, [param]);

  const pretaxAnnual = Math.round((Number(grossAnnual) || 0) * (pretaxPct / 100));
  const res = useMemo(
    () => calcTakeHome({ country, grossAnnual, pretaxAnnual, regionId, filing, customRegionRate: customRate }),
    [country, grossAnnual, pretaxAnnual, regionId, filing, customRate],
  );
  const noPretax = useMemo(
    () => calcTakeHome({ country, grossAnnual, pretaxAnnual: 0, regionId, filing, customRegionRate: customRate }),
    [country, grossAnnual, regionId, filing, customRate],
  );
  const taxSaved = Math.max(0, noPretax.totalTaxes - res.totalTaxes);

  const pct = (v) => (res.gross > 0 ? Math.max(0, (v / res.gross) * 100) : 0);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-indigo-600">After-Tax Breakdown</p>
        <h1 className="font-display mt-1 text-4xl text-[#111827] sm:text-5xl">{cfg.label} Take-Home Pay Calculator</h1>
        <p className="mt-1 max-w-2xl text-sm text-[#475569]">
          Enter your annual salary to see exact net pay across every pay cycle, marginal vs. effective tax rates, and your bracket-by-bracket breakdown.
        </p>
      </div>

      <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto pb-1">
        {Object.entries(COUNTRIES).map(([slug, c]) => (
          <Link
            key={slug}
            to={`/paycheck/${slug}`}
            className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              country === slug ? 'border-[#111827] bg-[#111827] text-white' : 'border-[#111827]/12 bg-white text-[#334155]'
            }`}
          >
            {c.label}
          </Link>
        ))}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-[#111827]/10 bg-white p-5 sm:p-6 lg:col-span-5">
          <label className="block text-xs font-semibold text-[#334155]">
            Annual Gross Salary ({cfg.currency})
            <input
              type="number"
              step="1000"
              value={grossAnnual}
              onChange={(e) => setGrossAnnual(e.target.value)}
              className="mt-1 h-11 w-full rounded-lg border border-[#111827]/15 px-3 font-mono-num text-base font-bold text-[#111827]"
            />
          </label>

          {country === 'us' && (
            <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-xs font-bold">
              {[['single', 'Single Filer'], ['married', 'Married Jointly']].map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFiling(k)}
                  className={`rounded-lg py-2 ${filing === k ? 'bg-[#111827] text-white' : 'text-[#475569]'}`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          )}

          {cfg.regions.length > 1 && (
            <label className="block text-xs font-semibold text-[#334155]">
              {country === 'us' ? 'State' : country === 'canada' ? 'Province' : 'Tax Region'}
              <select
                value={regionId}
                onChange={(e) => { setRegionId(e.target.value); setCustomRate(''); }}
                className="mt-1 h-10 w-full rounded-lg border border-[#111827]/15 px-2.5 text-base sm:text-xs"
              >
                {cfg.regions.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
              </select>
            </label>
          )}

          {(country === 'us' || country === 'canada') && (
            <label className="block text-xs font-semibold text-[#334155]">
              Custom State/Province Effective Rate % (optional)
              <input
                type="number"
                step="0.1"
                placeholder={`Preset: ${res.regRatePct}%`}
                value={customRate}
                onChange={(e) => setCustomRate(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[#111827]/15 px-3 font-mono-num text-base sm:text-sm"
              />
            </label>
          )}

          <label className="block border-t border-[#111827]/8 pt-3 text-xs font-semibold text-indigo-700">
            {cfg.pretaxLabel}: <strong className="font-mono-num">{pretaxPct}% ({fmtMoney(pretaxAnnual, country)}/yr)</strong>
            <input type="range" min="0" max="25" step="1" value={pretaxPct} onChange={(e) => setPretaxPct(Number(e.target.value))} className="mt-2 w-full accent-[#4f46e5]" />
            {taxSaved > 0 && (
              <span className="mt-1 inline-block text-[11px] font-semibold text-emerald-700">
                Saves ~{fmtMoney(taxSaved, country)}/yr in income tax
              </span>
            )}
          </label>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-2xl bg-[#111827] p-5 text-white sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-400">Net Take-Home Pay / Year</div>
                <div className="font-mono-num mt-1 text-4xl font-bold sm:text-5xl">{fmtMoney(res.netAnnual, country)}</div>
              </div>
              <div className="flex gap-4 text-xs">
                <div>
                  <div className="text-[10px] uppercase text-slate-400">Effective Tax</div>
                  <div className="font-mono-num text-lg font-bold text-amber-300">{res.effectiveTaxRate.toFixed(1)}%</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-slate-400">Marginal</div>
                  <div className="font-mono-num text-lg font-bold text-indigo-300">{res.marginalRatePct}%</div>
                </div>
              </div>
            </div>

            <div className="mt-4 flex h-3.5 w-full overflow-hidden rounded-full bg-white/10">
              <div style={{ width: `${pct(res.netAnnual)}%` }} className="bg-emerald-500" title="Net Pay" />
              <div style={{ width: `${pct(res.pretax)}%` }} className="bg-sky-400" title="Pre-tax Savings" />
              <div style={{ width: `${pct(res.incomeTax + res.regionalTax)}%` }} className="bg-indigo-500" title="Income Tax" />
              <div style={{ width: `${pct(res.payrollTax)}%` }} className="bg-amber-400" title="Payroll Tax" />
            </div>

            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-white/80">
              <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Net: {pct(res.netAnnual).toFixed(0)}%</span>
              {res.pretax > 0 && <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-sky-400" /> Pre-tax: {pct(res.pretax).toFixed(0)}%</span>}
              <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-indigo-500" /> Income Tax: {fmtMoney(res.incomeTax + res.regionalTax, country)}</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> {cfg.payrollLabel}: {fmtMoney(res.payrollTax, country)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ['Monthly', fmtMoney(res.netMonthly, country)],
              ['Biweekly', fmtMoney(res.netBiweekly, country)],
              ['Weekly', fmtMoney(res.netWeekly, country)],
              ['Net / Hour', fmtMoney(res.netHourly, country, 2)],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl border border-[#111827]/10 bg-white p-3.5">
                <div className="text-[10px] font-bold uppercase text-[#64748b]">{k}</div>
                <div className="font-mono-num mt-1 text-base font-bold text-[#111827]">{v}</div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-[#111827]/10 bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold text-[#111827]">Federal Tax Bracket Breakdown</span>
              <span className="text-[10px] font-semibold text-[#64748b]">Standard allowance: {fmtMoney(res.deductionUsed, country)}</span>
            </div>
            <div className="space-y-2.5">
              {res.brackets.map((b) => {
                const maxTax = Math.max(1, ...res.brackets.map((x) => x.taxInBand));
                const w = b.active ? Math.max(4, (b.taxInBand / maxTax) * 100) : 0;
                return (
                  <div key={b.label} className={`grid grid-cols-12 items-center gap-2 text-xs ${b.active ? 'text-[#111827]' : 'text-[#94a3b8]'}`}>
                    <span className="col-span-2 font-mono-num font-bold">{b.ratePct}%</span>
                    <div className="col-span-7">
                      <div className="mb-0.5 text-[10px]">{b.label}</div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        {b.active && <div className="h-full rounded-full bg-[#4f46e5]" style={{ width: `${w}%` }} />}
                      </div>
                    </div>
                    <span className="col-span-3 text-right font-mono-num font-semibold">{fmtMoney(b.taxInBand, country)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <FaqSection title="Paycheck & Tax Bracket FAQ" items={FAQS} schemaId="paycheck-faq" />
    </div>
  );
}
