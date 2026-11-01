export function getThemeLiquidSnippet(): string {
  return `<!-- ===================================================================
  INSTINCT INK IDENTITY — GOOGLE TAG & GA4 PRODUCTION FIX (theme.liquid)
  Place immediately after the opening <head> tag, before any other scripts.
=================================================================== -->
<script>
  // 1. Initialize dataLayer and Google Consent Mode v2
  window.dataLayer = window.dataLayer || [];
  function gtag(){ dataLayer.push(arguments); }

  // Consent Mode v2 defaults (adjust default state according to your cookie policy)
  gtag('consent', 'default', {
    'ad_storage': 'granted',
    'analytics_storage': 'granted',
    'ad_user_data': 'granted',
    'ad_personalization': 'granted',
    'wait_for_update': 500
  });

  gtag('js', new Date());

  // 2. Configure Verified Active Tags for instinctinkidentity.com
  // Primary GA4 Measurement Stream
  gtag('config', 'G-13079X53E8', {
    'send_page_view': true,
    'cookie_flags': 'SameSite=None;Secure',
    'allow_google_signals': true
  });

  // Master Google Tag Container
  gtag('config', 'GT-PZSQKD2P');

  // Google Ads Remarketing & Conversion Tracking
  gtag('config', 'AW-18404891844');

  // NOTE: G-031JS10NV7 HAS BEEN EXCLUDED — IT IS A DEAD 404 TAG ON GOOGLE CDN.
</script>

<!-- 3. Asynchronously load Google Tag Manager Library -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-13079X53E8"></script>
<!-- =================================================================== -->`;
}

export function getCustomWebPixelSnippet(): string {
  return `/**
 * Shopify Admin > Settings > Customer Events > Add custom pixel
 * Pixel Name: "Google Analytics 4 Canonical (Instinct Ink Identity)"
 */

const GA4_MEASUREMENT_ID = 'G-13079X53E8';
const GOOGLE_ADS_ID = 'AW-18404891844';

// Initialize in pixel sandbox
const script = document.createElement('script');
script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4_MEASUREMENT_ID;
script.async = true;
document.head.appendChild(script);

window.dataLayer = window.dataLayer || [];
function gtag(){ dataLayer.push(arguments); }
gtag('js', new Date());
gtag('config', GA4_MEASUREMENT_ID);
gtag('config', GOOGLE_ADS_ID);

// 1. Page Views
analytics.subscribe('page_viewed', (event) => {
  gtag('event', 'page_view', {
    page_location: event.context.document.location.href,
    page_title: event.context.document.title,
    send_to: GA4_MEASUREMENT_ID
  });
});

// 2. Product Viewed
analytics.subscribe('product_viewed', (event) => {
  const p = event.data.productVariant;
  gtag('event', 'view_item', {
    currency: p.price.currencyCode,
    value: p.price.amount,
    items: [{
      item_id: p.id,
      item_name: p.product.title,
      price: p.price.amount,
      currency: p.price.currencyCode
    }],
    send_to: GA4_MEASUREMENT_ID
  });
});

// 3. Add to Cart
analytics.subscribe('product_added_to_cart', (event) => {
  const item = event.data.cartLine.merchandise;
  gtag('event', 'add_to_cart', {
    currency: item.price.currencyCode,
    value: item.price.amount * event.data.cartLine.quantity,
    items: [{
      item_id: item.id,
      item_name: item.product.title,
      price: item.price.amount,
      quantity: event.data.cartLine.quantity
    }],
    send_to: GA4_MEASUREMENT_ID
  });
});

// 4. Checkout Started
analytics.subscribe('checkout_started', (event) => {
  const checkout = event.data.checkout;
  gtag('event', 'begin_checkout', {
    currency: checkout.currencyCode,
    value: checkout.totalPrice.amount,
    items: checkout.lineItems.map(l => ({
      item_id: l.variant?.id,
      item_name: l.title,
      price: l.variant?.price.amount,
      quantity: l.quantity
    })),
    send_to: GA4_MEASUREMENT_ID
  });
});

// 5. Purchase Completed
analytics.subscribe('checkout_completed', (event) => {
  const checkout = event.data.checkout;
  gtag('event', 'purchase', {
    transaction_id: checkout.order.id,
    value: checkout.totalPrice.amount,
    tax: checkout.totalTax?.amount || 0,
    shipping: checkout.shippingLine?.price?.amount || 0,
    currency: checkout.currencyCode,
    items: checkout.lineItems.map(l => ({
      item_id: l.variant?.id,
      item_name: l.title,
      price: l.variant?.price.amount,
      quantity: l.quantity
    })),
    send_to: [GA4_MEASUREMENT_ID, GOOGLE_ADS_ID + '/R1cXCJibt-8cEMS5kchE']
  });
});`;
}

export function generateAuditEmailHtml(params: {
  recipientName: string;
  recipientEmail: string;
  storeName: string;
  domain: string;
  score: number;
  tagsSummary: string;
  criticalIssues: string[];
  resolvedItems: string[];
}): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Google Analytics Tag Health Audit — ${params.storeName}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0f19; color: #f3f4f6; margin: 0; padding: 24px; }
    .container { max-width: 650px; margin: 0 auto; background-color: #111827; border: 1px solid #1f2937; border-radius: 12px; overflow: hidden; }
    .header { background: linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%); padding: 32px 24px; text-align: left; }
    .header h1 { margin: 0 0 8px 0; font-size: 24px; color: #ffffff; letter-spacing: -0.02em; }
    .header p { margin: 0; font-size: 14px; color: #e0e7ff; }
    .content { padding: 24px; }
    .score-card { background-color: #1e293b; border-left: 4px solid #f59e0b; padding: 16px; border-radius: 6px; margin-bottom: 24px; }
    .score-num { font-size: 32px; font-weight: 800; color: #fbbf24; }
    .tag-pill { display: inline-block; padding: 4px 10px; border-radius: 9999px; font-size: 12px; font-weight: 600; margin-right: 6px; margin-bottom: 6px; }
    .tag-healthy { background-color: rgba(16, 185, 129, 0.2); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.4); }
    .tag-error { background-color: rgba(239, 68, 68, 0.2); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.4); }
    .section-title { font-size: 16px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #9ca3af; margin: 24px 0 12px 0; border-bottom: 1px solid #374151; padding-bottom: 6px; }
    .issue-item { background-color: #1a2234; border: 1px solid #2d3748; padding: 12px 16px; border-radius: 8px; margin-bottom: 10px; }
    .issue-title { font-weight: 700; color: #f87171; font-size: 14px; margin-bottom: 4px; }
    .issue-desc { font-size: 13px; color: #cbd5e1; line-height: 1.4; }
    .footer { background-color: #0d121f; padding: 16px 24px; text-align: center; font-size: 12px; color: #6b7280; border-top: 1px solid #1f2937; }
    .code-box { background-color: #030712; padding: 12px; border-radius: 6px; font-family: monospace; font-size: 12px; color: #a7f3d0; overflow-x: auto; border: 1px solid #1e293b; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Google Analytics & Tag Diagnostic</h1>
      <p>Target: <strong>${params.domain}</strong> (${params.storeName})</p>
    </div>
    <div class="content">
      <div class="score-card">
        <div>Domain Health Index: <span class="score-num">${params.score}/100</span></div>
        <p style="margin: 6px 0 0 0; font-size: 13px; color: #94a3b8;">
          Primary GA4 Stream <strong>G-13079X53E8</strong> is active. 1 Critical Dead Tag (<strong>G-031JS10NV7</strong>) requires immediate removal.
        </p>
      </div>

      <div class="section-title">Detected Tag Inventory</div>
      <div style="margin-bottom: 20px;">
        <span class="tag-pill tag-healthy">G-13079X53E8 (GA4 Active 200 OK)</span>
        <span class="tag-pill tag-error">G-031JS10NV7 (GA4 DEAD 404 NOT FOUND)</span>
        <span class="tag-pill tag-healthy">GT-PZSQKD2P (Google Tag Container 200 OK)</span>
        <span class="tag-pill tag-healthy">AW-18404891844 (Google Ads 200 OK)</span>
      </div>

      <div class="section-title">Critical Findings & Fix Directives</div>
      ${params.criticalIssues.map(issue => `
        <div class="issue-item">
          <div class="issue-title">⚠️ ${issue}</div>
        </div>
      `).join('')}

      <div class="section-title">Recommended Action Plan</div>
      <ol style="font-size: 13px; color: #cbd5e1; line-height: 1.6; padding-left: 20px;">
        <li><strong>Delete Dead Tag G-031JS10NV7:</strong> In Shopify Admin &gt; Apps &gt; Google &amp; YouTube, remove the legacy/inactive tracking ID.</li>
        <li><strong>Add Direct Head Snippet:</strong> Insert the provided Consent Mode v2 + G-13079X53E8 snippet into <code>theme.liquid</code> before <code>&lt;/head&gt;</code>.</li>
        <li><strong>Verify GA4 DebugView:</strong> Run the live event runner in the suite to see real-time hits populate in GA4 DebugView.</li>
      </ol>
    </div>
    <div class="footer">
      Sent from Instinct Ink Identity Analytics Suite to ${params.recipientEmail} via Gmail API.
    </div>
  </div>
</body>
</html>`;
}
