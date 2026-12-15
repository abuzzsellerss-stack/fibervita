import ProductDetailView from '../components/ProductDetailView';
import JsonLd from '../components/JsonLd';
import { buildPageMetadata, buildProductJsonLd } from '../../lib/seo';

export const metadata = buildPageMetadata({
  title: 'FIBERVITA Plain 100% Natural | Pure Prebiotic Psyllium Husk Sachets',
  description:
    '100% Pure single-ingredient Plantago Ovata psyllium husk (30 × 5.5g sachets). Unflavored, zero additives, blends invisibly into smoothies, oats, roti dough & keto baking.',
  path: '/plain',
  image: '/products/plain/Image 1.jpg?v=2',
  keywords: [
    'FIBERVITA Plain 100%',
    'pure Plantago Ovata psyllium husk',
    'unflavored isabgol sachets',
    'keto gluten free baking psyllium',
  ],
});

const plainProduct = {
  slug: 'plain',
  name: 'FIBERVITA Plain 100%',
  shortName: 'PLAIN 100%',
  flavorBadge: '🌾 100% PURE UNFLAVORED',
  stickerText: '30 SACHETS • 5.5G PURE HUSK',
  handwrittenNote: 'Stealth health: blends invisibly into oats, smoothies & rotis!',
  tagline:
    'Pure, single-ingredient, culinary-grade Plantago Ovata husk with zero flavors, zero sweeteners, and zero additives. Gives you 5500 mg of clean dietary fiber per sachet to stir into morning smoothies, oats, buttermilk, or baking recipes.',
  price: 820,
  mrp: 820,
  servingSize: '5.5g',
  sachets: '30 Sachets × 5.5g (165g Net)',
  rating: '4.9',
  reviewCount: '295',
  themeColor: '#FFA107',
  themeBgLight: '#FFF4DD',
  btnClass: 'btn-yellow',
  marqueeText: '100% SINGLE INGREDIENT • 5500MG PURE PSYLLIUM • ZERO ADDITIVES • INVISIBLE SMOOTHIE & BAKING BOOSTER',
  heroImage: '/products/plain/Image 1.jpg?v=2',
  gallery: [
    '/products/plain/Image 1.webp?v=2',
    '/products/plain/Image 2.webp?v=2',
    '/products/plain/Image 3.webp?v=2',
    '/products/plain/Image 4.webp?v=2',
    '/products/plain/Image 5.webp?v=2',
    '/products/plain/Image 6.webp?v=2',
    '/products/plain/Image 7.webp?v=2',
  ],
  galleryCaptions: [
    'Box of 30 Pure 5.5g Unflavoured Sachets',
    'Light, Neutral-Tasting Morning Glass',
    '100% Pure Plant-Based Isabgol Formula',
    '4.4g Dietary Fibre Per Sachet Comparison',
    'Lighter Mornings & Better Gut Rhythm',
    'Verified 5-Star Customer Review',
    'Clean Label & Full Nutrition Facts',
  ],
  step2Text:
    'Pour 200 ml of water, buttermilk (chaas), smoothie, or warm oats over the powder. Completely neutral taste.',
  dailyClock: [
    {
      time: '07:00 AM',
      title: 'Stealth Breakfast Upgrade',
      desc: 'Drop one unflavored sachet into your morning oats, poha batter, or protein shake. Zero change in flavor, massive boost in soluble fiber.',
    },
    {
      time: '01:00 PM',
      title: 'Lighter Home-Cooked Meals',
      desc: 'Knead 1–2 sachets into your family atta/roti dough or stir into lunch chaas. Softens rotis while boosting gut regularity for everyone.',
    },
    {
      time: '04:00 PM',
      title: 'Zero Sugar Spikes & Steady Energy',
      desc: 'Higher fiber slows glycemic breakdown of refined carbs, keeping blood sugar levels smooth and focus razor-sharp all afternoon.',
    },
    {
      time: '10:30 PM',
      title: 'Pure Doctor-Recommended Cleanse',
      desc: 'Pure 5.5g Plantago Ovata gently lubricates the intestinal wall overnight with zero chemical additives, sweeteners, or artificial dyes.',
    },
  ],
  transformation14Day: [
    {
      phase: 'DAYS 1 – 3',
      title: 'Effortless Fiber Gap Closed',
      desc: 'The average adult gets barely 15g of fiber daily instead of 30g. One 5.5g Plain sachet instantly adds 4.40g of clean prebiotic fiber with zero meal disruption.',
    },
    {
      phase: 'DAYS 4 – 7',
      title: 'Sustained Fullness & Better Lipids',
      desc: 'Meals feel noticeably more filling. Soluble fiber binds excess bile acids and supports natural cholesterol management.',
    },
    {
      phase: 'DAYS 8 – 14',
      title: 'Peak Digestive Comfort & Rhythm',
      desc: 'Complete, gentle daily bowel health ideal for IBS sensitivity, seniors, clean eaters, and keto/gluten-free lifestyles.',
    },
  ],
  lifeBenefitsList: [
    'Purest 100% single-ingredient Plantago Ovata (5500 mg per sachet) — zero additives',
    'Turns everyday oatmeal, protein shakes, and atta rotis into high-fiber superfoods',
    'Essential binder for soft, fluffy gluten-free & keto breads without crumbling',
    'Clinically trusted gentle relief for IBS, hemorrhoids, and cholesterol support',
  ],
  everydayUses: [
    {
      icon: '🥤',
      tag: 'SMOOTHIE & SHAKE BOOSTER',
      title: 'Creamy Protein Shake Upgrade',
      desc: 'Drop 1 Plain sachet into your blender right before pulsing. It thickens almond milk or whey shakes into a rich, velvety milkshake consistency.',
    },
    {
      icon: '🥣',
      tag: 'OATMEAL POWER',
      title: 'Voluminous Morning Porridge',
      desc: 'Stir into warm oats, chia pudding, or daliya. Psyllium absorbs liquid to double meal volume, keeping you completely full until lunch.',
    },
    {
      icon: '🥖',
      tag: 'GLUTEN-FREE BAKING',
      title: 'Softer Rotis, Keto Breads & Chillas',
      desc: 'The secret holy-grail binder for gluten-free baking and multigrain roti dough! Locks in moisture and gives authentic elastic chew without gluten.',
    },
    {
      icon: '🥛',
      tag: 'TRADITIONAL WELLNESS',
      title: 'Morning Warm Water or Lunch Chaas',
      desc: 'Mix into lukewarm water before breakfast or salted masala buttermilk (chaas) with lunch for pure Ayurvedic-grade digestive balance.',
    },
  ],
  nutrition: [
    { label: 'Energy (Calories)', value: '~16 Kcal', dv: '**' },
    { label: 'Total Carbohydrate', value: '~4.95 Gm', dv: '2%' },
    { label: 'Dietary Fiber', value: '~4.40 Gm', dv: '16%' },
    { label: 'Total Sugars', value: '0 Gm', dv: '**' },
    { label: 'Added Flavors / Sweeteners', value: '0 Gm (None)', dv: '**' },
    { label: 'Psyllium / Ispaghula Husk', value: '5500 mg (5.5 Gm)', dv: '**' },
  ],
  ingredients:
    '100% Pure Certified Psyllium / Ispaghula Husk (Plantago Ovata) — 5500 mg per sachet. Zero added sugars, flavours, colours, or preservatives.',
  specs: [
    { label: 'Brand Name', value: 'FIBERVITA' },
    { label: 'Flavour Variant', value: 'Plain 100% Natural (Unflavored)' },
    { label: 'Pack Size & Count', value: '30 Single-Serve Foil Sachets' },
    { label: 'Net Weight', value: '165g (30 × 5.5g)' },
    { label: 'MRP (All Incl.)', value: '₹820' },
    { label: 'Form', value: 'Ultra-Pure Single-Ingredient Husk Powder' },
    { label: 'Diet Type', value: 'Vegan • Gluten-Free • Keto • Fasting-Safe' },
    { label: 'EAN / Barcode', value: '8906216170075' },
    { label: 'HSN Code', value: '12119032 (5% GST)' },
    { label: 'Shelf Life', value: '24 Months from Mfg' },
    { label: 'Country of Origin', value: 'India' },
  ],
  customerReviews: [
    {
      title: 'GAME CHANGER FOR MY GLUTEN-FREE SOURDOUGH & ROTIS',
      quote:
        'As a gluten-free baker, psyllium is mandatory—and stale bulk jars from shops always ruined dough color and consistency. Fibervita Plain sachets are super fresh, ultra-clean, and pre-measured at 5.5g so every loaf and jowar roti turns out soft.',
      name: 'Nandini Shah',
      initials: 'NS',
      city: 'Ahmedabad',
      role: 'Artisan Gluten-Free Baker',
      usage: '5 Boxes Completed',
    },
    {
      title: 'ZERO FLAVOR, ZERO SWEETENER — PURE QUALITY',
      quote:
        'I avoid even natural sweeteners because I do intermittent fasting and clean macros. Mixing one Plain sachet in plain buttermilk or warm water has zero taste, no dirt particles unlike loose market isabgol, and keeps my gut running smoothly.',
      name: 'Vikramaditya Singh',
      initials: 'VS',
      city: 'Jaipur',
      role: 'Marathon Runner',
      usage: '3 Months Daily User',
    },
    {
      title: 'MIXES INTO MY MORNING OATS EFFORTLESSLY',
      quote:
        'I stir half a sachet into my overnight oats and half into my post-gym protein shake. Makes the texture thicker like pudding and keeps me full all morning without needing mid-morning snacks.',
      name: 'Aarti Iyer',
      initials: 'AI',
      city: 'Chennai',
      role: 'Nutritionist',
      usage: '2 Months Daily User',
    },
    {
      title: 'DOCTOR RECOMMENDED PURE HUSK FOR MY PARENTS',
      quote:
        'Our family physician advised pure Plantago Ovata for cholesterol and smooth digestion. The individual sealed sachets stay dry in monsoon weather and ensure my parents take the exact 5.5g dose daily.',
      name: 'Harshvardhan Mehta',
      initials: 'HM',
      city: 'Mumbai',
      role: 'Chartered Accountant',
      usage: '4 Months Family Subscription',
    },
  ],
  faqs: [
    {
      q: 'Does Fibervita Plain 100% contain any sweeteners or preservatives?',
      a: 'Zero. It contains strictly 100% pure Plantago Ovata husk (5500 mg per sachet) with nothing else added — no flavors, no colors, no sucralose, and no anti-caking agents.',
    },
    {
      q: 'How do I use it for cooking or baking?',
      a: 'Simply mix 1 sachet (5.5g) directly into dry flours (for gluten-free bread, almond flour keto buns, or millet rotis) or blend into smoothies, soups, or yogurt. Add slightly more water as psyllium absorbs moisture.',
    },
    {
      q: 'Why is a sachet 5.5g while Orange/Strawberry are 4.5g?',
      a: 'Because Plain 100% is pure, unadulterated husk without flavorings, packing a denser 5500 mg of pure Plantago Ovata (~4.40g dietary fiber) per sachet—our highest pure-fiber concentration.',
    },
    {
      q: 'Can I take it during fasting or on a strict Keto diet?',
      a: 'Yes! Because dietary fiber passes unabsorbed and contains zero net sugars, Plain 100% is ideal for clean keto recipes and gut maintenance.',
    },
  ],
};

export default function PlainProductPage() {
  return (
    <>
      <JsonLd data={buildProductJsonLd(plainProduct)} />
      <ProductDetailView product={plainProduct} />
    </>
  );
}
