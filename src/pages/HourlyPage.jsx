import React, { useEffect, useMemo, useState } from 'react';
import { COUNTRIES, calcTakeHome, fmtMoney } from '../lib/tax.js';

export default function HourlyPage() {
  const [country, setCountry] = useState('us');
  const [hourly, setHourly] = useState(42);
  const [hoursPerWeek, setHoursPerWeek] = useState(40);
  const [weeksPerYear, setWeeksPerYear] = useState(52);

  useEffect(() => {
    document.title = 'Hourly to Salary & After-Tax Calculator — TakeHome Pay Studio';
  }, []);

  const annualGross = (Number(hourly) || 0) * (Number(hoursPerWeek) || 0) * (Number(weeksPerYear) || 0);
  const res = useMemo(() => calcTakeHome({ country, grossAnnual: annualGross }), [country, annualGross]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-indigo-600">Wage Conversion</p>
        <h1 className="font-display mt-1 text-4xl text-[#111827] sm:text-5xl">Hourly ↔ Salary Converter</h1>
        <p className="mt-1 max-w-2xl text-sm text-[#475569]">
          Convert any hourly wage into annual, monthly, biweekly, and weekly gross pay — plus estimated take-home after taxes.
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-[#111827]/10 bg-white p-6 lg:col-span-5">
          <label className="block text-xs font-semibold text-[#334155]">
            Country
            <select value={country} onChange={(e) => setCountry(e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-[#111827]/15 px-2.5 text-base sm:text-xs">
              {Object.entries(COUNTRIES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </label>
          <label className="block text-xs font-semibold text-[#334155]">
            Hourly Rate ({COUNTRIES[country].symbol})
            <input type="number" step="0.5" value={hourly} onChange={(e) => setHourly(e.target.value)} className="mt-1 h-11 w-full rounded-lg border border-[#111827]/15 px-3 font-mono-num text-base font-bold" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-semibold text-[#334155]">
              Hours / Week
              <input type="number" min="1" max="80" value={hoursPerWeek} onChange={(e) => setHoursPerWeek(e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-[#111827]/15 px-3 font-mono-num text-base sm:text-sm" />
            </label>
            <label className="text-xs font-semibold text-[#334155]">
              Weeks / Year
              <input type="number" min="1" max="52" value={weeksPerYear} onChange={(e) => setWeeksPerYear(e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-[#111827]/15 px-3 font-mono-num text-base sm:text-sm" />
            </label>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-[#111827] p-5 text-white">
              <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">Annual Gross Salary</div>
              <div className="font-mono-num mt-1 text-4xl font-bold">{fmtMoney(annualGross, country)}</div>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Est. Annual Take-Home</div>
              <div className="font-mono-num mt-1 text-4xl font-bold text-emerald-700">{fmtMoney(res.netAnnual, country)}</div>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#111827]/10 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[10px] uppercase text-[#64748b]">
                <tr><th className="px-4 py-3">Pay Cycle</th><th className="px-4 py-3">Gross</th><th className="px-4 py-3 text-right">Est. Net</th></tr>
              </thead>
              <tbody className="divide-y divide-[#111827]/8 font-mono-num">
                {[
                  ['Yearly', annualGross, res.netAnnual],
                  ['Monthly', annualGross / 12, res.netMonthly],
                  ['Biweekly', annualGross / 26, res.netBiweekly],
                  ['Weekly', annualGross / 52, res.netWeekly],
                ].map(([label, g, n]) => (
                  <tr key={label}>
                    <td className="px-4 py-2.5 font-sans font-semibold text-[#111827]">{label}</td>
                    <td className="px-4 py-2.5">{fmtMoney(g, country)}</td>
                    <td className="px-4 py-2.5 text-right font-bold text-emerald-700">{fmtMoney(n, country)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
