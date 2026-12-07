import HomePageClient from '../components/HomePageClient';
import { buildPageMetadata } from '../../lib/seo';

export const metadata = buildPageMetadata({
  title: 'FIBERVITA | 100% Natural Prebiotic Psyllium Husk Fibre',
  description:
    'Daily digestive wellness with 100% natural ultra-refined prebiotic psyllium husk fibre. Marketed by Satu Pharmtech LLP.',
  path: '/',
  noIndex: true,
});

export default function ComingSoonPage() {
  return <HomePageClient />;
}
