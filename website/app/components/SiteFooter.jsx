'use client';

import React from 'react';
import Link from 'next/link';
import { POLICY_ROUTES } from '../../lib/policies';

export function FooterGuidesNav() {
  return (
    <div className="footer-nav-stack">
      <nav className="footer-guides-bar" aria-label="Shop & Buyer Guides">
        <Link href="/">Home</Link>
        <span className="footer-divider">•</span>
        <Link href="/orange">Zesty Orange</Link>
        <span className="footer-divider">•</span>
        <Link href="/strawberry">Sweet Strawberry</Link>
        <span className="footer-divider">•</span>
        <Link href="/plain">Plain 100%</Link>
        <span className="footer-divider">•</span>
        <Link href="/guides">Fiber &amp; Gut Guides</Link>
        <span className="footer-divider">•</span>
        <Link href="/guides/fibervita-vs-loose-isabgol">Sachets vs Loose Isabgol</Link>
      </nav>
      <nav className="footer-policies-bar" aria-label="Legal & Storefront Policies">
        {POLICY_ROUTES.map((item, idx) => (
          <React.Fragment key={item.key}>
            {idx > 0 && <span className="footer-divider">•</span>}
            <Link href={item.path}>{item.shortLabel}</Link>
          </React.Fragment>
        ))}
      </nav>
    </div>
  );
}

export default function SiteFooter() {
  return (
    <footer className="massive-footer">
      <div className="footer-social-section">
        <div className="footer-social-label">
          JOIN THE DAILY FIBER CLUB{' '}
          <span className="footer-social-handle">@fibervita.in</span>
        </div>
        <div className="footer-social-icons">
          <a
            href="https://www.instagram.com/fibervita.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="social-icon-btn"
            aria-label="Instagram @fibervita.in"
            title="Instagram: @fibervita.in"
          >
            <span>Instagram</span>
          </a>
          <a
            href="https://www.facebook.com/profile.php?id=61596710548863"
            target="_blank"
            rel="noopener noreferrer"
            className="social-icon-btn"
            aria-label="Facebook"
            title="Facebook"
          >
            <span>Facebook</span>
          </a>
          <a
            href="https://share.google/D9QRmv4kcG9lhr2uG"
            target="_blank"
            rel="noopener noreferrer"
            className="social-icon-btn"
            aria-label="Google Search FIBERVITA"
            title="FIBERVITA — SATU PHARMTECH LLP"
          >
            <span>Google</span>
          </a>
          <a
            href="https://www.youtube.com/@fibervitaofficial"
            target="_blank"
            rel="noopener noreferrer"
            className="social-icon-btn"
            aria-label="YouTube @fibervitaofficial"
            title="YouTube: @fibervitaofficial"
          >
            <span>YouTube</span>
          </a>
        </div>
      </div>

      <FooterGuidesNav />

      <div className="footer-top-row">
        <div className="footer-line-1">
          <span className="footer-nowrap">© 2026 fibervita.in. All Rights Reserved.</span>
          <span className="footer-divider">•</span>
          <span className="footer-nowrap">
            Developed by <strong>Abuzz Sellers</strong>
          </span>
        </div>
        <div className="footer-line-2">
          <span className="footer-nowrap">Central FSSAI Lic. No. 10726994001050</span>
          <span className="footer-divider">•</span>
          <span className="footer-nowrap">GSTIN: 24AFLFS9322P1Z9</span>
          <span className="footer-divider">•</span>
          <span className="footer-nowrap">SATU PHARMTECH LLP</span>
        </div>
        <div className="footer-line-2" style={{ marginTop: '6px', opacity: 0.9 }}>
          <span>B-410, Ratnaakar Nine Square, Vastrapur, Ahmedabad, Gujarat 380015</span>
          <span className="footer-divider">•</span>
          <a href="tel:+919909025015" style={{ color: 'inherit', textDecoration: 'none' }}>+91 99090 25015</a>
          <span className="footer-divider">•</span>
          <a href="mailto:satupharmtech@gmail.com" style={{ color: 'inherit', textDecoration: 'none' }}>satupharmtech@gmail.com</a>
        </div>
        <div className="footer-line-2" style={{ marginTop: '6px', opacity: 0.8 }}>
          <span>Free Pan-India Shipping (₹0) · UPI, Cards, NetBanking &amp; COD via Cashfree Payments</span>
        </div>
      </div>

      <div className="massive-footer-logo-container">
        <img
          src="/fibervita_footer_logo_cream.png"
          alt="FIBERVITA™"
          className="massive-footer-logo"
        />
      </div>
    </footer>
  );
}
