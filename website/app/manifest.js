export default function manifest() {
  return {
    name: 'FIBERVITA | Daily Prebiotic Psyllium Husk',
    short_name: 'FIBERVITA',
    description:
      'Daily digestive wellness with 100% natural ultra-refined prebiotic psyllium husk fibre sachets.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#FAF7F2',
    theme_color: '#2D114D',
    categories: ['health', 'shopping', 'wellness'],
    icons: [
      {
        src: '/icons/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-maskable-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}

