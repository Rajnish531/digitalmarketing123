/**
 * Pure, deterministic Growth Lab calculation and audit helpers.
 * Zero fake platform data, zero fabricated rankings/search volumes/estimates.
 */

export interface ChecklistItemResult {
  id: string;
  label: string;
  status: 'pass' | 'warning' | 'missing' | 'not_verified';
  source: 'customer_provided' | 'publicly_checked' | 'not_verified' | 'manual_review';
  detail: string;
  recommendation: string;
}

export interface GmbAuditInput {
  businessName: string;
  profileUrl?: string;
  city: string;
  category: string;
  website?: string;
  phone?: string;
  openingHours?: boolean;
  descriptionLength?: 'none' | 'short' | 'complete';
  photoCountRange?: '0' | '1-5' | '6-15' | '15+';
  hasServicesList?: boolean;
  reviewCount?: number | null;
  averageRating?: number | null;
  respondsToReviews?: 'never' | 'sometimes' | 'consistently';
  postsRegularly?: boolean;
  hasLocalLandingPage?: boolean;
}

export interface GmbAuditOutput {
  checklistScore: number;
  scoreLabel: string;
  mode: 'manual_checklist';
  items: ChecklistItemResult[];
  summary: {
    passed: number;
    needsAttention: number;
    notVerified: number;
  };
  localKeywordOpportunities: string[];
  limitations: string[];
}

export function analyzeGmbChecklist(input: GmbAuditInput): GmbAuditOutput {
  const items: ChecklistItemResult[] = [];
  const hasUrl = Boolean(input.profileUrl && input.profileUrl.trim().length > 5);

  items.push({
    id: 'gmb_name',
    label: 'Business Name & Location Context',
    status: input.businessName.trim() && input.city.trim() ? 'pass' : 'missing',
    source: 'customer_provided',
    detail:
      input.businessName.trim() && input.city.trim()
        ? `Supplied: "${input.businessName.trim()}" in ${input.city.trim()}.`
        : 'Business name or city is incomplete.',
    recommendation:
      'Use your exact real-world business name without keyword stuffing. Confirm consistency across website footer and directories.',
  });

  items.push({
    id: 'gmb_category',
    label: 'Primary Business Category',
    status: input.category.trim().length >= 3 ? 'pass' : 'missing',
    source: 'customer_provided',
    detail: input.category.trim()
      ? `Category provided: ${input.category.trim()}.`
      : 'No primary category provided.',
    recommendation:
      'Match your primary category to your highest-value service and add relevant secondary categories only where genuinely offered.',
  });

  items.push({
    id: 'gmb_profile_url',
    label: 'Public Profile Link',
    status: hasUrl ? 'not_verified' : 'missing',
    source: hasUrl ? 'manual_review' : 'customer_provided',
    detail: hasUrl
      ? 'Link supplied. Live Google Maps scraping is intentionally disabled — manual review required.'
      : 'No Google Business Profile / Maps URL supplied.',
    recommendation:
      'Verify your profile pin placement, short link, and public visibility directly inside Google Business Profile.',
  });

  items.push({
    id: 'gmb_website_phone',
    label: 'Website & Phone Visibility',
    status:
      input.website?.trim() && input.phone?.trim()
        ? 'pass'
        : input.website?.trim() || input.phone?.trim()
          ? 'warning'
          : 'missing',
    source: 'customer_provided',
    detail:
      input.website?.trim() && input.phone?.trim()
        ? 'Both website URL and phone number were supplied.'
        : 'Missing website URL or direct phone number.',
    recommendation:
      'Ensure your primary phone number uses the exact local/mobile format customers dial and links to a mobile-friendly landing page.',
  });

  items.push({
    id: 'gmb_hours',
    label: 'Opening Hours & Holiday Updates',
    status: input.openingHours ? 'pass' : 'missing',
    source: 'customer_provided',
    detail: input.openingHours
      ? 'Customer reports opening hours are filled in.'
      : 'Opening hours not confirmed as complete.',
    recommendation:
      'Set regular hours and proactively configure special/holiday hours to avoid missed calls or negative trust signals.',
  });

  const descStatus =
    input.descriptionLength === 'complete'
      ? 'pass'
      : input.descriptionLength === 'short'
        ? 'warning'
        : 'missing';
  items.push({
    id: 'gmb_description',
    label: 'Business Description Completeness',
    status: descStatus,
    source: 'customer_provided',
    detail:
      descStatus === 'pass'
        ? 'Customer indicates a full, service-focused description is published.'
        : descStatus === 'warning'
          ? 'Description appears brief and can better clarify services and service areas.'
          : 'Description missing or unconfirmed.',
    recommendation:
      'Write a clear 500–750 character overview explaining what you do, who you serve, your city/service area, and how customers enquire.',
  });

  const photoRange = input.photoCountRange ?? '0';
  items.push({
    id: 'gmb_photos',
    label: 'Authentic Photos Checklist',
    status: photoRange === '15+' ? 'pass' : photoRange === '6-15' ? 'warning' : 'missing',
    source: 'customer_provided',
    detail: `Customer-reported photo range: ${photoRange} photos.`,
    recommendation:
      'Upload genuine exterior, interior, team, work-in-progress, and product/service photos. Refresh quarterly rather than using stock graphics.',
  });

  items.push({
    id: 'gmb_services',
    label: 'Services / Products Catalog',
    status: input.hasServicesList ? 'pass' : 'warning',
    source: 'customer_provided',
    detail: input.hasServicesList
      ? 'Customer indicates services/products are listed.'
      : 'Services or products list not yet configured.',
    recommendation:
      'Add individual service entries with plain-language descriptions so local customers understand your scope quickly.',
  });

  const hasReviewData =
    typeof input.reviewCount === 'number' && !Number.isNaN(input.reviewCount) && input.reviewCount >= 0;
  items.push({
    id: 'gmb_reviews',
    label: 'Public Review Volume & Rating (Supplied)',
    status: !hasReviewData
      ? 'not_verified'
      : (input.reviewCount ?? 0) >= 20 && (input.averageRating ?? 0) >= 4.2
        ? 'pass'
        : 'warning',
    source: hasReviewData ? 'customer_provided' : 'not_verified',
    detail: hasReviewData
      ? `Customer provided: ${input.reviewCount} reviews${input.averageRating ? ` at ${input.averageRating.toFixed(1)}/5` : ''}. Not independently scraped.`
      : 'Review volume/rating not provided and not verified by live lookup.',
    recommendation:
      'Build an ethical post-service review request message for genuine customers. Never purchase or fabricate reviews.',
  });

  items.push({
    id: 'gmb_review_plan',
    label: 'Review Response Discipline',
    status:
      input.respondsToReviews === 'consistently'
        ? 'pass'
        : input.respondsToReviews === 'sometimes'
          ? 'warning'
          : 'missing',
    source: 'customer_provided',
    detail: `Customer-reported response habit: ${input.respondsToReviews ?? 'never'}.`,
    recommendation:
      'Reply professionally to every review within 48 hours, thanking positive reviewers and resolving critical feedback calmly.',
  });

  items.push({
    id: 'gmb_local_page',
    label: 'Dedicated Local Landing Page',
    status: input.hasLocalLandingPage ? 'pass' : 'warning',
    source: 'customer_provided',
    detail: input.hasLocalLandingPage
      ? 'Customer indicates a local service/city page exists.'
      : 'No dedicated local landing page confirmed.',
    recommendation:
      'Publish a useful page matching your primary city, address/service area, key services, FAQs, and WhatsApp/call CTA.',
  });

  // Compute transparent checklist score strictly from verifiable checklist answers
  const scoreMap = { pass: 1, warning: 0.55, missing: 0, not_verified: 0.25 };
  const totalPoints = items.reduce((acc, item) => acc + scoreMap[item.status], 0);
  const checklistScore = Math.round((totalPoints / items.length) * 100);

  const city = input.city.trim() || 'your city';
  const cat = input.category.trim() || 'your service';
  const localKeywordOpportunities = [
    `${cat} in ${city}`,
    `best ${cat} near me ${city}`,
    `${cat} consultation ${city}`,
    `affordable ${cat} ${city}`,
    `${cat} reviews ${city}`,
  ];

  return {
    checklistScore,
    scoreLabel: 'GI DIGITAL Checklist Score (Not Google’s score or ranking prediction)',
    mode: 'manual_checklist',
    items,
    summary: {
      passed: items.filter((i) => i.status === 'pass').length,
      needsAttention: items.filter((i) => i.status === 'warning' || i.status === 'missing').length,
      notVerified: items.filter((i) => i.status === 'not_verified').length,
    },
    localKeywordOpportunities,
    limitations: [
      'Google Maps / Google Business Profile scraping is intentionally not performed.',
      'Private Google Business Profile Insights (calls, direction requests, search impressions) cannot be accessed without owner authorization.',
      'Checklist completeness score reflects only the answers supplied above and does not predict Google rankings.',
    ],
  };
}

export interface SocialAuditInput {
  profileUrls: string;
  businessType: string;
  city: string;
  goal: string;
  bioClear: boolean;
  hasContactCta: boolean;
  consistentBranding: boolean;
  contentMixBalanced: boolean;
  postingCadence: 'inactive' | 'irregular' | '1-2_week' | '3+_week';
  suppliedFollowers?: number | null;
  suppliedAvgEngagement?: string;
}

export interface SocialAuditOutput {
  checklistScore: number;
  scoreLabel: string;
  items: ChecklistItemResult[];
  contentOpportunities: string[];
  limitations: string[];
}

export function analyzeSocialAudit(input: SocialAuditInput): SocialAuditOutput {
  const items: ChecklistItemResult[] = [
    {
      id: 'social_bio',
      label: 'Bio & Positioning Clarity',
      status: input.bioClear ? 'pass' : 'missing',
      source: 'customer_provided',
      detail: input.bioClear
        ? 'Bio clearly communicates service, audience, and location.'
        : 'Bio needs sharper who/what/where clarity.',
      recommendation: 'Lead line 1 with the exact outcome you offer, line 2 with your city/market, line 3 with a single clear next step.',
    },
    {
      id: 'social_cta',
      label: 'Contact & Link-in-Bio CTA',
      status: input.hasContactCta ? 'pass' : 'missing',
      source: 'customer_provided',
      detail: input.hasContactCta
        ? 'Direct contact button or enquiry link is set.'
        : 'Missing friction-free contact or WhatsApp/booking link.',
      recommendation: 'Add a direct WhatsApp click-to-chat or single landing page link with UTM tags so enquiries are traceable.',
    },
    {
      id: 'social_branding',
      label: 'Visual & Messaging Consistency',
      status: input.consistentBranding ? 'pass' : 'warning',
      source: 'customer_provided',
      detail: input.consistentBranding
        ? 'Brand colors, typography, and tone stay consistent across posts.'
        : 'Visual identity or tone varies noticeably between posts.',
      recommendation: 'Standardize 2–3 cover templates using your brand palette so visitors recognize your work at a glance.',
    },
    {
      id: 'social_mix',
      label: 'Balanced Content Pillars',
      status: input.contentMixBalanced ? 'pass' : 'warning',
      source: 'customer_provided',
      detail: input.contentMixBalanced
        ? 'Mix covers educational, trust-building, and offer content.'
        : 'Content leans too heavily on one format (e.g., pure promotional flyers).',
      recommendation: 'Balance weekly output across practical how-tos, behind-the-scenes process, FAQ answers, and direct service invitations.',
    },
    {
      id: 'social_cadence',
      label: 'Posting Consistency',
      status:
        input.postingCadence === '3+_week'
          ? 'pass'
          : input.postingCadence === '1-2_week'
            ? 'warning'
            : 'missing',
      source: 'customer_provided',
      detail: `Customer-reported schedule: ${input.postingCadence.replace('_', ' ')}.`,
      recommendation: 'Commit to a sustainable minimum (e.g., 2–3 strong posts weekly) rather than erratic bursts followed by silence.',
    },
    {
      id: 'social_metrics',
      label: 'Account Metrics Verification',
      status:
        typeof input.suppliedFollowers === 'number' || input.suppliedAvgEngagement?.trim()
          ? 'not_verified'
          : 'not_verified',
      source:
        typeof input.suppliedFollowers === 'number' || input.suppliedAvgEngagement?.trim()
          ? 'customer_provided'
          : 'not_verified',
      detail:
        typeof input.suppliedFollowers === 'number'
          ? `Supplied audience count: ${input.suppliedFollowers}. Not scraped or verified.`
          : 'Private reach, engagement, and follower insights are not scraped or fabricated.',
      recommendation: 'Share screenshots or exported platform insights during a manual review for accurate performance recommendations.',
    },
  ];

  const weights = { pass: 1, warning: 0.55, missing: 0, not_verified: 0.4 };
  const total = items.reduce((s, i) => s + weights[i.status], 0);
  const checklistScore = Math.round((total / items.length) * 100);
  const biz = input.businessType.trim() || 'your business';
  const loc = input.city.trim() || 'your market';

  return {
    checklistScore,
    scoreLabel: 'GI DIGITAL Profile Readiness Score (Checklist based on supplied details)',
    items,
    contentOpportunities: [
      `3 common mistakes buyers make before choosing ${biz}`,
      `Step-by-step walkthrough of how your team serves clients in ${loc}`,
      `Short FAQ post answering pricing, timeline, or trust objections`,
      `Before/after process checklist (only with real client permission)`,
      `Direct WhatsApp enquiry invite for a quick preliminary assessment`,
    ],
    limitations: [
      'Private social media account analytics are never scraped or guessed.',
      'Reach, engagement, and follower growth figures are only shown if supplied by you.',
    ],
  };
}

export interface AdsBudgetInput {
  budget: number;
  currency: 'INR' | 'USD';
  objective: 'leads' | 'whatsapp' | 'traffic' | 'sales';
  businessType: string;
  location: string;
  assumedCpc: number;
  assumedLandingCvrPercent: number;
  assumedCloseRatePercent: number;
}

export interface AdsBudgetOutput {
  budget: number;
  currency: 'INR' | 'USD';
  split: Array<{ label: string; sharePercent: number; amount: number; purpose: string }>;
  scenario: {
    estimatedClicksLow: number;
    estimatedClicksHigh: number;
    estimatedLeadsLow: number;
    estimatedLeadsHigh: number;
    estimatedCustomersLow: number;
    estimatedCustomersHigh: number;
    effectiveCplMid: number;
  };
  checklist: string[];
  disclaimer: string;
}

export function calculateAdsBudgetPlan(input: AdsBudgetInput): AdsBudgetOutput {
  const safeBudget = Math.max(0, Number.isFinite(input.budget) ? input.budget : 0);
  const safeCpc = Math.max(0.5, Number.isFinite(input.assumedCpc) ? input.assumedCpc : 10);
  const safeCvr = Math.min(100, Math.max(0.1, Number.isFinite(input.assumedLandingCvrPercent) ? input.assumedLandingCvrPercent : 5));
  const safeClose = Math.min(100, Math.max(0.1, Number.isFinite(input.assumedCloseRatePercent) ? input.assumedCloseRatePercent : 15));

  const ratios =
    input.objective === 'sales'
      ? [
          { label: 'Core Prospecting Campaigns', sharePercent: 55, purpose: 'Reach qualified new audiences aligned with your offer.' },
          { label: 'Warm Retargeting', sharePercent: 25, purpose: 'Re-engage website visitors, cart/page viewers, and video engagers.' },
          { label: 'Creative & Audience Testing', sharePercent: 20, purpose: 'Test fresh hooks, offers, and ad formats methodically.' },
        ]
      : input.objective === 'whatsapp'
        ? [
            { label: 'Click-to-WhatsApp Prospecting', sharePercent: 60, purpose: 'Open high-intent enquiries directly in chat.' },
            { label: 'Creative Message Testing', sharePercent: 25, purpose: 'Compare direct offer, FAQ, and proof-led hooks.' },
            { label: 'Retargeting / Follow-up', sharePercent: 15, purpose: 'Reconnect with recent engagers and page visitors.' },
          ]
        : [
            { label: 'Prospecting Lead Campaigns', sharePercent: 60, purpose: 'Acquire new enquiries from target city and buyer segments.' },
            { label: 'Creative & Hook Testing', sharePercent: 20, purpose: 'Identify ads that attract qualified leads rather than cheap clicks.' },
            { label: 'Retargeting', sharePercent: 20, purpose: 'Recover visitors who viewed your landing page without enquiring.' },
          ];

  const split = ratios.map((r) => ({
    ...r,
    amount: Math.round((safeBudget * r.sharePercent) / 100),
  }));

  const midClicks = safeBudget / safeCpc;
  const estimatedClicksLow = Math.max(0, Math.round(midClicks * 0.8));
  const estimatedClicksHigh = Math.max(0, Math.round(midClicks * 1.2));

  const midLeads = midClicks * (safeCvr / 100);
  const estimatedLeadsLow = Math.max(0, Math.round(midLeads * 0.75));
  const estimatedLeadsHigh = Math.max(0, Math.round(midLeads * 1.25));

  const estimatedCustomersLow = Math.max(0, Math.round(estimatedLeadsLow * (safeClose / 100)));
  const estimatedCustomersHigh = Math.max(0, Math.round(estimatedLeadsHigh * (safeClose / 100)));

  const effectiveCplMid = midLeads > 0 ? Math.round((safeBudget / midLeads) * 100) / 100 : 0;

  return {
    budget: safeBudget,
    currency: input.currency,
    split,
    scenario: {
      estimatedClicksLow,
      estimatedClicksHigh,
      estimatedLeadsLow,
      estimatedLeadsHigh,
      estimatedCustomersLow,
      estimatedCustomersHigh,
      effectiveCplMid,
    },
    checklist: [
      'Confirm Meta Pixel / Conversion API or lead tracking fires cleanly before launch.',
      'Route paid traffic to a dedicated mobile-first offer page or structured WhatsApp flow.',
      'Prepare at least 3 distinct creative angles (problem, process, and FAQ/trust).',
      'Set up UTM parameters on every destination link for CRM source attribution.',
      'Define lead follow-up owner and target response time (< 15 minutes during business hours).',
    ],
    disclaimer:
      'Illustrative planning scenario computed solely from your editable CPC, conversion rate, and close rate assumptions. These are NOT Meta estimates or guaranteed campaign outcomes.',
  };
}

export type WhatsAppTemplateType =
  | 'welcome'
  | 'enquiry_reply'
  | 'offer'
  | 'appointment_reminder'
  | 'follow_up';

export const WHATSAPP_TEMPLATES: Record<
  WhatsAppTemplateType,
  { label: string; body: string }
> = {
  welcome: {
    label: 'Welcome Greeting',
    body: 'Hello! Thank you for contacting {{business}}. How can our team assist you today? Reply with your requirement and city so we can guide you quickly.',
  },
  enquiry_reply: {
    label: 'Enquiry Reply',
    body: 'Hi {{name}}, thanks for your enquiry with {{business}} regarding {{service}}. Could you share your website or preferred call time so we can prepare helpful next steps?',
  },
  offer: {
    label: 'Consent-Based Offer',
    body: 'Hello {{name}}, as requested, here are the details for {{business}} — {{service}}. Reply YES if you would like a written scope or STOP anytime to opt out of updates.',
  },
  appointment_reminder: {
    label: 'Appointment Reminder',
    body: 'Hi {{name}}, this is a friendly reminder for your consultation with {{business}} on {{service}}. Please reply to confirm or let us know if you need to reschedule.',
  },
  follow_up: {
    label: 'Polite Follow-Up',
    body: 'Hello {{name}}, just checking in on your earlier enquiry with {{business}} for {{service}}. Happy to answer any questions or share a revised checklist whenever you are ready.',
  },
};

export function sanitizeWhatsAppPhone(raw: string): string {
  return (raw ?? '').replace(/\D+/g, '').slice(0, 15);
}

export function buildWhatsAppLink(phone: string, message: string): {
  cleanPhone: string;
  isValid: boolean;
  url: string | null;
  error?: string;
} {
  const cleanPhone = sanitizeWhatsAppPhone(phone);
  if (cleanPhone.length < 8 || cleanPhone.length > 15) {
    return {
      cleanPhone,
      isValid: false,
      url: null,
      error: 'Enter a valid WhatsApp number with country code (8–15 digits, e.g. 919876543210).',
    };
  }
  const encoded = encodeURIComponent(message.trim());
  return {
    cleanPhone,
    isValid: true,
    url: `https://wa.me/${cleanPhone}${encoded ? `?text=${encoded}` : ''}`,
  };
}

export interface KeywordIdeaGroup {
  group: string;
  ideas: string[];
}

export function generateKeywordIdeas(
  seedKeyword: string,
  location: string,
  category: string,
): KeywordIdeaGroup[] {
  const seed = seedKeyword.trim().toLowerCase();
  if (!seed) return [];
  const loc = location.trim().toLowerCase();
  const cat = category.trim().toLowerCase();

  const localIdeas = loc
    ? [
        `${seed} in ${loc}`,
        `best ${seed} in ${loc}`,
        `${seed} near ${loc}`,
        `affordable ${seed} ${loc}`,
        `${seed} agency ${loc}`,
        `${seed} consultant ${loc}`,
      ]
    : [`${seed} near me`, `local ${seed} services`, `best ${seed} provider`];

  const commercialIdeas = [
    `${seed} services`,
    `${seed} pricing`,
    `${seed} packages`,
    `${seed} quote`,
    `${seed} for small business`,
    cat ? `${seed} for ${cat}` : `${seed} specialist`,
  ];

  const informationalIdeas = [
    `how ${seed} works`,
    `${seed} checklist`,
    `how to choose ${seed}`,
    `${seed} mistakes to avoid`,
    `${seed} vs alternatives`,
    `${seed} ROI guide`,
  ];

  const questionIdeas = [
    `what is included in ${seed}`,
    `how much does ${seed} cost${loc ? ` in ${loc}` : ''}`,
    `how long does ${seed} take to show results`,
    `is ${seed} worth it for ${cat || 'my business'}`,
  ];

  return [
    { group: 'Local & High-Intent', ideas: localIdeas },
    { group: 'Commercial & Service Terms', ideas: commercialIdeas },
    { group: 'Educational & Guide Topics', ideas: informationalIdeas },
    { group: 'Buyer Questions (FAQ / Blog)', ideas: questionIdeas },
  ];
}

export interface RoiCalculatorInput {
  marketingSpend: number;
  leads: number;
  conversionRatePercent: number;
  averageSaleValue: number;
  grossMarginPercent?: number;
}

export interface RoiCalculatorOutput {
  costPerLead: number;
  estimatedCustomers: number;
  estimatedRevenue: number;
  estimatedGrossProfit: number;
  netProfitAfterMarketing: number;
  revenueRoiPercent: number;
  profitRoiPercent: number;
  breakEvenCustomers: number;
  roas: number;
}

export function calculateMarketingRoi(input: RoiCalculatorInput): RoiCalculatorOutput {
  const spend = Math.max(0, Number.isFinite(input.marketingSpend) ? input.marketingSpend : 0);
  const leads = Math.max(0, Number.isFinite(input.leads) ? input.leads : 0);
  const cvr = Math.min(100, Math.max(0, Number.isFinite(input.conversionRatePercent) ? input.conversionRatePercent : 0));
  const avgSale = Math.max(0, Number.isFinite(input.averageSaleValue) ? input.averageSaleValue : 0);
  const margin =
    input.grossMarginPercent !== undefined && Number.isFinite(input.grossMarginPercent)
      ? Math.min(100, Math.max(0, input.grossMarginPercent))
      : 100;

  const costPerLead = leads > 0 ? spend / leads : 0;
  const estimatedCustomers = leads * (cvr / 100);
  const estimatedRevenue = estimatedCustomers * avgSale;
  const estimatedGrossProfit = estimatedRevenue * (margin / 100);
  const netProfitAfterMarketing = estimatedGrossProfit - spend;
  const revenueRoiPercent = spend > 0 ? ((estimatedRevenue - spend) / spend) * 100 : 0;
  const profitRoiPercent = spend > 0 ? (netProfitAfterMarketing / spend) * 100 : 0;
  const contributionPerCustomer = avgSale * (margin / 100);
  const breakEvenCustomers = contributionPerCustomer > 0 ? spend / contributionPerCustomer : 0;
  const roas = spend > 0 ? estimatedRevenue / spend : 0;

  const round2 = (n: number) => Math.round(n * 100) / 100;

  return {
    costPerLead: round2(costPerLead),
    estimatedCustomers: round2(estimatedCustomers),
    estimatedRevenue: round2(estimatedRevenue),
    estimatedGrossProfit: round2(estimatedGrossProfit),
    netProfitAfterMarketing: round2(netProfitAfterMarketing),
    revenueRoiPercent: round2(revenueRoiPercent),
    profitRoiPercent: round2(profitRoiPercent),
    breakEvenCustomers: round2(breakEvenCustomers),
    roas: round2(roas),
  };
}
