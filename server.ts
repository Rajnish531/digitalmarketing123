import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import {
  addLeadNoteAdmin,
  createLead,
  exportFullDataSnapshot,
  getAdminDashboardStats,
  getLeadDetailAdmin,
  getPublicAuditByReference,
  listActiveServices,
  listActivityLogsAdmin,
  listAllServicesAdmin,
  listAuditsAdmin,
  listLeadsAdmin,
  listNotificationsAdmin,
  listTeamMembersAdmin,
  markAllNotificationsRead,
  saveAuditRecord,
  seedDefaultServicesIfEmpty,
  updateLeadAdmin,
  updateServiceRecord,
} from './src/db/repository.ts';
import { requireAdmin, requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import { runPreliminarySeoAudit } from './src/lib/seoAnalyzer.ts';
import {
  auditSaveSchema,
  leadCreateSchema,
  leadNoteCreateSchema,
  leadUpdateSchema,
  seoCheckSchema,
  serviceUpdateSchema,
} from './src/lib/validation.ts';
import { DEFAULT_SERVICES } from './src/data/defaultServices.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env['PORT'] ?? 3000);
const isProd = process.env['NODE_ENV'] === 'production';

// Basic trust proxy for Cloud Run reverse proxy IP handling
app.set('trust proxy', 1);

// Minimal, safe security headers (compatible with AI Studio iframe preview)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

app.use(express.json({ limit: '512kb' }));

// Lightweight in-memory rate limiter for public endpoints
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function rateLimit(keyPrefix: string, maxRequests: number, windowMs: number) {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${keyPrefix}:${ip}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    if (bucket.count >= maxRequests) {
      res.status(429).json({
        error: 'Too many requests in a short period. Please wait a minute and try again.',
      });
      return;
    }
    bucket.count++;
    next();
  };
}

// Periodically prune expired rate limit entries
setInterval(() => {
  const now = Date.now();
  for (const [key, val] of rateBuckets.entries()) {
    if (now > val.resetAt) rateBuckets.delete(key);
  }
}, 5 * 60_000).unref();

function escapeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? '' : String(value);
  // Neutralize spreadsheet formula injection
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

// SEO assets: robots.txt and sitemap.xml
app.get('/robots.txt', (req, res) => {
  const host = `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${host}/sitemap.xml\n`,
  );
});

app.get('/sitemap.xml', (req, res) => {
  const baseUrl = (process.env['VITE_SITE_URL'] || `${req.protocol}://${req.get('host')}`).replace(
    /\/+$/,
    '',
  );
  const routes = [
    '/',
    '/services',
    '/growth-lab',
    '/contact',
    '/privacy-policy',
    '/terms',
    ...DEFAULT_SERVICES.map((s) => `/services/${s.slug}`),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
    .map((r) => `  <url><loc>${baseUrl}${r}</loc></url>`)
    .join('\n')}\n</urlset>`;
  res.type('application/xml').send(xml);
});

// ---- PUBLIC API ROUTES ----

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'gi-digital-web' });
});

app.get('/api/services', async (_req, res) => {
  try {
    const rows = await listActiveServices();
    res.json({ services: rows });
  } catch (error) {
    console.error('GET /api/services failed:', error);
    // Graceful fallback to static service copy for public catalog reads if DB briefly cold-starts
    res.json({
      services: DEFAULT_SERVICES.map((s, idx) => ({
        id: `default-${idx}`,
        ...s,
        isActive: true,
        updatedAt: new Date().toISOString(),
      })),
    });
  }
});

// Preliminary Website SEO Checker (SSRF-hardened live HTML fetch)
app.post('/api/tools/seo-check', rateLimit('seo', 12, 60_000), async (req, res) => {
  const parsed = seoCheckSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid URL input.' });
    return;
  }

  try {
    const result = await runPreliminarySeoAudit(parsed.data.url);
    let referenceCode: string | null = null;
    try {
      const saved = await saveAuditRecord({
        toolType: 'seo_checker',
        mode: 'live_audit',
        targetUrl: result.finalUrl,
        businessName: new URL(result.finalUrl).hostname,
        score: null,
        scoreLabel: `${result.summary.passed} passed · ${result.summary.warnings} warnings · ${result.summary.issues} issues`,
        inputPayload: { url: parsed.data.url },
        findingsPayload: result as unknown as Record<string, unknown>,
        limitations: result.limitations,
      });
      referenceCode = saved.referenceCode;
    } catch (dbErr) {
      // Do not block preliminary SEO check result if audit persistence has a transient error
      console.error('Audit persistence skipped:', dbErr);
    }

    res.json({ result, referenceCode });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unable to inspect that website URL.';
    res.status(400).json({ error: message });
  }
});

// Save a manual checklist or interactive audit snapshot for shareable report & lead reference
app.post('/api/audits', rateLimit('audit', 20, 60_000), async (req, res) => {
  const parsed = auditSaveSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid audit payload.' });
    return;
  }

  try {
    const saved = await saveAuditRecord(parsed.data);
    res.status(201).json({ audit: saved, referenceCode: saved.referenceCode });
  } catch (error) {
    console.error('POST /api/audits failed:', error);
    res.status(500).json({ error: 'Unable to save audit snapshot right now.' });
  }
});

// Public-safe shareable report lookup by unique reference code (zero PII returned)
app.get('/api/reports/:reference', rateLimit('report', 30, 60_000), async (req, res) => {
  const ref = String(req.params['reference'] ?? '').trim();
  if (!/^AUD-\d{4}-[A-Z0-9]{6}$/i.test(ref)) {
    res.status(400).json({ error: 'Invalid report reference format.' });
    return;
  }

  try {
    const report = await getPublicAuditByReference(ref);
    if (!report) {
      res.status(404).json({ error: 'Report not found.' });
      return;
    }
    res.json({ report });
  } catch (error) {
    console.error('GET /api/reports/:ref failed:', error);
    res.status(500).json({ error: 'Unable to retrieve report.' });
  }
});

// Persistent Lead Capture (never returns success before DB confirms write)
app.post('/api/leads', rateLimit('lead', 10, 60_000), async (req, res) => {
  const parsed = leadCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message ?? 'Please review the required fields.',
      issues: parsed.error.issues,
    });
    return;
  }

  try {
    const lead = await createLead({
      fullName: parsed.data.fullName,
      businessName: parsed.data.businessName,
      mobile: parsed.data.mobile,
      whatsapp: parsed.data.whatsapp,
      email: parsed.data.email,
      websiteUrl: parsed.data.websiteUrl,
      city: parsed.data.city,
      country: parsed.data.country,
      interestedService: parsed.data.interestedService,
      monthlyBudget: parsed.data.monthlyBudget,
      requirement: parsed.data.requirement,
      leadSource: parsed.data.leadSource,
      toolType: parsed.data.toolType,
      auditReference: parsed.data.auditReference,
      utmSource: parsed.data.utmSource,
      utmMedium: parsed.data.utmMedium,
      utmCampaign: parsed.data.utmCampaign,
      referrer: parsed.data.referrer,
      consentContact: parsed.data.consentContact,
      consentMarketing: parsed.data.consentMarketing,
    });

    res.status(201).json({
      ok: true,
      referenceCode: lead.referenceCode,
      createdAt: lead.createdAt,
      message: 'Your enquiry has been saved. Our team will follow up shortly.',
    });
  } catch (error) {
    console.error('POST /api/leads failed:', error);
    res.status(500).json({
      error:
        error instanceof Error
          ? error.message
          : 'We could not save your enquiry right now. Your details remain in the form — please retry.',
    });
  }
});

// ---- PROTECTED ADMIN API ROUTES ----

app.get('/api/admin/me', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  res.json({ admin: req.admin });
});

app.get('/api/admin/dashboard', requireAuth, requireAdmin, async (_req: AuthRequest, res) => {
  try {
    await seedDefaultServicesIfEmpty();
    const stats = await getAdminDashboardStats();
    res.json(stats);
  } catch (error) {
    console.error('GET /api/admin/dashboard failed:', error);
    res.status(500).json({ error: 'Unable to load dashboard metrics.' });
  }
});

app.get('/api/admin/leads', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const search = typeof req.query['search'] === 'string' ? req.query['search'] : undefined;
    const status = typeof req.query['status'] === 'string' ? req.query['status'] : undefined;
    const service = typeof req.query['service'] === 'string' ? req.query['service'] : undefined;
    const rows = await listLeadsAdmin({ search, status, service });
    res.json({ leads: rows });
  } catch (error) {
    console.error('GET /api/admin/leads failed:', error);
    res.status(500).json({ error: 'Unable to fetch leads.' });
  }
});

app.get('/api/admin/leads/export.csv', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const rows = await listLeadsAdmin({ limit: 500 });
    const header = [
      'Reference',
      'Created At',
      'Status',
      'Full Name',
      'Business Name',
      'Mobile',
      'WhatsApp',
      'Email',
      'Website',
      'City',
      'Country',
      'Service',
      'Monthly Budget',
      'Source',
      'Tool Type',
      'Audit Ref',
      'UTM Source',
      'Follow-Up Date',
      'Consent Contact',
      'Consent Marketing',
      'Requirement',
    ];
    const lines = [
      header.map(escapeCsvCell).join(','),
      ...rows.map((l) =>
        [
          l.referenceCode,
          l.createdAt instanceof Date ? l.createdAt.toISOString() : l.createdAt,
          l.status,
          l.fullName,
          l.businessName,
          l.mobile,
          l.whatsapp ?? '',
          l.email ?? '',
          l.websiteUrl ?? '',
          l.city ?? '',
          l.country,
          l.interestedService,
          l.monthlyBudget ?? '',
          l.leadSource,
          l.toolType ?? '',
          l.auditReference ?? '',
          l.utmSource ?? '',
          l.followUpDate ?? '',
          l.consentContact ? 'Yes' : 'No',
          l.consentMarketing ? 'Yes' : 'No',
          l.requirement ?? '',
        ]
          .map(escapeCsvCell)
          .join(','),
      ),
    ];

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="gi-digital-leads.csv"');
    res.send(lines.join('\n'));
  } catch (error) {
    console.error('CSV export failed:', error);
    res.status(500).json({ error: 'Unable to export CSV.' });
  }
});

app.get('/api/admin/leads/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const id = String(req.params['id'] ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    res.status(400).json({ error: 'Invalid lead identifier.' });
    return;
  }
  try {
    const detail = await getLeadDetailAdmin(id);
    if (!detail) {
      res.status(404).json({ error: 'Lead not found.' });
      return;
    }
    res.json(detail);
  } catch (error) {
    console.error('GET /api/admin/leads/:id failed:', error);
    res.status(500).json({ error: 'Unable to fetch lead details.' });
  }
});

app.patch('/api/admin/leads/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const id = String(req.params['id'] ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    res.status(400).json({ error: 'Invalid lead identifier.' });
    return;
  }
  const parsed = leadUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid update payload.' });
    return;
  }
  try {
    const updated = await updateLeadAdmin(id, parsed.data, req.admin!);
    if (!updated) {
      res.status(404).json({ error: 'Lead not found.' });
      return;
    }
    res.json({ lead: updated });
  } catch (error) {
    console.error('PATCH /api/admin/leads/:id failed:', error);
    res.status(500).json({ error: 'Unable to update lead.' });
  }
});

app.post('/api/admin/leads/:id/notes', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const id = String(req.params['id'] ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    res.status(400).json({ error: 'Invalid lead identifier.' });
    return;
  }
  const parsed = leadNoteCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Note text is required.' });
    return;
  }
  try {
    const note = await addLeadNoteAdmin(id, parsed.data.noteText, req.admin!);
    res.status(201).json({ note });
  } catch (error) {
    console.error('POST /api/admin/leads/:id/notes failed:', error);
    res.status(500).json({ error: 'Unable to save note.' });
  }
});

app.get('/api/admin/audits', requireAuth, requireAdmin, async (_req: AuthRequest, res) => {
  try {
    const rows = await listAuditsAdmin();
    res.json({ audits: rows });
  } catch (error) {
    console.error('GET /api/admin/audits failed:', error);
    res.status(500).json({ error: 'Unable to load audits.' });
  }
});

app.get('/api/admin/team', requireAuth, requireAdmin, async (_req: AuthRequest, res) => {
  try {
    const members = await listTeamMembersAdmin();
    res.json({ members });
  } catch (error) {
    console.error('GET /api/admin/team failed:', error);
    res.status(500).json({ error: 'Unable to load team members.' });
  }
});

app.get('/api/admin/services', requireAuth, requireAdmin, async (_req: AuthRequest, res) => {
  try {
    await seedDefaultServicesIfEmpty();
    const rows = await listAllServicesAdmin();
    res.json({ services: rows });
  } catch (error) {
    console.error('GET /api/admin/services failed:', error);
    res.status(500).json({ error: 'Unable to load services.' });
  }
});

app.patch('/api/admin/services/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  const id = String(req.params['id'] ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    res.status(400).json({ error: 'Invalid service ID.' });
    return;
  }
  const parsed = serviceUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid service payload.' });
    return;
  }
  try {
    const updated = await updateServiceRecord(id, parsed.data, req.admin!);
    if (!updated) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    res.json({ service: updated });
  } catch (error) {
    console.error('PATCH /api/admin/services/:id failed:', error);
    res.status(500).json({ error: 'Unable to update service.' });
  }
});

app.get('/api/admin/notifications', requireAuth, requireAdmin, async (_req: AuthRequest, res) => {
  try {
    const rows = await listNotificationsAdmin();
    res.json({ notifications: rows });
  } catch (error) {
    console.error('GET /api/admin/notifications failed:', error);
    res.status(500).json({ error: 'Unable to load notifications.' });
  }
});

app.post('/api/admin/notifications/read-all', requireAuth, requireAdmin, async (_req: AuthRequest, res) => {
  try {
    await markAllNotificationsRead();
    res.json({ ok: true });
  } catch (error) {
    console.error('POST /api/admin/notifications/read-all failed:', error);
    res.status(500).json({ error: 'Unable to mark notifications read.' });
  }
});

app.get('/api/admin/activity', requireAuth, requireAdmin, async (_req: AuthRequest, res) => {
  try {
    const rows = await listActivityLogsAdmin();
    res.json({ logs: rows });
  } catch (error) {
    console.error('GET /api/admin/activity failed:', error);
    res.status(500).json({ error: 'Unable to load activity log.' });
  }
});

app.get('/api/admin/export/snapshot.json', requireAuth, requireAdmin, async (_req: AuthRequest, res) => {
  try {
    const snapshot = await exportFullDataSnapshot();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="gi-digital-postgres-export.json"');
    res.send(JSON.stringify(snapshot, null, 2));
  } catch (error) {
    console.error('JSON export failed:', error);
    res.status(500).json({ error: 'Unable to export database snapshot.' });
  }
});

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found.' });
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GI DIGITAL server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
