import { useEffect, useState } from 'react';
import { Download, Printer, AlertCircle, ArrowLeft } from 'lucide-react';
import { downloadAuditReportPdf, type PdfReportLine } from '../utils/pdfExport.ts';

interface ReportRecord {
  referenceCode: string;
  toolType: string;
  mode: string;
  targetUrl: string | null;
  businessName: string | null;
  score: number | null;
  scoreLabel: string | null;
  findingsPayload: Record<string, unknown>;
  limitations: string[];
  createdAt: string;
}

interface ReportViewPageProps {
  referenceCode: string;
  navigate: (to: string) => void;
}

const MODE_LABELS: Record<string, string> = {
  live_audit: 'Live Preliminary Technical Audit',
  manual_checklist: 'Guided / Manual Checklist Audit',
  interactive_demo: 'Interactive Scenario Calculator',
};

export function ReportViewPage({ referenceCode, navigate }: ReportViewPageProps) {
  const [report, setReport] = useState<ReportRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetch(`/api/reports/${encodeURIComponent(referenceCode)}`)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.error || 'Report not found.');
        return data.report as ReportRecord;
      })
      .then((rec) => {
        if (active) setReport(rec);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load report.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [referenceCode]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-5 sm:px-8 py-20 text-sm text-[#5A575E]">
        Loading preliminary report…
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="max-w-2xl mx-auto px-5 sm:px-8 py-20 space-y-4">
        <div className="flex items-start gap-2.5 p-4 bg-[#F5EBF0] border border-[#681F43]/30 text-[#681F43] rounded-sm text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error || 'Report could not be found.'}</span>
        </div>
        <button
          type="button"
          onClick={() => navigate('/growth-lab')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#681F43]"
        >
          <ArrowLeft className="w-4 h-4" />
          Return to Growth Lab
        </button>
      </div>
    );
  }

  const findingsRaw =
    (report.findingsPayload['findings'] as Array<Record<string, unknown>> | undefined) ??
    (report.findingsPayload['items'] as Array<Record<string, unknown>> | undefined) ??
    [];

  const pdfLines: PdfReportLine[] = findingsRaw.map((item) => ({
    label: String(item['label'] ?? 'Check'),
    status: String(item['status'] ?? 'info'),
    detail: String(item['observed'] ?? item['detail'] ?? ''),
    recommendation: item['recommendation'] ? String(item['recommendation']) : undefined,
  }));

  const handleDownloadPdf = () => {
    downloadAuditReportPdf({
      title: `GI DIGITAL Report — ${report.toolType.replace(/_/g, ' ').toUpperCase()}`,
      referenceCode: report.referenceCode,
      target: report.targetUrl || report.businessName,
      modeLabel: MODE_LABELS[report.mode] || report.mode,
      generatedAt: report.createdAt,
      summaryLine:
        report.scoreLabel ||
        (report.score !== null ? `Checklist score: ${report.score}/100` : 'Preliminary report snapshot'),
      lines:
        pdfLines.length > 0
          ? pdfLines
          : [
              {
                label: 'Snapshot Data',
                status: 'info',
                detail: JSON.stringify(report.findingsPayload).slice(0, 600),
              },
            ],
      limitations: report.limitations ?? [],
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <button
          type="button"
          onClick={() => navigate('/growth-lab')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#681F43]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Growth Lab
        </button>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border border-[#D8CCB8] bg-white hover:bg-[#F3EBDD] rounded-sm"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#FAF6F0] bg-[#681F43] hover:bg-[#43162F] rounded-sm"
          >
            <Download className="w-4 h-4" />
            Download PDF
          </button>
        </div>
      </div>

      <div className="bg-white border border-[#E4DAC9] rounded-sm overflow-hidden">
        <div className="bg-[#681F43] text-[#FAF6F0] p-8 space-y-2">
          <div className="text-xs text-[#C79A62] font-semibold tracking-wider">
            {MODE_LABELS[report.mode] || report.mode} · Ref {report.referenceCode}
          </div>
          <h1 className="font-display text-3xl font-semibold">
            Preliminary Growth Report
          </h1>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#EBDCE3]">
            <span>Generated {new Date(report.createdAt).toLocaleString()}</span>
            {report.targetUrl && <span>· {report.targetUrl}</span>}
            {!report.targetUrl && report.businessName && <span>· {report.businessName}</span>}
          </div>
        </div>

        <div className="p-8 space-y-8">
          {(report.score !== null || report.scoreLabel) && (
            <div className="p-5 bg-[#FAF6F0] border border-[#E4DAC9] rounded-sm flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-[#9F7541]">Summary</div>
                <div className="text-sm font-semibold text-[#242326] mt-0.5">
                  {report.scoreLabel}
                </div>
              </div>
              {report.score !== null && (
                <div className="font-mono-tabular text-3xl font-semibold text-[#681F43]">
                  {report.score}/100
                </div>
              )}
            </div>
          )}

          {pdfLines.length > 0 && (
            <div className="divide-y divide-[#E4DAC9]">
              {pdfLines.map((line, i) => (
                <div key={`${line.label}-${i}`} className="py-4 space-y-1">
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="text-sm font-semibold text-[#242326]">{line.label}</h2>
                    <span className="text-xs font-mono-tabular text-[#681F43]">
                      {line.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-sm text-[#242326]">{line.detail}</p>
                  {line.recommendation && (
                    <p className="text-xs text-[#5A575E]">Next action: {line.recommendation}</p>
                  )}
                </div>
              ))}
            </div>
          )}

          {report.limitations?.length > 0 && (
            <div className="pt-6 border-t border-[#E4DAC9] space-y-2">
              <h2 className="text-sm font-semibold text-[#681F43]">
                Scope, Limitations &amp; Unverified Items
              </h2>
              <ul className="space-y-1.5 text-xs text-[#5A575E] list-disc pl-5">
                {report.limitations.map((lim) => (
                  <li key={lim}>{lim}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
