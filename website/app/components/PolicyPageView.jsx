import Link from 'next/link';
import ProductHeader from './ProductHeader';
import SiteFooter from './SiteFooter';
import JsonLd from './JsonLd';
import {
  POLICIES,
  POLICY_ROUTES,
  POLICY_UPDATED_DATE,
  SUPPORT_EMAIL,
  SUPPORT_PHONE_DISPLAY,
  SUPPORT_PHONE_TEL,
  SUPPORT_WHATSAPP_URL,
  buildPolicyJsonLd,
} from '../../lib/policies';
import { SELLER_GST_PROFILE } from '../../lib/gst';

export default function PolicyPageView({ policyKey }) {
  const policy = POLICIES[policyKey];
  if (!policy) return null;

  return (
    <div style={{ minHeight: '100vh', background: '#FAF7F2' }}>
      <JsonLd data={buildPolicyJsonLd(policy)} />
      <ProductHeader currentSlug={policy.key} isGuidePage />

      <main>
        <section className="guide-hero">
          <div className="container">
            <nav className="guide-breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span>/</span>
              <span>{policy.h1}</span>
            </nav>

            <div className="guide-hero-meta">
              <span className="guide-pill" style={{ background: '#FFF4DD', color: '#2D114D' }}>
                {policy.badge}
              </span>
              <span className="guide-meta-time">
                Effective {POLICY_UPDATED_DATE} · {SELLER_GST_PROFILE.legalName}
              </span>
            </div>

            <h1 className="guide-h1">{policy.h1}</h1>

            <div className="guide-direct-answer" style={{ borderLeftColor: '#2D114D' }}>
              {policy.summary}
            </div>
          </div>
        </section>

        <section className="guide-section guide-white-band">
          <div className="container">
            <div className="guide-article-grid">
              <div className="guide-editorial-col">
                {policy.sections.map((section) => (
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
                  <h3>Official Merchant Details</h3>
                  <div className="guide-protocol-list">
                    <div className="guide-protocol-item">
                      <strong>Entity &amp; Brand</strong>
                      <p>
                        {SELLER_GST_PROFILE.legalName} ({SELLER_GST_PROFILE.tradeName})
                      </p>
                    </div>
                    <div className="guide-protocol-item">
                      <strong>Registered Office</strong>
                      <p>{SELLER_GST_PROFILE.registeredAddress}</p>
                    </div>
                    <div className="guide-protocol-item">
                      <strong>Customer Care</strong>
                      <p>
                        <a href={`mailto:${SUPPORT_EMAIL}`} style={{ color: '#2D114D', fontWeight: 800 }}>
                          {SUPPORT_EMAIL}
                        </a>
                        <br />
                        <a href={SUPPORT_PHONE_TEL} style={{ color: '#2D114D', fontWeight: 800 }}>
                          {SUPPORT_PHONE_DISPLAY}
                        </a>
                      </p>
                    </div>
                  </div>
                  <a
                    href={SUPPORT_WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-strawberry"
                    style={{ width: '100%' }}
                  >
                    WHATSAPP SUPPORT
                  </a>
                </div>

                <div className="guide-sidebar-products">
                  <h3>All Storefront Policies</h3>
                  {POLICY_ROUTES.map((item) => (
                    <Link
                      key={item.key}
                      href={item.path}
                      className="guide-mini-product"
                      style={
                        item.key === policy.key
                          ? { background: '#FFF4DD', borderColor: '#2D114D' }
                          : undefined
                      }
                    >
                      <div>
                        <div className="guide-product-name" style={{ fontSize: '0.98rem', marginBottom: 0 }}>
                          {item.shortLabel}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </aside>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

