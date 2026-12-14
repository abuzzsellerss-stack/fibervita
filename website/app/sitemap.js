import { CATALOG_PRODUCTS } from '../lib/catalog';
import { GUIDES, GUIDE_MODIFIED_DATE } from '../lib/guides';
import { SITE_URL, toAbsoluteUrl, DEFAULT_OG_IMAGE } from '../lib/seo';

export default function sitemap() {
  const now = new Date();
  const guideModified = new Date(GUIDE_MODIFIED_DATE);

  const productEntries = CATALOG_PRODUCTS.map((product) => ({
    url: `${SITE_URL}/${product.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.9,
    images: [toAbsoluteUrl(product.image)],
  }));

  const guideEntries = GUIDES.map((guide) => ({
    url: `${SITE_URL}/guides/${guide.slug}`,
    lastModified: guideModified,
    changeFrequency: 'monthly',
    priority: 0.8,
    images: [toAbsoluteUrl(guide.heroImage)],
  }));

  return [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1.0,
      images: [toAbsoluteUrl(DEFAULT_OG_IMAGE)],
    },
    ...productEntries,
    {
      url: `${SITE_URL}/guides`,
      lastModified: guideModified,
      changeFrequency: 'weekly',
      priority: 0.85,
      images: [toAbsoluteUrl(DEFAULT_OG_IMAGE)],
    },
    ...guideEntries,
  ];
}

