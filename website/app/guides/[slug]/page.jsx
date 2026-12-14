import Link from 'next/link';
import { notFound } from 'next/navigation';
import ProductHeader from '../../components/ProductHeader';
import SiteFooter from '../../components/SiteFooter';
import JsonLd from '../../components/JsonLd';
import {
  GUIDES,
  getGuideBySlug,
  getCatalogProductsMap,
} from '../../../lib/guides';
import {
  buildPageMetadata,
  buildGuideArticleJsonLd,
} from '../../../lib/seo';

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) {
    return buildPageMetadata({
      title: 'Guide Not Found | FIBERVITA',
      description: 'Requested FIBERVITA fiber and gut wellness guide could not be found.',
      path: `/guides/${slug}`,
      noIndex: true,
    });
  }

  return buildPageMetadata({
    title: guide.title,
    description: guide.metaDescription,
    path: `/guides/${guide.slug}`,
    image: guide.heroImage,
    keywords: [
      guide.title,
      'FIBERVITA',
      'psyllium husk sachets India',
      'Plantago Ovata fiber',
    ],
  });
}

export default async function GuideDetailPage({ params }) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) {
    notFound();
  }

  const productsBySlug = getCatalogProductsMap();
  const recommendedProducts = guide.recommendedSlugs
    .map((s) => productsBySlug[s])
    .filter(Boolean);
  const relatedGuides = guide.relatedGuideSlugs
    .map((s) => getGuideBySlug(s))
    .filter(Boolean);

  return (
    <div style={{ minHeight: '100vh', background: '#FAF7F2' }}>
      <JsonLd data={buildGuideArticleJsonLd(guide)} />
      <ProductHeader currentSlug="guides" isGuidePage />

      <main>
        <section className="guide-hero">
          <div className="container">
            <nav className="guide-breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span>/</span>
              <Link href="/guides">Guides</Link>
              <span>/</span>
              <span>{guide.category}</span>
            </nav>

            <div className="guide-hero-meta">
              <span
                className="guide-pill"
                style={{ background: guide.badgeBg, color: '#171717' }}
              >
                {guide.category}
              </span>
              <span className="guide-meta-time">
                Updated {guide.dateModified} · {guide.readingTime} · By SATU PHARMTECH LLP
              </span>
            </div>

            <h1 className="guide-h1">{guide.h1}</h1>

            <div
              className="guide-direct-answer"
              style={{ borderLeftColor: guide.accentColor }}
            >
              <strong>Direct Answer:</strong> {guide.directAnswer}
            </div>
          </div>
        </section>

        <section className="guide-section">
          <div className="container">
            <h2 className="guide-subhead">{guide.comparisonTitle}</h2>
            <div className="guide-table-wrap">
              <table className="comparison-table">
                <thead>
                  <tr>
                    {guide.comparisonColumns.map((col, idx) => (
                      <th key={col} className={idx === 1 ? 'col-fibervita' : undefined}>
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {guide.comparisonRows.map((row) => (
                    <tr key={row.factor}>
                      <td className="col-metric">{row.factor}</td>
                      <td className="col-fibervita">{row.a}</td>
                      <td>{row.b}</td>
                      <td>{row.c}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="guide-section guide-white-band">
          <div className="container">
            <div className="guide-article-grid">
              <div className="guide-editorial-col">
                {guide.sections.map((section) => (
                  <article key={section.heading} className="guide-block">
                    <h2>{section.heading}</h2>
                    {section.paragraphs.map((text, idx) => (
                      <p key={idx}>{text}</p>
                    ))}
                  </article>
                ))}
              </div>

              <aside className="guide-sidebar-col">
                <div className="guide-protocol-card">
                  <h3>Practical Protocol Checklist</h3>
                  <div className="guide-protocol-list">
                    {guide.protocolSteps.map((item) => (
                      <div key={item.step} className="guide-protocol-item">
                        <strong>{item.step}</strong>
                        <p>{item.detail}</p>
                      </div>
                    ))}
                  </div>
                  <Link href="/#products" className="btn btn-strawberry" style={{ width: '100%' }}>
                    SHOP 30-SACHET BOXES (₹820)
                  </Link>
                </div>

                <div className="guide-sidebar-products">
                  <h3>Recommended Variants</h3>
                  {recommendedProducts.map((product) => (
                    <Link
                      key={product.slug}
                      href={`/${product.slug}`}
                      className="guide-mini-product"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        width={64}
                        height={64}
                      />
                      <div>
                        <div className="guide-product-name">{product.name}</div>
                        <div className="guide-product-meta">
                          {product.sachetWeight} × {product.packCount} · ₹{product.price}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </aside>
            </div>
          </div>
        </section>

        <section className="guide-section">
          <div className="container">
            <h2 className="guide-subhead">Common Questions Answered</h2>
            <div className="aeo-faq-grid">
              {guide.faqs.map((faq) => (
                <article key={faq.q} className="aeo-faq-card">
                  <h3>{faq.q}</h3>
                  <p>{faq.a}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="guide-section guide-shop-band">
          <div className="container">
            <div className="guide-related-header">
              <h2 className="guide-subhead" style={{ marginBottom: 0 }}>
                Related Psyllium &amp; Gut Wellness Guides
              </h2>
              <Link href="/guides" className="guide-read-link">
                All Guides →
              </Link>
            </div>
            <div className="guide-related-grid">
              {relatedGuides.map((rel) => (
                <Link key={rel.slug} href={`/guides/${rel.slug}`} className="guide-hub-card">
                  <div className="guide-card-top">
                    <span
                      className="guide-pill"
                      style={{ background: rel.badgeBg, color: '#171717' }}
                    >
                      {rel.category}
                    </span>
                    <span className="guide-meta-time">{rel.readingTime}</span>
                  </div>
                  <h3>{rel.h1}</h3>
                  <span className="guide-read-link">Read Guide →</span>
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
