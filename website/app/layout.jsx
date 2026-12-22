import Script from 'next/script';
import { Playfair_Display, Plus_Jakarta_Sans, Caveat } from 'next/font/google';
import './globals.css';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import CartDrawer from './components/CartDrawer';
import InstallAppBanner from './components/InstallAppBanner';
import MetaPixel from './components/MetaPixel';
import TrackingScripts from './components/TrackingScripts';
import GoogleReviewsBadge from './components/GoogleReviewsBadge';
import WebMcpTools from './components/WebMcpTools';
import { SITE_URL, BRAND_NAME, DEFAULT_OG_IMAGE, toAbsoluteUrl } from '../lib/seo';

const playfair = Playfair_Display({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-playfair',
  weight: ['700', '800', '900'],
  style: ['normal'],
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-jakarta',
  weight: ['400', '600', '700', '800'],
});

const caveat = Caveat({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-caveat',
  weight: ['700'],
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'FIBERVITA | 100% Natural Prebiotic Psyllium Husk Fibre',
    template: '%s',
  },
  description:
    'Daily digestive wellness with 100% natural ultra-refined prebiotic psyllium husk fibre. Marketed by Satu Pharmtech LLP.',
  openGraph: {
    siteName: BRAND_NAME,
    locale: 'en_IN',
    type: 'website',
    images: [
      {
        url: toAbsoluteUrl(DEFAULT_OG_IMAGE),
        width: 1200,
        height: 630,
        alt: 'FIBERVITA Daily Prebiotic Psyllium Husk Sachets',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: 'YwyYlQnpHkzgh2G4mkAxi9Altur2OdJ1Akh6QL7tmdI',
    ...(process.env.META_DOMAIN_VERIFICATION
      ? {
        other: {
          'facebook-domain-verification': process.env.META_DOMAIN_VERIFICATION,
        },
      }
      : {}),
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'FIBERVITA',
  },
};

export const viewport = {
  themeColor: '#2D114D',
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${jakarta.variable} ${caveat.variable}`}
    >
      <body>
        <Script id="pwa-install-prompt-capture" strategy="beforeInteractive">
          {`window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__deferredInstallPrompt=e;window.dispatchEvent(new Event('fibervita:installpromptready'));});`}
        </Script>
        <AuthProvider>
          <CartProvider>
            {children}
            <CartDrawer />
            <InstallAppBanner />
            <MetaPixel />
            <TrackingScripts />
            <WebMcpTools />
            <GoogleReviewsBadge />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
