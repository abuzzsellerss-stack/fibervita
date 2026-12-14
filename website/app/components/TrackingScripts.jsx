'use client';

import { useEffect, useRef } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { GA_MEASUREMENT_ID } from '../../lib/meta';
import { captureAttributionFromUrl } from '../../lib/attribution';

/**
 * Loads Google Analytics 4 (when NEXT_PUBLIC_GA_MEASUREMENT_ID is set) and captures
 * UTM / fbclid / gclid attribution parameters across App Router navigations.
 */
export default function TrackingScripts() {
  const pathname = usePathname();
  const initialGaRef = useRef(true);

  useEffect(() => {
    captureAttributionFromUrl();

    if (!GA_MEASUREMENT_ID) return;
    if (initialGaRef.current) {
      initialGaRef.current = false;
      return;
    }
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', 'page_view', {
        page_path: `${window.location.pathname}${window.location.search}`,
        page_title: document.title,
      });
    }
  }, [pathname]);

  if (!GA_MEASUREMENT_ID) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-base" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          gtag('config', '${GA_MEASUREMENT_ID}');
        `}
      </Script>
    </>
  );
}

