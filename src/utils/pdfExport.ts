import { jsPDF } from 'jspdf';

export interface PdfReportLine {
  label: string;
  status: string;
  detail: string;
  recommendation?: string;
}

export function downloadAuditReportPdf(params: {
  title: string;
  referenceCode?: string | null;
  target?: string | null;
  modeLabel: string;
  generatedAt: string;
  summaryLine: string;
  lines: PdfReportLine[];
  limitations: string[];
}) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 44;
  const pageWidth = doc.internal.pageSize.getWidth();
  const maxWidth = pageWidth - margin * 2;
  let y = 48;

  const ensureSpace = (needed: number) => {
    if (y + needed > doc.internal.pageSize.getHeight() - 50) {
      doc.addPage();
      y = 48;
    }
  };

  // Header bar in Deep Burgundy
  doc.setFillColor(104, 31, 67);
  doc.rect(0, 0, pageWidth, 86, 'F');

  doc.setTextColor(243, 235, 221);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('GI DIGITAL', margin, 36);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(199, 154, 98);
  doc.text('BY GLOBAL INFOSOFT  ·  Digital Presence. Measurable Growth.', margin, 54);

  doc.setTextColor(243, 235, 221);
  doc.setFontSize(9);
  doc.text(
    `Generated: ${new Date(params.generatedAt).toLocaleString()}`,
    pageWidth - margin,
    36,
    { align: 'right' },
  );
  if (params.referenceCode) {
    doc.text(`Ref: ${params.referenceCode}`, pageWidth - margin, 54, { align: 'right' });
  }

  y = 114;

  // Report title
  doc.setTextColor(36, 35, 38);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(params.title, margin, y);
  y += 20;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(90, 87, 94);
  doc.text(`Mode: ${params.modeLabel}`, margin, y);
  y += 14;
  if (params.target) {
    const targetLines = doc.splitTextToSize(`Target: ${params.target}`, maxWidth);
    doc.text(targetLines, margin, y);
    y += targetLines.length * 13 + 4;
  }

  // Summary box
  doc.setFillColor(243, 235, 221);
  const sumLines = doc.splitTextToSize(params.summaryLine, maxWidth - 20);
  const boxHeight = sumLines.length * 14 + 20;
  doc.rect(margin, y, maxWidth, boxHeight, 'F');
  doc.setTextColor(67, 22, 47);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(sumLines, margin + 10, y + 18);
  y += boxHeight + 22;

  // Findings
  doc.setTextColor(36, 35, 38);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Preliminary Findings', margin, y);
  y += 14;
  doc.setDrawColor(228, 218, 201);
  doc.line(margin, y, pageWidth - margin, y);
  y += 16;

  for (const item of params.lines) {
    const detailLines = doc.splitTextToSize(item.detail, maxWidth - 16);
    const recLines = item.recommendation
      ? doc.splitTextToSize(`Next action: ${item.recommendation}`, maxWidth - 16)
      : [];
    const blockH = 16 + detailLines.length * 12 + recLines.length * 12 + 12;
    ensureSpace(blockH);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(67, 22, 47);
    doc.text(`${item.label}  —  [${item.status.toUpperCase()}]`, margin, y);
    y += 14;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(36, 35, 38);
    doc.text(detailLines, margin + 8, y);
    y += detailLines.length * 12;

    if (recLines.length > 0) {
      doc.setTextColor(90, 87, 94);
      doc.text(recLines, margin + 8, y + 2);
      y += recLines.length * 12 + 4;
    }

    y += 8;
    doc.setDrawColor(235, 228, 216);
    doc.line(margin, y - 4, pageWidth - margin, y - 4);
  }

  // Limitations section
  ensureSpace(80);
  y += 12;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(104, 31, 67);
  doc.text('Scope, Limitations & Honesty Disclosure', margin, y);
  y += 14;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(90, 87, 94);
  for (const lim of params.limitations) {
    const lLines = doc.splitTextToSize(`• ${lim}`, maxWidth - 8);
    ensureSpace(lLines.length * 12 + 6);
    doc.text(lLines, margin + 4, y);
    y += lLines.length * 12 + 2;
  }

  const fileSlug = (params.referenceCode || 'gi-digital-preliminary-report')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-');
  doc.save(`${fileSlug}.pdf`);
}
