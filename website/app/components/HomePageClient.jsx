'use client';
import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform, useMotionValue, useSpring } from 'motion/react';
import { Activity, Heart, TrendingDown, Plane, IndianRupee, Timer, Crown, Moon, Menu, X, ShoppingBag, User } from 'lucide-react';
import { SUBSCRIPTIONS_ENABLED, getNetPackPricing, useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { COMPARISON_ROWS, HOME_FAQS } from '../../lib/seo';
import { FooterGuidesNav } from './SiteFooter';

// Deterministic pseudo-random helper so SSR and client hydration produce identical markup
const seededRatio = (seed) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const FLAKES = Array.from({ length: 80 }).map((_, i) => ({
  id: i,
  top: `${(seededRatio(i * 7 + 1) * 120 - 10).toFixed(2)}%`,
  left: `${(seededRatio(i * 7 + 2) * 120 - 10).toFixed(2)}%`,
  width: `${(seededRatio(i * 7 + 3) * 8 + 3).toFixed(2)}px`,
  height: `${(seededRatio(i * 7 + 4) * 8 + 3).toFixed(2)}px`,
  rotate: `${(seededRatio(i * 7 + 5) * 360).toFixed(1)}deg`,
  borderRadius: `${(30 + seededRatio(i * 7 + 6) * 40).toFixed(1)}% ${(30 + seededRatio(i * 7 + 8) * 40).toFixed(1)}% ${(30 + seededRatio(i * 7 + 9) * 40).toFixed(1)}% ${(30 + seededRatio(i * 7 + 10) * 40).toFixed(1)}%`,
  backgroundColor: ['#b38b6d', '#a07555', '#d4b499', '#8a5a3a'][i % 4],
  opacity: Number((seededRatio(i * 7 + 11) * 0.6 + 0.4).toFixed(2)),
  layer: i % 3, // 0: back, 1: middle, 2: front
}));

const HOME_PRODUCTS = [
  {
    id: 'orange',
    slug: 'orange',
    cartName: 'FIBERVITA Zesty Sun Orange',
    cardTitle: 'ZESTY ORANGE',
    desc: 'A refreshing afternoon drink that fights the 3 PM snack craving.',
    sachets: '30 Sachets',
    sachetLabel: '30 Sachets × 4.5g',
    rating: '4.9',
    reviewCount: '384',
    price: 820,
    cardBg: '#ffe4cc',
    btnClass: 'btn-primary',
    image: '/products/orange/Box-Flow.webp',
    alt: 'FIBERVITA Zesty Orange 30 Psyllium Husk Sachets Box',
  },
  {
    id: 'strawberry',
    slug: 'strawberry',
    cartName: 'FIBERVITA Sweet Strawberry',
    cardTitle: 'SWEET STRAWBERRY',
    desc: 'The perfect dose to curb your appetite without the bloating.',
    sachets: '30 Sachets',
    sachetLabel: '30 Sachets × 4.5g',
    rating: '4.9',
    reviewCount: '318',
    price: 820,
    cardBg: '#ffccd8',
    btnClass: 'btn-strawberry',
    image: '/products/strawberry/Box-Flow.webp',
    alt: 'FIBERVITA Sweet Strawberry 30 Psyllium Husk Sachets Box',
  },
  {
    id: 'plain',
    slug: 'plain',
    cartName: 'FIBERVITA Plain 100% Natural',
    cardTitle: 'PLAIN 100%',
    desc: 'Blends invisibly into your favorite smoothies, oats, and baked goods.',
    sachets: '30 Sachets',
    sachetLabel: '30 Sachets × 5.5g',
    rating: '4.9',
    reviewCount: '295',
    price: 820,
    cardBg: '#e0e0e0',
    btnClass: 'btn-yellow',
    image: '/products/plain/Box-Flow.webp',
    alt: 'FIBERVITA Plain 100% Pure Psyllium Husk 30 Sachets Box',
  },
];

const NUTRITION_PROFILES = {
  plain: {
    tabLabel: 'Plain 100% Pure',
    servingSize: 'Serving Size: 5.5g',
    rows: [
      { label: 'Energy (Calories)', val: '~16 Kcal', dv: '**' },
      { label: 'Total Carbohydrate', val: '~4.95 Gm', dv: '2%' },
      { label: 'Dietary Fiber', val: '~4.40 Gm', dv: '16%' },
      { label: 'Total Sugars', val: '0 Gm', dv: '**' },
      { label: 'Added Flavors / Sweeteners', val: '0 Gm (None)', dv: '**' },
      { label: 'Psyllium / Ispaghula Husk', val: '5500 mg (5.5 Gm)', dv: '**' },
    ],
    ingredients:
      '100% Pure Certified Psyllium / Ispaghula Husk (Plantago Ovata) — 5500 mg per sachet. Zero added sugars, flavours, colours, or preservatives.',
  },
  orange: {
    tabLabel: 'Zesty Orange',
    servingSize: 'Serving Size: 4.5g',
    rows: [
      { label: 'Energy (Calories)', val: '~12 Kcal', dv: '**' },
      { label: 'Total Carbohydrate', val: '~3.7 Gm', dv: '1%' },
      { label: 'Dietary Fiber', val: '~3.5 Gm', dv: '13%' },
      { label: 'Soluble Fiber', val: '~3.0 Gm', dv: '**' },
      { label: 'Total Sugars', val: '0 Gm', dv: '**' },
      { label: 'Sodium', val: '30 mg', dv: '1%' },
      { label: 'Psyllium / Ispaghula Husk', val: '3500 mg (3.5 Gm)', dv: '**' },
    ],
    ingredients:
      'Psyllium / Ispaghula Husk (3500mg), Acidity Regulator (Citric Acid, Sodium Hydrogen Carbonate), Mannitol, Sucralose, Natural and Artificial Orange Flavour.',
  },
  strawberry: {
    tabLabel: 'Sweet Strawberry',
    servingSize: 'Serving Size: 4.5g',
    rows: [
      { label: 'Energy (Calories)', val: '~12 Kcal', dv: '**' },
      { label: 'Total Carbohydrate', val: '~3.7 Gm', dv: '1%' },
      { label: 'Dietary Fiber', val: '~3.5 Gm', dv: '13%' },
      { label: 'Soluble Fiber', val: '~3.0 Gm', dv: '**' },
      { label: 'Total Sugars', val: '0 Gm', dv: '**' },
      { label: 'Sodium', val: '30 mg', dv: '1%' },
      { label: 'Psyllium / Ispaghula Husk', val: '3500 mg (3.5 Gm)', dv: '**' },
    ],
    ingredients:
      'Psyllium / Ispaghula Husk (3500mg), Acidity Regulator (Citric Acid, Sodium Hydrogen Carbonate), Mannitol, Sucralose, Natural and Artificial Strawberry Flavour.',
  },
};

export default function Home() {
  const { addToCart, addComboToCart, setIsCartOpen, totalItems, promoOffers } = useCart();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeHoverFlavor, setActiveHoverFlavor] = useState(null);
  const [nutritionFlavor, setNutritionFlavor] = useState('plain');
  const whySectionRef = useRef(null);

  const singleOfferPricing = getNetPackPricing(820, 1, promoOffers);
  const trioOfferPricing = getNetPackPricing(820, 3, promoOffers);
  const activeNutrition = NUTRITION_PROFILES[nutritionFlavor] || NUTRITION_PROFILES.plain;

  const { scrollYProgress } = useScroll({
    target: whySectionRef,
    offset: ['start end', 'end start'],
  });

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothMouseX = useSpring(mouseX, { stiffness: 50, damping: 20 });
  const smoothMouseY = useSpring(mouseY, { stiffness: 50, damping: 20 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      mouseX.set((e.clientX / window.innerWidth - 0.5) * 2);
      mouseY.set((e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  // Combine scroll progress and mouse position for 3D parallax
  const x1 = useTransform(smoothMouseX, [-1, 1], [30, -30]);
  const y1 = useTransform(
    [scrollYProgress, smoothMouseY],
    ([s, m]) => (s * 400 - 200) + (m * -30)
  );

  const x2 = useTransform(smoothMouseX, [-1, 1], [-50, 50]);
  const y2 = useTransform(
    [scrollYProgress, smoothMouseY],
    ([s, m]) => (s * -300 + 150) + (m * 50)
  );

  const x3 = useTransform(smoothMouseX, [-1, 1], [80, -80]);
  const y3 = useTransform(
    [scrollYProgress, smoothMouseY],
    ([s, m]) => (s * 550 - 250) + (m * -80)
  );

  // 3D Botanical Hero Parallax & Tilt Motion
  const heroTiltX = useTransform(smoothMouseY, [-1, 1], [8, -8]);
  const heroTiltY = useTransform(smoothMouseX, [-1, 1], [-10, 10]);
  const textDriftX = useTransform(smoothMouseX, [-1, 1], [8, -8]);
  const textDriftY = useTransform(smoothMouseY, [-1, 1], [8, -8]);

  // Floating Doodle Parallax Depths
  const doodleGutX = useTransform(smoothMouseX, [-1, 1], [-10, 10]);
  const doodleGutY = useTransform(smoothMouseY, [-1, 1], [-8, 8]);

  const doodleWeightX = useTransform(smoothMouseX, [-1, 1], [12, -12]);
  const doodleWeightY = useTransform(smoothMouseY, [-1, 1], [-10, 10]);

  const doodlePlainX = useTransform(smoothMouseX, [-1, 1], [-10, 10]);
  const doodlePlainY = useTransform(smoothMouseY, [-1, 1], [10, -10]);

  return (
    <main>
      <nav className="navbar">
        <a href="#" className="nav-brand-logo" aria-label="FIBERVITA">
          <img 
            src="/fibervita_horizontal_purple.png" 
            alt="FIBERVITA" 
            width={180}
            height={48}
            className="nav-logo-img" 
          />
        </a>
        <div className="nav-links">
          <a href="#products">SHOP</a>
          <a href="#why-fiber">SCIENCE</a>
          <a href="#recipes">HACKS</a>
          <Link href="/guides">GUIDES</Link>
          <Link href="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#2D114D' }}>
            <User size={16} strokeWidth={2.5} />
            <span>{user ? user.name.split(' ')[0].toUpperCase() : 'LOGIN'}</span>
          </Link>
          {user?.isAdmin && (
            <Link
              href="/admin"
              style={{
                background: '#FFA107',
                color: '#171717',
                border: '2px solid #171717',
                padding: '3px 9px',
                fontWeight: 900,
                fontSize: '0.78rem',
              }}
            >
              ADMIN
            </Link>
          )}
        </div>
        <div className="nav-actions-group">
          <button
            onClick={() => setIsCartOpen(true)}
            aria-label="Open cart"
            className="nav-bag-btn"
          >
            <ShoppingBag size={17} className="nav-bag-icon" />
            <span className="nav-bag-label">BAG</span>
            <span className="nav-bag-count">{totalItems}</span>
          </button>
          <a href="#products" className="btn btn-strawberry nav-cta">
            BUY NOW
          </a>
          <button
            className="menu-toggle"
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={28} color="#171717" />
          </button>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {menuOpen && (
        <div className="mobile-menu-overlay">
          <div className="mobile-menu-header">
            <a href="#" className="nav-brand-logo" onClick={() => setMenuOpen(false)}>
              <img 
                src="/fibervita_horizontal_purple.png" 
                alt="FIBERVITA" 
                className="nav-logo-img" 
              />
            </a>
            <button
              className="menu-toggle"
              aria-label="Close menu"
              onClick={() => setMenuOpen(false)}
            >
              <X size={28} color="#171717" />
            </button>
          </div>
          <div className="mobile-menu-links">
            <a href="#products" onClick={() => setMenuOpen(false)}>SHOP ALL</a>
            <Link href="/orange" onClick={() => setMenuOpen(false)}>SUN ORANGE</Link>
            <Link href="/strawberry" onClick={() => setMenuOpen(false)}>WILD STRAWBERRY</Link>
            <Link href="/plain" onClick={() => setMenuOpen(false)}>PURE PLAIN</Link>
            <a href="#why-fiber" onClick={() => setMenuOpen(false)}>SCIENCE</a>
            <a href="#recipes" onClick={() => setMenuOpen(false)}>HACKS</a>
            <Link href="/guides" onClick={() => setMenuOpen(false)}>FIBER GUIDES</Link>
            <Link href="/login" onClick={() => setMenuOpen(false)} style={{ color: '#2D114D' }}>
              {user ? `MY ACCOUNT (${user.name.split(' ')[0].toUpperCase()})` : 'LOGIN / MY ACCOUNT'}
            </Link>
            {user?.isAdmin && (
              <Link href="/admin" onClick={() => setMenuOpen(false)} style={{ color: '#FF0055' }}>
                ADMIN COMMAND CENTER
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Deconstructed 3D Modular Botanical Hero */}
      <section className="hero-modular-section">
        {/* Layer 0: Background Warm Sand Dunes Canvas & Botanical Flourishes */}
        <div className="hero-modular-bg-sand" />
        <img src="/hero/botanical_flourish.svg" width={260} height={260} className="hero-botanical-corner top-left" alt="" />
        <img src="/hero/botanical_flourish.svg" width={260} height={260} className="hero-botanical-corner bottom-right" alt="" />
        <img src="/hero/botanical_flourish.svg" width={260} height={260} className="hero-botanical-corner bottom-left" alt="" />

        <div className="hero-modular-container">
          {/* LEFT: Real HTML Typography & Interactive CTAs */}
          <motion.div
            className="hero-modular-text-col"
            style={{
              x: textDriftX,
              y: textDriftY,
              transformStyle: 'preserve-3d',
            }}
          >
            <div className="hero-modular-eyebrow">
              THE NATURAL WAY TO FEEL GOOD
            </div>

            <h1 className="hero-modular-h1">
              Natural Gut <br />
              <span className="hero-modular-h1-accent">Wellness.</span>
            </h1>

            <p className="hero-modular-body">
              100% natural, clinically trusted psyllium husk in handy daily packets.{' '}
              <strong className="text-flavor-plain">Plain</strong>,{' '}
              <strong className="text-flavor-strawberry">Strawberry</strong>, and{' '}
              <strong className="text-flavor-orange">Orange</strong>. No weird stuff, zero artificial additives, just pure daily fiber.
            </p>

            <div className="hero-modular-ctas">
              <motion.a
                href="#products"
                className="hero-modular-btn-primary"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.96 }}
              >
                <span>CHOOSE YOUR FLAVOR</span>
                <span className="hero-btn-arrow-disc">→</span>
              </motion.a>

              <motion.a
                href="#why-fiber"
                className="hero-modular-btn-link"
                whileHover={{ scale: 1.06, x: 3 }}
              >
                LEARN MORE
              </motion.a>
            </div>

            <div className="hero-offer-strip">
              <span>★ 4.9 (997+ Reviews)</span>
              <span>•</span>
              <span>
                From <strong>₹{singleOfferPricing.netTotal}</strong> with{' '}
                <span className="hero-offer-code">{singleOfferPricing.bestOffer?.code || 'FIRST100'}</span>
              </span>
              <span>•</span>
              <span>Free Shipping</span>
            </div>
          </motion.div>

          {/* RIGHT: Single Responsive Podium Showcase (Web 16:9 + Mobile 3:4 via <picture>) */}
          <div className="hero-modular-stage-viewport">
            <motion.div
              className="hero-modular-stage-3d"
              style={{
                rotateX: heroTiltX,
                rotateY: heroTiltY,
                transformStyle: 'preserve-3d',
              }}
            >
              <div className="hero-podium-wrap">
                <picture className="hero-podium-picture">
                  <source media="(max-width: 900px)" srcSet="/hero/hero_podiums_mobile.webp" />
                  <img
                    src="/hero/hero_podiums_web.webp"
                    alt="Fibervita Strawberry, Plain 100% Natural, and Orange on Three Separate Stone Podiums"
                    width={1600}
                    height={893}
                    fetchPriority="high"
                    decoding="async"
                    className="hero-podium-artwork"
                  />
                </picture>

                {/* Desktop Hotspots & Floating Doodles */}
                <div className="hero-podium-desktop-only">
                  <Link
                    href="/strawberry"
                    aria-label="Explore Fibervita Sweet Strawberry"
                    className={`podium-hotspot hotspot-web-strawberry ${activeHoverFlavor === 'strawberry' ? 'is-hovered' : ''}`}
                    onMouseEnter={() => setActiveHoverFlavor('strawberry')}
                    onMouseLeave={() => setActiveHoverFlavor(null)}
                  >
                    <span className="hotspot-pill pill-strawberry">Strawberry →</span>
                  </Link>

                  <Link
                    href="/plain"
                    aria-label="Explore Fibervita Plain 100% Natural"
                    className={`podium-hotspot hotspot-web-plain ${activeHoverFlavor === 'plain' ? 'is-hovered' : ''}`}
                    onMouseEnter={() => setActiveHoverFlavor('plain')}
                    onMouseLeave={() => setActiveHoverFlavor(null)}
                  >
                    <span className="hotspot-pill pill-plain">Plain 100% →</span>
                  </Link>

                  <Link
                    href="/orange"
                    aria-label="Explore Fibervita Zesty Orange"
                    className={`podium-hotspot hotspot-web-orange ${activeHoverFlavor === 'orange' ? 'is-hovered' : ''}`}
                    onMouseEnter={() => setActiveHoverFlavor('orange')}
                    onMouseLeave={() => setActiveHoverFlavor(null)}
                  >
                    <span className="hotspot-pill pill-orange">Zesty Orange →</span>
                  </Link>

                  <motion.div
                    className={`stage-doodle doodle-web-gut ${activeHoverFlavor === 'strawberry' ? 'highlighted' : ''}`}
                    style={{ x: doodleGutX, y: doodleGutY }}
                  >
                    <img src="/hero/doodle_gut.svg" width={140} height={140} alt="Supports Healthy Gut" />
                  </motion.div>

                  <motion.div
                    className={`stage-doodle doodle-web-plain ${activeHoverFlavor === 'plain' ? 'highlighted' : ''}`}
                    style={{ x: doodlePlainX, y: doodlePlainY }}
                  >
                    <img src="/hero/doodle_plain.svg" width={140} height={140} alt="100% Pure Plain" />
                  </motion.div>

                  <motion.div
                    className={`stage-doodle doodle-web-weight ${activeHoverFlavor === 'orange' ? 'highlighted' : ''}`}
                    style={{ x: doodleWeightX, y: doodleWeightY }}
                  >
                    <img src="/hero/doodle_weight.svg" alt="Weight Management" />
                  </motion.div>
                </div>

                {/* Mobile Interactive Tappable Podium Pills */}
                <div className="hero-podium-mobile-only">
                  <Link
                    href="/strawberry"
                    aria-label="Explore Fibervita Sweet Strawberry"
                    className="podium-hotspot hotspot-mob-strawberry"
                  >
                    <span className="hotspot-pill-mob pill-strawberry">Strawberry →</span>
                  </Link>
                  <Link
                    href="/orange"
                    aria-label="Explore Fibervita Zesty Orange"
                    className="podium-hotspot hotspot-mob-orange"
                  >
                    <span className="hotspot-pill-mob pill-orange">Orange →</span>
                  </Link>
                  <Link
                    href="/plain"
                    aria-label="Explore Fibervita Plain 100% Natural"
                    className="podium-hotspot hotspot-mob-plain"
                  >
                    <span className="hotspot-pill-mob pill-plain">Plain 100% →</span>
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom Scroll Indicator */}
        <div className="hero-modular-scroll">
          <span>Scroll to explore</span>
          <span className="scroll-arrow">↓</span>
        </div>
      </section>

      <div className="marquee-wrapper">
        <div className="marquee-content" style={{ animationDuration: '24s' }}>
          {[0, 1, 2, 3].map((idx) => (
            <span key={idx} style={{ display: 'inline-flex', alignItems: 'center' }}>
              <span className="marquee-item">ZERO CLUMP, ALL FLAVOR</span>
              <span className="marquee-item" aria-hidden="true">✦</span>
              <span className="marquee-item">FIGHT 3PM CRAVINGS</span>
              <span className="marquee-item" aria-hidden="true">✦</span>
              <span className="marquee-item">STEALTH HEALTH</span>
              <span className="marquee-item" aria-hidden="true">✦</span>
            </span>
          ))}
        </div>
      </div>

      <section id="products" className="section section-plum">
        <div className="container">
          <h2 className="section-title">CHOOSE YOUR FUEL</h2>
          <div className="grid-3">
            {HOME_PRODUCTS.map((item) => {
              const cardPricing = getNetPackPricing(item.price, 1, promoOffers);
              return (
                <div key={item.id} className="product-card" style={{ display: 'flex', flexDirection: 'column' }}>
                  <Link href={`/${item.slug}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
                    <div className="product-image-container" style={{ background: item.cardBg, padding: 0, cursor: 'pointer' }}>
                      <img
                        src={item.image}
                        alt={item.alt}
                        width={900}
                        height={900}
                        loading="lazy"
                        decoding="async"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                  </Link>
                  <div className="product-info" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '8px',
                        flexWrap: 'wrap',
                        marginBottom: '10px',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 800,
                          background: '#FFF4DD',
                          border: '1.5px solid #171717',
                          padding: '2px 8px',
                          color: '#2D114D',
                        }}
                      >
                        ★ {item.rating} ({item.reviewCount})
                      </span>
                      <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#4A3A2C' }}>
                        {item.sachetLabel}
                      </span>
                    </div>
                    <Link href={`/${item.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                      <h3 className="product-title" style={{ cursor: 'pointer' }}>{item.cardTitle}</h3>
                    </Link>
                    <p className="product-desc">{item.desc}</p>
                    <div className="product-price" style={{ display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                      <span>₹{cardPricing.netTotal}</span>
                      {cardPricing.discountAmount > 0 && (
                        <span style={{ fontSize: '1rem', textDecoration: 'line-through', color: '#78716C', fontWeight: 600 }}>
                          ₹{item.price}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.76rem', fontWeight: 800, color: '#059669', marginBottom: '14px' }}>
                      {cardPricing.bestOffer
                        ? `${cardPricing.bestOffer.code} auto-applied (-₹${cardPricing.discountAmount}) · ₹${Math.round(cardPricing.netTotal / 30)}/day`
                        : `₹${Math.round(item.price / 30)}/day · Free Shipping`}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: 'auto', paddingTop: '8px' }}>
                      <Link
                        href={`/${item.slug}`}
                        className="btn btn-outline"
                        style={{
                          textDecoration: 'none',
                          textAlign: 'center',
                          padding: '10px 4px',
                          fontSize: '0.85rem',
                          fontWeight: 800,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          borderRadius: '6px',
                          border: '2px solid #1F2937',
                          color: '#1F2937',
                          background: '#FFFFFF',
                        }}
                      >
                        {item.id === 'orange' ? 'VIEW ORANGE' : item.id === 'strawberry' ? 'VIEW BERRY' : item.id === 'plain' ? 'VIEW PLAIN' : 'VIEW PRODUCT'}
                      </Link>
                      <button
                        onClick={() =>
                          addToCart(
                            {
                              id: item.id,
                              slug: item.slug,
                              name: item.cartName,
                              price: item.price,
                              image: item.image,
                              sachets: item.sachets,
                            },
                            1
                          )
                        }
                        className={`btn ${item.btnClass}`}
                        style={{
                          padding: '10px 4px',
                          fontSize: '0.85rem',
                          fontWeight: 800,
                          borderRadius: '6px',
                          cursor: 'pointer',
                        }}
                      >
                        ADD TO BAG
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 3-Flavor Discovery Trio Bundle (Maximizes AOV via GUT300 auto-discount) */}
          <div className="trio-bundle-card">
            <img
              src="/hero/hero_podiums_web.webp"
              alt="FIBERVITA 3-Flavor Discovery Trio — Sweet Strawberry, Plain 100%, and Zesty Orange"
              width={1600}
              height={893}
              loading="lazy"
              decoding="async"
              className="trio-bundle-thumb"
            />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                <span style={{ background: '#2D114D', color: '#FFA107', fontSize: '0.72rem', fontWeight: 900, padding: '3px 9px' }}>
                  BEST VALUE · 90 SACHETS
                </span>
                <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#059669' }}>
                  {trioOfferPricing.bestOffer
                    ? `${trioOfferPricing.bestOffer.code} Auto-Applied (-₹${trioOfferPricing.discountAmount})`
                    : 'Free Express Delivery'}
                </span>
              </div>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.7rem', fontWeight: 900, color: '#171717', marginBottom: '4px' }}>
                The 3-Flavor Discovery Trio
              </h3>
              <p style={{ fontSize: '0.95rem', fontWeight: 600, color: '#4A3A2C', margin: 0 }}>
                1× Zesty Orange + 1× Sweet Strawberry + 1× Plain 100%. Only ₹{trioOfferPricing.perBox}/box with Free Express Delivery.
              </p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                <span style={{ fontSize: '1.8rem', fontWeight: 900, color: '#2D114D' }}>
                  ₹{trioOfferPricing.netTotal}
                </span>
                {trioOfferPricing.discountAmount > 0 && (
                  <span style={{ fontSize: '1rem', textDecoration: 'line-through', color: '#78716C', fontWeight: 700 }}>
                    ₹{trioOfferPricing.mrpTotal}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() =>
                  addComboToCart(
                    HOME_PRODUCTS.map((item) => ({
                      product: {
                        id: item.id,
                        slug: item.slug,
                        name: item.cartName,
                        price: item.price,
                        image: item.image,
                        sachets: item.sachets,
                      },
                      quantity: 1,
                    }))
                  )
                }
                className="btn btn-primary"
                style={{ padding: '12px 22px', fontSize: '0.92rem', whiteSpace: 'nowrap' }}
              >
                ADD ALL 3 FLAVORS • ₹{trioOfferPricing.netTotal}
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="split-section" id="why-fiber">
        <div className="split-half">
          <h2>THE FULLNESS FACTOR.</h2>
          <p style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '40px' }}>
            If you have ever tried to maintain a clean diet, you know the real enemy is the 3 PM snack craving. The secret weapon isn’t willpower. It’s soluble fiber.
          </p>
          <div className="feature-item">
            <h3>SLOWS DIGESTION</h3>
            <p>Keeps you biologically fuller for longer periods.</p>
          </div>
          <div className="feature-item">
            <h3>STABILIZES SUGAR</h3>
            <p>Prevents the sharp spikes and crashes that trigger sudden hunger pangs.</p>
          </div>
        </div>
        <div className="split-half" style={{ background: 'var(--bg-plum)', display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
          <img src="/science.webp" alt="Science Background" width={1024} height={1024} loading="lazy" decoding="async" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0, opacity: 0.35, mixBlendMode: 'multiply' }} />
          <div style={{ position: 'relative', zIndex: 1 }}>
          <h2 className="stat-title" style={{ color: 'var(--accent-yellow)' }}>
            ONLY{' '}<br/>15G
          </h2>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', marginTop: '24px', color: '#FAF7F2' }}>
            THE AVERAGE ADULT BARELY SCRAPES TOGETHER 15G OF FIBER A DAY.
          </p>
          <p style={{ fontSize: '1.5rem', marginTop: '24px', color: '#FAF7F2', opacity: 0.9 }}>
            Health authorities recommend 25g to 38g. You are running on empty.
          </p>
          </div>
        </div>
      </div>

      <section id="recipes" className="section" style={{ position: 'relative', overflow: 'hidden', background: 'linear-gradient(180deg, #F5E3C8 0%, #FAF7F2 100%)', color: 'var(--text-primary)', borderTop: 'var(--border-thick)', borderBottom: 'var(--border-thick)' }}>
        <img src="/recipes.webp" alt="Recipes Background" width={1024} height={1024} loading="lazy" decoding="async" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0, opacity: 0.12 }} />
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ textAlign: 'center', marginBottom: '14px' }}>
            <span style={{ display: 'inline-block', background: '#B86B1E', color: '#FFFFFF', fontFamily: 'var(--font-sans)', fontWeight: 800, fontSize: '0.8rem', letterSpacing: '1.8px', padding: '7px 16px', borderRadius: '6px' }}>
              EVERYDAY ROUTINE HACKS
            </span>
          </div>
          <h2 className="section-title" style={{ color: 'var(--bg-plum)', marginBottom: '52px' }}>Stealth Health</h2>
          <div className="grid-3">
            <div className="brutalist-card" style={{ background: '#FAF7F2', color: '#171717', border: '4px solid #171717', boxShadow: '8px 8px 0px #2D114D' }}>
              <span style={{ display: 'inline-block', background: '#2D114D', color: '#FFA107', fontWeight: 900, fontSize: '0.72rem', letterSpacing: '0.06em', padding: '4px 10px', border: '2px solid #171717', marginBottom: '14px' }}>
                🌾 PLAIN • SHAKES
              </span>
              <h3 style={{ fontSize: '2.25rem', marginBottom: '14px', color: '#2D114D', fontFamily: 'var(--font-serif)', fontWeight: 900 }}>Smoothie Boost</h3>
              <p style={{ fontWeight: '500', fontSize: '1.05rem', lineHeight: 1.6, color: '#3E2723' }}>
                Don't change your favorite recipe. Drop in one Plain sachet right before blending. It gives a rich, creamy, milkshake-like texture.
              </p>
            </div>
            <div className="brutalist-card" style={{ background: '#FFF4DD', color: '#171717', border: '4px solid #171717', boxShadow: '8px 8px 0px #FF6A00' }}>
              <span style={{ display: 'inline-block', background: '#FF6A00', color: '#FFFFFF', fontWeight: 900, fontSize: '0.72rem', letterSpacing: '0.06em', padding: '4px 10px', border: '2px solid #171717', marginBottom: '14px' }}>
                🥣 MORNING BOWL
              </span>
              <h3 style={{ fontSize: '2.25rem', marginBottom: '14px', color: '#2D114D', fontFamily: 'var(--font-serif)', fontWeight: 900 }}>Oatmeal Power</h3>
              <p style={{ fontWeight: '500', fontSize: '1.05rem', lineHeight: 1.6, color: '#3E2723' }}>
                Stirring a sachet into warm oatmeal makes it incredibly voluminous. Psyllium absorbs liquid, keeping you full well past lunchtime.
              </p>
            </div>
            <div className="brutalist-card" style={{ background: '#FAF7F2', color: '#171717', border: '4px solid #171717', boxShadow: '8px 8px 0px #FF0055' }}>
              <span style={{ display: 'inline-block', background: '#FF0055', color: '#FFFFFF', fontWeight: 900, fontSize: '0.72rem', letterSpacing: '0.06em', padding: '4px 10px', border: '2px solid #171717', marginBottom: '14px' }}>
                🥐 ROTI &amp; BAKING
              </span>
              <h3 style={{ fontSize: '2.25rem', marginBottom: '14px', color: '#2D114D', fontFamily: 'var(--font-serif)', fontWeight: 900 }}>Better Baking</h3>
              <p style={{ fontWeight: '500', fontSize: '1.05rem', lineHeight: 1.6, color: '#3E2723' }}>
                A holy grail ingredient for gluten-free baking. Add moisture, structure, and essential dietary fiber to batters without altering flavor.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="featured-section">
        <h2 className="featured-title">Available On</h2>
        <div className="featured-logos">
          <div className="marketplace-badge">
            <span style={{ color: '#FF9900', fontWeight: 900 }}>a</span>
            <span>Amazon</span>
          </div>
          <div className="marketplace-badge">
            <span style={{ color: '#2874F0', fontWeight: 900 }}>f</span>
            <span>Flipkart</span>
          </div>
          <div className="marketplace-badge">
            <span style={{ color: '#0C831F', fontWeight: 900 }}>b</span>
            <span>Blinkit</span>
          </div>
          <div className="marketplace-badge">
            <span style={{ color: '#5A1E8A', fontWeight: 900 }}>z</span>
            <span>Zepto</span>
          </div>
          <div className="marketplace-badge">
            <span style={{ color: '#FC8019', fontWeight: 900 }}>s</span>
            <span>Instamart</span>
          </div>
        </div>
      </section>

      <section className="why-section" ref={whySectionRef}>
        <div className="why-banner-container" style={{ position: 'relative' }}>
          
          {/* Powder Parallax Layers */}
          <motion.div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, x: x1, y: y1, zIndex: 1, pointerEvents: 'none' }}>
            {FLAKES.filter(f => f.layer === 0).map(f => (
              <div key={f.id} style={{ position: 'absolute', top: f.top, left: f.left, width: f.width, height: f.height, rotate: f.rotate, borderRadius: f.borderRadius, backgroundColor: f.backgroundColor, opacity: f.opacity, filter: 'blur(1px)' }} />
            ))}
          </motion.div>

          <motion.div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, x: x2, y: y2, zIndex: 3, pointerEvents: 'none' }}>
            {FLAKES.filter(f => f.layer === 1).map(f => (
              <div key={f.id} style={{ position: 'absolute', top: f.top, left: f.left, width: f.width, height: f.height, rotate: f.rotate, borderRadius: f.borderRadius, backgroundColor: f.backgroundColor, opacity: f.opacity, boxShadow: '1px 2px 2px rgba(0,0,0,0.1)' }} />
            ))}
          </motion.div>

          <div className="why-banner" style={{ zIndex: 5, position: 'relative' }}>
            <span style={{ position: 'relative', zIndex: 10 }}>Why Fibervita?</span>
            
            {/* Front powder layer (overlaps the pink banner, but behind the text) */}
            <motion.div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, x: x3, y: y3, zIndex: 1, pointerEvents: 'none' }}>
              {FLAKES.filter(f => f.layer === 2).map(f => (
                <div key={f.id} style={{ position: 'absolute', top: f.top, left: f.left, width: f.width, height: f.height, rotate: f.rotate, borderRadius: f.borderRadius, backgroundColor: f.backgroundColor, opacity: f.opacity, boxShadow: '2px 3px 3px rgba(0,0,0,0.2)' }} />
              ))}
            </motion.div>
          </div>
        </div>
        <div className="container">
          <p className="why-subtitle">Today, there is a better way to get your fiber.<br/>Especially if you are busy about it.</p>
          <div className="grid-4 features-grid">
            
            {/* Gut Health */}
            <div className="feature-card">
              <div style={{ position: 'relative', width: '100%', height: '140px', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '30px' }}>
                {/* Slanted Tape */}
                <div style={{ position: 'absolute', width: '160px', height: '70px', background: 'var(--accent-strawberry)', transform: 'rotate(-5deg) skewX(-10deg)', zIndex: 0 }} />
                {/* Icon with halo & shadow */}
                <div style={{ position: 'relative', zIndex: 1, filter: 'drop-shadow(4px 4px 0px #000)', transform: 'rotate(3deg)' }}>
                  <div style={{ position: 'relative', width: '70px', height: '70px' }}>
                    <Activity size={70} strokeWidth={8} color="#fff" style={{ position: 'absolute', top: 0, left: 0 }} />
                    <Activity size={70} strokeWidth={2.5} color="#000" style={{ position: 'absolute', top: 0, left: 0 }} />
                  </div>
                </div>
                {/* Badge */}
                <div style={{ position: 'absolute', bottom: '15px', right: '5%', background: '#000', color: '#fff', fontFamily: "var(--font-sans)", fontWeight: 800, padding: '4px 10px', fontSize: '0.85rem', letterSpacing: '0.04em', transform: 'rotate(-8deg)', zIndex: 2, border: '2px solid #fff' }}>
                  NO BLOAT
                </div>
              </div>
              <h3 className="feature-title">Gut Health</h3>
              <p className="feature-desc">Promotes a healthy microbiome and keeps your digestion running like clockwork. No bloating, just balance.</p>
            </div>

            {/* Heart Health */}
            <div className="feature-card">
              <div style={{ position: 'relative', width: '100%', height: '140px', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '30px' }}>
                <div style={{ position: 'absolute', width: '160px', height: '70px', background: 'var(--accent-orange)', transform: 'rotate(6deg) skewX(10deg)', zIndex: 0 }} />
                <div style={{ position: 'relative', zIndex: 1, filter: 'drop-shadow(4px 4px 0px #000)', transform: 'rotate(-4deg)' }}>
                  <div style={{ position: 'relative', width: '70px', height: '70px' }}>
                    <Heart size={70} strokeWidth={8} color="#fff" style={{ position: 'absolute', top: 0, left: 0 }} />
                    <Heart size={70} strokeWidth={2.5} color="#000" style={{ position: 'absolute', top: 0, left: 0 }} />
                  </div>
                </div>
                <div style={{ position: 'absolute', top: '15px', right: '0%', background: '#000', color: '#fff', fontFamily: "var(--font-sans)", fontWeight: 800, padding: '4px 10px', fontSize: '0.85rem', letterSpacing: '0.04em', transform: 'rotate(12deg)', zIndex: 2, border: '2px solid #fff' }}>
                  100% PURE
                </div>
              </div>
              <h3 className="feature-title">Heart Health</h3>
              <p className="feature-desc">Soluble fiber acts like a sponge, trapping cholesterol and removing it from your body. Essential for cardiovascular strength.</p>
            </div>

            {/* Blood Sugar */}
            <div className="feature-card">
              <div style={{ position: 'relative', width: '100%', height: '140px', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '30px' }}>
                <div style={{ position: 'absolute', width: '160px', height: '70px', background: 'var(--accent-strawberry)', transform: 'rotate(-3deg) skewX(5deg)', zIndex: 0 }} />
                <div style={{ position: 'relative', zIndex: 1, filter: 'drop-shadow(4px 4px 0px #000)', transform: 'rotate(5deg)' }}>
                  <div style={{ position: 'relative', width: '70px', height: '70px' }}>
                    <TrendingDown size={70} strokeWidth={8} color="#fff" style={{ position: 'absolute', top: 0, left: 0 }} />
                    <TrendingDown size={70} strokeWidth={2.5} color="#000" style={{ position: 'absolute', top: 0, left: 0 }} />
                  </div>
                </div>
                <div style={{ position: 'absolute', bottom: '10px', left: '0%', background: '#000', color: '#fff', fontFamily: "var(--font-sans)", fontWeight: 800, padding: '4px 10px', fontSize: '0.85rem', letterSpacing: '0.04em', transform: 'rotate(-5deg)', zIndex: 2, border: '2px solid #fff' }}>
                  STABLE ENERGY
                </div>
              </div>
              <h3 className="feature-title">Blood Sugar</h3>
              <p className="feature-desc">Slows down the absorption of sugar, preventing massive crashes and keeping your energy stable.</p>
            </div>

            {/* Convenience */}
            <div className="feature-card">
              <div style={{ position: 'relative', width: '100%', height: '140px', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '30px' }}>
                <div style={{ position: 'absolute', width: '160px', height: '70px', background: 'var(--accent-orange)', transform: 'rotate(8deg) skewX(-5deg)', zIndex: 0 }} />
                <div style={{ position: 'relative', zIndex: 1, filter: 'drop-shadow(4px 4px 0px #000)', transform: 'rotate(-2deg)' }}>
                  <div style={{ position: 'relative', width: '70px', height: '70px' }}>
                    <Plane size={70} strokeWidth={8} color="#fff" style={{ position: 'absolute', top: 0, left: 0 }} />
                    <Plane size={70} strokeWidth={2.5} color="#000" style={{ position: 'absolute', top: 0, left: 0 }} />
                  </div>
                </div>
                <div style={{ position: 'absolute', top: '15px', left: '0%', background: '#000', color: '#fff', fontFamily: "var(--font-sans)", fontWeight: 800, padding: '4px 10px', fontSize: '0.85rem', letterSpacing: '0.04em', transform: 'rotate(-15deg)', zIndex: 2, border: '2px solid #fff' }}>
                  ON THE GO
                </div>
              </div>
              <h3 className="feature-title">Convenience</h3>
              <p className="feature-desc">Perfect for travel, busy schedules, and desk jobs. Single-serve packets that go wherever you do.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="nutrition-section" style={{ padding: '120px 0', background: 'var(--bg-amber-soft)', borderBottom: 'var(--border-thick)' }}>
        <div className="container" style={{ maxWidth: '900px' }}>
          
          <div className="nutrition-card">
            <div className="nutrition-badge">
              100% TRANSPARENT
            </div>

            <h2 className="large-title" style={{ marginTop: '6px', marginBottom: '14px' }}>Nutrition Facts</h2>

            <div className="nutrition-flavor-tabs" role="tablist" aria-label="Select flavor nutrition facts">
              {Object.entries(NUTRITION_PROFILES).map(([key, cfg]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={nutritionFlavor === key}
                  onClick={() => setNutritionFlavor(key)}
                  className={`nutrition-flavor-tab ${nutritionFlavor === key ? 'is-active' : ''}`}
                >
                  {cfg.tabLabel}
                </button>
              ))}
            </div>

            <div className="nutrition-meta-row">
              <span>{activeNutrition.servingSize}</span>
              <span>30 Sachets per Box</span>
            </div>

            <div className="nutrition-table-wrap">
              <table className="nutrition-table">
                <thead>
                  <tr className="nutrition-thead-row">
                    <th>AMOUNT PER SERVING</th>
                    <th className="num-col">VALUE</th>
                    <th className="num-col">% DV*</th>
                  </tr>
                </thead>
                <tbody>
                  {activeNutrition.rows.map((row, i) => (
                    <tr key={i} className="nutrition-body-row">
                      <td>{row.label}</td>
                      <td className="num-col val-col">{row.val}</td>
                      <td className="num-col dv-col">{row.dv}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="nutrition-ingredients">
              <strong>Ingredients:</strong> {activeNutrition.ingredients}
            </p>
          </div>

        </div>
      </section>

      {/* 2026 AEO Buyer's Comparison & Direct-Answer FAQ */}
      <section className="aeo-guide-section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <span className="admin-pill-badge" style={{ background: '#FFF4DD', color: '#2D114D', marginBottom: '10px' }}>
              2026 INDIA FIBER BUYER GUIDE
            </span>
            <h2 className="section-title" style={{ color: '#2D114D', marginBottom: '12px' }}>
              How does FIBERVITA compare to regular isabgol in 2026?
            </h2>
            <p className="aeo-direct-lead">
              <strong>FIBERVITA</strong> (<strong>shop.fibervita.in</strong>, marketed by Satu Pharmtech LLP, India) delivers ultra-refined{' '}
              <em>Plantago Ovata</em> psyllium husk in 30 pre-measured sachets per ₹820 box (~₹24–₹27/sachet with offers), dissolving smoothly with 0g added sugar and zero sticky lumps.
            </p>
          </div>

          <div className="aeo-table-card">
            <div className="admin-tax-table-wrap">
              <table className="admin-tax-table">
                <thead>
                  <tr>
                    <th>Comparison Metric</th>
                    <th>FIBERVITA Sachets (2026)</th>
                    <th>Traditional Loose Isabgol</th>
                    <th>Sugary Fiber Mixes</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.metric}>
                      <td><strong>{row.metric}</strong></td>
                      <td><strong>{row.fibervita}</strong></td>
                      <td>{row.looseIsabgol}</td>
                      <td>{row.sugaryMix}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="aeo-faq-grid">
            {HOME_FAQS.map((faq) => (
              <article key={faq.q} className="aeo-faq-card">
                <h2>{faq.q}</h2>
                <p>{faq.a}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="reviews-section">
        <h2 className="section-title">TONS OF 5 STAR REVIEWS!</h2>
        <div className="container">
          <div className="grid-3">
            {[
              {
                title: "FINALLY STOPPED MY 4 PM SNACKING",
                quote: "Blends smoothly into chilled water without chalky lumps. One glass at 3:30 PM keeps me full until dinner and my mornings feel effortless.",
                name: "Rohan Kulkarni",
                city: "Pune",
                flavor: "Zesty Orange",
              },
              {
                title: "REPLACED MY EVENING DESSERT CRAVING",
                quote: "Tastes crisp and fruity with zero sugar. My evening bloating disappeared within the first two weeks of staying consistent.",
                name: "Priya Menon",
                city: "Mumbai",
                flavor: "Sweet Strawberry",
              },
              {
                title: "BLENDS INVISIBLY IN OATS & ROTIS",
                quote: "Zero sweeteners or smell. Each sealed 5.5g sachet is ultra-clean compared to loose shop isabgol and mixes seamlessly into breakfast.",
                name: "Nandini Shah",
                city: "Ahmedabad",
                flavor: "Plain 100%",
              },
            ].map((rev) => (
              <div key={rev.name} className="review-card">
                <div className="stars">★★★★★</div>
                <h3 className="review-title">{rev.title}</h3>
                <p className="review-text">{rev.quote}</p>
                <div style={{ marginTop: '14px', fontSize: '0.84rem', fontWeight: 800, color: '#2D114D' }}>
                  {rev.name} · {rev.city}
                </div>
                <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#059669', marginTop: '3px' }}>
                  ✓ Verified Buyer ({rev.flavor})
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {SUBSCRIPTIONS_ENABLED && (
      <section className="subscribe-section" style={{ padding: '120px 0', background: 'linear-gradient(135deg, #FFB834 0%, #FF6A00 100%)', borderBottom: 'var(--border-thick)', position: 'relative', overflow: 'hidden' }}>
        
        <div className="container" style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          
          {/* Discount Badge */}
          <div className="subscribe-badge" style={{ background: 'var(--bg-plum)' }}>
            <span className="subscribe-badge-title" style={{ color: 'var(--accent-yellow)' }}>15% OFF</span><br/>
            <span className="subscribe-badge-sub" style={{ color: '#fff' }}>EVERY ORDER</span>
            {/* The little triangle for speech bubble */}
            <div style={{ position: 'absolute', bottom: '-22px', left: '20px', width: 0, height: 0, borderLeft: '20px solid transparent', borderRight: '20px solid transparent', borderTop: '20px solid #000' }} />
            <div style={{ position: 'absolute', bottom: '-15px', left: '24px', width: 0, height: 0, borderLeft: '16px solid transparent', borderRight: '16px solid transparent', borderTop: '16px solid var(--bg-plum)' }} />
          </div>

          <div style={{ position: 'relative', display: 'inline-block', marginBottom: '20px' }}>
            <h2 className="subscribe-title">Subscribe & Save!</h2>
            {/* White sparkles */}
            <div style={{ position: 'absolute', top: '-10px', left: '-50px', fontSize: '3rem', color: '#fff', transform: 'rotate(-20deg)', zIndex: 1 }}>✦</div>
            <div style={{ position: 'absolute', top: '10px', right: '-40px', fontSize: '2rem', color: '#fff', transform: 'rotate(15deg)', zIndex: 1 }}>✦</div>
            <div style={{ position: 'absolute', bottom: '-10px', left: '40%', fontSize: '2rem', color: '#fff', transform: 'rotate(45deg)', zIndex: 1 }}>✦</div>
          </div>
          
          <p style={{ fontSize: '1.25rem', fontWeight: '500', maxWidth: '800px', margin: '0 auto 80px', lineHeight: 1.5 }}>
            Get serious about getting FIBERVITA. Save money and make sure you always have some on hand. You make the rules.
          </p>

          <div className="grid-4 features-grid">
            {/* SAVE BIG */}
            <div className="feature-card">
              <div style={{ position: 'relative', width: '100%', height: '140px', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '30px' }}>
                <div style={{ position: 'absolute', width: '130px', height: '60px', background: '#fff', transform: 'rotate(-5deg) skewX(-10deg)', zIndex: 0 }} />
                <div style={{ position: 'relative', zIndex: 1, filter: 'drop-shadow(4px 4px 0px #000)', transform: 'rotate(3deg)' }}>
                  <div style={{ position: 'relative', width: '70px', height: '70px' }}>
                    <IndianRupee size={70} strokeWidth={8} color="#fff" style={{ position: 'absolute', top: 0, left: 0 }} />
                    <IndianRupee size={70} strokeWidth={2.5} color="#000" style={{ position: 'absolute', top: 0, left: 0 }} />
                  </div>
                </div>
                {/* Price tag badge */}
                <div style={{ position: 'absolute', top: '-10px', right: '5%', background: '#000', color: '#fff', fontFamily: "var(--font-sans)", fontWeight: 800, padding: '4px 8px', transform: 'rotate(10deg)', zIndex: 2, border: '2px solid #fff' }}>
                  <span style={{ textDecoration: 'line-through', fontSize: '0.8rem', opacity: 0.8 }}>₹820</span><br/>
                  <span style={{ fontSize: '1.15rem' }}>₹697!</span>
                </div>
              </div>
              <h3 className="feature-title">Save Big</h3>
            </div>

            {/* SAVE TIME */}
            <div className="feature-card">
              <div style={{ position: 'relative', width: '100%', height: '140px', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '30px' }}>
                <div style={{ position: 'absolute', width: '130px', height: '60px', background: '#fff', transform: 'rotate(4deg) skewX(5deg)', zIndex: 0 }} />
                <div style={{ position: 'relative', zIndex: 1, filter: 'drop-shadow(4px 4px 0px #000)', transform: 'rotate(-4deg)' }}>
                  <div style={{ position: 'relative', width: '70px', height: '70px' }}>
                    <Timer size={70} strokeWidth={8} color="#fff" style={{ position: 'absolute', top: 0, left: 0 }} />
                    <Timer size={70} strokeWidth={2.5} color="#000" style={{ position: 'absolute', top: 0, left: 0 }} />
                  </div>
                </div>
              </div>
              <h3 className="feature-title">Save Time</h3>
            </div>

            {/* MAKE THE RULES */}
            <div className="feature-card">
              <div style={{ position: 'relative', width: '100%', height: '140px', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '30px' }}>
                <div style={{ position: 'absolute', width: '130px', height: '60px', background: '#fff', transform: 'rotate(-3deg) skewX(-5deg)', zIndex: 0 }} />
                <div style={{ position: 'relative', zIndex: 1, filter: 'drop-shadow(4px 4px 0px #000)', transform: 'rotate(5deg)' }}>
                  <div style={{ position: 'relative', width: '70px', height: '70px' }}>
                    <Crown size={70} strokeWidth={8} color="#fff" style={{ position: 'absolute', top: 0, left: 0 }} />
                    <Crown size={70} strokeWidth={2.5} color="#000" style={{ position: 'absolute', top: 0, left: 0 }} />
                  </div>
                </div>
              </div>
              <h3 className="feature-title">Make the Rules</h3>
            </div>

            {/* REST EASY */}
            <div className="feature-card">
              <div style={{ position: 'relative', width: '100%', height: '140px', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '30px' }}>
                <div style={{ position: 'absolute', width: '130px', height: '60px', background: '#fff', transform: 'rotate(6deg) skewX(10deg)', zIndex: 0 }} />
                <div style={{ position: 'relative', zIndex: 1, filter: 'drop-shadow(4px 4px 0px #000)', transform: 'rotate(-2deg)' }}>
                  <div style={{ position: 'relative', width: '70px', height: '70px' }}>
                    <Moon size={70} strokeWidth={8} color="#fff" style={{ position: 'absolute', top: 0, left: 0 }} />
                    <Moon size={70} strokeWidth={2.5} color="#000" style={{ position: 'absolute', top: 0, left: 0 }} />
                  </div>
                </div>
                {/* zzz */}
                <div style={{ position: 'absolute', top: '10px', right: '15%', fontFamily: "var(--font-serif)", fontWeight: 800, fontSize: '2rem', color: '#171717', transform: 'rotate(15deg)', zIndex: 2 }}>
                  z<span style={{ fontSize: '1.2rem', position: 'relative', top: '-10px' }}>z</span><span style={{ fontSize: '0.8rem', position: 'relative', top: '-20px' }}>z</span>
                </div>
              </div>
              <h3 className="feature-title">Rest Easy</h3>
            </div>
          </div>
          
          <div style={{ marginTop: '80px' }}>
            <a href="#products" className="btn btn-strawberry btn-huge" style={{ transform: 'rotate(-2deg)', display: 'inline-block' }}>
              Shop Now
            </a>
          </div>

        </div>
      </section>
      )}

      <section className="guarantee-section">
        <div className="container guarantee-container">
          
          {/* Text Column */}
          <div className="guarantee-text-col">
            <h3 className="guarantee-eyebrow">Guaranteed</h3>
            <h2 className="massive-title">
              100% Satisfied.{' '}<br/>
              Or Your Money{' '}<br/>
              Back.
            </h2>
            <p className="guarantee-desc">
              If Fibervita doesn't transform your daily digestive wellness and keep you feeling lighter and fuller within 30 days, we'll refund your entire purchase. 100% hassle-free.
            </p>
            <a href="#products" className="btn btn-strawberry btn-huge" style={{ display: 'inline-block' }}>
              Try It Now!
            </a>
          </div>

          {/* Editorial Portrait Column */}
          <div className="guarantee-mascot-col">
            <img
              src="/guarantee_portrait.webp"
              alt="Smiling Fibervita customer holding a glass of citrus prebiotic fibre drink"
              width={896}
              height={1200}
              loading="lazy"
              decoding="async"
              className="guarantee-mascot-img"
            />
          </div>

        </div>
      </section>

      <footer className="massive-footer">
        <div className="footer-social-section">
          <div className="footer-social-label">
            <span>Join the Daily Gut Wellness Community</span>
            <span className="footer-social-handle">@fibervita.in</span>
          </div>
          <div className="footer-social-icons">
            <a 
              href="https://www.instagram.com/fibervita.in/" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="social-icon-btn" 
              aria-label="Instagram @fibervita.in" 
              title="Instagram: @fibervita.in"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
              </svg>
              <span>Instagram</span>
            </a>
            
            <a 
              href="https://www.facebook.com/profile.php?id=61596710548863" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="social-icon-btn" 
              aria-label="Facebook Fibervita" 
              title="Facebook: Fibervita"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"></path>
              </svg>
              <span>Facebook</span>
            </a>
            
            <a 
              href="https://share.google/D9QRmv4kcG9lhr2uG" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="social-icon-btn" 
              aria-label="Google Business & Search" 
              title="Google: FIBERVITA"
            >
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"></path>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"></path>
              </svg>
              <span>Google</span>
            </a>
            
            <a 
              href="https://www.youtube.com/@fibervitaofficial" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="social-icon-btn" 
              aria-label="YouTube @fibervitaofficial" 
              title="YouTube: @fibervitaofficial"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#FF0000">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"></path>
              </svg>
              <span>YouTube</span>
            </a>
          </div>
        </div>

        <FooterGuidesNav />

        <div className="footer-top-row">
          <div className="footer-line-1">
            <span className="footer-nowrap">© 2026 fibervita.in. All Rights Reserved.</span>
            <span className="footer-divider">•</span>
            <span className="footer-nowrap">Developed by <strong>Abuzz Sellers</strong></span>
          </div>
          <div className="footer-line-2">
            <span className="footer-nowrap">Central FSSAI Lic. No. 10726994001050</span>
            <span className="footer-divider">•</span>
            <span className="footer-nowrap">GSTIN: 24AFLFS9322P1Z9</span>
            <span className="footer-divider">•</span>
            <span className="footer-nowrap">SATU PHARMTECH LLP</span>
          </div>
          <div className="footer-line-2" style={{ marginTop: '6px', opacity: 0.9 }}>
            <span>B-410, Ratnaakar Nine Square, Vastrapur, Ahmedabad, Gujarat 380015</span>
            <span className="footer-divider">•</span>
            <a href="tel:+919909025015" style={{ color: 'inherit', textDecoration: 'none' }}>+91 99090 25015</a>
            <span className="footer-divider">•</span>
            <a href="mailto:satupharmtech@gmail.com" style={{ color: 'inherit', textDecoration: 'none' }}>satupharmtech@gmail.com</a>
          </div>
          <div className="footer-line-2" style={{ marginTop: '6px', opacity: 0.8 }}>
            <span>Free Pan-India Shipping (₹0) · UPI, Cards, NetBanking &amp; COD via Cashfree Payments</span>
          </div>
        </div>

        <div className="massive-footer-logo-container">
          <img 
            src="/fibervita_footer_logo_cream.png" 
            alt="FIBERVITA™" 
            className="massive-footer-logo"
          />
        </div>
      </footer>

      {/* Floating WhatsApp Quick Action Button */}
      <a 
        href="https://wa.me/919909025015?text=Hello%20FIBERVITA%20Team%2C%20I%20would%20like%20to%20inquire%20about%20FIBERVITA." 
        target="_blank" 
        rel="noopener noreferrer" 
        className="floating-whatsapp-btn" 
        aria-label="Chat with FIBERVITA on WhatsApp" 
        title="Chat with FIBERVITA on WhatsApp (+91 9909025015)"
      >
        <span className="floating-whatsapp-tooltip">Chat on WhatsApp</span>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true">
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
        </svg>
      </a>
    </main>
  );
}
