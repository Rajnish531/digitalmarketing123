import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeGmbChecklist,
  buildWhatsAppLink,
  calculateAdsBudgetPlan,
  calculateMarketingRoi,
  generateKeywordIdeas,
} from './growthCalculators.ts';

test('calculateMarketingRoi returns accurate transparent formulas', () => {
  const result = calculateMarketingRoi({
    marketingSpend: 50000,
    leads: 100,
    conversionRatePercent: 20,
    averageSaleValue: 10000,
    grossMarginPercent: 50,
  });

  assert.equal(result.costPerLead, 500);
  assert.equal(result.estimatedCustomers, 20);
  assert.equal(result.estimatedRevenue, 200000);
  assert.equal(result.estimatedGrossProfit, 100000);
  assert.equal(result.netProfitAfterMarketing, 50000);
  assert.equal(result.revenueRoiPercent, 300);
  assert.equal(result.profitRoiPercent, 100);
  assert.equal(result.roas, 4);
  assert.equal(result.breakEvenCustomers, 10);
});

test('calculateMarketingRoi handles zero spend and zero leads safely', () => {
  const zero = calculateMarketingRoi({
    marketingSpend: 0,
    leads: 0,
    conversionRatePercent: 10,
    averageSaleValue: 5000,
  });
  assert.equal(zero.costPerLead, 0);
  assert.equal(zero.revenueRoiPercent, 0);
  assert.equal(zero.roas, 0);
});

test('calculateAdsBudgetPlan sums splits cleanly to 100%', () => {
  const plan = calculateAdsBudgetPlan({
    budget: 30000,
    currency: 'INR',
    objective: 'leads',
    businessType: 'Dental Clinic',
    location: 'Delhi',
    assumedCpc: 15,
    assumedLandingCvrPercent: 6,
    assumedCloseRatePercent: 20,
  });
  const totalShare = plan.split.reduce((s, r) => s + r.sharePercent, 0);
  assert.equal(totalShare, 100);
  assert.equal(plan.split[0].amount, 18000);
  assert.ok(plan.scenario.estimatedClicksLow > 0);
});

test('buildWhatsAppLink sanitizes numbers and encodes messages', () => {
  const ok = buildWhatsAppLink('+91 98765-43210', 'Hello GI Digital!');
  assert.equal(ok.isValid, true);
  assert.equal(ok.url, 'https://wa.me/919876543210?text=Hello%20GI%20Digital!');

  const bad = buildWhatsAppLink('1234', 'Hi');
  assert.equal(bad.isValid, false);
  assert.equal(bad.url, null);
});

test('analyzeGmbChecklist produces honest non-Google score label and flags unverified link', () => {
  const res = analyzeGmbChecklist({
    businessName: 'Sunrise Dental',
    profileUrl: 'https://maps.google.com/?q=Sunrise',
    city: 'Jaipur',
    category: 'Dental Clinic',
    openingHours: true,
    descriptionLength: 'complete',
    photoCountRange: '15+',
    hasServicesList: true,
    respondsToReviews: 'consistently',
    hasLocalLandingPage: true,
  });
  assert.ok(res.checklistScore > 50 && res.checklistScore <= 100);
  assert.match(res.scoreLabel, /Checklist Score/i);
  const urlItem = res.items.find((i) => i.id === 'gmb_profile_url');
  assert.equal(urlItem?.status, 'not_verified');
});

test('generateKeywordIdeas produces categorized ideas without fake volumes', () => {
  const groups = generateKeywordIdeas('SEO Agency', 'Mumbai', 'Clinics');
  assert.equal(groups.length, 4);
  assert.ok(groups[0].ideas.some((i) => i.includes('mumbai')));
});
