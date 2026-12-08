import { CATALOG_PRODUCTS } from './catalog';

const DEFAULT_SITE_URL = 'https://shop.fibervita.in';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '');
export const BRAND_NAME = 'FIBERVITA';
export const LEGAL_ENTITY = 'Satu Pharmtech LLP';
export const DEFAULT_OG_IMAGE = '/hero_botanical_podium.jpg';

/**
 * Resolve an app-relative asset path into an encoded absolute URL for OpenGraph and Schema.org.
 */
export function toAbsoluteUrl(assetPath = '/') {
  if (/^https?:\/\//i.test(assetPath)) return assetPath;
  const normalized = assetPath.startsWith('/') ? assetPath : `/${assetPath}`;
  return `${SITE_URL}${encodeURI(normalized)}`;
}

/**
 * Build consistent Next.js Metadata (canonical, OpenGraph, Twitter, and optional noindex).
 */
export function buildPageMetadata({
  title,
  description,
  path = '/',
  image = DEFAULT_OG_IMAGE,
  keywords = [],
  noIndex = false,
}) {
  const canonicalPath = path.startsWith('/') ? path : `/${path}`;
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;
  const ogImageUrl = toAbsoluteUrl(image);

  const metadata = {
    title,
    description,
    ...(keywords.length > 0 ? { keywords } : {}),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: BRAND_NAME,
      locale: 'en_IN',
      type: 'website',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
  };

  if (noIndex) {
    metadata.robots = {
      index: false,
      follow: false,
      googleBot: {
        index: false,
        follow: false,
      },
    };
  }

  return metadata;
}

/**
 * Build Schema.org MerchantReturnPolicy matching the 30-day money-back guarantee.
 */
function buildMerchantReturnPolicy() {
  return {
    '@type': 'MerchantReturnPolicy',
    applicableCountry: 'IN',
    returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
    merchantReturnDays: 30,
    returnMethod: 'https://schema.org/ReturnByMail',
    returnFees: 'https://schema.org/FreeReturn',
  };
}

/**
 * Build Schema.org OfferShippingDetails matching free Pan-India delivery (24h dispatch, 2-7d transit).
 */
function buildShippingDetails() {
  return {
    '@type': 'OfferShippingDetails',
    shippingRate: {
      '@type': 'MonetaryAmount',
      value: 0,
      currency: 'INR',
    },
    shippingDestination: {
      '@type': 'DefinedRegion',
      addressCountry: 'IN',
    },
    deliveryTime: {
      '@type': 'ShippingDeliveryTime',
      handlingTime: {
        '@type': 'QuantitativeValue',
        minValue: 0,
        maxValue: 1,
        unitCode: 'DAY',
      },
      transitTime: {
        '@type': 'QuantitativeValue',
        minValue: 2,
        maxValue: 7,
        unitCode: 'DAY',
      },
    },
  };
}

/**
 * Build Organization, WebSite, and ItemList JSON-LD for the homepage.
 */
export function buildHomeJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: BRAND_NAME,
        legalName: LEGAL_ENTITY,
        url: SITE_URL,
        logo: toAbsoluteUrl('/fibervita_logo_deep_purple.png'),
        hasMerchantReturnPolicy: buildMerchantReturnPolicy(),
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: `${BRAND_NAME} | Prebiotic Psyllium Husk Fibre Sachets`,
        publisher: { '@id': `${SITE_URL}/#organization` },
        inLanguage: 'en-IN',
      },
      {
        '@type': 'ItemList',
        '@id': `${SITE_URL}/#catalog`,
        name: 'FIBERVITA Daily Prebiotic Psyllium Husk Sachets',
        itemListElement: CATALOG_PRODUCTS.map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          url: `${SITE_URL}/${item.slug}`,
          name: item.name,
          image: toAbsoluteUrl(item.image),
        })),
      },
    ],
  };
}

/**
 * Extract 13-digit EAN/GTIN from product specs table if present.
 */
function extractGtin13(specs = []) {
  const eanRow = specs.find((row) => /ean|barcode/i.test(row.label || ''));
  return eanRow ? String(eanRow.value || '').replace(/\D/g, '') : undefined;
}

/**
 * Build Product, BreadcrumbList, Review, and FAQPage JSON-LD for a product detail route.
 */
export function buildProductJsonLd(product) {
  const productUrl = `${SITE_URL}/${product.slug}`;
  const gtin13 = extractGtin13(product.specs);
  const images = (product.gallery?.length ? product.gallery : [product.heroImage]).map(toAbsoluteUrl);

  const productNode = {
    '@type': 'Product',
    '@id': `${productUrl}#product`,
    name: product.name,
    description: product.tagline,
    url: productUrl,
    image: images,
    sku: `FV-${product.slug.toUpperCase()}`,
    ...(gtin13 ? { gtin13 } : {}),
    brand: {
      '@type': 'Brand',
      name: BRAND_NAME,
    },
    offers: {
      '@type': 'Offer',
      url: productUrl,
      priceCurrency: 'INR',
      price: product.price,
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      hasMerchantReturnPolicy: buildMerchantReturnPolicy(),
      shippingDetails: buildShippingDetails(),
      seller: {
        '@type': 'Organization',
        name: LEGAL_ENTITY,
      },
    },
  };

  if (product.rating && product.reviewCount) {
    productNode.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: String(product.rating),
      reviewCount: String(product.reviewCount),
      bestRating: '5',
      worstRating: '1',
    };
  }

  if (Array.isArray(product.customerReviews) && product.customerReviews.length > 0) {
    productNode.review = product.customerReviews.slice(0, 4).map((rev) => ({
      '@type': 'Review',
      name: rev.title,
      reviewBody: rev.quote,
      author: {
        '@type': 'Person',
        name: rev.name,
      },
      reviewRating: {
        '@type': 'Rating',
        ratingValue: '5',
        bestRating: '5',
      },
    }));
  }

  const graph = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: SITE_URL,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: product.name,
          item: productUrl,
        },
      ],
    },
    productNode,
  ];

  if (Array.isArray(product.faqs) && product.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${productUrl}#faq`,
      mainEntity: product.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.a,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

