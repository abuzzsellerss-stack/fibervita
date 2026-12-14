import Link from 'next/link';
import ProductHeader from '../components/ProductHeader';
import SiteFooter from '../components/SiteFooter';
import JsonLd from '../components/JsonLd';
import { GUIDES, GUIDE_MODIFIED_DATE } from '../../lib/guides';
import { CATALOG_PRODUCTS } from '../../lib/catalog';
import { buildPageMetadata, buildGuidesHubJsonLd } from '../../lib/seo';

export const metadata = buildPageMetadata({
  title: 'Psyllium Husk & Gut Health Guides (2026) | FIBERVITA',
  description:
    '5 practical guides comparing FIBERVITA sachets vs loose isabgol, lump-free mixing ratios, craving timing & 25g–30g daily fiber schedules.',
  path: '/guides',
  keywords: [
    'psyllium husk guide India',
    'isabgol sachets vs loose powder',
    'how to mix psyllium husk without lumps',
    'best time to take psyllium husk',
    'FIBERVITA buyer guides',
  ],
});

export default function GuidesHubPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#FAF7F2' }}>
      <JsonLd data={buildGuidesHubJsonLd(GUIDES)} />
      <ProductHeader currentSlug="guides" isGuidePage />

      <main>
        <section className="guide-hero">
          <div className="container">
            <nav className="guide-breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span>/</span>
              <span>Guides</span>
            </nav>

            <span className="guide-pill" style={{ background: '#FFF4DD', color: '#2D114D' }}>
              2026 EVIDENCE &amp; BUYER GUIDES
            </span>

            <h1 className="guide-h1">
              Daily Psyllium Husk &amp; Gut Wellness Guides
            </h1>

            <div className="guide-direct-answer">
              <strong>Quick Overview:</strong> Compare pre-measured FIBERVITA foil sachets
              (₹820 for 30 sachets; 3,500mg flavoured or 5,500mg pure 100% Plantago Ovata) against
              loose pharmacy isabgol, learn lump-free 10-second mixing ratios, and plan ideal daily
              timing around meals, cravings, and hydration.
            </div>
          </div>
        </section>

        <section className="guide-section">
          <div className="container">
            <div className="guide-cards-grid">
              {GUIDES.map((guide) => (
                <article key={guide.slug} className="guide-hub-card">
                  <div className="guide-card-top">
                    <span
                      className="guide-pill"
                      style={{ background: guide.badgeBg, color: '#171717' }}
                    >
                      {guide.category}
                    </span>
                    <span className="guide-meta-time">{guide.readingTime}</span>
                  </div>

                  <h2>
                    <Link href={`/guides/${guide.slug}`}>{guide.h1}</Link>
                  </h2>

                  <p className="guide-card-lead">{guide.directAnswer}</p>

                  <div className="guide-card-footer">
                    <span>Updated {GUIDE_MODIFIED_DATE}</span>
                    <Link href={`/guides/${guide.slug}`} className="guide-read-link">
                      Read Guide →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="guide-section guide-shop-band">
          <div className="container">
            <h2 className="guide-subhead">Explore All 3 FIBERVITA Sachet Variants (30 Sachets / ₹820)</h2>
            <p className="guide-subcopy">
              Every box is packed in moisture-locked single-serve sachets in Ahmedabad, India (Central
              FSSAI Lic. No. 10726994001050) with free Pan-India delivery and combo savings up to ₹300.
            </p>
            <div className="guide-product-grid">
              {CATALOG_PRODUCTS.map((product) => (
                <Link key={product.slug} href={`/${product.slug}`} className="guide-product-card">
                  <img
                    src={product.image}
                    alt={product.name}
                    width={120}
                    height={120}
                    className="guide-product-thumb"
                  />
                  <div>
                    <div className="guide-product-name">{product.name}</div>
                    <div className="guide-product-meta">
                      {product.sachetWeight} · ₹{product.price} / {product.packCount} sachets
                    </div>
                    <span className="guide-read-link">View Nutrition &amp; Order →</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
