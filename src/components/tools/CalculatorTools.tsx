import { useMemo, useState } from 'react';
import { ArrowRight, Check, Copy, ExternalLink } from 'lucide-react';
import {
  WHATSAPP_TEMPLATES,
  buildWhatsAppLink,
  calculateAdsBudgetPlan,
  calculateMarketingRoi,
  generateKeywordIdeas,
  type WhatsAppTemplateType,
} from '../../lib/growthCalculators.ts';

interface CalcCallbackProps {
  onRequestReport: (context: {
    toolType: string;
    service: string;
    url: string;
    auditReference: string | null;
  }) => void;
}

const inputCls =
  'w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#D8CCB8] rounded-sm text-[#242326] focus:outline-none focus:border-[#681F43] focus:bg-white font-mono-tabular';

export function AdsBudgetPlannerTool({ onRequestReport }: CalcCallbackProps) {
  const [budget, setBudget] = useState(30000);
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [objective, setObjective] = useState<'leads' | 'whatsapp' | 'traffic' | 'sales'>('leads');
  const [businessType, setBusinessType] = useState('Service Business');
  const [location, setLocation] = useState('India');
  const [assumedCpc, setAssumedCpc] = useState(18);
  const [assumedCvr, setAssumedCvr] = useState(6);
  const [assumedClose, setAssumedClose] = useState(15);

  const plan = useMemo(
    () =>
      calculateAdsBudgetPlan({
        budget,
        currency,
        objective,
        businessType,
        location,
        assumedCpc,
        assumedLandingCvrPercent: assumedCvr,
        assumedCloseRatePercent: assumedClose,
      }),
    [budget, currency, objective, businessType, location, assumedCpc, assumedCvr, assumedClose],
  );

  const sym = currency === 'INR' ? '₹' : '$';

  return (
    <div className="bg-white border border-[#E4DAC9] rounded-sm p-6 sm:p-8 space-y-7">
      <div className="space-y-1.5">
        <div className="text-xs font-semibold text-[#9F7541]">
          Interactive Demo / Calculator · Editable Assumptions
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#242326]">
          Ads Budget Planner
        </h2>
        <p className="text-sm text-[#5A575E] max-w-2xl">
          Plan how to split monthly advertising spend cleanly across prospecting, testing, and
          retargeting. Ranges below are strictly illustrative scenarios from your own inputs.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label htmlFor="ads-budget" className="block text-xs font-semibold text-[#43162F] mb-1.5">
            Monthly Ad Budget
          </label>
          <input
            id="ads-budget"
            type="number"
            min={0}
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value) || 0)}
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="ads-currency" className="block text-xs font-semibold text-[#43162F] mb-1.5">
            Currency
          </label>
          <select
            id="ads-currency"
            value={currency}
            onChange={(e) => {
              const next = e.target.value as 'INR' | 'USD';
              setCurrency(next);
              setAssumedCpc(next === 'INR' ? 18 : 1.5);
              setBudget(next === 'INR' ? 30000 : 1000);
            }}
            className={inputCls}
          >
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
          </select>
        </div>
        <div>
          <label htmlFor="ads-obj" className="block text-xs font-semibold text-[#43162F] mb-1.5">
            Campaign Objective
          </label>
          <select
            id="ads-obj"
            value={objective}
            onChange={(e) =>
              setObjective(e.target.value as 'leads' | 'whatsapp' | 'traffic' | 'sales')
            }
            className={inputCls}
          >
            <option value="leads">Lead Enquiries</option>
            <option value="whatsapp">Click-to-WhatsApp</option>
            <option value="sales">Direct Sales</option>
            <option value="traffic">Website Traffic</option>
          </select>
        </div>
        <div>
          <label htmlFor="ads-loc" className="block text-xs font-semibold text-[#43162F] mb-1.5">
            Country / City
          </label>
          <input
            id="ads-loc"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className={`${inputCls} font-sans`}
          />
        </div>

        <div>
          <label htmlFor="ads-cpc" className="block text-xs font-semibold text-[#43162F] mb-1.5">
            Assumed CPC ({sym})
          </label>
          <input
            id="ads-cpc"
            type="number"
            step="0.5"
            min={0.5}
            value={assumedCpc}
            onChange={(e) => setAssumedCpc(Number(e.target.value) || 1)}
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="ads-cvr" className="block text-xs font-semibold text-[#43162F] mb-1.5">
            Assumed Landing CVR (%)
          </label>
          <input
            id="ads-cvr"
            type="number"
            step="0.5"
            min={0.5}
            max={100}
            value={assumedCvr}
            onChange={(e) => setAssumedCvr(Number(e.target.value) || 1)}
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="ads-close" className="block text-xs font-semibold text-[#43162F] mb-1.5">
            Assumed Lead Close Rate (%)
          </label>
          <input
            id="ads-close"
            type="number"
            min={1}
            max={100}
            value={assumedClose}
            onChange={(e) => setAssumedClose(Number(e.target.value) || 1)}
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="ads-biz" className="block text-xs font-semibold text-[#43162F] mb-1.5">
            Business Type
          </label>
          <input
            id="ads-biz"
            type="text"
            value={businessType}
            onChange={(e) => setBusinessType(e.target.value)}
            className={`${inputCls} font-sans`}
          />
        </div>
      </div>

      {/* Budget Split */}
      <div className="space-y-3 pt-4 border-t border-[#E4DAC9]">
        <h3 className="text-sm font-semibold text-[#242326]">Suggested Budget Allocation</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {plan.split.map((row) => (
            <div key={row.label} className="p-4 bg-[#FAF6F0] border border-[#E4DAC9] rounded-sm space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#9F7541] font-mono-tabular">
                <span>{row.sharePercent}% share</span>
                <span>
                  {sym}
                  {row.amount.toLocaleString()}
                </span>
              </div>
              <div className="text-sm font-semibold text-[#242326]">{row.label}</div>
              <p className="text-xs text-[#5A575E]">{row.purpose}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Illustrative Scenario Output */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
        <div className="p-4 bg-[#F5EBF0] rounded-sm">
          <div className="text-xs text-[#681F43]">Illustrative Clicks</div>
          <div className="font-mono-tabular text-xl font-semibold text-[#242326] mt-0.5">
            {plan.scenario.estimatedClicksLow.toLocaleString()} –{' '}
            {plan.scenario.estimatedClicksHigh.toLocaleString()}
          </div>
        </div>
        <div className="p-4 bg-[#F5EBF0] rounded-sm">
          <div className="text-xs text-[#681F43]">Illustrative Leads</div>
          <div className="font-mono-tabular text-xl font-semibold text-[#242326] mt-0.5">
            {plan.scenario.estimatedLeadsLow.toLocaleString()} –{' '}
            {plan.scenario.estimatedLeadsHigh.toLocaleString()}
          </div>
        </div>
        <div className="p-4 bg-[#F5EBF0] rounded-sm">
          <div className="text-xs text-[#681F43]">Illustrative Customers</div>
          <div className="font-mono-tabular text-xl font-semibold text-[#242326] mt-0.5">
            {plan.scenario.estimatedCustomersLow} – {plan.scenario.estimatedCustomersHigh}
          </div>
        </div>
        <div className="p-4 bg-[#F5EBF0] rounded-sm">
          <div className="text-xs text-[#681F43]">Mid Cost / Lead</div>
          <div className="font-mono-tabular text-xl font-semibold text-[#242326] mt-0.5">
            {sym}
            {plan.scenario.effectiveCplMid.toLocaleString()}
          </div>
        </div>
      </div>

      <p className="text-xs text-[#5A575E] bg-[#FAF6F0] p-3.5 border border-[#E4DAC9] rounded-sm">
        {plan.disclaimer}
      </p>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-[#E4DAC9]">
        <div className="text-xs text-[#5A575E]">
          Need a tailored media plan for {businessType} in {location}?
        </div>
        <button
          type="button"
          onClick={() =>
            onRequestReport({
              toolType: 'ads_planner',
              service: 'Meta Advertising',
              url: '',
              auditReference: null,
            })
          }
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] bg-[#681F43] rounded-sm whitespace-nowrap"
        >
          Discuss Ad Strategy
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export function WhatsAppBuilderTool({ onRequestReport }: CalcCallbackProps) {
  const [phone, setPhone] = useState('91');
  const [templateType, setTemplateType] = useState<WhatsAppTemplateType>('welcome');
  const [business, setBusiness] = useState('Your Business');
  const [customerName, setCustomerName] = useState('there');
  const [service, setService] = useState('your enquiry');
  const [customBody, setCustomBody] = useState(WHATSAPP_TEMPLATES.welcome.body);
  const [copied, setCopied] = useState(false);

  const resolvedMessage = customBody
    .replaceAll('{{business}}', business || 'our team')
    .replaceAll('{{name}}', customerName || 'there')
    .replaceAll('{{service}}', service || 'your requirement');

  const linkResult = buildWhatsAppLink(phone, resolvedMessage);

  const handleCopy = async () => {
    if (!linkResult.url) return;
    await navigator.clipboard.writeText(linkResult.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="bg-white border border-[#E4DAC9] rounded-sm p-6 sm:p-8 space-y-6">
      <div className="space-y-1.5">
        <div className="text-xs font-semibold text-[#9F7541]">
          Interactive Utility · No Automated Sending or Bulk Blasting
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#242326]">
          WhatsApp Message Builder
        </h2>
        <p className="text-sm text-[#5A575E] max-w-2xl">
          Draft compliant click-to-chat messages using ready templates. Live automated messaging
          requires an official WhatsApp Business Platform setup and customer opt-in consent.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="wa-phone" className="block text-xs font-semibold text-[#43162F] mb-1.5">
                Business WhatsApp Number (with country code)
              </label>
              <input
                id="wa-phone"
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="919876543210"
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="wa-template" className="block text-xs font-semibold text-[#43162F] mb-1.5">
                Template Type
              </label>
              <select
                id="wa-template"
                value={templateType}
                onChange={(e) => {
                  const key = e.target.value as WhatsAppTemplateType;
                  setTemplateType(key);
                  setCustomBody(WHATSAPP_TEMPLATES[key].body);
                }}
                className={`${inputCls} font-sans`}
              >
                {Object.entries(WHATSAPP_TEMPLATES).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="wa-biz" className="block text-xs font-semibold text-[#43162F] mb-1.5">
                Business Name
              </label>
              <input
                id="wa-biz"
                type="text"
                value={business}
                onChange={(e) => setBusiness(e.target.value)}
                className={`${inputCls} font-sans`}
              />
            </div>
            <div>
              <label htmlFor="wa-service" className="block text-xs font-semibold text-[#43162F] mb-1.5">
                Service / Topic
              </label>
              <input
                id="wa-service"
                type="text"
                value={service}
                onChange={(e) => setService(e.target.value)}
                className={`${inputCls} font-sans`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="wa-body" className="block text-xs font-semibold text-[#43162F] mb-1.5">
              Message Text (supports {'{{business}}'}, {'{{name}}'}, {'{{service}}'})
            </label>
            <textarea
              id="wa-body"
              rows={4}
              value={customBody}
              onChange={(e) => setCustomBody(e.target.value)}
              className={`${inputCls} font-sans`}
            />
          </div>

          <div>
            <label htmlFor="wa-name" className="block text-xs font-semibold text-[#43162F] mb-1.5">
              Preview Customer Name
            </label>
            <input
              id="wa-name"
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className={`${inputCls} font-sans max-w-xs`}
            />
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#FAF6F0] border border-[#E4DAC9] rounded-sm p-5 space-y-3">
            <div className="text-xs font-semibold text-[#9F7541]">Message Preview</div>
            <div className="bg-white border border-[#D8CCB8] rounded-sm p-4 text-sm text-[#242326] leading-relaxed whitespace-pre-wrap">
              {resolvedMessage}
            </div>
            {linkResult.isValid && linkResult.url ? (
              <div className="space-y-2.5 pt-2">
                <div className="text-xs font-mono-tabular text-[#5A575E] break-all bg-white p-2.5 border border-[#E4DAC9] rounded-sm">
                  {linkResult.url}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#681F43] text-[#FAF6F0] hover:bg-[#43162F] rounded-sm"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied' : 'Copy Link'}
                  </button>
                  <a
                    href={linkResult.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-[#D8CCB8] text-[#43162F] bg-white hover:bg-[#F3EBDD] rounded-sm"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Test Link
                  </a>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#681F43]">{linkResult.error}</p>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              onRequestReport({
                toolType: 'whatsapp_builder',
                service: 'WhatsApp Automation',
                url: '',
                auditReference: null,
              })
            }
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#43162F] bg-[#F3EBDD] border border-[#D8CCB8] hover:bg-[#EAE0CE] rounded-sm"
          >
            Ask About WhatsApp Automation Setup
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function KeywordIdeasTool({ onRequestReport }: CalcCallbackProps) {
  const [seed, setSeed] = useState('dental clinic');
  const [location, setLocation] = useState('Bengaluru');
  const [category, setCategory] = useState('healthcare');

  const groups = useMemo(
    () => generateKeywordIdeas(seed, location, category),
    [seed, location, category],
  );

  return (
    <div className="bg-white border border-[#E4DAC9] rounded-sm p-6 sm:p-8 space-y-6">
      <div className="space-y-1.5">
        <div className="text-xs font-semibold text-[#9F7541]">
          Interactive Demo · Deterministic Keyword Templates (No Fake Search Volumes)
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#242326]">
          Keyword Idea Generator
        </h2>
        <p className="text-sm text-[#5A575E] max-w-2xl">
          Generate structured keyword variations by intent. We intentionally omit fabricated search
          volumes, CPC, or difficulty scores.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="kw-seed" className="block text-xs font-semibold text-[#43162F] mb-1.5">
            Seed Keyword / Service
          </label>
          <input
            id="kw-seed"
            type="text"
            value={seed}
            onChange={(e) => setSeed(e.target.value)}
            placeholder="e.g. home interior designer"
            className={`${inputCls} font-sans`}
          />
        </div>
        <div>
          <label htmlFor="kw-loc" className="block text-xs font-semibold text-[#43162F] mb-1.5">
            City / Location
          </label>
          <input
            id="kw-loc"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Jaipur"
            className={`${inputCls} font-sans`}
          />
        </div>
        <div>
          <label htmlFor="kw-cat" className="block text-xs font-semibold text-[#43162F] mb-1.5">
            Industry / Audience
          </label>
          <input
            id="kw-cat"
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g. homeowners"
            className={`${inputCls} font-sans`}
          />
        </div>
      </div>

      {groups.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {groups.map((grp) => (
            <div key={grp.group} className="p-5 bg-[#FAF6F0] border border-[#E4DAC9] rounded-sm space-y-2.5">
              <h3 className="text-sm font-semibold text-[#681F43]">{grp.group}</h3>
              <ul className="space-y-1.5 text-sm text-[#242326]">
                {grp.ideas.map((idea) => (
                  <li key={idea} className="py-1 border-b border-[#E4DAC9]/70 last:border-b-0">
                    {idea}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-[#5A575E]">Enter a seed keyword above to view variations.</p>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-[#E4DAC9]">
        <span className="text-xs text-[#5A575E]">
          Label: Keyword ideas only. Validate real demand in Google Search Console or Keyword Planner.
        </span>
        <button
          type="button"
          onClick={() =>
            onRequestReport({
              toolType: 'keyword_ideas',
              service: 'SEO Services',
              url: '',
              auditReference: null,
            })
          }
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] bg-[#681F43] rounded-sm whitespace-nowrap"
        >
          Request Full Keyword Research
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export function RoiCalculatorTool({ onRequestReport }: CalcCallbackProps) {
  const [spend, setSpend] = useState(40000);
  const [leads, setLeads] = useState(80);
  const [cvr, setCvr] = useState(15);
  const [avgSale, setAvgSale] = useState(12000);
  const [margin, setMargin] = useState(60);

  const metrics = useMemo(
    () =>
      calculateMarketingRoi({
        marketingSpend: spend,
        leads,
        conversionRatePercent: cvr,
        averageSaleValue: avgSale,
        grossMarginPercent: margin,
      }),
    [spend, leads, cvr, avgSale, margin],
  );

  return (
    <div className="bg-white border border-[#E4DAC9] rounded-sm p-6 sm:p-8 space-y-6">
      <div className="space-y-1.5">
        <div className="text-xs font-semibold text-[#9F7541]">
          Interactive Calculator · Transparent Formulas
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#242326]">
          Marketing ROI Calculator
        </h2>
        <p className="text-sm text-[#5A575E] max-w-2xl">
          Test unit economics using your own figures. This is a user-entered scenario calculator,
          not a forecast or guaranteed business outcome.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div>
          <label htmlFor="roi-spend" className="block text-xs font-semibold text-[#43162F] mb-1.5">
            Marketing Spend
          </label>
          <input
            id="roi-spend"
            type="number"
            min={0}
            value={spend}
            onChange={(e) => setSpend(Number(e.target.value) || 0)}
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="roi-leads" className="block text-xs font-semibold text-[#43162F] mb-1.5">
            Total Leads
          </label>
          <input
            id="roi-leads"
            type="number"
            min={0}
            value={leads}
            onChange={(e) => setLeads(Number(e.target.value) || 0)}
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="roi-cvr" className="block text-xs font-semibold text-[#43162F] mb-1.5">
            Lead-to-Customer (%)
          </label>
          <input
            id="roi-cvr"
            type="number"
            min={0}
            max={100}
            value={cvr}
            onChange={(e) => setCvr(Number(e.target.value) || 0)}
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="roi-sale" className="block text-xs font-semibold text-[#43162F] mb-1.5">
            Average Sale Value
          </label>
          <input
            id="roi-sale"
            type="number"
            min={0}
            value={avgSale}
            onChange={(e) => setAvgSale(Number(e.target.value) || 0)}
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="roi-margin" className="block text-xs font-semibold text-[#43162F] mb-1.5">
            Gross Margin (%)
          </label>
          <input
            id="roi-margin"
            type="number"
            min={0}
            max={100}
            value={margin}
            onChange={(e) => setMargin(Number(e.target.value) || 0)}
            className={inputCls}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
        <div className="p-4 bg-[#FAF6F0] border border-[#E4DAC9] rounded-sm">
          <div className="text-xs text-[#5A575E]">Cost Per Lead</div>
          <div className="font-mono-tabular text-2xl font-semibold text-[#242326] mt-0.5">
            {metrics.costPerLead.toLocaleString()}
          </div>
        </div>
        <div className="p-4 bg-[#FAF6F0] border border-[#E4DAC9] rounded-sm">
          <div className="text-xs text-[#5A575E]">Estimated Customers</div>
          <div className="font-mono-tabular text-2xl font-semibold text-[#242326] mt-0.5">
            {metrics.estimatedCustomers.toLocaleString()}
          </div>
        </div>
        <div className="p-4 bg-[#FAF6F0] border border-[#E4DAC9] rounded-sm">
          <div className="text-xs text-[#5A575E]">Estimated Revenue</div>
          <div className="font-mono-tabular text-2xl font-semibold text-[#242326] mt-0.5">
            {metrics.estimatedRevenue.toLocaleString()}
          </div>
        </div>
        <div className="p-4 bg-[#F5EBF0] border border-[#E4DAC9] rounded-sm">
          <div className="text-xs text-[#681F43]">Net Profit ROI</div>
          <div className="font-mono-tabular text-2xl font-semibold text-[#681F43] mt-0.5">
            {metrics.profitRoiPercent.toFixed(1)}%
          </div>
        </div>
      </div>

      <div className="text-xs text-[#5A575E] space-y-1 pt-2 border-t border-[#E4DAC9]">
        <div>
          ROAS: <strong className="font-mono-tabular text-[#242326]">{metrics.roas.toFixed(2)}x</strong> ·
          Gross Profit: <strong className="font-mono-tabular text-[#242326]">{metrics.estimatedGrossProfit.toLocaleString()}</strong> ·
          Break-even Customers: <strong className="font-mono-tabular text-[#242326]">{metrics.breakEvenCustomers.toFixed(1)}</strong>
        </div>
        <div>
          Formula: ROI = ((Revenue × Gross Margin) − Marketing Spend) ÷ Marketing Spend. Scenario
          only — not a guarantee.
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() =>
            onRequestReport({
              toolType: 'roi_calculator',
              service: 'Lead Gen & CRO',
              url: '',
              auditReference: null,
            })
          }
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] bg-[#681F43] rounded-sm"
        >
          Talk to a Growth Expert
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
