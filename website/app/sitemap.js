import { CATALOG_PRODUCTS } from '../lib/catalog';
import { SITE_URL, toAbsoluteUrl, DEFAULT_OG_IMAGE } from '../lib/seo';

export default function sitemap() {
  const now = new Date();

  const productEntries = CATALOG_PRODUCTS.map((product) => ({
    url: `${SITE_URL}/${product.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.9,
    images: [toAbsoluteUrl(product.image)],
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
  ];
}

