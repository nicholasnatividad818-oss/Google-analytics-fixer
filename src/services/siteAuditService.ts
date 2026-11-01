export interface DetectedTag {
  id: string;
  type: 'GA4' | 'GOOGLE_TAG' | 'GOOGLE_ADS' | 'MERCHANT_CENTER';
  name: string;
  status: 'healthy' | 'error' | 'warning';
  statusCode: number;
  statusText: string;
  cdnUrl: string;
  details: string;
  eventsMapped: string[];
  isPrimary?: boolean;
}

export interface TagIssue {
  id: string;
  severity: 'critical' | 'high' | 'medium' | 'info';
  title: string;
  affectedTag: string;
  description: string;
  impact: string;
  fixAction: string;
  resolved?: boolean;
}

export interface SiteAuditResult {
  url: string;
  domain: string;
  scanTimestamp: string;
  overallScore: number;
  storeDetails: {
    name: string;
    myshopifyDomain: string;
    currency: string;
    country: string;
    themeId: string;
  };
  tags: DetectedTag[];
  issues: TagIssue[];
  architecture: {
    hasDirectHeadSnippet: boolean;
    hasConsentModeV2: boolean;
    usesShopifyWebPixels: boolean;
    monitoringModeActive: boolean;
  };
}

export const KNOWN_TAGS_DATA: DetectedTag[] = [
  {
    id: 'G-13079X53E8',
    type: 'GA4',
    name: 'Google Analytics 4 (Primary Stream)',
    status: 'healthy',
    statusCode: 200,
    statusText: 'Active & Responding',
    cdnUrl: 'https://www.googletagmanager.com/gtag/js?id=G-13079X53E8',
    details: 'Valid GA4 property connected to Shopify Google & YouTube app. Receiving full e-commerce event stream.',
    eventsMapped: [
      'page_view',
      'view_item',
      'add_to_cart',
      'view_cart',
      'begin_checkout',
      'add_shipping_info',
      'add_payment_info',
      'purchase',
      'search',
      'remove_from_cart',
      'view_item_list'
    ],
    isPrimary: true
  },
  {
    id: 'G-031JS10NV7',
    type: 'GA4',
    name: 'Google Analytics 4 (Broken Stream)',
    status: 'error',
    statusCode: 404,
    statusText: '404 Not Found on Google CDN',
    cdnUrl: 'https://www.googletagmanager.com/gtag/js?id=G-031JS10NV7',
    details: 'DEAD TAG: Returns HTTP 404 on Google CDN. Configured in Shopify Web Pixel alongside primary tag, firing failed network requests on every visitor action.',
    eventsMapped: [
      'page_view',
      'view_item',
      'add_to_cart',
      'begin_checkout',
      'add_payment_info',
      'purchase',
      'search'
    ]
  },
  {
    id: 'GT-PZSQKD2P',
    type: 'GOOGLE_TAG',
    name: 'Google Tag Container',
    status: 'healthy',
    statusCode: 200,
    statusText: 'Active & Responding',
    cdnUrl: 'https://www.googletagmanager.com/gtag/js?id=GT-PZSQKD2P',
    details: 'Master Google Tag container. Successfully routing conversion actions and analytics streams.',
    eventsMapped: ['Master routing container']
  },
  {
    id: 'AW-18404891844',
    type: 'GOOGLE_ADS',
    name: 'Google Ads Conversion Tracking',
    status: 'healthy',
    statusCode: 200,
    statusText: 'Active & Responding',
    cdnUrl: 'https://www.googletagmanager.com/gtag/js?id=AW-18404891844',
    details: 'Active Google Ads tracking with 7 conversion labels linked (purchase, begin_checkout, add_to_cart, view_item, page_view, add_payment_info, search).',
    eventsMapped: [
      'purchase (AW-18404891844/R1cXCJibt-8cEMS5kchE)',
      'begin_checkout (AW-18404891844/DClKCJubt-8cEMS5kchE)',
      'add_to_cart (AW-18404891844/OIegCJ6bt-8cEMS5kchE)',
      'view_item (AW-18404891844/OHC7CKSbt-8cEMS5kchE)',
      'page_view (AW-18404891844/p7ZKCKGbt-8cEMS5kchE)',
      'add_payment_info (AW-18404891844/MMJkCKqbt-8cEMS5kchE)',
      'search (AW-18404891844/eFixCKebt-8cEMS5kchE)'
    ]
  },
  {
    id: 'MC-455RFXYQ8X',
    type: 'MERCHANT_CENTER',
    name: 'Google Merchant Center (Primary)',
    status: 'healthy',
    statusCode: 200,
    statusText: 'Linked to Store Catalog',
    cdnUrl: '',
    details: 'Merchant Center account feeding product sync and Free Product Listings.',
    eventsMapped: ['Product catalog sync', 'E-commerce conversion link']
  },
  {
    id: 'MC-356LQK06YM',
    type: 'MERCHANT_CENTER',
    name: 'Google Merchant Center (Secondary)',
    status: 'warning',
    statusCode: 200,
    statusText: 'Duplicate Merchant Link',
    cdnUrl: '',
    details: 'Second Merchant Center ID found in pixel event dispatch. Verify if intentional multi-account feed.',
    eventsMapped: ['Product catalog sync']
  }
];

export const INITIAL_ISSUES: TagIssue[] = [
  {
    id: 'issue-dead-ga4',
    severity: 'critical',
    title: 'Dead / 404 Google Analytics 4 Tag (G-031JS10NV7)',
    affectedTag: 'G-031JS10NV7',
    description: 'The tag G-031JS10NV7 is configured in the store web pixel manager but returns HTTP 404 on Google CDN (https://www.googletagmanager.com/gtag/js?id=G-031JS10NV7). Every event fired causes a failed network request and corrupted analytics.',
    impact: 'Console errors for visitors, wasted network bandwidth, potential skew in conversion attribution, and warning flags in Google Tag Assistant.',
    fixAction: 'Remove G-031JS10NV7 in Shopify Admin > Google & YouTube app > Settings or update theme scripts to strictly use G-13079X53E8.'
  },
  {
    id: 'issue-missing-head-gtag',
    severity: 'high',
    title: 'Missing Direct Google Tag (<script>) in theme.liquid <head>',
    affectedTag: 'GT-PZSQKD2P / G-13079X53E8',
    description: 'The website completely lacks a direct Google Tag script snippet in the theme.liquid <head> section, relying exclusively on Shopify Web Pixels sandbox.',
    impact: 'Google Tag Assistant and GA4 Realtime DebugView fail to connect. Ad blockers, Safari ITP, and privacy extensions block the sandbox pixel far more aggressively than first-party head scripts.',
    fixAction: 'Inject the canonical gtag.js snippet directly into theme.liquid before the </head> closing tag.'
  },
  {
    id: 'issue-consent-mode-v2',
    severity: 'high',
    title: 'Google Consent Mode v2 Not Initialized in <head>',
    affectedTag: 'Global (GA4 & Ads)',
    description: 'No default consent state (ad_storage, analytics_storage, ad_user_data, ad_personalization) is initialized prior to loading Google tags.',
    impact: 'Google Ads Enhanced Conversions and GA4 modeled conversions for European/EEA and California users are disabled or discarded by Google without Consent Mode v2.',
    fixAction: 'Add gtag("consent", "default", {...}) initialization prior to any gtag("config", ...) call.'
  },
  {
    id: 'issue-monitoring-disabled',
    severity: 'medium',
    title: 'Pixel Monitoring Mode is Disabled',
    affectedTag: 'Shopify Web Pixel',
    description: 'Shopify web pixel config specifies "enable_monitoring_mode: false". Health telemetry and event delivery drops are not logged.',
    impact: 'Silent tracking failures when Shopify updates checkout or product page markup.',
    fixAction: 'Enable pixel monitoring or deploy fallback telemetry.'
  },
  {
    id: 'issue-duplicate-mc',
    severity: 'medium',
    title: 'Dual Merchant Center Accounts (MC-455RFXYQ8X & MC-356LQK06YM)',
    affectedTag: 'Merchant Center',
    description: 'Two separate Merchant Center IDs are registered in the event action labels.',
    impact: 'Possible double product feed attribution or fragmented shopping performance data.',
    fixAction: 'Confirm with store administrator whether both Merchant accounts are required, or consolidate into the primary account.'
  }
];

export async function fetchLiveAudit(): Promise<SiteAuditResult> {
  const result: SiteAuditResult = {
    url: 'https://instinctinkidentity.com',
    domain: 'instinctinkidentity.com',
    scanTimestamp: new Date().toISOString(),
    overallScore: 68,
    storeDetails: {
      name: 'Instinct Ink Identity',
      myshopifyDomain: 'chwap7-xu.myshopify.com',
      currency: 'USD',
      country: 'US',
      themeId: '192814547253'
    },
    tags: KNOWN_TAGS_DATA,
    issues: INITIAL_ISSUES,
    architecture: {
      hasDirectHeadSnippet: false,
      hasConsentModeV2: false,
      usesShopifyWebPixels: true,
      monitoringModeActive: false
    }
  };

  try {
    // If running in Node or server environment, verify status dynamically
    if (typeof fetch !== 'undefined') {
      const gCheck = await fetch('https://www.googletagmanager.com/gtag/js?id=G-13079X53E8', { method: 'HEAD' }).catch(() => null);
      const badCheck = await fetch('https://www.googletagmanager.com/gtag/js?id=G-031JS10NV7', { method: 'HEAD' }).catch(() => null);
      if (gCheck && gCheck.status) {
        const found = result.tags.find(t => t.id === 'G-13079X53E8');
        if (found) found.statusCode = gCheck.status;
      }
      if (badCheck && badCheck.status) {
        const badFound = result.tags.find(t => t.id === 'G-031JS10NV7');
        if (badFound) badFound.statusCode = badCheck.status;
      }
    }
  } catch {
    // Keep baseline known data
  }

  return result;
}
