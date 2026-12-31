import test from 'node:test';
import assert from 'node:assert/strict';
import { calcTakeHome } from '../src/lib/tax.js';

test('US single $95k in Texas computes reasonable net pay and 22% marginal', () => {
  const r = calcTakeHome({ country: 'us', grossAnnual: 95000, regionId: 'tx' });
  assert.equal(r.regionalTax, 0);
  assert.equal(r.marginalRatePct, 22);
  assert.ok(r.netAnnual > 70000 && r.netAnnual < 78000, `Unexpected net: ${r.netAnnual}`);
  assert.ok(Math.abs(r.netAnnual + r.totalTaxes - r.gross) < 0.01);
});

test('US 401(k) pre-tax reduces income tax', () => {
  const base = calcTakeHome({ country: 'us', grossAnnual: 110000, regionId: 'ca', pretaxAnnual: 0 });
  const with401k = calcTakeHome({ country: 'us', grossAnnual: 110000, regionId: 'ca', pretaxAnnual: 15000 });
  assert.ok(with401k.totalTaxes < base.totalTaxes);
  assert.ok(base.totalTaxes - with401k.totalTaxes > 3500);
});

test('UK £52k England computes NI + income tax cleanly', () => {
  const r = calcTakeHome({ country: 'uk', grossAnnual: 52000, regionId: 'eng' });
  assert.equal(r.marginalRatePct, 40);
  assert.ok(r.netAnnual > 38000 && r.netAnnual < 42000, `Unexpected UK net: ${r.netAnnual}`);
});

test('Australia A$105k Stage 3 brackets compute accurately', () => {
  const r = calcTakeHome({ country: 'australia', grossAnnual: 105000 });
  assert.equal(r.marginalRatePct, 30);
  assert.ok(r.payrollTax === 2100);
  assert.ok(r.netAnnual > 78000 && r.netAnnual < 84000, `Unexpected AU net: ${r.netAnnual}`);
});
