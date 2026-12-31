import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  Info,
  AlertTriangle,
  Search,
} from 'lucide-react';
import type { SeoAuditResult } from '../../lib/seoAnalyzer.ts';
import { downloadAuditReportPdf } from '../../utils/pdfExport.ts';

interface SeoCheckerToolProps {
  onRequestReport: (context: {
    toolType: string;
    service: string;
    url: string;
    auditReference: string | null;
  }) => void;
  navigate: (to: string) => void;
}

const STATUS_META = {
  pass: { label: 'Pass', text: 'text-emerald-800', icon: CheckCircle2 },
  warning: { label: 'Warning', text: 'text-amber-800', icon: AlertTriangle },
  issue: { label: 'Issue', text: 'text-[#681F43]', icon: AlertCircle },
  info: { label: 'Observed', text: 'text-[#5A575E]', icon: Info },
} as const;

export function SeoCheckerTool({ onRequestReport, navigate }: SeoCheckerToolProps) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SeoAuditResult | null>(null);
  const [referenceCode, setReferenceCode] = useState<string | null>(null);

  const runCheck = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!url.trim()) {
      setError('Please enter a public website URL (for example, globalinfosoft.in).');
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
        setError(data?.error || 'Could not inspect that URL right now.');
        return;
      }
      setResult(data.result as SeoAuditResult);
      setReferenceCode(data.referenceCode ?? null);
    } catch {
      setError('Network error while checking the website. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPdf = () => {
    if (!result) return;
    downloadAuditReportPdf({
      title: 'Website Technical SEO Preliminary Audit',
      referenceCode,
      target: result.finalUrl,
      modeLabel: 'Live Preliminary HTML Audit',
      generatedAt: result.checkedAt,
      summaryLine: `${result.summary.passed} passed · ${result.summary.warnings} warnings · ${result.summary.issues} issues (HTTP ${result.httpStatus}, ${result.responseTimeMs}ms)`,
      lines: result.findings.map((f) => ({
        label: f.label,
        status: `${f.status} / ${f.priority} priority`,
        detail: f.observed,
        recommendation: f.recommendation,
      })),
      limitations: result.limitations,
    });
  };

  return (
    <div className="space-y-8">
      <div className="bg-white border border-[#E4DAC9] rounded-sm p-6 sm:p-8 space-y-5">
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-[#681F43]">
            Live Audit · Genuine Server-Side Public HTML Inspection
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#242326]">
            Website SEO Checker
          </h2>
          <p className="text-sm text-[#5A575E] max-w-2xl">
            Enter a public http:// or https:// website URL. We check title, meta description, H1
            hierarchy, canonical, HTTPS, robots directives, sitemap, image alt attributes, viewport,
            Open Graph tags, and sampled internal links.
          </p>
        </div>

        <form onSubmit={runCheck} className="flex flex-col sm:flex-row gap-3">
          <label htmlFor="seo-url-input" className="sr-only">
            Public Website URL
          </label>
          <input
            id="seo-url-input"
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
            className="flex-1 px-4 py-3 text-sm bg-[#FAF6F0] border border-[#D8CCB8] rounded-sm text-[#242326] focus:outline-none focus:border-[#681F43] focus:bg-white font-mono-tabular"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-[#FAF6F0] bg-[#681F43] hover:bg-[#43162F] disabled:opacity-60 rounded-sm transition-colors whitespace-nowrap"
          >
            <Search className="w-4 h-4" />
            {loading ? 'Inspecting HTML…' : 'Run Preliminary Check'}
          </button>
        </form>

        <p className="text-xs text-[#5A575E]">
          Security notice: Private, local, loopback, cloud metadata, and password-protected
          addresses are blocked automatically. Only standard ports 80/443 are permitted.
        </p>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 text-sm text-[#681F43] bg-[#F5EBF0] border border-[#681F43]/30 rounded-sm"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {loading && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-4 p-5 bg-[#FAF6F0] border border-[#E4DAC9] rounded-sm animate-gi-enter"
          >
            <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 48 48" className="w-12 h-12 animate-gi-scan-spin" aria-hidden="true">
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  fill="none"
                  stroke="#E4DAC9"
                  strokeWidth="2.5"
                />
                <path
                  d="M24 4 A20 20 0 0 1 44 24"
                  fill="none"
                  stroke="#681F43"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <circle cx="44" cy="24" r="3" fill="#C79A62" />
              </svg>
              <Search className="w-4 h-4 text-[#681F43] absolute" />
            </div>
            <div className="space-y-1">
              <div className="text-sm font-semibold text-[#242326]">
                Inspecting public HTML signals…
              </div>
              <p className="text-xs text-[#5A575E]">
                Validating public DNS, checking HTTPS, title, meta description, heading hierarchy,
                canonical, sitemap.xml, Open Graph tags, and image alt coverage.
              </p>
            </div>
          </div>
        )}
      </div>

      {result && (
        <div className="space-y-6">
          <div className="bg-white border border-[#E4DAC9] rounded-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#E4DAC9]">
              <div className="space-y-1">
                <div className="text-xs font-mono-tabular text-[#9F7541]">
                  Checked {new Date(result.checkedAt).toLocaleString()}
                  {referenceCode ? ` · Ref ${referenceCode}` : ''}
                </div>
                <h3 className="font-display text-xl font-semibold text-[#242326] break-all">
                  {result.finalUrl}
                </h3>
                <div className="text-xs text-[#5A575E] flex flex-wrap gap-x-3 gap-y-1">
                  <span>HTTP {result.httpStatus}</span>
                  <span aria-hidden="true">·</span>
                  <span>{result.responseTimeMs}ms response</span>
                  <span aria-hidden="true">·</span>
                  <span>{(result.contentBytes / 1024).toFixed(1)} KB HTML</span>
                  <span aria-hidden="true">·</span>
                  <span>Lighthouse: Not measured in this runtime</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#43162F] bg-[#F3EBDD] border border-[#D8CCB8] hover:bg-[#EAE0CE] rounded-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export PDF
                </button>
                {referenceCode && (
                  <button
                    type="button"
                    onClick={() => navigate(`/reports/${referenceCode}`)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#43162F] border border-[#D8CCB8] hover:bg-[#FAF6F0] rounded-sm"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Shareable View
                  </button>
                )}
              </div>
            </div>

            {/* Summary counts */}
            <div className="grid grid-cols-3 gap-4 text-center sm:text-left">
              <div className="p-4 bg-[#FAF6F0] rounded-sm">
                <div className="font-mono-tabular text-2xl font-semibold text-emerald-800">
                  {result.summary.passed}
                </div>
                <div className="text-xs text-[#5A575E]">Passed Checks</div>
              </div>
              <div className="p-4 bg-[#FAF6F0] rounded-sm">
                <div className="font-mono-tabular text-2xl font-semibold text-amber-800">
                  {result.summary.warnings}
                </div>
                <div className="text-xs text-[#5A575E]">Warnings</div>
              </div>
              <div className="p-4 bg-[#FAF6F0] rounded-sm">
                <div className="font-mono-tabular text-2xl font-semibold text-[#681F43]">
                  {result.summary.issues}
                </div>
                <div className="text-xs text-[#5A575E]">Priority Issues</div>
              </div>
            </div>

            {/* Findings list */}
            <div className="divide-y divide-[#E4DAC9] border-t border-[#E4DAC9]">
              {result.findings.map((finding) => {
                const meta = STATUS_META[finding.status];
                const Icon = meta.icon;
                return (
                  <div
                    key={finding.id}
                    className="py-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-start"
                  >
                    <div className="md:col-span-4 flex items-start gap-2.5">
                      <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${meta.text}`} />
                      <div>
                        <div className="text-sm font-semibold text-[#242326]">{finding.label}</div>
                        <div className="text-xs text-[#5A575E]">
                          {meta.label} · {finding.priority} priority
                        </div>
                      </div>
                    </div>
                    <div className="md:col-span-8 space-y-1">
                      <div className="text-sm text-[#242326] break-words">{finding.observed}</div>
                      <div className="text-xs text-[#5A575E] leading-relaxed">
                        Next action: {finding.recommendation}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Limitations */}
            <div className="pt-4 border-t border-[#E4DAC9] space-y-1.5">
              <div className="text-xs font-semibold text-[#681F43]">Scope &amp; Limitations</div>
              <ul className="space-y-1 text-xs text-[#5A575E] list-disc pl-4">
                {result.limitations.map((lim) => (
                  <li key={lim}>{lim}</li>
                ))}
              </ul>
            </div>

            {/* Next Step CTA */}
            <div className="pt-4 border-t border-[#E4DAC9] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-[#242326] font-medium">
                Want a deeper technical crawl, JS rendering check, and prioritized SEO roadmap?
              </p>
              <button
                type="button"
                onClick={() =>
                  onRequestReport({
                    toolType: 'seo_checker',
                    service: 'SEO Services',
                    url: result.finalUrl,
                    auditReference: referenceCode,
                  })
                }
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] bg-[#681F43] hover:bg-[#43162F] rounded-sm whitespace-nowrap"
              >
                Get My Detailed Growth Report
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
