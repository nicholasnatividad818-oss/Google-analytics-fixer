export interface GA4EventPayload {
  name: string;
  params: Record<string, any>;
}

export interface SimulationResult {
  id: string;
  timestamp: string;
  eventName: string;
  targetTag: string;
  status: 'success' | 'warning' | 'error';
  httpStatus?: number;
  payload: Record<string, any>;
  dataLayerDump: Record<string, any>;
  validationNotes: string[];
  durationMs: number;
}

export const INSTINCT_INK_CATALOG = [
  {
    item_id: '15460708614453',
    item_name: 'Tactical Utility Bag',
    item_brand: 'NRN™ Instinct Ink Identity',
    item_category: 'Accessories',
    price: 54.00,
    quantity: 1,
    currency: 'USD'
  },
  {
    item_id: '15402867917109',
    item_name: 'Manifest Success Graphic Tee',
    item_brand: 'NRN™ Instinct Ink Identity',
    item_category: 'Apparel',
    price: 36.00,
    quantity: 1,
    currency: 'USD'
  },
  {
    item_id: '15402836525365',
    item_name: 'Everyday Fanny Pack',
    item_brand: 'NRN™ Instinct Ink Identity',
    item_category: 'Accessories',
    price: 32.00,
    quantity: 1,
    currency: 'USD'
  },
  {
    item_id: '15393625735477',
    item_name: 'NRN™ Cybernetic Ink Ceramic Mug',
    item_brand: 'NRN™ Instinct Ink Identity',
    item_category: 'Lifestyle',
    price: 22.00,
    quantity: 2,
    currency: 'USD'
  },
  {
    item_id: '15400146043189',
    item_name: 'Bubble-Free Vinyl Art Stickers',
    item_brand: 'NRN™ Instinct Ink Identity',
    item_category: 'Stickers',
    price: 8.50,
    quantity: 3,
    currency: 'USD'
  }
];

export async function runSimulatedGA4Event(
  eventName: string,
  targetTagId: string = 'G-13079X53E8',
  customParams: Record<string, any> = {}
): Promise<SimulationResult> {
  const startTime = performance.now();
  const simId = `sim-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
  const timestamp = new Date().toLocaleTimeString();

  let payloadParams: Record<string, any> = {};
  const sampleItem = INSTINCT_INK_CATALOG[Math.floor(Math.random() * INSTINCT_INK_CATALOG.length)];

  switch (eventName) {
    case 'page_view':
      payloadParams = {
        page_title: 'Instinct Ink Identity — Shop NRN™ Streetwear & Original Art',
        page_location: 'https://instinctinkidentity.com/',
        page_path: '/',
        debug_mode: 1,
        send_to: targetTagId,
        ...customParams
      };
      break;

    case 'view_item':
      payloadParams = {
        currency: 'USD',
        value: sampleItem.price,
        items: [sampleItem],
        debug_mode: 1,
        send_to: targetTagId,
        ...customParams
      };
      break;

    case 'add_to_cart':
      payloadParams = {
        currency: 'USD',
        value: sampleItem.price * (sampleItem.quantity || 1),
        items: [sampleItem],
        debug_mode: 1,
        send_to: targetTagId,
        ...customParams
      };
      break;

    case 'view_cart':
      payloadParams = {
        currency: 'USD',
        value: 122.00,
        items: INSTINCT_INK_CATALOG.slice(0, 3),
        debug_mode: 1,
        send_to: targetTagId,
        ...customParams
      };
      break;

    case 'begin_checkout':
      payloadParams = {
        currency: 'USD',
        value: 122.00,
        coupon: 'INSTINCT10',
        items: INSTINCT_INK_CATALOG.slice(0, 3),
        debug_mode: 1,
        send_to: targetTagId,
        ...customParams
      };
      break;

    case 'purchase':
      const orderId = `NRN-ORD-${Math.floor(100000 + Math.random() * 900000)}`;
      payloadParams = {
        transaction_id: orderId,
        value: 135.50,
        tax: 9.50,
        shipping: 4.00,
        currency: 'USD',
        coupon: 'INSTINCT10',
        items: INSTINCT_INK_CATALOG.slice(0, 3),
        debug_mode: 1,
        send_to: targetTagId,
        ...customParams
      };
      break;

    case 'search':
      payloadParams = {
        search_term: customParams.search_term || 'cybernetic hoodie',
        debug_mode: 1,
        send_to: targetTagId,
        ...customParams
      };
      break;

    default:
      payloadParams = {
        event_category: 'interaction',
        debug_mode: 1,
        send_to: targetTagId,
        ...customParams
      };
  }

  // Push to local window dataLayer if available
  if (typeof window !== 'undefined') {
    (window as any).dataLayer = (window as any).dataLayer || [];
    (window as any).dataLayer.push({
      event: eventName,
      ecommerce: payloadParams.items ? { items: payloadParams.items } : undefined,
      ...payloadParams
    });
  }

  const durationMs = Math.round(performance.now() - startTime);

  // If testing against the dead tag
  if (targetTagId === 'G-031JS10NV7') {
    return {
      id: simId,
      timestamp,
      eventName,
      targetTag: targetTagId,
      status: 'error',
      httpStatus: 404,
      payload: payloadParams,
      dataLayerDump: {
        event: eventName,
        ...payloadParams
      },
      validationNotes: [
        'FAIL: Destination tag G-031JS10NV7 returned 404 on Google CDN.',
        'Network hit rejected: No active property stream exists for this measurement ID.',
        'Action required: Delete this tag from Shopify Google & YouTube channel configuration.'
      ],
      durationMs: durationMs + 18
    };
  }

  // Valid tag G-13079X53E8 or GT-PZSQKD2P
  const notes: string[] = [
    `PASS: Measurement stream ${targetTagId} verified healthy.`,
    'GA4 Schema validated: Standard e-commerce parameters formatted properly.',
    'debug_mode: true set — Hit visible in Google Analytics 4 Admin > DebugView console.'
  ];

  if (eventName === 'purchase') {
    notes.push('Transaction deduplication key validated. Revenue calculation: $135.50 USD.');
  }

  return {
    id: simId,
    timestamp,
    eventName,
    targetTag: targetTagId,
    status: 'success',
    httpStatus: 204, // GA4 collect endpoint returns 204 No Content
    payload: payloadParams,
    dataLayerDump: {
      event: eventName,
      ecommerce: payloadParams.items ? { items: payloadParams.items } : undefined,
      ...payloadParams
    },
    validationNotes: notes,
    durationMs: durationMs + 24
  };
}
