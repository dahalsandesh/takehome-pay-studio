// 2025/2026 published headline income-tax & payroll estimates for Tier-1 markets.
// Clearly labeled as planning estimates; not formal tax advice.

export const COUNTRIES = {
  us: {
    code: 'us',
    label: 'United States',
    currency: 'USD',
    symbol: '$',
    defaultGross: 95000,
    pretaxLabel: 'Pre-tax 401(k) / HSA',
    payrollLabel: 'FICA (SS + Medicare)',
    regions: [
      { id: 'tx', label: 'Texas / Florida / Washington (0%)', rate: 0 },
      { id: 'co', label: 'Colorado (4.4%)', rate: 4.4 },
      { id: 'il', label: 'Illinois (4.95%)', rate: 4.95 },
      { id: 'ma', label: 'Massachusetts (5.0%)', rate: 5.0 },
      { id: 'va', label: 'Virginia (est. 5.2%)', rate: 5.2 },
      { id: 'ny', label: 'New York (est. 6.2%)', rate: 6.2 },
      { id: 'nj', label: 'New Jersey (est. 6.4%)', rate: 6.4 },
      { id: 'ca', label: 'California (est. 7.8%)', rate: 7.8 },
    ],
  },
  uk: {
    code: 'uk',
    label: 'United Kingdom',
    currency: 'GBP',
    symbol: '£',
    defaultGross: 52000,
    pretaxLabel: 'Pension (Salary Sacrifice)',
    payrollLabel: 'National Insurance',
    regions: [
      { id: 'eng', label: 'England, Wales & NI', rate: 0 },
      { id: 'sct', label: 'Scotland', rate: 0 },
    ],
  },
  canada: {
    code: 'canada',
    label: 'Canada',
    currency: 'CAD',
    symbol: 'CA$',
    defaultGross: 88000,
    pretaxLabel: 'RRSP Contribution',
    payrollLabel: 'CPP + EI',
    regions: [
      { id: 'on', label: 'Ontario (est. 8.6%)', rate: 8.6 },
      { id: 'bc', label: 'British Columbia (est. 7.2%)', rate: 7.2 },
      { id: 'ab', label: 'Alberta (est. 10.0%)', rate: 10.0 },
      { id: 'qc', label: 'Quebec (est. 14.5%)', rate: 14.5 },
    ],
  },
  australia: {
    code: 'australia',
    label: 'Australia',
    currency: 'AUD',
    symbol: 'A$',
    defaultGross: 105000,
    pretaxLabel: 'Salary Sacrifice Super',
    payrollLabel: 'Medicare Levy (2%)',
    regions: [{ id: 'au', label: 'All States (Federal + 2% Medicare)', rate: 2 }],
  },
};

export function fmtMoney(val, country = 'us', decimals = 0) {
  const sym = COUNTRIES[country]?.symbol || '$';
  return `${sym}${(Number(val) || 0).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

function applyBrackets(taxable, brackets) {
  let prev = 0;
  let total = 0;
  let marginal = brackets[0]?.rate || 0;
  const rows = [];

  for (const b of brackets) {
    const cap = b.upTo === null ? Infinity : b.upTo;
    const width = Math.max(0, Math.min(taxable, cap) - prev);
    const tax = width * b.rate;
    if (width > 0) {
      total += tax;
      marginal = b.rate;
    }
    rows.push({
      label: b.upTo === null ? `${prev.toLocaleString()}+` : `${prev.toLocaleString()} – ${b.upTo.toLocaleString()}`,
      ratePct: Math.round(b.rate * 1000) / 10,
      taxableInBand: width,
      taxInBand: tax,
      active: width > 0,
    });
    prev = cap;
    if (cap === Infinity) break;
  }
  return { total, marginal, rows };
}

export function calcTakeHome({
  country = 'us',
  grossAnnual = 95000,
  pretaxAnnual = 0,
  regionId,
  filing = 'single', // US only: single | married
  customRegionRate,
}) {
  const gross = Math.max(0, Number(grossAnnual) || 0);
  const pretax = Math.max(0, Math.min(gross, Number(pretaxAnnual) || 0));
  const c = COUNTRIES[country] || COUNTRIES.us;
  const region = c.regions.find((r) => r.id === regionId) || c.regions[0];
  const regRatePct = customRegionRate !== undefined && customRegionRate !== '' ? Math.max(0, Math.min(25, Number(customRegionRate) || 0)) : region.rate;

  let incomeTax = 0;
  let payrollTax = 0;
  let regionalTax = 0;
  let marginalRate = 0;
  let deductionUsed = 0;
  let brackets = [];

  if (country === 'us') {
    deductionUsed = filing === 'married' ? 30000 : 15000;
    const taxable = Math.max(0, gross - pretax - deductionUsed);
    const usBrackets =
      filing === 'married'
        ? [
            { upTo: 23850, rate: 0.1 },
            { upTo: 96950, rate: 0.12 },
            { upTo: 206700, rate: 0.22 },
            { upTo: 394600, rate: 0.24 },
            { upTo: 501050, rate: 0.32 },
            { upTo: 751600, rate: 0.35 },
            { upTo: null, rate: 0.37 },
          ]
        : [
            { upTo: 11925, rate: 0.1 },
            { upTo: 48475, rate: 0.12 },
            { upTo: 103350, rate: 0.22 },
            { upTo: 197300, rate: 0.24 },
            { upTo: 250525, rate: 0.32 },
            { upTo: 626350, rate: 0.35 },
            { upTo: null, rate: 0.37 },
          ];
    const r = applyBrackets(taxable, usBrackets);
    incomeTax = r.total;
    marginalRate = r.marginal;
    brackets = r.rows;

    const ssWages = Math.min(gross, 176100);
    const ss = ssWages * 0.062;
    const medThreshold = filing === 'married' ? 250000 : 200000;
    const med = gross * 0.0145 + Math.max(0, gross - medThreshold) * 0.009;
    payrollTax = ss + med;
    regionalTax = Math.max(0, gross - pretax) * (regRatePct / 100);
  } else if (country === 'uk') {
    const adj = Math.max(0, gross - pretax);
    // Personal allowance tapers £1 per £2 above £100k
    deductionUsed = adj > 100000 ? Math.max(0, 12570 - (adj - 100000) / 2) : 12570;
    const taxable = Math.max(0, adj - deductionUsed);
    const ukBrackets =
      region.id === 'sct'
        ? [
            { upTo: 2827, rate: 0.19 },
            { upTo: 14921, rate: 0.2 },
            { upTo: 31092, rate: 0.21 },
            { upTo: 62430, rate: 0.42 },
            { upTo: 112570, rate: 0.45 },
            { upTo: null, rate: 0.48 },
          ]
        : [
            { upTo: 37700, rate: 0.2 },
            { upTo: 112570, rate: 0.4 },
            { upTo: null, rate: 0.45 },
          ];
    const r = applyBrackets(taxable, ukBrackets);
    incomeTax = r.total;
    marginalRate = r.marginal;
    brackets = r.rows;

    const niBase = Math.max(0, Math.min(adj, 50270) - 12570);
    const niHigh = Math.max(0, adj - 50270);
    payrollTax = niBase * 0.08 + niHigh * 0.02;
    regionalTax = 0;
  } else if (country === 'canada') {
    const adj = Math.max(0, gross - pretax);
    deductionUsed = 16129;
    const taxable = Math.max(0, adj - deductionUsed);
    const caBrackets = [
      { upTo: 57375 - deductionUsed, rate: 0.15 },
      { upTo: 114750 - deductionUsed, rate: 0.205 },
      { upTo: 177882 - deductionUsed, rate: 0.26 },
      { upTo: 253414 - deductionUsed, rate: 0.29 },
      { upTo: null, rate: 0.33 },
    ];
    const r = applyBrackets(taxable, caBrackets);
    incomeTax = r.total;
    marginalRate = r.marginal;
    brackets = r.rows;

    const cpp = Math.min(4034, Math.max(0, gross - 3500) * 0.0595);
    const ei = Math.min(1077, gross * 0.0164);
    payrollTax = cpp + ei;
    regionalTax = Math.max(0, adj - 12000) * (regRatePct / 100);
  } else if (country === 'australia') {
    const adj = Math.max(0, gross - pretax);
    deductionUsed = 18200;
    const auBrackets = [
      { upTo: 18200, rate: 0 },
      { upTo: 45000, rate: 0.16 },
      { upTo: 135000, rate: 0.3 },
      { upTo: 190000, rate: 0.37 },
      { upTo: null, rate: 0.45 },
    ];
    const r = applyBrackets(adj, auBrackets);
    incomeTax = r.total;
    marginalRate = r.marginal;
    brackets = r.rows;
    payrollTax = adj > 27222 ? adj * 0.02 : 0;
    regionalTax = 0;
  }

  const totalTaxes = incomeTax + regionalTax + payrollTax;
  const netAnnual = Math.max(0, gross - pretax - totalTaxes);
  const effectiveTaxRate = gross > 0 ? (totalTaxes / gross) * 100 : 0;

  return {
    country,
    gross,
    pretax,
    deductionUsed,
    incomeTax,
    regionalTax,
    payrollTax,
    totalTaxes,
    netAnnual,
    netMonthly: netAnnual / 12,
    netBiweekly: netAnnual / 26,
    netWeekly: netAnnual / 52,
    netHourly: netAnnual / 2080,
    effectiveTaxRate,
    marginalRatePct: Math.round(marginalRate * 1000) / 10,
    regRatePct,
    brackets,
  };
}
