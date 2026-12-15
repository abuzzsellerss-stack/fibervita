import { CATALOG_PRODUCTS } from '../lib/catalog';
import { GUIDES, GUIDE_MODIFIED_DATE } from '../lib/guides';
import { POLICY_ROUTES, POLICY_UPDATED_DATE } from '../lib/policies';
import { SITE_URL, toAbsoluteUrl, DEFAULT_OG_IMAGE } from '../lib/seo';

export default function sitemap() {
  const now = new Date();
  const guideModified = new Date(GUIDE_MODIFIED_DATE);
  const policyModified = new Date(POLICY_UPDATED_DATE);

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

  const policyEntries = POLICY_ROUTES.map((policy) => ({
    url: `${SITE_URL}${policy.path}`,
    lastModified: policyModified,
    changeFrequency: 'monthly',
    priority: 0.5,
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
    ...policyEntries,
  ];
}

