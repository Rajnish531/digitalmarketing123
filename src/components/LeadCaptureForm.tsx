import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { DEFAULT_SERVICES } from '../data/defaultServices.ts';
import { captureUtmAttribution } from '../utils/utm.ts';

interface LeadCaptureFormProps {
  defaultService?: string;
  defaultWebsiteUrl?: string;
  leadSource?: string;
  toolType?: string;
  auditReference?: string | null;
  heading?: string;
  subheading?: string;
  submitLabel?: string;
  onSuccess?: (referenceCode: string) => void;
}

const BUDGET_OPTIONS = [
  'Under ₹15,000 / month',
  '₹15,000 – ₹35,000 / month',
  '₹35,000 – ₹75,000 / month',
  '₹75,000+ / month',
  'International ($500 – $2,000 / mo)',
  'International ($2,000+ / mo)',
  'Not sure yet — advise me',
];

export function LeadCaptureForm({
  defaultService = 'SEO Services',
  defaultWebsiteUrl = '',
  leadSource = 'website',
  toolType = '',
  auditReference = null,
  heading = 'Request a Detailed Growth Report',
  subheading = 'Share your business details and our team will review your enquiry personally. No automated spam.',
  submitLabel = 'Submit Enquiry',
  onSuccess,
}: LeadCaptureFormProps) {
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [mobile, setMobile] = useState('');
  const [sameAsMobile, setSameAsMobile] = useState(true);
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState(defaultWebsiteUrl);
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('India');
  const [interestedService, setInterestedService] = useState(defaultService);
  const [monthlyBudget, setMonthlyBudget] = useState('');
  const [requirement, setRequirement] = useState('');
  const [consentContact, setConsentContact] = useState(false);
  const [consentMarketing, setConsentMarketing] = useState(false);
  const [companyFax, setCompanyFax] = useState(''); // Honeypot

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  useEffect(() => {
    if (defaultWebsiteUrl && !websiteUrl) {
      setWebsiteUrl(defaultWebsiteUrl);
    }
  }, [defaultWebsiteUrl, websiteUrl]);

  useEffect(() => {
    if (defaultService) {
      setInterestedService(defaultService);
    }
  }, [defaultService]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !businessName.trim() || !mobile.trim()) {
      setError('Please enter your full name, business name, and mobile number.');
      return;
    }
    if (!consentContact) {
      setError('Please check the required consent box so our team can respond to your enquiry.');
      return;
    }

    const utm = captureUtmAttribution();
    setSubmitting(true);

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          businessName: businessName.trim(),
          mobile: mobile.trim(),
          whatsapp: (sameAsMobile ? mobile : whatsapp).trim(),
          email: email.trim(),
          websiteUrl: websiteUrl.trim(),
          city: city.trim(),
          country: country.trim() || 'India',
          interestedService,
          monthlyBudget,
          requirement: requirement.trim(),
          leadSource,
          toolType,
          auditReference: auditReference ?? '',
          utmSource: utm.utmSource,
          utmMedium: utm.utmMedium,
          utmCampaign: utm.utmCampaign,
          referrer: utm.referrer,
          consentContact: true,
          consentMarketing,
          companyFax,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.referenceCode) {
        setError(
          data?.error ||
            'Could not save your enquiry right now. Your details remain safe below — please retry.',
        );
        return;
      }

      setConfirmedRef(data.referenceCode);
      onSuccess?.(data.referenceCode);
    } catch {
      setError(
        'Network error while saving your enquiry. Please check your connection and click submit again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedRef) {
    return (
      <div className="bg-white border border-[#C79A62] rounded-sm p-8 space-y-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 text-[#681F43] shrink-0 mt-0.5" />
          <div className="space-y-2">
            <h3 className="font-display text-2xl font-semibold text-[#242326]">
              Enquiry Saved Successfully
            </h3>
            <p className="text-sm text-[#5A575E] leading-relaxed">
              Thank you, <strong className="text-[#242326]">{fullName}</strong>. Your request for{' '}
              <strong className="text-[#242326]">{businessName}</strong> has been stored permanently
              with reference:
            </p>
            <div className="inline-block font-mono-tabular text-sm font-medium text-[#681F43] bg-[#F5EBF0] px-3 py-1.5 rounded-sm border border-[#E4DAC9]">
              {confirmedRef}
            </div>
            {auditReference && (
              <p className="text-xs text-[#5A575E]">
                Linked preliminary audit reference: <span className="font-mono-tabular">{auditReference}</span>
              </p>
            )}
            <p className="text-sm text-[#5A575E] pt-1">
              Our GI DIGITAL team has been notified in the internal CRM and will reach out via phone,
              WhatsApp, or email.
            </p>
          </div>
        </div>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => {
              setConfirmedRef(null);
              setRequirement('');
              setConsentContact(false);
              setConsentMarketing(false);
            }}
            className="text-sm font-medium text-[#681F43] underline underline-offset-4 hover:text-[#43162F]"
          >
            Submit another enquiry
          </button>
        </div>
      </div>
    );
  }

  const inputCls =
    'w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#D8CCB8] rounded-sm text-[#242326] placeholder:text-[#8A8379] focus:outline-none focus:border-[#681F43] focus:bg-white transition-colors';
  const labelCls = 'block text-xs font-semibold text-[#43162F] mb-1.5';

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-[#E4DAC9] rounded-sm p-6 sm:p-8 space-y-5"
      noValidate
    >
      <div className="space-y-1.5">
        <h3 className="font-display text-2xl font-semibold text-[#242326]">{heading}</h3>
        <p className="text-sm text-[#5A575E]">{subheading}</p>
        {auditReference && (
          <p className="text-xs font-mono-tabular text-[#681F43] pt-1">
            Attaching audit reference: {auditReference}
          </p>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 text-sm text-[#681F43] bg-[#F5EBF0] border border-[#681F43]/30 rounded-sm"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Anti-spam honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="companyFax">Do not fill this field</label>
        <input
          id="companyFax"
          name="companyFax"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={companyFax}
          onChange={(e) => setCompanyFax(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="lead-full-name" className={labelCls}>
            Full Name *
          </label>
          <input
            id="lead-full-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Rohan Sharma"
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="lead-business-name" className={labelCls}>
            Business Name *
          </label>
          <input
            id="lead-business-name"
            type="text"
            required
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="e.g. Sharma Dental Studio"
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="lead-mobile" className={labelCls}>
            Mobile Number *
          </label>
          <input
            id="lead-mobile"
            type="tel"
            required
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="e.g. +91 98765 43210"
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="lead-email" className={labelCls}>
            Email Address
          </label>
          <input
            id="lead-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className={inputCls}
          />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 text-sm">
        <label className="inline-flex items-center gap-2 text-[#5A575E] cursor-pointer">
          <input
            type="checkbox"
            checked={sameAsMobile}
            onChange={(e) => setSameAsMobile(e.target.checked)}
            className="w-4 h-4 accent-[#681F43]"
          />
          WhatsApp number is the same as mobile
        </label>
        {!sameAsMobile && (
          <input
            type="tel"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="WhatsApp number with country code"
            aria-label="WhatsApp number"
            className={`${inputCls} sm:flex-1`}
          />
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="lead-website" className={labelCls}>
            Website or Profile URL
          </label>
          <input
            id="lead-website"
            type="text"
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            placeholder="https://yourbusiness.com"
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="lead-service" className={labelCls}>
            Interested Service *
          </label>
          <select
            id="lead-service"
            value={interestedService}
            onChange={(e) => setInterestedService(e.target.value)}
            className={inputCls}
          >
            {DEFAULT_SERVICES.map((s) => (
              <option key={s.slug} value={s.shortTitle}>
                {s.shortTitle}
              </option>
            ))}
            <option value="Complete Growth Retainer">Complete Growth Retainer</option>
            <option value="Detailed Audit Review">Detailed Audit Review</option>
          </select>
        </div>

        <div>
          <label htmlFor="lead-city" className={labelCls}>
            City
          </label>
          <input
            id="lead-city"
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g. Bengaluru / Delhi / London"
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="lead-country" className={labelCls}>
            Country
          </label>
          <input
            id="lead-country"
            type="text"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            placeholder="India"
            className={inputCls}
          />
        </div>
      </div>

      <div>
        <label htmlFor="lead-budget" className={labelCls}>
          Monthly Marketing Budget (Optional)
        </label>
        <select
          id="lead-budget"
          value={monthlyBudget}
          onChange={(e) => setMonthlyBudget(e.target.value)}
          className={inputCls}
        >
          <option value="">Select a range (optional)</option>
          {BUDGET_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="lead-requirement" className={labelCls}>
          Additional Requirement (Optional)
        </label>
        <textarea
          id="lead-requirement"
          rows={3}
          value={requirement}
          onChange={(e) => setRequirement(e.target.value)}
          placeholder="Tell us about your current goals, challenges, or preferred contact time."
          className={inputCls}
        />
      </div>

      {/* Explicit, separate, unchecked consent checkboxes */}
      <div className="space-y-2.5 pt-2 border-t border-[#E4DAC9]">
        <label className="flex items-start gap-2.5 text-xs text-[#242326] leading-relaxed cursor-pointer">
          <input
            type="checkbox"
            checked={consentContact}
            onChange={(e) => setConsentContact(e.target.checked)}
            className="w-4 h-4 mt-0.5 accent-[#681F43] shrink-0"
            required
          />
          <span>
            I consent to GI DIGITAL (Global Infosoft) contacting me by phone, WhatsApp, or email
            solely to respond to this enquiry and share the requested report or proposal. *
          </span>
        </label>

        <label className="flex items-start gap-2.5 text-xs text-[#5A575E] leading-relaxed cursor-pointer">
          <input
            type="checkbox"
            checked={consentMarketing}
            onChange={(e) => setConsentMarketing(e.target.checked)}
            className="w-4 h-4 mt-0.5 accent-[#681F43] shrink-0"
          />
          <span>
            Optional: Send occasional practical digital marketing checklists and Growth Lab updates.
            You may opt out anytime.
          </span>
        </label>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[#FAF6F0] bg-[#681F43] hover:bg-[#43162F] disabled:opacity-60 rounded-sm transition-colors"
      >
        {submitting ? 'Saving Enquiry…' : submitLabel}
        {!submitting && <ArrowRight className="w-4 h-4" />}
      </button>
    </form>
  );
}
