/**
 * Pure URL & IP safety validation helpers to prevent SSRF when inspecting
 * user-supplied public website URLs on the server.
 */

export interface UrlValidationResult {
  ok: boolean;
  normalizedUrl?: string;
  hostname?: string;
  error?: string;
}

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'ip6-localhost',
  'ip6-loopback',
  'metadata.google.internal',
  'metadata.goog',
  'metadata',
  'instance-data',
]);

const BLOCKED_HOST_SUFFIXES = [
  '.localhost',
  '.local',
  '.internal',
  '.home.arpa',
  '.in-addr.arpa',
  '.ip6.arpa',
];

function parseIpv4Octets(ip: string): number[] | null {
  const parts = ip.split('.');
  if (parts.length !== 4) return null;
  const nums: number[] = [];
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    if (part.length > 1 && part.startsWith('0')) return null;
    const n = Number(part);
    if (n < 0 || n > 255) return null;
    nums.push(n);
  }
  return nums;
}

export function isPrivateOrReservedIpv4(ip: string): boolean {
  const octets = parseIpv4Octets(ip);
  if (!octets) return false;
  const [a, b, c] = octets;

  // 0.0.0.0/8 (Current network)
  if (a === 0) return true;
  // 10.0.0.0/8 (RFC 1918 private)
  if (a === 10) return true;
  // 100.64.0.0/10 (Carrier-grade NAT)
  if (a === 100 && b >= 64 && b <= 127) return true;
  // 127.0.0.0/8 (Loopback)
  if (a === 127) return true;
  // 169.254.0.0/16 (Link-local & cloud metadata)
  if (a === 169 && b === 254) return true;
  // 172.16.0.0/12 (RFC 1918 private)
  if (a === 172 && b >= 16 && b <= 31) return true;
  // 192.0.0.0/24 & 192.0.2.0/24 (IETF/TEST-NET-1)
  if (a === 192 && b === 0 && (c === 0 || c === 2)) return true;
  // 192.168.0.0/16 (RFC 1918 private)
  if (a === 192 && b === 168) return true;
  // 198.18.0.0/15 (Benchmarking)
  if (a === 198 && (b === 18 || b === 19)) return true;
  // 198.51.100.0/24 (TEST-NET-2)
  if (a === 198 && b === 51 && c === 100) return true;
  // 203.0.113.0/24 (TEST-NET-3)
  if (a === 203 && b === 0 && c === 113) return true;
  // 224.0.0.0/4 (Multicast) & 240.0.0.0/4 (Reserved) & broadcast
  if (a >= 224) return true;

  return false;
}

export function isPrivateOrReservedIpv6(rawIp: string): boolean {
  const ip = rawIp.replace(/^\[|\]$/g, '').toLowerCase().split('%')[0];
  if (!ip.includes(':')) return false;

  // Unspecified or loopback
  if (ip === '::' || ip === '::1') return true;
  // IPv4-mapped IPv6 (e.g. ::ffff:127.0.0.1 or ::ffff:7f00:1)
  const v4MappedMatch = ip.match(/::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (v4MappedMatch) {
    return isPrivateOrReservedIpv4(v4MappedMatch[1]);
  }
  const v4HexMatch = ip.match(/^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
  if (v4HexMatch) {
    const hi = parseInt(v4HexMatch[1], 16);
    const lo = parseInt(v4HexMatch[2], 16);
    const ipv4 = `${(hi >> 8) & 255}.${hi & 255}.${(lo >> 8) & 255}.${lo & 255}`;
    return isPrivateOrReservedIpv4(ipv4);
  }
  // NAT64 well-known prefix 64:ff9b::/96
  if (ip.startsWith('64:ff9b:')) return true;
  // Unique Local Address fc00::/7 (fc.. or fd..)
  if (/^f[cd][0-9a-f]{2}:/.test(ip)) return true;
  // Link-local fe80::/10
  if (/^fe[89ab][0-9a-f]:/.test(ip)) return true;
  // Multicast ff00::/8
  if (ip.startsWith('ff')) return true;
  // Documentation 2001:db8::/32
  if (ip.startsWith('2001:db8:')) return true;
  // Expanded loopback 0:0:0:0:0:0:0:1 or all zeros
  const stripped = ip.replace(/:/g, '').replace(/0/g, '');
  if (stripped === '' || stripped === '1') return true;

  return false;
}

export function isPrivateOrReservedIp(ip: string): boolean {
  const cleaned = ip.replace(/^\[|\]$/g, '').trim().toLowerCase();
  if (cleaned.includes(':')) {
    return isPrivateOrReservedIpv6(cleaned);
  }
  return isPrivateOrReservedIpv4(cleaned);
}

export function validatePublicHttpUrl(input: string): UrlValidationResult {
  const trimmed = (input ?? '').trim();
  if (!trimmed) {
    return { ok: false, error: 'Please enter a website URL.' };
  }
  if (trimmed.length > 2048) {
    return { ok: false, error: 'URL is too long (max 2048 characters).' };
  }

  let candidate = trimmed;
  if (!/^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return { ok: false, error: 'Invalid URL format. Example: https://example.com' };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { ok: false, error: 'Only public http:// and https:// URLs are allowed.' };
  }

  if (parsed.username || parsed.password) {
    return { ok: false, error: 'URLs containing credentials are not permitted.' };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (!hostname) {
    return { ok: false, error: 'URL is missing a valid domain name.' };
  }

  // Block integer/hex/octal obfuscated IPv4 hostnames (e.g. 2130706433, 0x7f000001)
  if (/^\d+$/.test(hostname) || /^0x[0-9a-f]+$/i.test(hostname)) {
    return { ok: false, error: 'Numeric IP hostnames are not permitted.' };
  }

  if (
    BLOCKED_HOSTNAMES.has(hostname) ||
    BLOCKED_HOST_SUFFIXES.some((suffix) => hostname.endsWith(suffix))
  ) {
    return { ok: false, error: 'Local, internal, and metadata addresses cannot be scanned.' };
  }

  const bareHost = hostname.replace(/^\[|\]$/g, '');
  if (isPrivateOrReservedIp(bareHost)) {
    return { ok: false, error: 'Private, loopback, and reserved IP ranges cannot be scanned.' };
  }

  // Require at least one dot for domain names (unless valid public IP already passed above)
  if (!hostname.includes('.')) {
    return { ok: false, error: 'Please provide a fully qualified public domain name.' };
  }

  // Restrict unusual internal ports
  if (parsed.port && parsed.port !== '80' && parsed.port !== '443') {
    return {
      ok: false,
      error: 'Only standard public web ports (80 and 443) are supported for preliminary checks.',
    };
  }

  // Strip fragment for clean fetching
  parsed.hash = '';

  return {
    ok: true,
    normalizedUrl: parsed.toString(),
    hostname,
  };
}
