import dns from 'node:dns/promises';
import http from 'node:http';
import https from 'node:https';
import * as cheerio from 'cheerio';
import { isPrivateOrReservedIp, validatePublicHttpUrl } from './urlSafety.ts';

export interface SeoFinding {
  id: string;
  label: string;
  status: 'pass' | 'warning' | 'issue' | 'info';
  priority: 'high' | 'medium' | 'low';
  observed: string;
  recommendation: string;
}

export interface SeoAuditResult {
  scannedUrl: string;
  finalUrl: string;
  checkedAt: string;
  httpStatus: number;
  isHttps: boolean;
  responseTimeMs: number;
  contentBytes: number;
  lighthouseStatus: string;
  summary: {
    passed: number;
    warnings: number;
    issues: number;
    checkableLinksTested: number;
  };
  metadata: {
    title: string | null;
    titleLength: number;
    metaDescription: string | null;
    metaDescriptionLength: number;
    canonicalUrl: string | null;
    robotsMeta: string | null;
    viewport: string | null;
    ogTitle: string | null;
    ogDescription: string | null;
    ogImage: string | null;
    h1Count: number;
    h1Sample: string[];
    headingCounts: { h1: number; h2: number; h3: number; h4: number };
    imagesTotal: number;
    imagesMissingAlt: number;
    internalLinksCount: number;
    externalLinksCount: number;
    sitemapFound: boolean | null;
    sitemapStatus: string;
    formsCount: number;
    ctaButtonsCount: number;
  };
  findings: SeoFinding[];
  limitations: string[];
}

const MAX_REDIRECTS = 4;
const MAX_BODY_BYTES = 1_500_000; // 1.5 MB cap
const REQUEST_TIMEOUT_MS = 8_000;

interface SafeFetchResponse {
  status: number;
  headers: http.IncomingHttpHeaders;
  body: string;
  finalUrl: string;
  bytes: number;
  elapsedMs: number;
}

async function resolveAndValidateHost(hostname: string): Promise<string> {
  const bare = hostname.replace(/^\[|\]$/g, '');
  if (/^\d+\.\d+\.\d+\.\d+$/.test(bare) || bare.includes(':')) {
    if (isPrivateOrReservedIp(bare)) {
      throw new Error('Private, loopback, or reserved IP addresses cannot be scanned.');
    }
    return bare;
  }

  const records = await dns.lookup(bare, { all: true, verbatim: true });
  if (!records || records.length === 0) {
    throw new Error(`Could not resolve DNS records for ${hostname}.`);
  }

  for (const rec of records) {
    if (isPrivateOrReservedIp(rec.address)) {
      throw new Error(`Blocked host ${hostname}: resolves to a non-public address.`);
    }
  }
  return records[0].address;
}

function fetchPinnedUrl(
  targetUrl: URL,
  pinnedAddress: string,
  method: 'GET' | 'HEAD' = 'GET',
  requireHtml = true,
): Promise<{ status: number; headers: http.IncomingHttpHeaders; body: string; bytes: number }> {
  return new Promise((resolve, reject) => {
    const isHttps = targetUrl.protocol === 'https:';
    const client = isHttps ? https : http;
    const port = targetUrl.port ? Number(targetUrl.port) : isHttps ? 443 : 80;
    const family = pinnedAddress.includes(':') ? 6 : 4;

    const req = client.request(
      {
        protocol: targetUrl.protocol,
        hostname: targetUrl.hostname,
        servername: isHttps ? targetUrl.hostname : undefined,
        port,
        path: `${targetUrl.pathname}${targetUrl.search}`,
        method,
        timeout: REQUEST_TIMEOUT_MS,
        headers: {
          'User-Agent': 'GIDigitalPreliminaryAuditBot/1.0 (+https://globalinfosoft.in)',
          Accept: requireHtml ? 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.1' : '*/*',
          'Accept-Encoding': 'identity',
        },
        lookup: (_host, _opts, cb) => {
          cb(null, pinnedAddress, family);
        },
      },
      (res) => {
        const status = res.statusCode ?? 0;
        const contentType = String(res.headers['content-type'] ?? '').toLowerCase();

        // Allow redirects to be handled by caller without consuming large bodies
        if (status >= 300 && status < 400 && res.headers.location) {
          res.resume();
          resolve({ status, headers: res.headers, body: '', bytes: 0 });
          return;
        }

        if (method === 'HEAD') {
          res.resume();
          resolve({ status, headers: res.headers, body: '', bytes: 0 });
          return;
        }

        if (
          requireHtml &&
          contentType &&
          !contentType.includes('text/html') &&
          !contentType.includes('application/xhtml+xml')
        ) {
          res.destroy();
          reject(new Error(`URL returned non-HTML content (${contentType.split(';')[0]}).`));
          return;
        }

        const chunks: Buffer[] = [];
        let total = 0;

        res.on('data', (chunk: Buffer) => {
          total += chunk.length;
          if (total > MAX_BODY_BYTES) {
            res.destroy();
            reject(new Error('Response exceeded the 1.5 MB preliminary scan limit.'));
            return;
          }
          chunks.push(chunk);
        });

        res.on('end', () => {
          resolve({
            status,
            headers: res.headers,
            body: Buffer.concat(chunks).toString('utf8'),
            bytes: total,
          });
        });

        res.on('error', (err) => reject(err));
      },
    );

    req.on('timeout', () => {
      req.destroy(new Error('Request timed out after 8 seconds.'));
    });
    req.on('error', (err) => reject(err));
    req.end();
  });
}

async function safeFetchWithRedirects(
  rawUrl: string,
  method: 'GET' | 'HEAD' = 'GET',
  requireHtml = true,
): Promise<SafeFetchResponse> {
  const started = Date.now();
  let currentUrl = rawUrl;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const check = validatePublicHttpUrl(currentUrl);
    if (!check.ok || !check.normalizedUrl || !check.hostname) {
      throw new Error(check.error ?? 'Blocked URL.');
    }

    const parsed = new URL(check.normalizedUrl);
    const pinnedIp = await resolveAndValidateHost(parsed.hostname);
    const res = await fetchPinnedUrl(parsed, pinnedIp, method, requireHtml);

    if (res.status >= 300 && res.status < 400 && res.headers.location) {
      if (hop === MAX_REDIRECTS) {
        throw new Error(`Exceeded maximum redirect limit (${MAX_REDIRECTS}).`);
      }
      currentUrl = new URL(res.headers.location, parsed.toString()).toString();
      continue;
    }

    return {
      status: res.status,
      headers: res.headers,
      body: res.body,
      finalUrl: parsed.toString(),
      bytes: res.bytes,
      elapsedMs: Date.now() - started,
    };
  }

  throw new Error('Too many redirects.');
}

export async function runPreliminarySeoAudit(rawUrl: string): Promise<SeoAuditResult> {
  const initialValidation = validatePublicHttpUrl(rawUrl);
  if (!initialValidation.ok || !initialValidation.normalizedUrl) {
    throw new Error(initialValidation.error ?? 'Invalid URL.');
  }

  const page = await safeFetchWithRedirects(initialValidation.normalizedUrl, 'GET', true);
  const finalParsed = new URL(page.finalUrl);
  const isHttps = finalParsed.protocol === 'https:';
  const $ = cheerio.load(page.body);

  const title = $('title').first().text().trim() || null;
  const titleLength = title?.length ?? 0;
  const metaDescription =
    $('meta[name="description" i]').first().attr('content')?.trim() || null;
  const metaDescriptionLength = metaDescription?.length ?? 0;
  const canonicalUrl = $('link[rel="canonical" i]').first().attr('href')?.trim() || null;
  const robotsMeta = $('meta[name="robots" i]').first().attr('content')?.trim() || null;
  const viewport = $('meta[name="viewport" i]').first().attr('content')?.trim() || null;
  const ogTitle = $('meta[property="og:title" i]').first().attr('content')?.trim() || null;
  const ogDescription =
    $('meta[property="og:description" i]').first().attr('content')?.trim() || null;
  const ogImage = $('meta[property="og:image" i]').first().attr('content')?.trim() || null;

  const h1Els = $('h1');
  const h1Count = h1Els.length;
  const h1Sample = h1Els
    .slice(0, 3)
    .map((_, el) => $(el).text().replace(/\s+/g, ' ').trim().slice(0, 120))
    .get();

  const headingCounts = {
    h1: h1Count,
    h2: $('h2').length,
    h3: $('h3').length,
    h4: $('h4').length,
  };

  const imgs = $('img');
  const imagesTotal = imgs.length;
  let imagesMissingAlt = 0;
  imgs.each((_, el) => {
    const alt = $(el).attr('alt');
    if (alt === undefined || alt.trim() === '') {
      imagesMissingAlt++;
    }
  });

  const internalUrls = new Set<string>();
  let externalLinksCount = 0;
  $('a[href]').each((_, el) => {
    const href = ($(el).attr('href') ?? '').trim();
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) {
      return;
    }
    try {
      const resolved = new URL(href, finalParsed.toString());
      if (resolved.hostname.toLowerCase() === finalParsed.hostname.toLowerCase()) {
        internalUrls.add(resolved.origin + resolved.pathname);
      } else if (resolved.protocol === 'http:' || resolved.protocol === 'https:') {
        externalLinksCount++;
      }
    } catch {
      // ignore malformed href
    }
  });

  const formsCount = $('form').length;
  const ctaButtonsCount = $('button, a[role="button"], input[type="submit"]').length;

  // Safely probe sitemap.xml at origin
  let sitemapFound: boolean | null = null;
  let sitemapStatus = 'Not checked';
  try {
    const smUrl = `${finalParsed.origin}/sitemap.xml`;
    const sm = await safeFetchWithRedirects(smUrl, 'HEAD', false);
    sitemapFound = sm.status >= 200 && sm.status < 300;
    sitemapStatus = sitemapFound
      ? `Accessible (HTTP ${sm.status})`
      : `Not found at default /sitemap.xml (HTTP ${sm.status})`;
  } catch {
    sitemapFound = false;
    sitemapStatus = 'Could not verify /sitemap.xml (timeout or restricted).';
  }

  // Safely test up to 3 internal links via HEAD for basic broken-link sampling
  const sampleLinks = Array.from(internalUrls)
    .filter((u) => u !== finalParsed.origin + finalParsed.pathname)
    .slice(0, 3);
  let brokenSampled = 0;
  let checkableLinksTested = 0;
  for (const link of sampleLinks) {
    try {
      const check = await safeFetchWithRedirects(link, 'HEAD', false);
      checkableLinksTested++;
      if (check.status >= 400) brokenSampled++;
    } catch {
      // skip blocked/slow link
    }
  }

  const findings: SeoFinding[] = [];

  findings.push({
    id: 'https',
    label: 'HTTPS Security',
    status: isHttps ? 'pass' : 'issue',
    priority: isHttps ? 'low' : 'high',
    observed: isHttps ? 'Served over HTTPS.' : 'Served over insecure HTTP.',
    recommendation: isHttps
      ? 'Keep HSTS and canonical HTTPS redirects consistent.'
      : 'Install an SSL certificate and redirect all HTTP traffic to HTTPS.',
  });

  findings.push({
    id: 'title',
    label: 'Page Title Tag',
    status:
      titleLength === 0
        ? 'issue'
        : titleLength >= 30 && titleLength <= 65
          ? 'pass'
          : 'warning',
    priority: titleLength === 0 ? 'high' : 'medium',
    observed: title ? `"${title}" (${titleLength} chars)` : 'Missing <title> tag.',
    recommendation:
      titleLength === 0
        ? 'Add a clear, unique <title> between 30–60 characters containing your primary topic and brand.'
        : titleLength > 65
          ? 'Shorten title toward 50–60 characters so search results do not truncate key context.'
          : titleLength < 30
            ? 'Expand the title slightly to clarify what service or value the page offers.'
            : 'Title length is within standard search display guidelines.',
  });

  findings.push({
    id: 'meta_description',
    label: 'Meta Description',
    status:
      metaDescriptionLength === 0
        ? 'issue'
        : metaDescriptionLength >= 100 && metaDescriptionLength <= 165
          ? 'pass'
          : 'warning',
    priority: metaDescriptionLength === 0 ? 'high' : 'medium',
    observed: metaDescription
      ? `${metaDescriptionLength} characters found.`
      : 'No meta description tag detected.',
    recommendation:
      metaDescriptionLength === 0
        ? 'Add a concise 120–155 character summary explaining the offer and next action.'
        : metaDescriptionLength > 165
          ? 'Tighten to ~155 characters to prevent mid-sentence truncation in search snippets.'
          : metaDescriptionLength < 100
            ? 'Add a little more specificity about services, location, or value.'
            : 'Meta description length looks balanced.',
  });

  findings.push({
    id: 'h1',
    label: 'H1 Heading Presence',
    status: h1Count === 1 ? 'pass' : h1Count === 0 ? 'issue' : 'warning',
    priority: h1Count === 0 ? 'high' : 'medium',
    observed:
      h1Count === 0
        ? 'No <h1> heading found in initial HTML.'
        : `${h1Count} <h1> tag(s): ${h1Sample.join(' | ')}`,
    recommendation:
      h1Count === 1
        ? 'Single primary H1 heading detected.'
        : h1Count === 0
          ? 'Add one clear H1 describing the page’s primary topic. Note: JS-rendered pages may inject headings after load.'
          : 'Consolidate to one primary H1 per page for clearer document hierarchy.',
  });

  findings.push({
    id: 'hierarchy',
    label: 'Heading Hierarchy (H1–H4)',
    status: headingCounts.h2 > 0 ? 'pass' : 'warning',
    priority: 'low',
    observed: `H1: ${headingCounts.h1} · H2: ${headingCounts.h2} · H3: ${headingCounts.h3} · H4: ${headingCounts.h4}`,
    recommendation:
      headingCounts.h2 > 0
        ? 'Logical subheadings detected across the page.'
        : 'Structure content sections using H2 and H3 subheadings for readability and scannability.',
  });

  findings.push({
    id: 'canonical',
    label: 'Canonical URL',
    status: canonicalUrl ? 'pass' : 'warning',
    priority: 'medium',
    observed: canonicalUrl ? canonicalUrl : 'No <link rel="canonical"> tag found.',
    recommendation: canonicalUrl
      ? 'Verify the canonical URL matches your preferred indexable URL version.'
      : 'Add a self-referencing canonical URL to prevent duplicate-content ambiguity.',
  });

  const isNoindex = robotsMeta?.toLowerCase().includes('noindex') ?? false;
  findings.push({
    id: 'robots',
    label: 'Robots Meta Directive',
    status: isNoindex ? 'warning' : 'pass',
    priority: isNoindex ? 'high' : 'low',
    observed: robotsMeta ? robotsMeta : 'No restrictive robots meta tag (default index, follow).',
    recommendation: isNoindex
      ? 'Page contains "noindex" — confirm this is intentional if you want it appearing in Google Search.'
      : 'No accidental noindex directive detected in initial HTML.',
  });

  findings.push({
    id: 'viewport',
    label: 'Mobile Viewport Meta Tag',
    status: viewport ? 'pass' : 'issue',
    priority: viewport ? 'low' : 'high',
    observed: viewport ? viewport : 'Missing mobile viewport meta tag.',
    recommendation: viewport
      ? 'Mobile viewport scaling is configured.'
      : 'Add <meta name="viewport" content="width=device-width, initial-scale=1"> for proper mobile rendering.',
  });

  findings.push({
    id: 'sitemap',
    label: 'Sitemap Discovery (/sitemap.xml)',
    status: sitemapFound ? 'pass' : 'warning',
    priority: 'medium',
    observed: sitemapStatus,
    recommendation: sitemapFound
      ? 'Confirm your sitemap is submitted inside Google Search Console.'
      : 'Publish an XML sitemap at /sitemap.xml and submit it via Google Search Console (note: sitemaps can also live at custom URLs referenced in robots.txt).',
  });

  findings.push({
    id: 'alt_text',
    label: 'Image Alt Attribute Coverage',
    status:
      imagesTotal === 0
        ? 'info'
        : imagesMissingAlt === 0
          ? 'pass'
          : imagesMissingAlt <= 2
            ? 'warning'
            : 'issue',
    priority: imagesMissingAlt > 2 ? 'medium' : 'low',
    observed:
      imagesTotal === 0
        ? 'No <img> elements found in initial HTML.'
        : `${imagesTotal - imagesMissingAlt} of ${imagesTotal} images have non-empty alt text (${imagesMissingAlt} missing).`,
    recommendation:
      imagesMissingAlt === 0
        ? 'All checked images include descriptive alt attributes.'
        : 'Add concise, descriptive alt text to meaningful images for accessibility and image search clarity.',
  });

  findings.push({
    id: 'og',
    label: 'Open Graph Social Tags',
    status: ogTitle && ogDescription ? (ogImage ? 'pass' : 'warning') : 'warning',
    priority: 'low',
    observed: `og:title: ${ogTitle ? 'Present' : 'Missing'} · og:description: ${ogDescription ? 'Present' : 'Missing'} · og:image: ${ogImage ? 'Present' : 'Missing'}`,
    recommendation:
      ogTitle && ogDescription && ogImage
        ? 'Core Open Graph sharing metadata is present.'
        : 'Add og:title, og:description, and og:image for clean previews on WhatsApp, LinkedIn, and Facebook.',
  });

  findings.push({
    id: 'links',
    label: 'Internal & External Links (Sampled)',
    status: brokenSampled > 0 ? 'warning' : 'info',
    priority: brokenSampled > 0 ? 'medium' : 'low',
    observed: `${internalUrls.size} internal · ${externalLinksCount} external · ${checkableLinksTested} internal links sampled (${brokenSampled} returned 4xx/5xx).`,
    recommendation:
      brokenSampled > 0
        ? 'Inspect internal links returning error codes and update or redirect broken paths.'
        : 'Run a full site crawl during a detailed audit to inspect all internal links beyond this quick sample.',
  });

  return {
    scannedUrl: initialValidation.normalizedUrl,
    finalUrl: page.finalUrl,
    checkedAt: new Date().toISOString(),
    httpStatus: page.status,
    isHttps,
    responseTimeMs: page.elapsedMs,
    contentBytes: page.bytes,
    lighthouseStatus: 'Not measured in this runtime (HTML technical audit performed instead).',
    summary: {
      passed: findings.filter((f) => f.status === 'pass').length,
      warnings: findings.filter((f) => f.status === 'warning').length,
      issues: findings.filter((f) => f.status === 'issue').length,
      checkableLinksTested,
    },
    metadata: {
      title,
      titleLength,
      metaDescription,
      metaDescriptionLength,
      canonicalUrl,
      robotsMeta,
      viewport,
      ogTitle,
      ogDescription,
      ogImage,
      h1Count,
      h1Sample,
      headingCounts,
      imagesTotal,
      imagesMissingAlt,
      internalLinksCount: internalUrls.size,
      externalLinksCount,
      sitemapFound,
      sitemapStatus,
      formsCount,
      ctaButtonsCount,
    },
    findings,
    limitations: [
      'Preliminary audit inspects initial server-returned HTML only; client-side JavaScript rendering is not executed.',
      'Lighthouse / Core Web Vitals scores are not fabricated — they are reported as not measured in this runtime.',
      'Broken link sampling checks up to 3 internal links via HEAD requests to respect remote server load.',
      'Only public HTTP/HTTPS pages on ports 80/443 are permitted; private, local, and password-protected sites are excluded.',
    ],
  };
}
