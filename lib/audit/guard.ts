/**
 * lib/audit/guard.ts — URL normalisation + SSRF guard.
 *
 * Layers:
 *  1. Scheme allow-list (http/https only), no credentials, default ports only.
 *  2. Hostname block-list (localhost, *.local, *.internal, single-label names).
 *  3. IP-literal range check (loopback, RFC1918, link-local incl. cloud
 *     metadata 169.254.169.254, CGNAT, documentation, multicast, reserved,
 *     IPv6 loopback/ULA/link-local, IPv4-mapped IPv6).
 *  4. Resolved-IP check: every A/AAAA answer must be public. This is run
 *     before the first fetch AND before every redirect hop.
 *
 * Residual risk (documented, accepted for now): the fetch re-resolves DNS
 * after our check, so a TTL-0 rebinding race is theoretically possible.
 * Closing it needs IP pinning via a custom dispatcher; the resolved-IP
 * check plus redirect-hop validation removes the practical attack paths.
 */
import * as dns from 'dns/promises';
import * as net from 'net';

export class AuditGuardError extends Error {
  kind = 'invalid-url' as const;
  constructor(message: string) {
    super(message);
    this.name = 'AuditGuardError';
  }
}

export class AuditUnreachableError extends Error {
  kind = 'unreachable' as const;
  constructor(message: string) {
    super(message);
    this.name = 'AuditUnreachableError';
  }
}

/** Add https:// when missing, strip fragment + trailing host dot. Throws AuditGuardError. */
export function normalizeTargetUrl(input: string): string {
  if (!input || typeof input !== 'string') {
    throw new AuditGuardError('Enter a website URL, for example example.com');
  }
  let raw = input.trim();
  if (!raw) throw new AuditGuardError('Enter a website URL, for example example.com');
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw) && !/^https?:\/\//i.test(raw)) {
    throw new AuditGuardError('Only http:// and https:// URLs can be audited.');
  }
  if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;
  raw = raw.replace(/^(https?:\/\/)\/+/i, '$1');

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new AuditGuardError('That URL does not parse. Check it and try again.');
  }
  assertUrlShape(parsed);
  parsed.hash = '';
  parsed.hostname = parsed.hostname.replace(/\.$/, '');
  return parsed.toString();
}

function assertUrlShape(parsed: URL): void {
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new AuditGuardError('Only http:// and https:// URLs can be audited.');
  }
  if (parsed.username || parsed.password) {
    throw new AuditGuardError('URLs with embedded credentials cannot be audited.');
  }
  // Default ports only — no probing internal services on odd ports.
  const port = parsed.port;
  const okPort =
    port === '' ||
    (parsed.protocol === 'http:' && port === '80') ||
    (parsed.protocol === 'https:' && port === '443');
  if (!okPort) {
    throw new AuditGuardError('Only standard ports (80 for http, 443 for https) can be audited.');
  }
  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '');
  if (!host) throw new AuditGuardError('That URL has no host name.');
  if (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.lan') ||
    host.endsWith('.home') ||
    host.endsWith('.corp') ||
    host.endsWith('.intranet')
  ) {
    throw new AuditGuardError('Local and internal host names cannot be audited.');
  }
  // Single-label names (e.g. "intranet") are internal by definition.
  if (!net.isIP(host) && !host.includes('.')) {
    throw new AuditGuardError('Enter a full domain name, for example example.com');
  }
  if (net.isIP(host) && isPrivateIp(host)) {
    throw new AuditGuardError('Private, local and metadata addresses cannot be audited.');
  }
}

/** True when the IP is not a public unicast address. */
export function isPrivateIp(ip: string): boolean {
  const clean = ip.toLowerCase().replace(/^\[|\]$/g, '').split('%')[0];
  if (net.isIPv4(clean)) return isPrivateIpv4(clean);
  if (net.isIPv6(clean)) return isPrivateIpv6(clean);
  return true; // unparseable = treat as unsafe
}

function isPrivateIpv4(ip: string): boolean {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((p) => Number.isNaN(p) || p < 0 || p > 255)) return true;
  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8 "this host"
  if (a === 10) return true; // RFC1918
  if (a === 127) return true; // loopback
  if (a === 169 && b === 254) return true; // link-local + cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // RFC1918
  if (a === 192 && b === 168) return true; // RFC1918
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64/10
  if (a === 192 && b === 0) return true; // 192.0.0/24 + TEST-NET-1 192.0.2/24
  if (a === 198 && (b === 51 || b === 18 || b === 19)) return true; // TEST-NET-2, benchmarking
  if (a === 203 && b === 0) return true; // TEST-NET-3
  if (a >= 224) return true; // multicast + reserved + broadcast
  return false;
}

function expandIpv6(ip: string): number[] | null {
  let addr = ip;
  // IPv4-mapped / compatible tail, e.g. ::ffff:127.0.0.1
  const v4Tail = addr.match(/(\d+\.\d+\.\d+\.\d+)$/);
  if (v4Tail) {
    const p = v4Tail[1].split('.').map(Number);
    const hi = ((p[0] << 8) | p[1]).toString(16);
    const lo = ((p[2] << 8) | p[3]).toString(16);
    addr = `${addr.slice(0, addr.length - v4Tail[1].length)}${hi}:${lo}`;
  }
  const [left, right] = addr.split('::');
  const leftParts = left ? left.split(':').filter(Boolean) : [];
  const rightParts = right !== undefined && right ? right.split(':').filter(Boolean) : [];
  if (right === undefined && leftParts.length !== 8) return null;
  const missing = 8 - leftParts.length - rightParts.length;
  if (missing < 0) return null;
  const groups = [...leftParts, ...Array(missing).fill('0'), ...rightParts].map((g) =>
    parseInt(g, 16),
  );
  return groups.length === 8 && groups.every((g) => !Number.isNaN(g)) ? groups : null;
}

function isPrivateIpv6(ip: string): boolean {
  const g = expandIpv6(ip);
  if (!g) return true;
  // :: and ::1
  if (g.every((x) => x === 0)) return true;
  if (g.slice(0, 7).every((x) => x === 0) && g[7] === 1) return true;
  // IPv4-mapped ::ffff:a.b.c.d — judge by the embedded IPv4
  if (g.slice(0, 5).every((x) => x === 0) && g[5] === 0xffff) {
    return isPrivateIpv4(`${g[6] >> 8}.${g[6] & 0xff}.${g[7] >> 8}.${g[7] & 0xff}`);
  }
  // IPv4-compatible ::a.b.c.d (deprecated) — same treatment
  if (g.slice(0, 6).every((x) => x === 0)) {
    return isPrivateIpv4(`${g[6] >> 8}.${g[6] & 0xff}.${g[7] >> 8}.${g[7] & 0xff}`);
  }
  if ((g[0] & 0xffc0) === 0xfe80) return true; // fe80::/10 link-local
  if ((g[0] & 0xfe00) === 0xfc00) return true; // fc00::/7 unique local
  if ((g[0] & 0xff00) === 0xff00) return true; // ff00::/8 multicast
  if (g[0] === 0x2001 && g[1] === 0x0db8) return true; // documentation
  if (g[0] === 0x0100 && (g[1] & 0xffc0) === 0) return true; // 100::/64 discard-only (approx)
  return false;
}

/**
 * Full async guard: shape + resolved-IP check. Call before the first fetch
 * and before following every redirect hop.
 */
export async function assertUrlAllowed(
  rawUrl: string,
  /** DNS budget — callers inside the 35s audit deadline pass what remains. */
  dnsTimeoutMs = 3000,
): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new AuditGuardError('That URL does not parse. Check it and try again.');
  }
  assertUrlShape(parsed);
  const host = parsed.hostname.replace(/^\[|\]$/g, '');
  if (net.isIP(host)) return parsed; // literal already range-checked

  let answers: { address: string }[];
  try {
    answers = await Promise.race([
      dns.lookup(host, { all: true, verbatim: true }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('dns-timeout')), Math.max(1, dnsTimeoutMs)),
      ),
    ]);
  } catch (err) {
    if (err instanceof Error && err.message === 'dns-timeout') {
      throw new AuditUnreachableError(`DNS lookup for ${host} timed out.`);
    }
    throw new AuditUnreachableError(`DNS lookup for ${host} failed — the domain may not exist.`);
  }
  if (!answers.length) {
    throw new AuditUnreachableError(`DNS lookup for ${host} returned no addresses.`);
  }
  for (const { address } of answers) {
    if (isPrivateIp(address)) {
      throw new AuditGuardError(
        'That host name resolves to a private or local address and cannot be audited.',
      );
    }
  }
  return parsed;
}

/** Back-compat sync check (hostname/literal only, no DNS). Prefer assertUrlAllowed. */
export function isPrivateOrLocalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    assertUrlShape(parsed);
    return false;
  } catch {
    return true;
  }
}
