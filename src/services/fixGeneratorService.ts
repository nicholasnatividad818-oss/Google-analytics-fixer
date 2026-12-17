import {LIMITATIONS, type SiteAuditResult} from './siteAuditService.ts';
// Review-only guidance, not executable installation snippets.
export const REVIEW_STEPS = [
  {title:'Verify the actual tag inventory', description:'Open the Shopify Google & YouTube channel and Customer Events settings. Compare actual configured destinations with GA4 Admin and Tag Assistant. A CDN response cannot establish ownership or installation.', reference:'https://help.shopify.com/en/manual/reports-and-analytics/google-analytics/google-analytics-setup'},
  {title:'Verify consent before any tracking change', description:'Use Shopify customer privacy settings and the approved consent provider. Confirm appropriate regional defaults and observe updates after grant, denial and withdrawal. Do not grant all consent by default.', reference:'https://developers.google.com/tag-platform/security/guides/consent'},
  {title:'Assign one owner for each event and destination', description:'Prefer the supported Google & YouTube integration where appropriate. Inventory existing app pixels, theme tags and automatic versus manual page views before proposing any replacement. Do not add another tag blindly.', reference:'https://help.shopify.com/en/manual/reports-and-analytics/google-analytics/google-analytics-setup'},
  {title:'Reconcile ecommerce payloads in an isolated test property', description:'Verify stable transaction IDs, item quantities, currency and merchandise value; tax and shipping are separate. Compare repeat events and observed reporting. No synthetic event may target the production property.', reference:'https://developers.google.com/analytics/devguides/collection/ga4/ecommerce'},
] as const;
export function buildReport(audit: SiteAuditResult) {
  return {
    title:'Instinct Ink Identity — Diagnostic evidence',
    generatedAt:new Date().toISOString(),
    audit,
    limitations:[...LIMITATIONS],
    nextSteps:REVIEW_STEPS.map(step => ({...step})),
    emailDispatch:'disabled',
  };
}
