import React, { useEffect, useMemo, useState } from 'react';
import { Check, Link2 } from 'lucide-react';
import { COUNTRIES, calcTakeHome, fmtMoney } from '../lib/tax.js';

export default function CompareOffersPage() {
  const init = useMemo(() => {
    const sp = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
    const c = COUNTRIES[sp.get('c')] ? sp.get('c') : 'us';
    return {
      c,
      ag: Number(sp.get('ag')) || (c === 'us' ? 95000 : COUNTRIES[c].defaultGross),
      ar: sp.get('ar') || COUNTRIES[c].regions[0].id,
      bg: Number(sp.get('bg')) || (c === 'us' ? 108000 : Math.round(COUNTRIES[c].defaultGross * 1.15)),
      br: sp.get('br') || COUNTRIES[c].regions[COUNTRIES[c].regions.length - 1].id,
    };
  }, []);

  const [country, setCountry] = useState(init.c);
  const [aGross, setAGross] = useState(init.ag);
  const [aRegion, setARegion] = useState(init.ar);
  const [bGross, setBGross] = useState(init.bg);
  const [bRegion, setBRegion] = useState(init.br);
  const [copied, setCopied] = useState(false);

  const shareOffer = async () => {
    const q = new URLSearchParams({ c: country, ag: aGross, ar: aRegion, bg: bGross, br: bRegion });
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}?${q.toString()}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* ignore */ }
  };

  useEffect(() => {
    document.title = 'Compare Two Job Offers After Tax — TakeHome Pay Studio';
  }, []);

  const cfg = COUNTRIES[country];
  const a = useMemo(() => calcTakeHome({ country, grossAnnual: aGross, regionId: aRegion }), [country, aGross, aRegion]);
  const b = useMemo(() => calcTakeHome({ country, grossAnnual: bGross, regionId: bRegion }), [country, bGross, bRegion]);
  const diff = b.netAnnual - a.netAnnual;
  const winner = diff === 0 ? 'Tie' : diff > 0 ? 'Offer B' : 'Offer A';

  const switchCountry = (c) => {
    setCountry(c);
    setAGross(COUNTRIES[c].defaultGross);
    setBGross(Math.round(COUNTRIES[c].defaultGross * 1.15));
    setARegion(COUNTRIES[c].regions[0].id);
    setBRegion(COUNTRIES[c].regions[COUNTRIES[c].regions.length - 1].id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-indigo-600">Side-by-Side Offer Math</p>
          <h1 className="font-display mt-1 text-4xl text-[#111827] sm:text-5xl">Job Offer After-Tax Comparator</h1>
          <p className="mt-1 max-w-2xl text-sm text-[#475569]">
            A higher gross salary in a high-tax state can leave you with less cash each month. Compare two offers side-by-side in seconds.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={shareOffer} className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#111827]/15 bg-white px-4 text-xs font-semibold hover:bg-slate-50">
            {copied ? <Check size={13} className="text-emerald-600" /> : <Link2 size={13} />}
            {copied ? 'Link Copied' : 'Share Comparison'}
          </button>
          <select value={country} onChange={(e) => switchCountry(e.target.value)} className="h-10 rounded-full border border-[#111827]/15 bg-white px-4 text-xs font-semibold">
            {Object.entries(COUNTRIES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
      </div>

      <div className="rounded-2xl bg-[#111827] p-5 text-white sm:p-6">
        <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-400">Net Take-Home Verdict</div>
        <div className="mt-1 text-2xl font-bold sm:text-3xl">
          {winner === 'Tie'
            ? 'Both offers pay the exact same net take-home.'
            : `${winner} leaves you with ${fmtMoney(Math.abs(diff), country)} more per year (${fmtMoney(Math.abs(diff) / 12, country)}/mo)`}
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {[
          { label: 'Offer A', gross: aGross, setGross: setAGross, region: aRegion, setRegion: setARegion, res: a, win: diff < 0 },
          { label: 'Offer B', gross: bGross, setGross: setBGross, region: bRegion, setRegion: setBRegion, res: b, win: diff > 0 },
        ].map((o) => (
          <div key={o.label} className={`space-y-4 rounded-2xl border bg-white p-5 sm:p-6 ${o.win ? 'border-emerald-500 ring-2 ring-emerald-100' : 'border-[#111827]/10'}`}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#111827]">{o.label}</h2>
              {o.win && <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase text-emerald-700">Higher Net Pay</span>}
            </div>
            <label className="block text-xs font-semibold text-[#334155]">
              Annual Gross ({cfg.currency})
              <input type="number" step="1000" value={o.gross} onChange={(e) => o.setGross(e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-[#111827]/15 px-3 font-mono-num text-base sm:text-sm" />
            </label>
            <label className="block text-xs font-semibold text-[#334155]">
              Region
              <select value={o.region} onChange={(e) => o.setRegion(e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-[#111827]/15 px-2.5 text-base sm:text-xs">
                {cfg.regions.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
              </select>
            </label>
            <div className="divide-y divide-[#111827]/8 border-t border-[#111827]/8 pt-2 text-xs">
              {[
                ['Net / Year', fmtMoney(o.res.netAnnual, country), 'text-emerald-700 font-bold'],
                ['Net / Month', fmtMoney(o.res.netMonthly, country), 'font-semibold'],
                ['Total Taxes', fmtMoney(o.res.totalTaxes, country), 'text-rose-600'],
                ['Effective Rate', `${o.res.effectiveTaxRate.toFixed(1)}%`, ''],
              ].map(([k, v, cls]) => (
                <div key={k} className="flex justify-between py-2">
                  <span className="text-[#475569]">{k}</span>
                  <span className={`font-mono-num ${cls}`}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
