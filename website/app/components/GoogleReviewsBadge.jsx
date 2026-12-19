'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { GOOGLE_MERCHANT_ID } from '../../lib/meta';

const HIDDEN_PREFIXES = ['/admin', '/coming-soon', '/checkout'];

function startBadge() {
  if (typeof window === 'undefined' || !window.merchantwidget?.start) return;
  try {
    window.merchantwidget.start({
      merchant_id: GOOGLE_MERCHANT_ID,
      position: 'BOTTOM_LEFT',
      region: 'IN',
    });
  } catch (err) {
    console.warn('Google Customer Reviews badge skipped:', err);
  }
}

/**
 * Renders the optional Google Customer Reviews seller-rating badge on storefront pages.
 */
export default function GoogleReviewsBadge() {
  const pathname = usePathname() || '/';
  const shouldHide = HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  if (shouldHide) return null;

  return (
    <Script
      id="merchantWidgetScript"
      src="https://www.gstatic.com/shopping/merchant/merchantwidget.js"
      strategy="afterInteractive"
      onLoad={startBadge}
    />
  );
}

