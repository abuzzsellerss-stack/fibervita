'use client';
import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform, useMotionValue, useSpring } from 'framer-motion';
import { Activity, Heart, TrendingDown, Plane, IndianRupee, Timer, Crown, Moon, ArrowRight, Menu, X, ShoppingBag, User } from 'lucide-react';
import { SUBSCRIPTIONS_ENABLED, useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

// Pre-generated random-looking powder flakes to avoid hydration mismatch
const FLAKES = Array.from({ length: 80 }).map((_, i) => ({
  id: i,
  top: `${Math.random() * 120 - 10}%`,
  left: `${Math.random() * 120 - 10}%`,
  width: `${Math.random() * 8 + 3}px`,
  height: `${Math.random() * 8 + 3}px`,
  rotate: `${Math.random() * 360}deg`,
  borderRadius: `${30 + Math.random() * 40}% ${30 + Math.random() * 40}% ${30 + Math.random() * 40}% ${30 + Math.random() * 40}%`,
  backgroundColor: ['#b38b6d', '#a07555', '#d4b499', '#8a5a3a'][i % 4],
  opacity: Math.random() * 0.6 + 0.4,
  layer: i % 3, // 0: back, 1: middle, 2: front
}));

const HERO_FLAVORS = {
  trio: {
    id: 'trio',
    label: '🏆 TRIO BUNDLE',
    name: 'The 3-Flavor Discovery Trio',
    badge: 'BEST VALUE • 90 SACHETS',
    image: '/trio_podium.png',
    accent: '#FFA107',
    desc: 'Zesty Orange + Sweet Strawberry + Plain 100%. Complete daily digestive routine for gut health and lasting satiety.',
    price: '₹820',
    ctaLink: '#products'
  },
  orange: {
    id: 'orange',
    label: '🍊 ZESTY ORANGE',
    name: 'Zesty Orange Prebiotic Fiber',
    badge: 'AFTERNOON HYDRATION • 30 SACHETS',
    image: '/products/orange/Box-Flow.png',
    accent: '#FF6A00',
    desc: 'Refreshing sweet citrus profile. The afternoon ritual that curbs 3 PM snack cravings before they start.',
    price: '₹820',
    ctaLink: '/orange'
  },
  strawberry: {
    id: 'strawberry',
    label: '🍓 SWEET STRAWBERRY',
    name: 'Sweet Strawberry Prebiotic Fiber',
    badge: 'SMOOTHIE BOOSTER • 30 SACHETS',
    image: '/products/strawberry/Box-Flow.png',
    accent: '#FF0055',
    desc: 'Dessert-like berry sweetness with zero added sugar. Blends effortlessly into morning shakes, yogurt, or cold water.',
    price: '₹820',
    ctaLink: '/strawberry'
  },
  plain: {
    id: 'plain',
    label: '🌾 PLAIN 100%',
    name: '100% Pure Unflavored Prebiotic Fiber',
    badge: 'INVISIBLE FIBRE • 30 SACHETS',
    image: '/products/plain/Box-Flow.png',
    accent: '#B8860B',
    desc: 'Completely unflavored ultra-refined ispaghula husk. Mixes invisibly into oatmeal, protein shakes, soups, or baking.',
    price: '₹820',
    ctaLink: '/plain'
  }
};

export default function Home() {
  const { addToCart, setIsCartOpen, totalItems } = useCart();
  const { user } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [heroFlavor, setHeroFlavor] = useState('trio');
  const [activeHoverFlavor, setActiveHoverFlavor] = useState(null);
  const containerRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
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

  const y4 = useTransform(scrollYProgress, [0, 1], [250, -250]);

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

  const doodleNaturalX = useTransform(smoothMouseX, [-1, 1], [8, -8]);
  const doodleNaturalY = useTransform(smoothMouseY, [-1, 1], [10, -10]);

  const doodlePlainX = useTransform(smoothMouseX, [-1, 1], [-10, 10]);
  const doodlePlainY = useTransform(smoothMouseY, [-1, 1], [10, -10]);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <main>
      <nav className="navbar">
        <a href="#" className="nav-brand-logo" aria-label="FIBERVITA">
          <img 
            src="/fibervita_horizontal_purple.png" 
            alt="FIBERVITA" 
            className="nav-logo-img" 
          />
        </a>
        <div className="nav-links">
          <a href="#products">SHOP</a>
          <a href="#why-fiber">SCIENCE</a>
          <a href="#recipes">HACKS</a>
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
      <section 
        className="hero-modular-section" 
        ref={containerRef}
      >
        {/* Layer 0: Background Warm Sand Dunes Canvas & Botanical Flourishes */}
        <div className="hero-modular-bg-sand" />
        <img src="/hero/botanical_flourish.svg" className="hero-botanical-corner top-left" alt="" />
        <img src="/hero/botanical_flourish.svg" className="hero-botanical-corner bottom-right" alt="" />
        <img src="/hero/botanical_flourish.svg" className="hero-botanical-corner bottom-left" alt="" />

        <div className="hero-modular-container">
          {/* LEFT: Real HTML Typography & Interactive CTAs */}
          <motion.div 
            className="hero-modular-text-col"
            style={{
              x: textDriftX,
              y: textDriftY,
              transformStyle: 'preserve-3d'
            }}
          >
            <div className="hero-modular-eyebrow">
              THE NATURAL WAY TO FEEL GOOD
            </div>

            <h1 className="hero-modular-h1">
              Natural Gut <br />
              Wellness, <br />
              <span className="hero-modular-h1-accent">No Nonsense.</span>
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
          </motion.div>

          {/* RIGHT: Separate 3-Podium Interactive Showcase (Web 16:9 + Mobile 3:4) */}
          <div className="hero-modular-stage-viewport">
            <motion.div
              className="hero-modular-stage-3d"
              style={{
                rotateX: heroTiltX,
                rotateY: heroTiltY,
                transformStyle: 'preserve-3d',
              }}
            >
              {/* Web Desktop 3-Separate-Podium Artwork */}
              <div className="hero-podium-wrap hero-podium-desktop-only">
                <img
                  src="/hero/hero_podiums_web.webp"
                  alt="Fibervita Strawberry, Plain 100% Natural, and Orange on Three Separate Stone Podiums"
                  className="hero-podium-artwork"
                />

                {/* Interactive Clickable Hotspots per Pedestal */}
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

                {/* Open-Sky Hand-Drawn Doodles (1 Above Each Separate Podium) */}
                <motion.div
                  className={`stage-doodle doodle-web-gut ${activeHoverFlavor === 'strawberry' ? 'highlighted' : ''}`}
                  style={{ x: doodleGutX, y: doodleGutY }}
                >
                  <img src="/hero/doodle_gut.svg" alt="Supports Healthy Gut" />
                </motion.div>

                <motion.div
                  className={`stage-doodle doodle-web-plain ${activeHoverFlavor === 'plain' ? 'highlighted' : ''}`}
                  style={{ x: doodlePlainX, y: doodlePlainY }}
                >
                  <img src="/hero/doodle_plain.svg" alt="100% Pure Plain" />
                </motion.div>

                <motion.div
                  className={`stage-doodle doodle-web-weight ${activeHoverFlavor === 'orange' ? 'highlighted' : ''}`}
                  style={{ x: doodleWeightX, y: doodleWeightY }}
                >
                  <img src="/hero/doodle_weight.svg" alt="Weight Management" />
                </motion.div>
              </div>

              {/* Mobile Dedicated 3:4 Vertical 3-Separate-Podium Artwork */}
              <div className="hero-podium-wrap hero-podium-mobile-only">
                <img
                  src="/hero/hero_podiums_mobile.webp"
                  alt="Fibervita Strawberry, Orange, and Plain 100% on Separate Stone Podiums"
                  className="hero-podium-artwork"
                />

                <Link
                  href="/strawberry"
                  aria-label="Explore Fibervita Sweet Strawberry"
                  className="podium-hotspot hotspot-mob-strawberry"
                />
                <Link
                  href="/orange"
                  aria-label="Explore Fibervita Zesty Orange"
                  className="podium-hotspot hotspot-mob-orange"
                />
                <Link
                  href="/plain"
                  aria-label="Explore Fibervita Plain 100% Natural"
                  className="podium-hotspot hotspot-mob-plain"
                />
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
        <div className="marquee-content">
          <span className="marquee-item">ZERO CLUMP, ALL FLAVOR</span>
          <span className="marquee-item">✦</span>
          <span className="marquee-item">FIGHT 3PM CRAVINGS</span>
          <span className="marquee-item">✦</span>
          <span className="marquee-item">STEALTH HEALTH</span>
          <span className="marquee-item">✦</span>
          <span className="marquee-item">ZERO CLUMP, ALL FLAVOR</span>
          <span className="marquee-item">✦</span>
          <span className="marquee-item">FIGHT 3PM CRAVINGS</span>
          <span className="marquee-item">✦</span>
          <span className="marquee-item">STEALTH HEALTH</span>
          <span className="marquee-item">✦</span>
        </div>
      </div>

      <section id="products" className="section section-plum">
        <div className="container">
          <h2 className="section-title">CHOOSE YOUR FUEL</h2>
          <div className="grid-3">
            {/* Zesty Orange */}
            <div className="product-card" style={{ display: 'flex', flexDirection: 'column' }}>
              <Link href="/orange" style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
                <div className="product-image-container" style={{ background: '#ffe4cc', padding: 0, cursor: 'pointer' }}>
                  <img src="/products/orange/Box-Flow.png" alt="Zesty Orange Sachet" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              </Link>
              <div className="product-info" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                <Link href="/orange" style={{ textDecoration: 'none', color: 'inherit' }}>
                  <h3 className="product-title" style={{ cursor: 'pointer' }}>ZESTY ORANGE</h3>
                </Link>
                <p className="product-desc">A refreshing afternoon drink that fights the 3 PM snack craving.</p>
                <div className="product-price">₹820</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: 'auto', paddingTop: '12px' }}>
                  <Link
                    href="/orange"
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
                    DETAILS
                  </Link>
                  <button
                    onClick={() =>
                      addToCart(
                        {
                          id: 'orange',
                          slug: 'orange',
                          name: 'FIBERVITA Zesty Sun Orange',
                          price: 820,
                          image: '/products/orange/Box-Flow.png',
                          sachets: '30 Sachets',
                        },
                        1
                      )
                    }
                    className="btn btn-primary"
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

            {/* Sweet Strawberry */}
            <div className="product-card" style={{ display: 'flex', flexDirection: 'column' }}>
              <Link href="/strawberry" style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
                <div className="product-image-container" style={{ background: '#ffccd8', padding: 0, cursor: 'pointer' }}>
                  <img src="/products/strawberry/Box-Flow.png" alt="Sweet Strawberry Sachet" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              </Link>
              <div className="product-info" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                <Link href="/strawberry" style={{ textDecoration: 'none', color: 'inherit' }}>
                  <h3 className="product-title" style={{ cursor: 'pointer' }}>SWEET STRAWBERRY</h3>
                </Link>
                <p className="product-desc">The perfect dose to curb your appetite without the bloating.</p>
                <div className="product-price">₹820</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: 'auto', paddingTop: '12px' }}>
                  <Link
                    href="/strawberry"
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
                    DETAILS
                  </Link>
                  <button
                    onClick={() =>
                      addToCart(
                        {
                          id: 'strawberry',
                          slug: 'strawberry',
                          name: 'FIBERVITA Sweet Strawberry',
                          price: 820,
                          image: '/products/strawberry/Box-Flow.png',
                          sachets: '30 Sachets',
                        },
                        1
                      )
                    }
                    className="btn btn-strawberry"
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

            {/* Plain */}
            <div className="product-card" style={{ display: 'flex', flexDirection: 'column' }}>
              <Link href="/plain" style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
                <div className="product-image-container" style={{ background: '#e0e0e0', padding: 0, cursor: 'pointer' }}>
                  <img src="/products/plain/Box-Flow.png" alt="Plain 100% Sachet" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              </Link>
              <div className="product-info" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                <Link href="/plain" style={{ textDecoration: 'none', color: 'inherit' }}>
                  <h3 className="product-title" style={{ cursor: 'pointer' }}>PLAIN 100%</h3>
                </Link>
                <p className="product-desc">Blends invisibly into your favorite smoothies, oats, and baked goods.</p>
                <div className="product-price">₹820</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: 'auto', paddingTop: '12px' }}>
                  <Link
                    href="/plain"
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
                    DETAILS
                  </Link>
                  <button
                    onClick={() =>
                      addToCart(
                        {
                          id: 'plain',
                          slug: 'plain',
                          name: 'FIBERVITA Plain 100% Natural',
                          price: 820,
                          image: '/products/plain/Box-Flow.png',
                          sachets: '30 Sachets',
                        },
                        1
                      )
                    }
                    className="btn btn-yellow"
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
          <img src="/science.png" alt="Science Background" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0, opacity: 0.35, mixBlendMode: 'multiply' }} />
          <div style={{ position: 'relative', zIndex: 1 }}>
          <h2 className="stat-title" style={{ color: 'var(--accent-yellow)' }}>
            ONLY<br/>15G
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
        <img src="/recipes.png" alt="Recipes Background" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0, opacity: 0.12 }} />
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ textAlign: 'center', marginBottom: '14px' }}>
            <span style={{ display: 'inline-block', background: '#B86B1E', color: '#FFFFFF', fontFamily: 'var(--font-sans)', fontWeight: 800, fontSize: '0.8rem', letterSpacing: '1.8px', padding: '7px 16px', borderRadius: '6px' }}>
              EVERYDAY ROUTINE HACKS
            </span>
          </div>
          <h2 className="section-title" style={{ color: 'var(--bg-plum)', textShadow: '4px 4px 0px var(--accent-yellow)', marginBottom: '52px' }}>Stealth Health</h2>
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
          <img src="https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg" alt="Amazon" className="logo-img" style={{ height: '35px' }} />
          <img src="https://www.google.com/s2/favicons?sz=256&domain_url=flipkart.com" alt="Flipkart" className="logo-img" style={{ height: '40px', borderRadius: '8px' }} />
          <img src="https://www.google.com/s2/favicons?sz=256&domain_url=blinkit.com" alt="Blinkit" className="logo-img" style={{ height: '40px', borderRadius: '8px' }} />
          <img src="https://www.google.com/s2/favicons?sz=256&domain_url=zeptonow.com" alt="Zepto" className="logo-img" style={{ height: '40px', borderRadius: '8px' }} />
          <img src="https://www.google.com/s2/favicons?sz=256&domain_url=swiggy.com" alt="Instamart" className="logo-img" style={{ height: '40px', borderRadius: '8px' }} />
        </div>
      </section>

      <section className="why-section" ref={containerRef}>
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

            <h2 className="large-title" style={{ marginTop: '6px' }}>Nutrition Facts</h2>
            
            <div className="nutrition-meta-row">
              <span>Serving Size: 5.5g</span>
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
                  {[
                    { label: "Energy (Calories)", val: "~16 Kcal", dv: "<1%" },
                    { label: "Total Carbohydrate", val: "~4.95 Gm", dv: "2%" },
                    { label: "Dietary Fiber", val: "~4.40 Gm", dv: "16%" },
                    { label: "Soluble Fiber", val: "~3.52 Gm", dv: "**" },
                    { label: "Total Sugars", val: "0 Gm", dv: "**" },
                    { label: "Sodium", val: "~5.5 mg", dv: "<1%" },
                    { label: "Iron", val: "~0.6 mg", dv: "3%" },
                    { label: "Potassium", val: "~45 mg", dv: "1%" },
                    { label: "Psyllium Husk", val: "5500mg (5.5Gm)", dv: "**" },
                  ].map((row, i) => (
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
              Other Ingredients: Citric Acid, Mannitol, Sucralose, Natural and artificial strawberry Flavour.
            </p>
          </div>
          
        </div>
      </section>

      <section className="reviews-section">
        <h2 className="section-title">TONS OF 5 STAR REVIEWS!</h2>
        <div className="container">
          <div className="grid-3">
            <div className="review-card">
              <div className="stars">★★★★★</div>
              <h3 className="review-title">IT'S HONESTLY DELICIOUS</h3>
              <p className="review-text">I was skeptical about fiber supplements, but this blends instantly. No chalky taste. Absolutely amazing.</p>
            </div>
            <div className="review-card">
              <div className="stars">★★★★★</div>
              <h3 className="review-title">WOW! TASTES TERRIFIC!!!</h3>
              <p className="review-text">I travel a lot for work and my digestion used to suffer. Fibervita completely fixed my routine. The strawberry flavor is my favorite.</p>
            </div>
            <div className="review-card">
              <div className="stars">★★★★★</div>
              <h3 className="review-title">GREAT TASTE. PERFECT MACROS</h3>
              <p className="review-text">The best fiber supplement I've tried. Keeps me full until dinner and mixes effortlessly into my morning smoothie.</p>
            </div>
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
            <div style={{ position: 'absolute', top: '-10px', left: '-50px', fontSize: '3rem', color: '#fff', transform: 'rotate(-20deg)', zIndex: 1, textShadow: '2px 2px 0 #000' }}>✦</div>
            <div style={{ position: 'absolute', top: '10px', right: '-40px', fontSize: '2rem', color: '#fff', transform: 'rotate(15deg)', zIndex: 1, textShadow: '2px 2px 0 #000' }}>✦</div>
            <div style={{ position: 'absolute', bottom: '-10px', left: '40%', fontSize: '2rem', color: '#fff', transform: 'rotate(45deg)', zIndex: 1, textShadow: '2px 2px 0 #000' }}>✦</div>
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
                <div style={{ position: 'absolute', top: '10px', right: '15%', fontFamily: "var(--font-serif)", fontWeight: 800, fontSize: '2rem', color: '#fff', textShadow: '2px 2px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000', transform: 'rotate(15deg)', zIndex: 2 }}>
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
              100% Satisfied.<br/>
              Or Your Money<br/>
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
              src="/guarantee_portrait.jpg"
              alt="Smiling Fibervita customer holding a glass of citrus prebiotic fibre drink"
              className="guarantee-mascot-img"
            />
          </div>

        </div>
      </section>

      <footer className="massive-footer">
        <div className="footer-social-section">
          <div className="footer-social-label">
            <span>Join Our Pre-Launch Community</span>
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
              href="https://www.google.com/search?q=FIBERVITA+SATU+PHARMTECH+LLP" 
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

        <div className="footer-top-row">
          <div className="footer-line-1">
            <span className="footer-nowrap">© 2026 fibervita.in. All Rights Reserved.</span>
            <span className="footer-divider">•</span>
            <span className="footer-nowrap">Developed by <strong>Abuzz Sellers</strong></span>
          </div>
          <div className="footer-line-2">
            <span className="footer-nowrap">Central FSSAI Lic. No. 10726994001050</span>
            <span className="footer-divider">•</span>
            <span className="footer-nowrap">SATU PHARMTECH LLP</span>
            <span className="footer-divider">•</span>
            <span className="footer-nowrap">Ahmedabad, Gujarat</span>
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
