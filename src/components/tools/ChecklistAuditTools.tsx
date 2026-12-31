import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Download,
  HelpCircle,
} from 'lucide-react';
import {
  analyzeGmbChecklist,
  analyzeSocialAudit,
  type GmbAuditOutput,
  type SocialAuditOutput,
} from '../../lib/growthCalculators.ts';
import type { SeoAuditResult } from '../../lib/seoAnalyzer.ts';
import { downloadAuditReportPdf } from '../../utils/pdfExport.ts';

interface ToolCallbackProps {
  onRequestReport: (context: {
    toolType: string;
    service: string;
    url: string;
    auditReference: string | null;
  }) => void;
}

const SOURCE_LABELS = {
  customer_provided: 'Customer provided',
  publicly_checked: 'Publicly checked',
  not_verified: 'Not verified',
  manual_review: 'Manual review needed',
} as const;

async function persistAuditSnapshot(payload: {
  toolType: string;
  mode: 'manual_checklist' | 'live_audit';
  targetUrl?: string | null;
  businessName?: string | null;
  score?: number | null;
  scoreLabel?: string | null;
  inputPayload: Record<string, unknown>;
  findingsPayload: Record<string, unknown>;
  limitations: string[];
}): Promise<string | null> {
  try {
    const res = await fetch('/api/audits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.referenceCode ?? null;
  } catch {
    return null;
  }
}

export function GmbAuditTool({ onRequestReport }: ToolCallbackProps) {
  const [businessName, setBusinessName] = useState('');
  const [profileUrl, setProfileUrl] = useState('');
  const [city, setCity] = useState('');
  const [category, setCategory] = useState('');
  const [website, setWebsite] = useState('');
  const [phone, setPhone] = useState('');
  const [openingHours, setOpeningHours] = useState(true);
  const [descriptionLength, setDescriptionLength] = useState<'none' | 'short' | 'complete'>('short');
  const [photoCountRange, setPhotoCountRange] = useState<'0' | '1-5' | '6-15' | '15+'>('1-5');
  const [hasServicesList, setHasServicesList] = useState(false);
  const [reviewCount, setReviewCount] = useState('');
  const [averageRating, setAverageRating] = useState('');
  const [respondsToReviews, setRespondsToReviews] = useState<'never' | 'sometimes' | 'consistently'>('sometimes');
  const [hasLocalLandingPage, setHasLocalLandingPage] = useState(false);

  const [result, setResult] = useState<GmbAuditOutput | null>(null);
  const [auditRef, setAuditRef] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!businessName.trim() || !city.trim() || !category.trim()) {
      setError('Please enter business name, city/location, and primary category.');
      return;
    }

    const input = {
      businessName,
      profileUrl,
      city,
      category,
      website,
      phone,
      openingHours,
      descriptionLength,
      photoCountRange,
      hasServicesList,
      reviewCount: reviewCount.trim() ? Number(reviewCount) : null,
      averageRating: averageRating.trim() ? Number(averageRating) : null,
      respondsToReviews,
      hasLocalLandingPage,
    };

    const computed = analyzeGmbChecklist(input);
    setResult(computed);
    setSaving(true);
    const ref = await persistAuditSnapshot({
      toolType: 'gmb_audit',
      mode: 'manual_checklist',
      targetUrl: profileUrl.trim() || website.trim() || null,
      businessName: businessName.trim(),
      score: computed.checklistScore,
      scoreLabel: computed.scoreLabel,
      inputPayload: input,
      findingsPayload: computed as unknown as Record<string, unknown>,
      limitations: computed.limitations,
    });
    setAuditRef(ref);
    setSaving(false);
  };

  const inputCls =
    'w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#D8CCB8] rounded-sm text-[#242326] focus:outline-none focus:border-[#681F43] focus:bg-white';

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleAnalyze}
        className="bg-white border border-[#E4DAC9] rounded-sm p-6 sm:p-8 space-y-6"
      >
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-[#9F7541]">
            Guided / Manual Checklist Audit · No Google Maps Scraping
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#242326]">
            Google Business Profile (GMB) Preliminary Audit
          </h2>
          <p className="text-sm text-[#5A575E] max-w-2xl">
            Answer a few factual questions about your listing to generate an honest completeness
            checklist and local keyword opportunity list.
          </p>
        </div>

        {error && (
          <div role="alert" className="p-3.5 text-sm text-[#681F43] bg-[#F5EBF0] border border-[#681F43]/30 rounded-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label htmlFor="gmb-name" className="block text-xs font-semibold text-[#43162F] mb-1.5">
              Business Name *
            </label>
            <input
              id="gmb-name"
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="e.g. Apex Eye Clinic"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="gmb-city" className="block text-xs font-semibold text-[#43162F] mb-1.5">
              City / Location *
            </label>
            <input
              id="gmb-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Pune"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="gmb-category" className="block text-xs font-semibold text-[#43162F] mb-1.5">
              Primary Category *
            </label>
            <input
              id="gmb-category"
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. Ophthalmologist"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="gmb-url" className="block text-xs font-semibold text-[#43162F] mb-1.5">
              Google Maps / Profile URL
            </label>
            <input
              id="gmb-url"
              type="text"
              value={profileUrl}
              onChange={(e) => setProfileUrl(e.target.value)}
              placeholder="https://maps.google.com/..."
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="gmb-web" className="block text-xs font-semibold text-[#43162F] mb-1.5">
              Website URL
            </label>
            <input
              id="gmb-web"
              type="text"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://yourbusiness.com"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="gmb-phone" className="block text-xs font-semibold text-[#43162F] mb-1.5">
              Public Phone Number
            </label>
            <input
              id="gmb-phone"
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 ..."
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="gmb-desc" className="block text-xs font-semibold text-[#43162F] mb-1.5">
              Description Status
            </label>
            <select
              id="gmb-desc"
              value={descriptionLength}
              onChange={(e) => setDescriptionLength(e.target.value as 'none' | 'short' | 'complete')}
              className={inputCls}
            >
              <option value="none">Missing / empty</option>
              <option value="short">Short (under 300 chars)</option>
              <option value="complete">Complete &amp; service-focused</option>
            </select>
          </div>
          <div>
            <label htmlFor="gmb-photos" className="block text-xs font-semibold text-[#43162F] mb-1.5">
              Genuine Photos Count
            </label>
            <select
              id="gmb-photos"
              value={photoCountRange}
              onChange={(e) => setPhotoCountRange(e.target.value as '0' | '1-5' | '6-15' | '15+')}
              className={inputCls}
            >
              <option value="0">No photos</option>
              <option value="1-5">1–5 photos</option>
              <option value="6-15">6–15 photos</option>
              <option value="15+">15+ authentic photos</option>
            </select>
          </div>
          <div>
            <label htmlFor="gmb-replies" className="block text-xs font-semibold text-[#43162F] mb-1.5">
              Review Response Habit
            </label>
            <select
              id="gmb-replies"
              value={respondsToReviews}
              onChange={(e) => setRespondsToReviews(e.target.value as 'never' | 'sometimes' | 'consistently')}
              className={inputCls}
            >
              <option value="never">Rarely / never</option>
              <option value="sometimes">Occasionally</option>
              <option value="consistently">Consistently within 48h</option>
            </select>
          </div>

          <div>
            <label htmlFor="gmb-review-count" className="block text-xs font-semibold text-[#43162F] mb-1.5">
              Public Reviews Count (Optional)
            </label>
            <input
              id="gmb-review-count"
              type="number"
              min={0}
              value={reviewCount}
              onChange={(e) => setReviewCount(e.target.value)}
              placeholder="Leave blank if unknown"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="gmb-rating" className="block text-xs font-semibold text-[#43162F] mb-1.5">
              Average Rating (Optional)
            </label>
            <input
              id="gmb-rating"
              type="number"
              step="0.1"
              min={1}
              max={5}
              value={averageRating}
              onChange={(e) => setAverageRating(e.target.value)}
              placeholder="e.g. 4.4"
              className={inputCls}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-x-6 gap-y-3 pt-2 border-t border-[#E4DAC9] text-sm">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={openingHours} onChange={(e) => setOpeningHours(e.target.checked)} className="w-4 h-4 accent-[#681F43]" />
            Opening hours complete
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={hasServicesList} onChange={(e) => setHasServicesList(e.target.checked)} className="w-4 h-4 accent-[#681F43]" />
            Services/products catalog filled
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={hasLocalLandingPage} onChange={(e) => setHasLocalLandingPage(e.target.checked)} className="w-4 h-4 accent-[#681F43]" />
            Dedicated local city landing page exists
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#FAF6F0] bg-[#681F43] hover:bg-[#43162F] rounded-sm transition-colors"
        >
          {saving ? 'Generating Checklist…' : 'Generate GMB Checklist Report'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      {result && (
        <div className="bg-white border border-[#E4DAC9] rounded-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E4DAC9]">
            <div className="space-y-1">
              <div className="text-xs font-mono-tabular text-[#9F7541]">
                {auditRef ? `Ref ${auditRef} · ` : ''}Manual Checklist Result
              </div>
              <h3 className="font-display text-2xl font-semibold text-[#242326]">
                {result.checklistScore}/100
              </h3>
              <p className="text-xs text-[#5A575E]">{result.scoreLabel}</p>
            </div>
            <button
              type="button"
              onClick={() =>
                downloadAuditReportPdf({
                  title: 'Google Business Profile Preliminary Checklist',
                  referenceCode: auditRef,
                  target: `${businessName} — ${city}`,
                  modeLabel: 'Guided / Manual Checklist Audit',
                  generatedAt: new Date().toISOString(),
                  summaryLine: `${result.checklistScore}/100 — ${result.scoreLabel}`,
                  lines: result.items.map((i) => ({
                    label: `${i.label} (${SOURCE_LABELS[i.source]})`,
                    status: i.status,
                    detail: i.detail,
                    recommendation: i.recommendation,
                  })),
                  limitations: result.limitations,
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#43162F] bg-[#F3EBDD] border border-[#D8CCB8] rounded-sm self-start"
            >
              <Download className="w-3.5 h-3.5" />
              Export PDF
            </button>
          </div>

          <div className="divide-y divide-[#E4DAC9]">
            {result.items.map((item) => {
              const Icon =
                item.status === 'pass'
                  ? CheckCircle2
                  : item.status === 'warning'
                    ? AlertTriangle
                    : item.status === 'not_verified'
                      ? HelpCircle
                      : AlertCircle;
              const color =
                item.status === 'pass'
                  ? 'text-emerald-800'
                  : item.status === 'warning'
                    ? 'text-amber-800'
                    : item.status === 'not_verified'
                      ? 'text-[#5A575E]'
                      : 'text-[#681F43]';
              return (
                <div key={item.id} className="py-3.5 grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-4 flex items-start gap-2.5">
                    <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${color}`} />
                    <div>
                      <div className="text-sm font-semibold text-[#242326]">{item.label}</div>
                      <div className="text-xs text-[#9F7541]">{SOURCE_LABELS[item.source]}</div>
                    </div>
                  </div>
                  <div className="md:col-span-8 space-y-1">
                    <div className="text-sm text-[#242326]">{item.detail}</div>
                    <div className="text-xs text-[#5A575E]">Action: {item.recommendation}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-[#E4DAC9] space-y-2">
            <h4 className="text-sm font-semibold text-[#242326]">Local Keyword Opportunities (Ideas Only)</h4>
            <p className="text-xs text-[#5A575E]">
              {result.localKeywordOpportunities.join(' · ')}
            </p>
          </div>

          <div className="pt-4 border-t border-[#E4DAC9] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <ul className="text-xs text-[#5A575E] space-y-1 list-disc pl-4 max-w-xl">
              {result.limitations.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() =>
                onRequestReport({
                  toolType: 'gmb_audit',
                  service: 'Local SEO & GMB',
                  url: profileUrl || website,
                  auditReference: auditRef,
                })
              }
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#FAF6F0] bg-[#681F43] hover:bg-[#43162F] rounded-sm whitespace-nowrap"
            >
              REQUEST COMPLETE GMB OPTIMIZATION
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function SocialAuditTool({ onRequestReport }: ToolCallbackProps) {
  const [profileUrls, setProfileUrls] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [city, setCity] = useState('');
  const [goal, setGoal] = useState('Qualified local enquiries');
  const [bioClear, setBioClear] = useState(false);
  const [hasContactCta, setHasContactCta] = useState(false);
  const [consistentBranding, setConsistentBranding] = useState(false);
  const [contentMixBalanced, setContentMixBalanced] = useState(false);
  const [postingCadence, setPostingCadence] = useState<'inactive' | 'irregular' | '1-2_week' | '3+_week'>('irregular');
  const [followers, setFollowers] = useState('');
  const [result, setResult] = useState<SocialAuditOutput | null>(null);
  const [auditRef, setAuditRef] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const input = {
      profileUrls,
      businessType,
      city,
      goal,
      bioClear,
      hasContactCta,
      consistentBranding,
      contentMixBalanced,
      postingCadence,
      suppliedFollowers: followers.trim() ? Number(followers) : null,
    };
    const out = analyzeSocialAudit(input);
    setResult(out);
    const ref = await persistAuditSnapshot({
      toolType: 'social_audit',
      mode: 'manual_checklist',
      targetUrl: profileUrls.trim() || null,
      businessName: businessType.trim() || null,
      score: out.checklistScore,
      scoreLabel: out.scoreLabel,
      inputPayload: input,
      findingsPayload: out as unknown as Record<string, unknown>,
      limitations: out.limitations,
    });
    setAuditRef(ref);
  };

  const inputCls =
    'w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#D8CCB8] rounded-sm text-[#242326] focus:outline-none focus:border-[#681F43] focus:bg-white';

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="bg-white border border-[#E4DAC9] rounded-sm p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-[#9F7541]">
            Guided / Manual Checklist Audit · Zero Account Scraping
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#242326]">
            Social Media Profile Audit
          </h2>
          <p className="text-sm text-[#5A575E] max-w-2xl">
            Audit bio clarity, contact path, branding consistency, content pillars, and cadence.
            Private follower, reach, and engagement insights are never fabricated.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="soc-urls" className="block text-xs font-semibold text-[#43162F] mb-1.5">
              Profile URL(s)
            </label>
            <input
              id="soc-urls"
              type="text"
              value={profileUrls}
              onChange={(e) => setProfileUrls(e.target.value)}
              placeholder="instagram.com/yourbrand, linkedin.com/..."
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="soc-biz" className="block text-xs font-semibold text-[#43162F] mb-1.5">
              Business Type
            </label>
            <input
              id="soc-biz"
              type="text"
              value={businessType}
              onChange={(e) => setBusinessType(e.target.value)}
              placeholder="e.g. Interior Architecture Studio"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="soc-city" className="block text-xs font-semibold text-[#43162F] mb-1.5">
              City / Target Market
            </label>
            <input
              id="soc-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Mumbai / Global"
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="soc-cadence" className="block text-xs font-semibold text-[#43162F] mb-1.5">
              Current Posting Consistency
            </label>
            <select
              id="soc-cadence"
              value={postingCadence}
              onChange={(e) =>
                setPostingCadence(e.target.value as 'inactive' | 'irregular' | '1-2_week' | '3+_week')
              }
              className={inputCls}
            >
              <option value="inactive">Inactive / paused</option>
              <option value="irregular">Irregular bursts</option>
              <option value="1-2_week">1–2 posts per week</option>
              <option value="3+_week">3+ posts per week consistently</option>
            </select>
          </div>
          <div>
            <label htmlFor="soc-goal" className="block text-xs font-semibold text-[#43162F] mb-1.5">
              Primary Goal
            </label>
            <input
              id="soc-goal"
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="soc-followers" className="block text-xs font-semibold text-[#43162F] mb-1.5">
              Supplied Followers Count (Optional)
            </label>
            <input
              id="soc-followers"
              type="number"
              min={0}
              value={followers}
              onChange={(e) => setFollowers(e.target.value)}
              placeholder="Leave blank if skipping"
              className={inputCls}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-x-6 gap-y-3 pt-2 border-t border-[#E4DAC9] text-sm">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={bioClear} onChange={(e) => setBioClear(e.target.checked)} className="w-4 h-4 accent-[#681F43]" />
            Bio states who/what/where clearly
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={hasContactCta} onChange={(e) => setHasContactCta(e.target.checked)} className="w-4 h-4 accent-[#681F43]" />
            Direct contact or link-in-bio CTA present
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={consistentBranding} onChange={(e) => setConsistentBranding(e.target.checked)} className="w-4 h-4 accent-[#681F43]" />
            Consistent colors &amp; visual tone
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={contentMixBalanced} onChange={(e) => setContentMixBalanced(e.target.checked)} className="w-4 h-4 accent-[#681F43]" />
            Mix of education, proof &amp; offers
          </label>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#FAF6F0] bg-[#681F43] hover:bg-[#43162F] rounded-sm"
        >
          Evaluate Profile Checklist
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      {result && (
        <div className="bg-white border border-[#E4DAC9] rounded-sm p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-[#E4DAC9] pb-4">
            <div>
              <div className="text-xs text-[#9F7541]">Checklist Readiness</div>
              <div className="font-display text-2xl font-semibold text-[#242326]">
                {result.checklistScore}/100
              </div>
              <p className="text-xs text-[#5A575E]">{result.scoreLabel}</p>
            </div>
            <button
              type="button"
              onClick={() =>
                onRequestReport({
                  toolType: 'social_audit',
                  service: 'Social Media',
                  url: profileUrls,
                  auditReference: auditRef,
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-[#FAF6F0] bg-[#681F43] rounded-sm"
            >
              Request Manual Review
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="divide-y divide-[#E4DAC9]">
            {result.items.map((item) => (
              <div key={item.id} className="py-3.5 space-y-1">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm font-semibold text-[#242326]">{item.label}</span>
                  <span className="text-xs text-[#9F7541]">{SOURCE_LABELS[item.source]}</span>
                </div>
                <p className="text-sm text-[#5A575E]">{item.detail}</p>
                <p className="text-xs text-[#43162F]">Suggestion: {item.recommendation}</p>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[#E4DAC9] space-y-2">
            <h4 className="text-sm font-semibold text-[#242326]">Content Pillar Ideas</h4>
            <ul className="space-y-1 text-sm text-[#5A575E] list-disc pl-5">
              {result.contentOpportunities.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

export function LandingChecklistTool({ onRequestReport }: ToolCallbackProps) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [scan, setScan] = useState<SeoAuditResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [manual, setManual] = useState({
    clearOfferAboveFold: false,
    singleFocusedCta: false,
    trustWithoutFakeStats: false,
    shortLeadForm: false,
    whatsappOrPhoneVisible: false,
  });

  const checkPage = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!url.trim()) {
      setError('Enter a landing page URL to run HTML checks.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/tools/seo-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || 'Could not scan that URL.');
        return;
      }
      setScan(data.result as SeoAuditResult);
    } catch {
      setError('Network error while checking page.');
    } finally {
      setLoading(false);
    }
  };

  const manualDone = Object.values(manual).filter(Boolean).length;

  return (
    <div className="bg-white border border-[#E4DAC9] rounded-sm p-6 sm:p-8 space-y-6">
      <div className="space-y-1.5">
        <div className="text-xs font-semibold text-[#681F43]">
          Hybrid Live HTML Check + Manual Conversion Checklist
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#242326]">
          Landing Page Conversion Checklist
        </h2>
        <p className="text-sm text-[#5A575E] max-w-2xl">
          Inspect accessible HTML elements (title, description, viewport, forms, buttons) alongside
          a focused UX checklist. Actual conversion rate requires your own analytics setup.
        </p>
      </div>

      <form onSubmit={checkPage} className="flex flex-col sm:flex-row gap-3">
        <label htmlFor="lp-url" className="sr-only">
          Landing Page URL
        </label>
        <input
          id="lp-url"
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://yourbusiness.com/offer"
          className="flex-1 px-4 py-2.5 text-sm bg-[#FAF6F0] border border-[#D8CCB8] rounded-sm font-mono-tabular focus:outline-none focus:border-[#681F43]"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] bg-[#681F43] hover:bg-[#43162F] rounded-sm whitespace-nowrap"
        >
          {loading ? 'Checking…' : 'Check HTML Signals'}
        </button>
      </form>

      {error && (
        <div role="alert" className="p-3 text-sm text-[#681F43] bg-[#F5EBF0] rounded-sm">
          {error}
        </div>
      )}

      {scan && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-3.5 bg-[#FAF6F0] rounded-sm">
            <div className="text-xs text-[#5A575E]">Title Tag</div>
            <div className="text-sm font-semibold text-[#242326] mt-0.5">
              {scan.metadata.title ? `${scan.metadata.titleLength} chars` : 'Missing'}
            </div>
          </div>
          <div className="p-3.5 bg-[#FAF6F0] rounded-sm">
            <div className="text-xs text-[#5A575E]">Mobile Viewport</div>
            <div className="text-sm font-semibold text-[#242326] mt-0.5">
              {scan.metadata.viewport ? 'Configured' : 'Missing'}
            </div>
          </div>
          <div className="p-3.5 bg-[#FAF6F0] rounded-sm">
            <div className="text-xs text-[#5A575E]">Forms Detected</div>
            <div className="text-sm font-semibold text-[#242326] mt-0.5 font-mono-tabular">
              {scan.metadata.formsCount}
            </div>
          </div>
          <div className="p-3.5 bg-[#FAF6F0] rounded-sm">
            <div className="text-xs text-[#5A575E]">CTA / Buttons</div>
            <div className="text-sm font-semibold text-[#242326] mt-0.5 font-mono-tabular">
              {scan.metadata.ctaButtonsCount}
            </div>
          </div>
        </div>
      )}

      <div className="space-y-3 pt-4 border-t border-[#E4DAC9]">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#242326]">Manual UX Self-Check</h3>
          <span className="text-xs font-mono-tabular text-[#681F43]">{manualDone} of 5 checked</span>
        </div>
        {[
          ['clearOfferAboveFold', 'Headline clearly explains the offer and audience above the fold'],
          ['singleFocusedCta', 'One obvious primary call-to-action matches the traffic source'],
          ['trustWithoutFakeStats', 'Real credentials, scope, or FAQs address buyer hesitation honestly'],
          ['shortLeadForm', 'Enquiry form requests only essential fields with explicit consent'],
          ['whatsappOrPhoneVisible', 'Phone or WhatsApp option is easy to reach on mobile'],
        ].map(([key, label]) => (
          <label key={key} className="flex items-start gap-2.5 text-sm text-[#242326] cursor-pointer">
            <input
              type="checkbox"
              checked={manual[key as keyof typeof manual]}
              onChange={(e) => setManual((prev) => ({ ...prev, [key]: e.target.checked }))}
              className="w-4 h-4 mt-0.5 accent-[#681F43]"
            />
            <span>{label}</span>
          </label>
        ))}
      </div>

      <div className="pt-4 border-t border-[#E4DAC9] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-xs text-[#5A575E]">
          Conversion rate is not measured automatically without authorized analytics.
        </p>
        <button
          type="button"
          onClick={() =>
            onRequestReport({
              toolType: 'landing_checklist',
              service: 'Lead Gen & CRO',
              url: scan?.finalUrl || url,
              auditReference: null,
            })
          }
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] bg-[#681F43] hover:bg-[#43162F] rounded-sm whitespace-nowrap"
        >
          Request Full CRO Review
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
