import {emptyAudit, EXPECTED_TAGS, type SiteAuditResult, type Observation} from '../src/services/siteAuditService.ts';

const CDN = 'https://www.googletagmanager.com/gtag/js';
export async function scanTags(request: typeof fetch = fetch, timeoutMs = 5000): Promise<SiteAuditResult> {
  const baseline = emptyAudit();
  const observations = await Promise.all(EXPECTED_TAGS.map(async (tag, i): Promise<Observation> => {
    if (!tag.cdn) return baseline.observations[i];
    const url = new URL(CDN);
    url.searchParams.set('id', tag.id);
    try {
      // Fixed host and identifiers; no event payload, cookies, credentials or redirects.
      const response = await request(url, {method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(timeoutMs)});
      if (response.status < 200 || response.status > 599) throw new Error('No usable HTTP response');
      return {id: tag.id, status: 'responded', httpStatus: response.status,
        source: 'google-tag-cdn', observedAt: new Date().toISOString(),
        reason: 'Observed CDN response only; installation and event delivery remain unverified.'};
    } catch (error) {
      const timeout = error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError');
      return {id: tag.id, status: 'unknown', httpStatus: null,
        source: 'google-tag-cdn', observedAt: new Date().toISOString(),
        reason: timeout ? 'CDN request timed out.' : 'CDN request failed; no HTTP status observed.'};
    }
  }));
  return {...baseline, completedAt: new Date().toISOString(), observations};
}
