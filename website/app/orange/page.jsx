import ProductDetailView from '../components/ProductDetailView';
import JsonLd from '../components/JsonLd';
import { buildPageMetadata, buildProductJsonLd } from '../../lib/seo';

export const metadata = buildPageMetadata({
  title: 'FIBERVITA Zesty Orange | Daily Plant-Based Psyllium Husk Sachets',
  description:
    'Tangy Sun Orange psyllium husk dietary fibre sachets (30 × 4.5g). Zero added sugar, dissolves smoothly without lumps, crushes 3 PM cravings & improves daily digestion.',
  path: '/orange',
  image: '/products/orange/Image 1.jpg?v=2',
  keywords: [
    'FIBERVITA Zesty Orange',
    'orange psyllium husk sachets',
    'flavoured isabgol zero sugar',
    'daily gut health drink India',
  ],
});

const orangeProduct = {
  slug: 'orange',
  name: 'FIBERVITA Zesty Orange',
  shortName: 'ZESTY ORANGE',
  flavorBadge: '🍊 ZESTY SUN ORANGE',
  stickerText: '30 SACHETS • 4.5G EACH',
  handwrittenNote: 'Crushes 3 PM cravings without chalky lumps!',
  tagline:
    'A refreshing, tangy citrus daily dietary fiber drink crafted from ultra-refined Plantago Ovata husk. Designed to blend smoothly into water in seconds, stop afternoon snack cravings, and keep your digestion effortless every single morning.',
  price: 820,
  mrp: 820,
  servingSize: '4.5g',
  sachets: '30 Sachets × 4.5g (135g Net)',
  rating: '4.9',
  reviewCount: '384',
  themeColor: '#FF6A00',
  themeBgLight: '#FFF4DD',
  btnClass: 'btn-primary',
  marqueeText: 'ZESTY SUN ORANGE • ZERO LUMPS • ZERO ADDED SUGAR • 30 TRAVEL SACHETS • CURBS 3 PM CRAVINGS',
  heroImage: '/products/orange/Image 1.jpg?v=2',
  gallery: [
    '/products/orange/Image 1.webp?v=2',
    '/products/orange/Image 2.webp?v=2',
    '/products/orange/Image 3.webp?v=2',
    '/products/orange/Image 4.webp?v=2',
    '/products/orange/Image 5.webp?v=2',
    '/products/orange/Image 6.webp?v=2',
    '/products/orange/Image 7.webp?v=2',
  ],
  galleryCaptions: [
    'Box of 30 Sachets + Key Daily Fibre Benefits',
    'Light, Smooth-Mixing Orange Drink',
    'Pure Plant-Based Psyllium Husk & Citrus',
    '3.5g Dietary Fibre Per Sachet Comparison',
    'Lighter Mornings & Better Gut Rhythm',
    'Verified 5-Star Customer Review',
    'Clean Label & Full Nutrition Facts',
  ],
  step2Text:
    'Pour 200 ml of chilled or room-temperature drinking water over the powder. Watch the vibrant citrus tint dissolve effortlessly.',
  dailyClock: [
    {
      time: '07:30 AM',
      title: 'Light, Clean Mornings',
      desc: 'Wake up feeling empty, light, and energized instead of sluggish or backed up. Smooth morning bowel regularity sets the tone for your whole day.',
    },
    {
      time: '01:30 PM',
      title: 'Steady Post-Lunch Focus',
      desc: 'No heavy food coma after lunch. Healthy gut motility keeps you alert during afternoon meetings without bloating or acidity.',
    },
    {
      time: '03:30 PM',
      title: 'Zero 3 PM Snack Cravings',
      desc: 'Mix one chilled Zesty Orange sachet. Its soluble fiber expands gently in your stomach, shutting down biscuit, samosa, and sugary tea cravings till dinner.',
    },
    {
      time: '10:00 PM',
      title: 'Calm Overnight Reset',
      desc: 'If taken after a heavy dinner, it softly sweeps away greasy buildup and regulates overnight digestion so you sleep soundly without reflux.',
    },
  ],
  transformation14Day: [
    {
      phase: 'DAYS 1 – 3',
      title: 'Smooth, Effortless Reset',
      desc: 'Your body adjusts to 3.5g of extra soluble prebiotic fiber per sachet. Immediate improvement in afternoon satiety and zero sticky-jar dread.',
    },
    {
      phase: 'DAYS 4 – 7',
      title: 'Goodbye Bloat & Energy Crashes',
      desc: 'That tight evening belly bloat fades noticeably. Your post-lunch blood sugar curve flattens, ending sudden 4 PM sugar cravings.',
    },
    {
      phase: 'DAYS 8 – 14',
      title: 'Clockwork Daily Regularity',
      desc: 'Mornings become predictable, fast, and complete without strain. Gut microbiome balance begins boosting overall mood, skin clarity, and lightness.',
    },
  ],
  lifeBenefitsList: [
    'Light, effortless 5-minute mornings every single day like clockwork',
    'Delicious tangy citrus cooler replaces unhealthy 3 PM fried snacks & sugary drinks',
    'Flat, comfortable stomach even after restaurant dinners or travel meals',
    'Dissolves cleanly in cold water with zero medicinal smell or sticky throat lumps',
  ],
  everydayUses: [
    {
      icon: '💻',
      tag: 'OFFICE & DESK RITUAL',
      title: 'The 3 PM Craving Killer',
      desc: 'Instead of reaching for namkeen, cookies, or a third cup of sugary chai at 3 PM, stir 1 sachet into chilled water at your desk. Keeps you full right until dinner.',
    },
    {
      icon: '🍽️',
      tag: 'PRE-MEAL BALANCE',
      title: '20 Mins Before Heavy Meals',
      desc: 'Taking a sachet 20 minutes before a rich lunch or party dinner slows carbohydrate absorption, prevents post-meal sugar spikes, and naturally prevents overeating.',
    },
    {
      icon: '✈️',
      tag: 'TRAVEL COMPANION',
      title: 'Beat Flight & Hotel Constipation',
      desc: 'Slip 3–4 waterproof 4.5g sachets into your wallet or cabin bag. Stay completely regular during long flights, road trips, and irregular hotel dining.',
    },
    {
      icon: '🏋️',
      tag: 'WEIGHT & FITNESS',
      title: 'Post-Cardio Orange Cooler',
      desc: 'Only ~12 Kcal and 0g sugar per sachet. Pairs hydration with high soluble fiber (3.0g) to preserve lean calorie deficits while keeping hunger hormones calm.',
    },
  ],
  nutrition: [
    { label: 'Energy (Calories)', value: '~12 Kcal', dv: '**' },
    { label: 'Total Carbohydrate', value: '~3.7 Gm', dv: '1%' },
    { label: 'Dietary Fiber', value: '~3.5 Gm', dv: '13%' },
    { label: 'Soluble Fiber', value: '~3.0 Gm', dv: '**' },
    { label: 'Total Sugars', value: '0 Gm', dv: '**' },
    { label: 'Sodium', value: '30 mg', dv: '1%' },
    { label: 'Psyllium / Ispaghula Husk', value: '3500 mg (3.5 Gm)', dv: '**' },
  ],
  ingredients:
    'Psyllium / Ispaghula Husk (3500mg), Acidity Regulator (Citric Acid, Sodium Hydrogen Carbonate), Mannitol, Sucralose, Natural and Artificial Orange Flavour.',
  specs: [
    { label: 'Brand Name', value: 'FIBERVITA' },
    { label: 'Flavour Variant', value: 'Zesty Sun Orange' },
    { label: 'Pack Size & Count', value: '30 Single-Serve Foil Sachets' },
    { label: 'Net Weight', value: '135g (30 × 4.5g)' },
    { label: 'MRP (All Incl.)', value: '₹820' },
    { label: 'Form', value: 'Ultra-Refined Flavoured Powder' },
    { label: 'Diet Type', value: '100% Vegetarian & Vegan • Zero Sugar' },
    { label: 'EAN / Barcode', value: '8906216170051' },
    { label: 'HSN Code', value: '12119032 (5% GST)' },
    { label: 'Shelf Life', value: '24 Months from Mfg' },
    { label: 'Country of Origin', value: 'India' },
  ],
  customerReviews: [
    {
      title: 'FINALLY STOPPED MY 4 PM OFFICE SNACKING',
      quote:
        'Working 10 hours at an IT desk ruined my digestion and made me crave samosas every afternoon. One cold glass of Fibervita Orange at 3:30 PM tastes like tangy orange squash, keeps me full till 8 PM dinner, and my mornings are completely stress-free now.',
      name: 'Rohan Kulkarni',
      initials: 'RK',
      city: 'Pune',
      role: 'Software Architect',
      usage: '3 Months Daily User',
    },
    {
      title: 'NO STICKY CHOKING LUMPS LIKE LOOSE ISABGOL',
      quote:
        'My father tried regular medical-store isabgol for years and hated how thick and tasteless it got in two seconds. With Fibervita Orange sachets, he actually looks forward to drinking it every evening before bed. Zero sugar keeps his diabetes readings steady too.',
      name: 'Meera Deshmukh',
      initials: 'MD',
      city: 'Ahmedabad',
      role: 'Verified Family Buyer',
      usage: '2 Boxes Completed',
    },
    {
      title: 'SAVED ME DURING INTERNATIONAL WORK TRAVEL',
      quote:
        'Every time I travel for client visits, restaurant food causes terrible bloating and sluggishness. Keeping 5 flat sachets in my laptop sleeve changed everything. Just tear, stir in hotel bottle water, done in 10 seconds.',
      name: 'Siddharth Nair',
      initials: 'SN',
      city: 'Bengaluru',
      role: 'Management Consultant',
      usage: '6 Weeks Daily User',
    },
    {
      title: 'LIGHTER STOMACH & LOST 2 KG BLOAT IN 3 WEEKS',
      quote:
        'Taking this before dinner reduced my late-night binge eating automatically. Within two weeks my waist felt flatter, acid reflux disappeared, and I wake up energetic without needing heavy coffee first thing.',
      name: 'Ananya Verma',
      initials: 'AV',
      city: 'New Delhi',
      role: 'Fitness Coach',
      usage: '2 Months Daily User',
    },
  ],
  faqs: [
    {
      q: 'When is the best time of day to take Fibervita Zesty Orange?',
      a: 'Most customers prefer 3:00 PM–4:00 PM (to eliminate afternoon snack cravings and steady evening energy) or 20 minutes before dinner for lighter overnight digestion and clockwork mornings.',
    },
    {
      q: 'Why does Fibervita Orange dissolve so cleanly compared to regular shop Isabgol?',
      a: 'Regular bulk husk contains coarse seed flakes that turn into a gluey lump immediately. Fibervita uses ultra-refined micro-grade Plantago Ovata paired with gentle effervescent acidity regulators so it disperses smoothly in water when stirred.',
    },
    {
      q: 'Is it safe for diabetics or people watching calories?',
      a: 'Yes! Each 4.5g sachet contains 0g total sugars, only ~12 Kcal, and zero added sucrose. In fact, soluble psyllium fiber slows glucose absorption after meals.',
    },
    {
      q: 'Is it habit-forming like laxative pills or churna?',
      a: 'Not at all. Psyllium husk is pure plant-based soluble dietary fiber (not a stimulant chemical laxative). It works naturally with water to nourish gut bacteria and can be taken safely every single day.',
    },
  ],
};

export default function OrangeProductPage() {
  return (
    <>
      <JsonLd data={buildProductJsonLd(orangeProduct)} />
      <ProductDetailView product={orangeProduct} />
    </>
  );
}
