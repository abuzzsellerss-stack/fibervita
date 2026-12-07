import HomePageClient from './components/HomePageClient';
import JsonLd from './components/JsonLd';
import { buildPageMetadata, buildHomeJsonLd } from '../lib/seo';

export const metadata = buildPageMetadata({
  title: 'FIBERVITA | 100% Natural Prebiotic Psyllium Husk Sachets',
  description:
    'Daily digestive wellness with ultra-refined prebiotic psyllium husk fibre sachets. Zero added sugar, zero lumps — available in Zesty Orange, Sweet Strawberry, and Plain 100%.',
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

