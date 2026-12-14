import HomePageClient from './components/HomePageClient';
import JsonLd from './components/JsonLd';
import { buildPageMetadata, buildHomeJsonLd } from '../lib/seo';

export const metadata = buildPageMetadata({
  title: 'FIBERVITA India | Prebiotic Psyllium Husk Sachets (2026)',
  description:
    'Plant-based prebiotic psyllium husk (isabgol) sachets by Satu Pharmtech LLP, India. 0g added sugar, zero lumps — Orange, Strawberry & Plain (₹820/30).',
  path: '/',
  keywords: [
    'FIBERVITA',
    'psyllium husk sachets',
    'isabgol sachets',
    'prebiotic dietary fibre India',
    'natural gut health supplement',
    'zero sugar psyllium fiber',
  ],
});

export default function HomePage() {
  return (
    <>
      <JsonLd data={buildHomeJsonLd()} />
      <HomePageClient />
    </>
  );
}

