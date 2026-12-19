import { CATALOG_PRODUCTS } from './catalog';
import { BRAND_NAME, SITE_URL, toAbsoluteUrl } from './seo';

export const GOOGLE_MERCHANT_ID = 5937242389;

export const META_PIXEL_ID = String(process.env.NEXT_PUBLIC_META_PIXEL_ID || '')
  .replace(/\D/g, '')
  .trim();

export const GA_MEASUREMENT_ID = String(
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID ||
    ''
).trim();

const META_GOOGLE_CATEGORY =
  'Health & Beauty > Health Care > Fitness & Nutrition > Vitamins & Supplements';

const META_PRODUCT_EXTRAS = {
  orange: {
    sku: 'FV-ORANGE',
    title:
      'FIBERVITA Psyllium Husk Isabgol Sachets, Zesty Orange (30 × 4.5g, 135g) | Sugar-Free Prebiotic Daily Fibre Supplement',
    description:
      'Daily plant-based prebiotic psyllium husk (Isabgol) dietary fibre sachets in tangy Zesty Orange flavour (30 x 4.5g, 135g net). 0g added sugar, gluten-free, vegan — dissolves smoothly without lumps in cold water for effortless daily digestive regularity.',
    flavor: 'Zesty Orange',
    gtin: '8906216170051',
    shippingWeight: '0.21 kg',
    gallery: [
      '/products/orange/Image 1.jpg?v=2',
      '/products/orange/Image 2.jpg?v=2',
      '/products/orange/Image 3.jpg?v=2',
      '/products/orange/Image 4.jpg?v=2',
      '/products/orange/Image 5.jpg?v=2',
      '/products/orange/Image 6.jpg?v=2',
      '/products/orange/Image 7.jpg?v=2',
    ],
  },
  strawberry: {
    sku: 'FV-STRAWBERRY',
    title:
      'FIBERVITA Psyllium Husk Isabgol Sachets, Sweet Strawberry (30 × 4.5g, 135g) | Sugar-Free Prebiotic Daily Fibre Supplement',
    description:
      'Sweet Strawberry prebiotic psyllium husk (Isabgol) dietary fibre sachets (30 x 4.5g, 135g net). 0g added sugar, ~12 Kcal per sachet, gluten-free, vegan — mixes cleanly in chilled water to support daily gut wellness and digestive comfort.',
    flavor: 'Sweet Strawberry',
    gtin: '8906216170044',
    shippingWeight: '0.21 kg',
    gallery: [
      '/products/strawberry/Image 1.jpg?v=2',
      '/products/strawberry/Image 2.jpg?v=2',
      '/products/strawberry/Image 3.jpg?v=2',
      '/products/strawberry/Image 4.jpg?v=2',
      '/products/strawberry/Image 5.jpg?v=2',
      '/products/strawberry/Image 6.jpg?v=2',
      '/products/strawberry/Image 7.jpg?v=2',
    ],
  },
  plain: {
    sku: 'FV-PLAIN',
    title:
      'FIBERVITA Pure Psyllium Husk Isabgol Sachets, Plain Unflavoured (30 × 5.5g, 165g) | 100% Natural Prebiotic Fibre Powder',
    description:
      '100% pure single-ingredient Plantago Ovata psyllium husk (Isabgol) powder sachets (30 x 5.5g, 165g net). Unflavoured, 0g added sugar, gluten-free, vegan — blends smoothly into water, buttermilk, smoothies, oats, roti dough, and keto baking.',
    flavor: 'Plain Unflavoured',
    gtin: '8906216170075',
    shippingWeight: '0.24 kg',
    gallery: [
      '/products/plain/Image 1.jpg?v=2',
      '/products/plain/Image 2.jpg?v=2',
      '/products/plain/Image 3.jpg?v=2',
      '/products/plain/Image 4.jpg?v=2',
      '/products/plain/Image 5.jpg?v=2',
      '/products/plain/Image 6.jpg?v=2',
      '/products/plain/Image 7.jpg?v=2',
    ],
  },
};

/**
 * Resolve consistent product SKU matching Shiprocket, Schema.org JSON-LD, and Meta Catalog IDs.
 */
export function getMetaSku(idOrSlug = '') {
  const key = String(idOrSlug || '')
    .trim()
    .toLowerCase()
    .replace(/^fv-/, '');
  if (!key) return 'FV-ITEM';
  return META_PRODUCT_EXTRAS[key]?.sku || `FV-${key.toUpperCase()}`;
}

/**
 * Resolve 13-digit EAN/GTIN for Google Merchant Center & Customer Reviews.
 */
export function getProductGtin(idOrSlug = '') {
  const key = String(idOrSlug || '')
    .trim()
    .toLowerCase()
    .replace(/^fv-/, '');
  return META_PRODUCT_EXTRAS[key]?.gtin || '';
}

/**
 * Merge live database product records with static catalog metadata for Meta Commerce Manager feeds.
 */
export function buildMetaCatalogItems(dbProducts = []) {
  const dbMap = new Map(
    (Array.isArray(dbProducts) ? dbProducts : []).map((row) => [String(row.slug || row.id).toLowerCase(), row])
  );

  return CATALOG_PRODUCTS.map((base) => {
    const key = String(base.slug || base.id).toLowerCase();
    const live = dbMap.get(key);
    const extras = META_PRODUCT_EXTRAS[key] || {};
    const price = Number(live?.price ?? base.price ?? 820);
    const stock = Number(live?.stock ?? 100);
    const isActive = live ? Boolean(live.isActive) : true;
    const isInStock = isActive && stock > 0;
    const rawGallery = extras.gallery?.length ? extras.gallery : [live?.image || base.image];
    const imageUrls = rawGallery.map(toAbsoluteUrl);

    return {
      id: extras.sku || getMetaSku(key),
      itemGroupId: 'FIBERVITA-PSYLLIUM',
      slug: key,
      title: extras.title || live?.name || base.name,
      description: extras.description || live?.benefitTag || base.benefitTag,
      availability: isInStock ? 'in stock' : 'out of stock',
      condition: 'new',
      priceNumber: price,
      priceFormatted: `${price.toFixed(2)} INR`,
      link: `${SITE_URL}/${key}`,
      imageLink: imageUrls[0],
      additionalImageLinks: imageUrls.slice(1),
      brand: BRAND_NAME,
      gtin: extras.gtin || '',
      mpn: extras.sku || getMetaSku(key),
      googleProductCategory: META_GOOGLE_CATEGORY,
      productType: 'Digestive Health > Prebiotic Psyllium Husk',
      flavor: extras.flavor || base.shortTitle || key,
      size: '30 Sachets',
      shippingWeight: extras.shippingWeight || '0.21 kg',
      inventory: Math.max(0, stock),
    };
  });
}

const META_TO_GA4_EVENT = {
  ViewContent: 'view_item',
  AddToCart: 'add_to_cart',
  InitiateCheckout: 'begin_checkout',
  Purchase: 'purchase',
};

function runWhenGlobalReady(isReady, fn, attempt = 0) {
  if (typeof window === 'undefined') return;
  if (isReady()) {
    fn();
    return;
  }
  if (attempt >= 25) return;
  window.setTimeout(() => runWhenGlobalReady(isReady, fn, attempt + 1), 200);
}

function trackGa4Mirror(eventName, params = {}, eventId = '') {
  if (typeof window === 'undefined' || !GA_MEASUREMENT_ID) return;
  const gaEvent = META_TO_GA4_EVENT[eventName];
  if (!gaEvent) return;

  runWhenGlobalReady(
    () => typeof window.gtag === 'function',
    () => {
      try {
        const rawContents = Array.isArray(params.contents) ? params.contents : [];
        const fallbackIds = Array.isArray(params.content_ids) ? params.content_ids : [];
        const gaItems =
          rawContents.length > 0
            ? rawContents.map((c) => ({
                item_id: c.id,
                item_name: params.content_name || c.id,
                price: Number(c.item_price || params.value || 820),
                quantity: Math.max(1, Number(c.quantity) || 1),
              }))
            : fallbackIds.map((id) => ({
                item_id: id,
                item_name: params.content_name || id,
                price: Number(params.value || 820),
                quantity: Math.max(1, Number(params.num_items) || 1),
              }));

        window.gtag('event', gaEvent, {
          currency: params.currency || 'INR',
          value: Number(params.value || 0),
          ...(gaEvent === 'purchase' && eventId ? { transaction_id: String(eventId) } : {}),
          ...(gaItems.length > 0 ? { items: gaItems } : {}),
        });
      } catch (err) {
        console.warn('GA4 event skipped:', err);
      }
    }
  );
}

/**
 * Safely fire a Meta Pixel standard event and mirror to GA4 when configured in the browser.
 * Retries briefly when mounted on a cold page load before afterInteractive scripts finish init.
 */
export function trackMetaEvent(eventName, params = {}, eventId = '') {
  if (typeof window === 'undefined') return;
  trackGa4Mirror(eventName, params, eventId);
  if (!META_PIXEL_ID) return;

  runWhenGlobalReady(
    () => typeof window.fbq === 'function',
    () => {
      try {
        if (eventId) {
          window.fbq('track', eventName, params, { eventID: String(eventId) });
        } else {
          window.fbq('track', eventName, params);
        }
      } catch (err) {
        console.warn('Meta Pixel event skipped:', err);
      }
    }
  );
}

/**
 * Fire a deduplicated Meta Pixel Purchase event once per confirmed order/subscription ID.
 */
export function trackMetaPurchase({ orderId, total, items = [] }) {
  const safeId = String(orderId || '').trim();
  const numericValue = Number(total || 0);
  if (!safeId || !Number.isFinite(numericValue) || numericValue <= 0) return;

  const dedupeKey = `fv_meta_purchase_${safeId}`;
  try {
    if (typeof window !== 'undefined' && window.sessionStorage?.getItem(dedupeKey)) {
      return;
    }
  } catch {
    // Ignore storage access errors in restricted browsing modes
  }

  const normalizedItems = Array.isArray(items) ? items : [];
  const contents = normalizedItems.map((item) => ({
    id: getMetaSku(item.slug || item.id),
    quantity: Math.max(1, Number(item.quantity) || 1),
    item_price: Number(item.unitPaid || item.price || 820),
  }));

  trackMetaEvent(
    'Purchase',
    {
      currency: 'INR',
      value: numericValue,
      content_type: 'product',
      content_ids: contents.length ? contents.map((c) => c.id) : ['FV-ORANGE', 'FV-STRAWBERRY', 'FV-PLAIN'],
      ...(contents.length ? { contents } : {}),
      num_items: contents.reduce((sum, c) => sum + c.quantity, 0) || 1,
    },
    safeId
  );

  try {
    if (typeof window !== 'undefined') {
      window.sessionStorage?.setItem(dedupeKey, '1');
    }
  } catch {
    // Ignore storage quota errors
  }
}
