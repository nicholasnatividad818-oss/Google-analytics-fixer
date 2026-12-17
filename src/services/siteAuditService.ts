// Expected identifiers are configuration hints inherited from the audited prototype,
// not observations of Shopify, Google Ads or GA4 accounts.
export const TARGET = 'https://instinctinkidentity.com';
export const EXPECTED_TAGS = [
  { id: 'G-13079X53E8', kind: 'GA4', label: 'Expected primary stream', cdn: true },
  { id: 'G-031JS10NV7', kind: 'GA4', label: 'Previously suspected legacy stream', cdn: true },
  { id: 'GT-PZSQKD2P', kind: 'Google tag', label: 'Expected Google tag', cdn: true },
  { id: 'AW-18404891844', kind: 'Google Ads', label: 'Expected Ads destination', cdn: true },
  { id: 'MC-455RFXYQ8X', kind: 'Unverified identifier', label: 'Merchant identifier from previous configuration', cdn: false },
  { id: 'MC-356LQK06YM', kind: 'Unverified identifier', label: 'Merchant identifier from previous configuration', cdn: false },
] as const;

export type Observation = {
  id: string;
  status: 'not_checked' | 'responded' | 'unknown' | 'not_applicable';
  httpStatus: number | null;
  observedAt: string | null;
  source: 'google-tag-cdn' | null;
  reason: string;
};
export type SiteAuditResult = {
  version: 1;
  target: string;
  completedAt: string | null;
  observations: Observation[];
  mode: 'read_only';
};
export function emptyAudit(): SiteAuditResult {
  return {
    version: 1, target: TARGET, completedAt: null, mode: 'read_only',
    observations: EXPECTED_TAGS.map(tag => ({
      id: tag.id, status: tag.cdn ? 'not_checked' : 'not_applicable',
      httpStatus: null, observedAt: null, source: null,
      reason: tag.cdn ? 'No CDN request has been made.' : 'No applicable CDN test; account mapping is unverified.',
    })),
  };
}
export const LIMITATIONS = [
  'CDN HTTP status does not prove that a tag is installed, active in Shopify, or receiving events.',
  'Storefront installation, consent behavior, duplicate events, GA4 ingestion, Ads and Merchant Center linking are unverified.',
  'No authenticated Shopify or Google APIs are connected. No overall health score can be calculated.',
] as const;
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isDate = (v: unknown): v is string => typeof v === 'string' && Number.isFinite(Date.parse(v));
export function parseAudit(value: unknown): SiteAuditResult {
  if (!isRecord(value) || value.version !== 1 || value.target !== TARGET ||
      value.mode !== 'read_only' || !isDate(value.completedAt) ||
      !Array.isArray(value.observations) || value.observations.length !== EXPECTED_TAGS.length) {
    throw new Error('Invalid audit response.');
  }
  const observations: Observation[] = EXPECTED_TAGS.map(tag => {
    const matches = (value.observations as unknown[]).filter(o => isRecord(o) && o.id === tag.id);
    const o = matches[0];
    if (matches.length !== 1 || !isRecord(o) || typeof o.reason !== 'string' || o.reason.length > 300) {
      throw new Error('Invalid observation.');
    }
    if (!tag.cdn) {
      if (o.status !== 'not_applicable' || o.httpStatus !== null || o.observedAt !== null || o.source !== null) throw new Error('Invalid non-CDN observation.');
      return {id: tag.id, status: 'not_applicable', httpStatus: null, observedAt: null, source: null, reason: o.reason};
    }
    if (!isDate(o.observedAt) || o.source !== 'google-tag-cdn') throw new Error('Missing observation provenance.');
    if (o.status === 'responded' && typeof o.httpStatus === 'number' && Number.isInteger(o.httpStatus) && o.httpStatus >= 200 && o.httpStatus <= 599) {
      return {id: tag.id, status: 'responded', httpStatus: o.httpStatus, observedAt: o.observedAt, source: 'google-tag-cdn', reason: o.reason};
    }
    if (o.status === 'unknown' && o.httpStatus === null) return {id: tag.id, status: 'unknown', httpStatus: null, observedAt: o.observedAt, source: 'google-tag-cdn', reason: o.reason};
    throw new Error('Invalid CDN observation.');
  });
  return {version: 1, target: TARGET, mode: 'read_only', completedAt: value.completedAt, observations};
}
export async function fetchLiveAudit(signal?: AbortSignal, request: typeof fetch = fetch): Promise<SiteAuditResult> {
  const response = await request('/api/scan', {
    method: 'GET', headers: {'X-Diagnostics-Request': '1', Accept: 'application/json'},
    cache: 'no-store', signal,
  });
  if (!response.ok) throw new Error(`Diagnostics API unavailable (HTTP ${response.status}).`);
  if (!response.headers.get('content-type')?.includes('application/json')) throw new Error('Diagnostics API returned a non-JSON response.');
  return parseAudit(await response.json());
}
