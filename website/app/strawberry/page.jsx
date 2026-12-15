import ProductDetailView from '../components/ProductDetailView';
import JsonLd from '../components/JsonLd';
import { buildPageMetadata, buildProductJsonLd } from '../../lib/seo';

export const metadata = buildPageMetadata({
  title: 'FIBERVITA Sweet Strawberry | Daily Plant-Based Psyllium Husk Sachets',
  description:
    'Delicious Sweet Strawberry psyllium husk dietary fibre sachets (30 × 4.5g). 0g sugar, prebiotic gut nourishment, beats evening bloating & sweet cravings naturally.',
  path: '/strawberry',
  image: '/products/strawberry/Image 1.jpg?v=2',
  keywords: [
    'FIBERVITA Sweet Strawberry',
    'strawberry psyllium husk sachets',
    'zero sugar prebiotic fiber',
    'bloating relief fibre drink',
  ],
});

const strawberryProduct = {
  slug: 'strawberry',
  name: 'FIBERVITA Sweet Strawberry',
  shortName: 'SWEET STRAWBERRY',
  flavorBadge: '🍓 SWEET WILD STRAWBERRY',
  stickerText: '30 SACHETS • 0G SUGAR',
  handwrittenNote: 'Tastes like dessert, works like magic for your gut!',
  tagline:
    'A luscious berry-infused prebiotic fiber drink crafted to turn your daily digestive care into a treat. Effortlessly reduces bloating, feeds healthy gut bacteria, and satisfies sweet cravings with zero added sugar.',
  price: 820,
  mrp: 820,
  servingSize: '4.5g',
  sachets: '30 Sachets × 4.5g (135g Net)',
  rating: '4.9',
  reviewCount: '318',
  themeColor: '#FF0055',
  themeBgLight: '#FFE6EE',
  btnClass: 'btn-strawberry',
  marqueeText: 'SWEET WILD STRAWBERRY • BYE-BYE BLOATING • ZERO SUGAR • 3.5G FIBER • PREBIOTIC MICROBIOME FUEL',
  heroImage: '/products/strawberry/Image 1.jpg?v=2',
  gallery: [
    '/products/strawberry/Image 1.webp?v=2',
    '/products/strawberry/Image 2.webp?v=2',
    '/products/strawberry/Image 3.webp?v=2',
    '/products/strawberry/Image 4.webp?v=2',
    '/products/strawberry/Image 5.webp?v=2',
    '/products/strawberry/Image 6.webp?v=2',
    '/products/strawberry/Image 7.webp?v=2',
  ],
  galleryCaptions: [
    'Box of 30 Sachets + Key Daily Fibre Benefits',
    'Smooth-Mixing Berry-Infused Drink',
    'Pure Plant-Based Psyllium Husk & Strawberry',
    '3.5g Dietary Fibre Per Sachet Comparison',
    'Lighter Mornings & Better Gut Rhythm',
    'Verified 5-Star Customer Review',
    'Clean Label & Full Nutrition Facts',
  ],
  step2Text:
    'Pour 200 ml of chilled water, coconut water, or cold almond milk over the powder for a light, refreshing berry cooler.',
  dailyClock: [
    {
      time: '08:00 AM',
      title: 'Flat, Unbloated Mornings',
      desc: 'Wake up with a noticeably flatter midsection and gentle, strain-free elimination. No sluggishness or morning acid discomfort.',
    },
    {
      time: '11:30 AM',
      title: 'Steady Pre-Lunch Energy',
      desc: 'Prebiotic soluble fiber steadily feeds beneficial gut bacteria, preventing mid-morning sugar dips and cranky hunger pangs.',
    },
    {
      time: '04:30 PM',
      title: 'Sweet Tooth Satisfied (0g Sugar)',
      desc: 'When cake, chocolate, or sugary cold coffee cravings strike, stir one chilled Strawberry sachet. Dessert satisfaction for only ~12 calories.',
    },
    {
      time: '09:30 PM',
      title: 'De-Bloat Before Sleep',
      desc: 'Gently absorbs excess gas and softens food residue overnight so you never wake up feeling tight or uncomfortable in your clothes.',
    },
  ],
  transformation14Day: [
    {
      phase: 'DAYS 1 – 3',
      title: 'Cravings Controlled Instantly',
      desc: 'Replacing sugary evening treats with Sweet Strawberry immediately cuts empty calories while gently hydrating your digestive tract.',
    },
    {
      phase: 'DAYS 4 – 7',
      title: 'Visible Relief From Belly Bloat',
      desc: 'Prebiotic fibers start soothing sluggish bowels and trapped gas. Trousers and waistbands feel comfortably looser by evening.',
    },
    {
      phase: 'DAYS 8 – 14',
      title: 'Glowing Gut Microbiome Rhythm',
      desc: 'Daily regularity becomes second nature. A balanced gut directly reflects in calmer digestion, clearer skin, and steady all-day mood.',
    },
  ],
  lifeBenefitsList: [
    'Curbs post-dinner dessert and chocolate cravings with ~12 Kcal & 0g Sugar',
    'Visibly reduces painful gas, fullness, and tight evening belly bloating',
    'Acts as daily prebiotic nourishment for beneficial Bifidobacteria in the colon',
    'So tasty that picky teenagers and elders happily take it every single day',
  ],
  everydayUses: [
    {
      icon: '🍧',
      tag: 'DESSERT SWAP',
      title: 'Evening Sweet-Craving Cooler',
      desc: 'Mix 1 sachet with 200 ml ice-cold water and a mint leaf after lunch or dinner. Gives you a fruity, satisfying berry finish without a single gram of sugar.',
    },
    {
      icon: '🥛',
      tag: 'SHAKE UPGRADE',
      title: 'Berry Yogurt & Milkshake Twist',
      desc: 'Whisk directly into plain Greek yogurt, dahi, or cold vanilla protein shakes. Creates a creamy strawberry thick-shake texture with 3.5g added dietary fiber.',
    },
    {
      icon: '🎒',
      tag: 'GYM & COMMUTE',
      title: 'Pre-Workout Satiety Sachet',
      desc: 'Keeps hunger quiet during busy commutes or long work shifts. Zero fat, zero sugar, and zero heavy feeling while moving.',
    },
    {
      icon: '🧘',
      tag: 'HORMONAL & GUT CARE',
      title: 'Cycle-Week Bloat Relief',
      desc: 'Gentle soluble fiber helps flush excess water retention and eases slow hormonal digestion cleanly without harsh laxative cramping.',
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
    'Psyllium / Ispaghula Husk (3500mg), Acidity Regulator (Citric Acid, Sodium Hydrogen Carbonate), Mannitol, Sucralose, Natural and Artificial Strawberry Flavour.',
  specs: [
    { label: 'Brand Name', value: 'FIBERVITA' },
    { label: 'Flavour Variant', value: 'Sweet Wild Strawberry' },
    { label: 'Pack Size & Count', value: '30 Single-Serve Foil Sachets' },
    { label: 'Net Weight', value: '135g (30 × 4.5g)' },
    { label: 'MRP (All Incl.)', value: '₹820' },
    { label: 'Form', value: 'Ultra-Refined Flavoured Powder' },
    { label: 'Diet Type', value: '100% Vegetarian & Vegan • 0g Sugar' },
    { label: 'EAN / Barcode', value: '8906216170044' },
    { label: 'HSN Code', value: '12119032 (5% GST)' },
    { label: 'Shelf Life', value: '24 Months from Mfg' },
    { label: 'Country of Origin', value: 'India' },
  ],
  customerReviews: [
    {
      title: 'SO GOOD I REPLACED MY EVENING ICE CREAM HABIT',
      quote:
        'Every night at 9 PM I used to hunt for chocolates or ice cream, which also made me wake up bloated. Mixing Fibervita Strawberry with cold water hits my sweet spot for just 12 calories, and my stomach feels completely flat in the morning!',
      name: 'Priya Menon',
      initials: 'PM',
      city: 'Mumbai',
      role: 'Brand Strategist',
      usage: '4 Months Daily User',
    },
    {
      title: 'TASTES AMAZING MIXED INTO COLD DAHI OR SHAKES',
      quote:
        'I add one sachet to my morning whey shake or bowl of cold curd. It turns it into a thick strawberry shake while giving me clean prebiotic fiber. Zero bloating since week one.',
      name: 'Kabir Malhotra',
      initials: 'KM',
      city: 'Gurugram',
      role: 'Strength Trainer',
      usage: '3 Boxes Completed',
    },
    {
      title: 'MY TEENAGER FINALLY TAKES FIBER WITHOUT FUSS',
      quote:
        'Kids today eat zero vegetables or salads. I tried hiding unflavored powders earlier and my daughter always noticed. She genuinely loves the Strawberry taste and her digestion issues vanished completely.',
      name: 'Shruti Joshi',
      initials: 'SJ',
      city: 'Surat',
      role: 'Verified Parent',
      usage: '2 Months Daily User',
    },
    {
      title: 'NO BLOAT, NO ACIDS, SUPER CLEAN PACKING',
      quote:
        'I suffer from slow digestion during travel and busy hospital shifts. Each sealed sachet stays crisp even in monsoon humidity and blends in 5 seconds without needing a blender.',
      name: 'Dr. Kavita Rao',
      initials: 'KR',
      city: 'Hyderabad',
      role: 'Pediatrician',
      usage: '5 Weeks Daily User',
    },
  ],
  faqs: [
    {
      q: 'What does Fibervita Sweet Strawberry taste like?',
      a: 'It tastes like a clean, lightly sweet strawberry drink — crisp and fruity without artificial aftertaste or thick medicinal slime.',
    },
    {
      q: 'Can I mix it in smoothies or yogurt instead of plain water?',
      a: 'Yes! Because psyllium naturally thickens liquids slightly, stirring Sweet Strawberry into cold yogurt, almond milk, or protein shakes gives them a rich milkshake-like creaminess.',
    },
    {
      q: 'Does it contain any sugar or spike blood glucose?',
      a: 'Zero grams of sugar! The sweetness comes from non-glycemic sweeteners safe for calorie-conscious and diabetic routines.',
    },
    {
      q: 'How much water should I drink after taking a sachet?',
      a: 'Always mix 1 sachet in at least 200 ml of water or beverage, drink immediately, and follow up with another glass of water over the next 30 minutes so the fiber hydrates fully.',
    },
  ],
};

export default function StrawberryProductPage() {
  return (
    <>
      <JsonLd data={buildProductJsonLd(strawberryProduct)} />
      <ProductDetailView product={strawberryProduct} />
    </>
  );
}
