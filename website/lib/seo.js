import { CATALOG_PRODUCTS } from './catalog';

const DEFAULT_SITE_URL = 'https://shop.fibervita.in';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '');
export const BRAND_NAME = 'FIBERVITA';
export const LEGAL_ENTITY = 'Satu Pharmtech LLP';
export const DEFAULT_OG_IMAGE = '/hero_botanical_podium.jpg';

export const HOME_FAQS = [
  {
    q: 'What is FIBERVITA and how does it compare to traditional loose isabgol in 2026?',
    a: 'FIBERVITA (shop.fibervita.in) by Satu Pharmtech LLP, India is an ultra-refined daily prebiotic psyllium husk (Plantago Ovata) supplement packed in 30 pre-measured travel sachets per ₹820 box. Unlike coarse bulk isabgol jars that turn gluey in seconds, FIBERVITA mixes cleanly into water or food with 0g added sugar.',
  },
  {
    q: 'How much psyllium husk and how many calories are in each FIBERVITA sachet?',
    a: 'Zesty Orange and Sweet Strawberry deliver 3,500mg (3.5g) of psyllium husk and ~3.0g soluble fiber per 4.5g sachet (~12 Kcal, 0g sugar). Plain 100% delivers 5,500mg (5.5g) of 100% pure unflavoured psyllium husk per sachet (~16 Kcal, zero additives).',
  },
  {
    q: 'How do I take FIBERVITA sachets daily?',
    a: 'Empty 1 sachet into 150–240 mL of cold or room-temperature water, stir briskly, and drink immediately, followed by an extra glass of water. Adults and children above 12 years can start with 1 sachet daily (up to 2 sachets per day); Plain 100% also blends invisibly into smoothies, oats, buttermilk, or roti dough.',
  },
  {
    q: 'Is FIBERVITA India connected to Fibervita Brazil?',
    a: 'No. FIBERVITA (shop.fibervita.in) is an Indian D2C consumer dietary fiber supplement marketed by Satu Pharmtech LLP (Ahmedabad, Gujarat; Central FSSAI Lic. No. 10726994001050), and is completely independent of Fibervita (fibervita.com), the industrial food-ingredient supplier in Brazil.',
  },
];

export const COMPARISON_ROWS = [
  {
    metric: 'Husk Purity & Dose',
    fibervita: '3.5g (Flavoured) / 5.5g (Plain) ultra-refined Plantago Ovata',
    looseIsabgol: 'Coarse seed flakes; spoon-measured (~3–5g)',
    sugaryMix: 'Often 2g–3g fiber diluted with fillers',
  },
  {
    metric: 'Dissolve & Texture',
    fibervita: 'Smooth dispersion; zero sticky choking lumps',
    looseIsabgol: 'Thickens into gel sludge within seconds',
    sugaryMix: 'Sweet syrup taste; sticky residue',
  },
  {
    metric: 'Added Sugar & Calories',
    fibervita: '0g added sugar · ~12–16 Kcal per sachet',
    looseIsabgol: '0g sugar (earthy taste)',
    sugaryMix: 'Often 4g–10g added sugar or maltodextrin',
  },
  {
    metric: 'Cost & Portability',
    fibervita: '₹820 / 30 foil sachets (~₹24–₹27/sachet w/ offers)',
    looseIsabgol: '₹120–₹250 bulky jar / box (messy scoops)',
    sugaryMix: '₹450–₹999 tub (non-travel scoop)',
  },
];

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
        description:
          'FIBERVITA India (shop.fibervita.in, marketed by Satu Pharmtech LLP in Ahmedabad, Gujarat) offers 100% natural prebiotic psyllium husk daily sachets in Plain, Zesty Orange, and Sweet Strawberry — distinct from industrial food-ingredient manufacturers abroad.',
        logo: toAbsoluteUrl('/fibervita_logo_deep_purple.png'),
        telephone: '+91-9909025015',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'B-410, Ratnaakar Nine Square, Opp. ITC Narmada Hotel, Vastrapur',
          addressLocality: 'Ahmedabad',
          addressRegion: 'Gujarat',
          postalCode: '380015',
          addressCountry: 'IN',
        },
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: '+91-9909025015',
          contactType: 'customer service',
          areaServed: 'IN',
          availableLanguage: ['en', 'hi', 'gu'],
        },
        sameAs: [
          'https://www.instagram.com/fibervita.in/',
          'https://www.facebook.com/profile.php?id=61596710548863',
          'https://share.google/D9QRmv4kcG9lhr2uG',
        ],
        hasMerchantReturnPolicy: buildMerchantReturnPolicy(),
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: `${BRAND_NAME} | Prebiotic Psyllium Husk Fibre Sachets (2026)`,
        publisher: { '@id': `${SITE_URL}/#organization` },
        dateModified: '2026-12-21',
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
      {
        '@type': 'FAQPage',
        '@id': `${SITE_URL}/#faq`,
        mainEntity: HOME_FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.a,
          },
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

/**
 * Build CollectionPage, ItemList, and BreadcrumbList JSON-LD for the /guides hub.
 */
export function buildGuidesHubJsonLd(guides = []) {
  const hubUrl = `${SITE_URL}/guides`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Fiber & Gut Guides', item: hubUrl },
        ],
      },
      {
        '@type': 'CollectionPage',
        '@id': `${hubUrl}#collection`,
        url: hubUrl,
        name: 'FIBERVITA Psyllium Husk & Daily Gut Health Guides (2026)',
        description:
          'Evidence-backed buyer comparisons, mixing techniques, daily sachet dosage ratios, and timing schedules for Plantago Ovata psyllium husk in India.',
        inLanguage: 'en-IN',
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'ItemList',
        '@id': `${hubUrl}#list`,
        name: 'FIBERVITA Daily Fiber Guides',
        itemListElement: guides.map((guide, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          url: `${SITE_URL}/guides/${guide.slug}`,
          name: guide.h1,
          image: toAbsoluteUrl(guide.heroImage),
        })),
      },
    ],
  };
}

/**
 * Build Article, BreadcrumbList, and FAQPage JSON-LD for a /guides/[slug] route.
 */
export function buildGuideArticleJsonLd(guide) {
  const guideUrl = `${SITE_URL}/guides/${guide.slug}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Guides', item: `${SITE_URL}/guides` },
          { '@type': 'ListItem', position: 3, name: guide.h1, item: guideUrl },
        ],
      },
      {
        '@type': 'Article',
        '@id': `${guideUrl}#article`,
        mainEntityOfPage: guideUrl,
        headline: guide.h1,
        description: guide.metaDescription,
        image: toAbsoluteUrl(guide.heroImage),
        datePublished: guide.datePublished || '2026-12-14',
        dateModified: guide.dateModified || '2026-12-14',
        inLanguage: 'en-IN',
        author: {
          '@type': 'Organization',
          name: LEGAL_ENTITY,
          url: SITE_URL,
        },
        publisher: {
          '@type': 'Organization',
          name: BRAND_NAME,
          url: SITE_URL,
          logo: {
            '@type': 'ImageObject',
            url: toAbsoluteUrl('/fibervita_logo_deep_purple.png'),
          },
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${guideUrl}#faq`,
        mainEntity: guide.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.a,
          },
        })),
      },
    ],
  };
}


