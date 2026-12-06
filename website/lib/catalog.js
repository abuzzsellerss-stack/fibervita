export const CATALOG_PRODUCTS = [
  {
    id: 'orange',
    slug: 'orange',
    name: 'FIBERVITA Zesty Orange',
    shortTitle: 'Zesty Sun Orange',
    benefitTag: 'Curbs 3 PM cravings • Zero lumps',
    price: 820,
    sachets: '30 Sachets × 4.5g (135g)',
    image: '/products/orange/Image 1.jpg',
    accentColor: '#FF6A00',
  },
  {
    id: 'strawberry',
    slug: 'strawberry',
    name: 'FIBERVITA Sweet Strawberry',
    shortTitle: 'Sweet Strawberry',
    benefitTag: '0g sugar • Beats evening cravings',
    price: 820,
    sachets: '30 Sachets × 4.5g (135g)',
    image: '/products/strawberry/Image 1.jpg',
    accentColor: '#FF0055',
  },
  {
    id: 'plain',
    slug: 'plain',
    name: 'FIBERVITA Plain 100%',
    shortTitle: 'Plain 100% Natural',
    benefitTag: '5.5g pure husk • Blends in food',
    price: 820,
    sachets: '30 Sachets × 5.5g (165g)',
    image: '/products/plain/Image 1.jpg',
    accentColor: '#FFA107',
  },
];

export const PROMO_OFFERS = [
  {
    code: 'FIRST100',
    title: 'Flat ₹100 OFF',
    desc: 'Instant ₹100 discount on 1+ Box',
    minQty: 1,
    discountAmount: 100,
    tag: 'WELCOME',
  },
  {
    code: 'DUO150',
    title: 'Save ₹150 Extra',
    desc: 'Extra ₹150 OFF on 2+ Boxes combo',
    minQty: 2,
    discountAmount: 150,
    tag: 'COMBO DEAL',
  },
  {
    code: 'GUT300',
    title: 'Flat ₹300 OFF',
    desc: 'Max ₹300 OFF on 3+ Boxes (90-Day Pack)',
    minQty: 3,
    discountAmount: 300,
    tag: 'BEST VALUE',
  },
];

export const SUBSCRIPTION_DISCOUNT_RATE = 0.15;

export function getSubscribedUnitPrice(price) {
  return Math.round(price * (1 - SUBSCRIPTION_DISCOUNT_RATE));
}

