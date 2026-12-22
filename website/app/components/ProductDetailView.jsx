'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  Truck,
  ShieldCheck,
  Clock,
  Sparkles,
  Plus,
  Minus,
  ChevronDown,
  Award,
  Sun,
  Coffee,
  Moon,
  Flame,
} from 'lucide-react';
import ProductHeader from './ProductHeader';
import ProductGallery from './ProductGallery';
import PincodeChecker from './PincodeChecker';
import { FooterGuidesNav } from './SiteFooter';
import { SUBSCRIPTIONS_ENABLED, getNetPackPricing, useCart } from '../context/CartContext';
import { getMetaSku, trackMetaEvent } from '../../lib/meta';

export default function ProductDetailView({ product }) {
  const { addToCart, promoOffers } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [purchasePlan, setPurchasePlan] = useState(SUBSCRIPTIONS_ENABLED ? 'monthly' : 'one-time'); // 'monthly' | 'one-time'
  const [lifeTab, setLifeTab] = useState('day'); // 'day' | 'journey'
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    trackMetaEvent('ViewContent', {
      content_type: 'product',
      content_ids: [getMetaSku(product.slug)],
      content_name: product.name,
      currency: 'INR',
      value: Number(product.price || 820),
    });
  }, [product.slug, product.name, product.price]);

  const unitPrice =
    SUBSCRIPTIONS_ENABLED && purchasePlan === 'monthly'
      ? Math.round(product.price * 0.85)
      : product.price;

  const handleAddToCart = (qtyOverride) => {
    const qty = typeof qtyOverride === 'number' ? qtyOverride : quantity;
    addToCart(
      {
        id: product.slug,
        slug: product.slug,
        name: product.name,
        flavor: product.flavorBadge,
        price: product.price,
        image: product.gallery[0] || product.heroImage,
        sachets: product.sachets,
        isSubscription: SUBSCRIPTIONS_ENABLED && purchasePlan === 'monthly',
      },
      qty
    );
  };

  const accentColor = product.themeColor || '#FF6A00';
  const softBg = product.themeBgLight || '#FFF4DD';
  const btnClass = product.btnClass || 'btn-primary';
  const totalPrice = unitPrice * quantity;
  const isSubActive = SUBSCRIPTIONS_ENABLED && purchasePlan === 'monthly';
  const singlePackPricing = getNetPackPricing(product.price, 1, promoOffers);
  const qtyPricing = getNetPackPricing(unitPrice, quantity, promoOffers);
  const displayTotal = isSubActive ? totalPrice : qtyPricing.netTotal;
  const displayMrp = product.price * quantity;
  const displaySavings = Math.max(0, displayMrp - displayTotal);

  const dayIcons = [
    <Sun key="sun" size={28} strokeWidth={2.5} />,
    <Coffee key="coffee" size={28} strokeWidth={2.5} />,
    <Flame key="flame" size={28} strokeWidth={2.5} />,
    <Moon key="moon" size={28} strokeWidth={2.5} />,
  ];

  return (
    <div className="pdp-page-wrapper">
      {/* 1. BRAND HEADER */}
      <ProductHeader currentSlug={product.slug} />

      {/* 2. DYNAMIC MARQUEE BAR */}
      <div
        className="marquee-wrapper"
        style={{
          background: accentColor,
          color: product.slug === 'plain' ? '#171717' : '#FFFFFF',
          borderTop: 'none',
        }}
      >
        <div className="marquee-content" style={{ animationDuration: '32s' }}>
          {[0, 1, 2, 3].map((idx) => (
            <React.Fragment key={idx}>
              <span className="marquee-item" style={{ fontSize: '1.35rem', padding: '0 28px' }}>
                {product.marqueeText}
              </span>
              <span className="marquee-item" aria-hidden="true" style={{ fontSize: '1.35rem', padding: '0 10px' }}>
                ✦
              </span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* 3. HERO BUY SECTION */}
      <section className="pdp-hero-section">
        <div className="container">
          {/* Breadcrumbs */}
          <nav
            style={{
              fontSize: '0.88rem',
              fontWeight: 700,
              color: '#4A3A2C',
              marginBottom: '24px',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              alignItems: 'center',
            }}
          >
            <Link href="/" style={{ textDecoration: 'underline' }}>
              HOME
            </Link>
            <span>/</span>
            <Link href="/#products" style={{ textDecoration: 'underline' }}>
              FLAVORS
            </Link>
            <span>/</span>
            <span
              style={{
                background: '#2D114D',
                color: '#FFA107',
                padding: '2px 10px',
                fontSize: '0.8rem',
                fontWeight: 800,
              }}
            >
              {product.shortName}
            </span>
          </nav>

          <div className="pdp-hero-grid">
            {/* LEFT COLUMN: GALLERY + CERTIFICATION BADGES */}
            <div style={{ minWidth: 0, width: '100%' }}>
              <ProductGallery
                images={product.gallery}
                captions={product.galleryCaptions}
                themeColor={accentColor}
                softBg={softBg}
                stickerText={product.stickerText}
              />

              {/* 4 Brutalist Guarantees Under Gallery */}
              <div
                style={{
                  marginTop: '24px',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                  gap: '14px',
                }}
              >
                {[
                  { icon: '🌿', title: '100% Plant-Based', sub: 'Pure Plantago Ovata Husk' },
                  { icon: '🚫', title: 'Zero Added Sugar', sub: 'Diabetic & Keto Friendly' },
                  { icon: '⚡', title: 'No Gritty Lumps', sub: 'Ultra-Refined Smooth Mix' },
                  { icon: '🛡️', title: 'Central FSSAI Approved', sub: 'Lic No. 10726994001050' },
                ].map((badge, i) => (
                  <div
                    key={i}
                    style={{
                      background: '#FFFFFF',
                      border: '3px solid #171717',
                      boxShadow: '4px 4px 0px #171717',
                      padding: '12px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                    }}
                  >
                    <span style={{ fontSize: '1.5rem' }}>{badge.icon}</span>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.86rem', color: '#171717', lineHeight: 1.2 }}>
                        {badge.title}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#4A3A2C', fontWeight: 600 }}>
                        {badge.sub}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT COLUMN: BUY BOX */}
            <div id="buy-box" className="pdp-buy-card">
              {/* Flavor Eyebrow + Rating */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '10px',
                  marginBottom: '16px',
                }}
              >
                <span
                  style={{
                    background: accentColor,
                    color: product.slug === 'plain' ? '#171717' : '#FFFFFF',
                    border: '2.5px solid #171717',
                    boxShadow: '3px 3px 0px #171717',
                    fontWeight: 900,
                    fontSize: '0.82rem',
                    letterSpacing: '0.05em',
                    padding: '5px 14px',
                  }}
                >
                  {product.flavorBadge}
                </span>

                <a
                  href="#reviews"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '0.9rem',
                    fontWeight: 800,
                    background: '#FFF4DD',
                    border: '2px solid #171717',
                    padding: '4px 10px',
                  }}
                >
                  <span style={{ color: '#FF6A00' }}>★★★★★</span>
                  <span>{product.rating || '4.9'}</span>
                  <span style={{ color: '#4A3A2C', fontWeight: 600 }}>({product.reviewCount} Reviews)</span>
                </a>
              </div>

              {/* Title + Handwritten Callout */}
              <h1
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: 'clamp(2.1rem, 3.6vw, 3rem)',
                  lineHeight: 1.08,
                  fontWeight: 900,
                  color: '#171717',
                  marginBottom: '10px',
                }}
              >
                {product.name}
              </h1>

              <div
                style={{
                  fontFamily: 'var(--font-hand)',
                  fontSize: '1.55rem',
                  fontWeight: 700,
                  color: '#2D114D',
                  marginBottom: '14px',
                  transform: 'rotate(-1deg)',
                  display: 'inline-block',
                }}
              >
                ✦ {product.handwrittenNote}
              </div>

              <p style={{ fontSize: '1.05rem', color: '#3D2D1E', lineHeight: 1.6, marginBottom: '22px' }}>
                {product.tagline}
              </p>

              {/* Price Hero Strip */}
              <div
                style={{
                  background: '#FFF4DD',
                  border: '3px solid #171717',
                  padding: '16px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '12px',
                  marginBottom: '20px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '2.5rem', fontWeight: 900, color: '#2D114D', lineHeight: 1 }}>
                    ₹{singlePackPricing.netTotal}
                  </span>
                  {singlePackPricing.discountAmount > 0 && (
                    <span style={{ fontSize: '1.15rem', textDecoration: 'line-through', color: '#78716C', fontWeight: 700 }}>
                      ₹{product.price}
                    </span>
                  )}
                  <div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#171717' }}>
                      {singlePackPricing.bestOffer
                        ? `Code ${singlePackPricing.bestOffer.code} auto-applied (-₹${singlePackPricing.discountAmount})`
                        : 'MRP (Incl. of all taxes)'}
                    </div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#065F46' }}>
                      ₹{Math.round(singlePackPricing.netTotal / 30)} per daily sachet
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    background: '#2D114D',
                    color: '#FFA107',
                    padding: '6px 12px',
                    fontWeight: 800,
                    fontSize: '0.85rem',
                    border: '2px solid #171717',
                  }}
                >
                  {product.sachets}
                </div>
              </div>

              {/* Quick Routine Pack Selector */}
              <div style={{ marginBottom: '20px' }}>
                <div
                  style={{
                    fontSize: '0.82rem',
                    fontWeight: 900,
                    letterSpacing: '0.05em',
                    color: '#171717',
                    marginBottom: '10px',
                  }}
                >
                  CHOOSE YOUR DAILY ROUTINE SUPPLY:
                </div>
                <div className="pdp-pack-grid">
                  {[
                    { qty: 1, title: '1 Box', sub: '30-Day Starter', tag: 'STARTER' },
                    { qty: 2, title: '2 Boxes', sub: '60-Day Reset', tag: 'POPULAR · ₹150 OFF' },
                    { qty: 3, title: '3 Boxes', sub: '90-Day Habit', tag: 'BEST VALUE · ₹300 OFF' },
                  ].map((pack) => {
                    const active = quantity === pack.qty;
                    const packPricing = getNetPackPricing(unitPrice, pack.qty, promoOffers);
                    const packNet = isSubActive ? unitPrice * pack.qty : packPricing.netTotal;
                    const packMrp = product.price * pack.qty;
                    const packSave = packMrp - packNet;
                    return (
                      <button
                        key={pack.qty}
                        type="button"
                        onClick={() => setQuantity(pack.qty)}
                        style={{
                          padding: '12px 10px',
                          textAlign: 'left',
                          background: active ? softBg : '#FAF7F2',
                          border: active ? `3.5px solid ${accentColor}` : '2.5px solid #171717',
                          boxShadow: active ? `4px 4px 0px #171717` : 'none',
                          cursor: 'pointer',
                          position: 'relative',
                        }}
                      >
                        <span
                          style={{
                            display: 'inline-block',
                            fontSize: '0.66rem',
                            fontWeight: 900,
                            background: active ? '#2D114D' : '#171717',
                            color: active ? '#FFA107' : '#FFFFFF',
                            padding: '2px 6px',
                            marginBottom: '6px',
                          }}
                        >
                          {pack.tag}
                        </span>
                        <div style={{ fontWeight: 900, fontSize: '1.05rem', color: '#171717' }}>
                          {pack.title}
                        </div>
                        <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#4A3A2C' }}>
                          {pack.sub}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '5px', flexWrap: 'wrap', marginTop: '4px' }}>
                          <span style={{ fontWeight: 900, fontSize: '1.02rem', color: '#2D114D' }}>
                            ₹{packNet}
                          </span>
                          {packSave > 0 && (
                            <span style={{ fontSize: '0.72rem', textDecoration: 'line-through', color: '#78716C', fontWeight: 600 }}>
                              ₹{packMrp}
                            </span>
                          )}
                        </div>
                        {packSave > 0 && (
                          <div style={{ fontSize: '0.69rem', fontWeight: 800, color: '#059669', marginTop: '2px' }}>
                            ₹{Math.round(packNet / pack.qty)}/box · Save ₹{packSave}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Monthly Subscription vs One-Time Selector (hidden while Cashfree Subscriptions is inactive) */}
              {SUBSCRIPTIONS_ENABLED && (
                <div style={{ marginBottom: '18px' }}>
                  <div style={{ fontWeight: 800, fontSize: '0.85rem', letterSpacing: '0.06em', marginBottom: '10px', color: '#171717' }}>
                    DELIVERY FREQUENCY:
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <button
                      type="button"
                      onClick={() => setPurchasePlan('monthly')}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '12px 14px',
                        border: purchasePlan === 'monthly' ? '3.5px solid #2D114D' : '2.5px solid #171717',
                        background: purchasePlan === 'monthly' ? '#FFF4DD' : '#FAF7F2',
                        boxShadow: purchasePlan === 'monthly' ? '4px 4px 0px #2D114D' : 'none',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <span style={{ fontWeight: 900, fontSize: '0.98rem', color: '#171717' }}>
                            🔄 Subscribe Monthly
                          </span>
                          <span style={{ background: '#2D114D', color: '#FFA107', fontSize: '0.68rem', fontWeight: 900, padding: '2px 7px' }}>
                            SAVE 15%
                          </span>
                        </div>
                        <div style={{ fontSize: '0.76rem', fontWeight: 600, color: '#4A3A2C', marginTop: '3px' }}>
                          Delivered every 30 days • Pause or cancel anytime
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 900, fontSize: '1.08rem', color: '#2D114D' }}>
                          ₹{Math.round(product.price * 0.85)}
                        </div>
                        <div style={{ fontSize: '0.75rem', textDecoration: 'line-through', color: '#78716C', fontWeight: 700 }}>
                          ₹{product.price}
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPurchasePlan('one-time')}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '11px 14px',
                        border: purchasePlan === 'one-time' ? '3.5px solid #171717' : '2.5px solid #171717',
                        background: purchasePlan === 'one-time' ? '#FFFFFF' : '#FAF7F2',
                        boxShadow: purchasePlan === 'one-time' ? '4px 4px 0px #171717' : 'none',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#171717' }}>
                          One-Time Purchase
                        </div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#4A3A2C' }}>
                          Single order • Use code FIRST100 in bag for ₹100 OFF
                        </div>
                      </div>
                      <div style={{ fontWeight: 900, fontSize: '1.05rem', color: '#171717' }}>
                        ₹{product.price}
                      </div>
                    </button>
                  </div>
                </div>
              )}

              {/* Quantity & Big CTA Row */}
              <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    border: '4px solid #171717',
                    background: '#FAF7F2',
                    boxShadow: '4px 4px 0px #171717',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    style={{
                      background: 'none',
                      border: 'none',
                      width: '44px',
                      height: '52px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Minus size={18} strokeWidth={3} />
                  </button>
                  <span style={{ width: '36px', textAlign: 'center', fontWeight: 900, fontSize: '1.15rem' }}>
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    aria-label="Increase quantity"
                    style={{
                      background: 'none',
                      border: 'none',
                      width: '44px',
                      height: '52px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Plus size={18} strokeWidth={3} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleAddToCart(quantity)}
                  className={`btn ${btnClass}`}
                  style={{
                    flex: 1,
                    minWidth: '210px',
                    fontSize: '1.12rem',
                    fontWeight: 900,
                    padding: '14px 24px',
                  }}
                >
                  ADD TO BAG • ₹{displayTotal}
                  {displaySavings > 0 ? ` (SAVE ₹${displaySavings})` : ''}
                </button>
              </div>

              {/* Trust Badges Line */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '10px',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  color: '#3D2D1E',
                  paddingTop: '10px',
                  borderTop: '2px dashed #171717',
                  marginBottom: '20px',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <Truck size={15} /> Free Express Delivery
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <ShieldCheck size={15} /> Secure UPI &amp; Cards
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <Clock size={15} /> Dispatches in 24 Hrs
                </span>
              </div>

              <PincodeChecker qty={quantity} />

              {/* Switch Flavor */}
              <div style={{ paddingTop: '14px', borderTop: '3px solid #171717' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 900, letterSpacing: '0.05em', marginBottom: '10px' }}>
                  EXPLORE ALL 3 FLAVORS:
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                  {[
                    { slug: 'orange', label: '🍊 ZESTY ORANGE', bg: '#FF6A00', text: '#FFFFFF' },
                    { slug: 'strawberry', label: '🍓 SWEET STRAWBERRY', bg: '#FF0055', text: '#FFFFFF' },
                    { slug: 'plain', label: '🌾 PLAIN 100%', bg: '#FFA107', text: '#171717' },
                  ].map((f) => {
                    const isCurrent = product.slug === f.slug;
                    return (
                      <Link
                        key={f.slug}
                        href={`/${f.slug}`}
                        style={{
                          padding: '8px 14px',
                          fontSize: '0.84rem',
                          fontWeight: 800,
                          border: '3px solid #171717',
                          background: isCurrent ? f.bg : '#FAF7F2',
                          color: isCurrent ? f.text : '#171717',
                          boxShadow: isCurrent ? '4px 4px 0px #171717' : '2px 2px 0px #171717',
                        }}
                      >
                        {f.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. HOW THIS PRODUCT WILL CHANGE YOUR DAILY LIFE (HERITAGE PLUM SECTION) */}
      <section id="daily-life" className="section section-plum" style={{ borderBottom: 'var(--border-thick)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '860px', margin: '0 auto 40px' }}>
            <span
              style={{
                display: 'inline-block',
                background: '#FFA107',
                color: '#171717',
                border: '3px solid #171717',
                boxShadow: '4px 4px 0px #171717',
                padding: '6px 16px',
                fontWeight: 900,
                fontSize: '0.88rem',
                letterSpacing: '0.06em',
                transform: 'rotate(-2deg)',
                marginBottom: '18px',
              }}
            >
              REAL DAILY TRANSFORMATION
            </span>
            <h2 className="section-title" style={{ color: '#FAF7F2', marginBottom: '16px' }}>
              HOW THIS CHANGES YOUR DAILY LIFE
            </h2>
            <p style={{ fontSize: '1.15rem', color: '#EADCF8', lineHeight: 1.6 }}>
              Fiber is not just for occasional stomach trouble. Taking one <strong>{product.shortName}</strong> sachet daily rewires your energy, cravings, and morning comfort.
            </p>
          </div>

          {/* Interactive Toggle Tabs */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap', marginBottom: '40px' }}>
            <button
              type="button"
              onClick={() => setLifeTab('day')}
              className="btn"
              style={{
                background: lifeTab === 'day' ? '#FFA107' : '#FFFFFF',
                color: '#171717',
                border: '4px solid #171717',
                boxShadow: lifeTab === 'day' ? '6px 6px 0px #FF6A00' : '4px 4px 0px #171717',
              }}
            >
              ⏰ YOUR 24-HOUR CLOCK ON FIBERVITA
            </button>
            <button
              type="button"
              onClick={() => setLifeTab('journey')}
              className="btn"
              style={{
                background: lifeTab === 'journey' ? '#FFA107' : '#FFFFFF',
                color: '#171717',
                border: '4px solid #171717',
                boxShadow: lifeTab === 'journey' ? '6px 6px 0px #FF0055' : '4px 4px 0px #171717',
              }}
            >
              📅 YOUR 14-DAY GUT RESET TIMELINE
            </button>
          </div>

          <AnimatePresence mode="wait">
            {lifeTab === 'day' ? (
              <motion.div
                key="day-tab"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="pdp-timeline-grid"
              >
                {product.dailyClock.map((step, i) => (
                  <div
                    key={i}
                    className="brutalist-card"
                    style={{
                      background: '#FAF7F2',
                      color: '#171717',
                      padding: '28px 24px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span
                        style={{
                          background: accentColor,
                          color: product.slug === 'plain' ? '#171717' : '#FFFFFF',
                          border: '2px solid #171717',
                          padding: '3px 10px',
                          fontWeight: 900,
                          fontSize: '0.82rem',
                        }}
                      >
                        {step.time}
                      </span>
                      <span style={{ color: '#2D114D' }}>{dayIcons[i % dayIcons.length]}</span>
                    </div>
                    <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', fontWeight: 800 }}>
                      {step.title}
                    </h3>
                    <p style={{ fontSize: '0.96rem', color: '#3D2D1E', lineHeight: 1.55, margin: 0 }}>
                      {step.desc}
                    </p>
                  </div>
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="journey-tab"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="pdp-milestones-grid"
              >
                {product.transformation14Day.map((m, i) => (
                  <div
                    key={i}
                    className="brutalist-card"
                    style={{
                      background: i === 1 ? '#FFF4DD' : '#FAF7F2',
                      color: '#171717',
                      padding: '30px 26px',
                    }}
                  >
                    <div
                      style={{
                        display: 'inline-block',
                        background: '#2D114D',
                        color: '#FFA107',
                        border: '2.5px solid #171717',
                        padding: '4px 12px',
                        fontWeight: 900,
                        fontSize: '0.85rem',
                        marginBottom: '14px',
                      }}
                    >
                      {m.phase}
                    </div>
                    <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.65rem', fontWeight: 900, marginBottom: '10px' }}>
                      {m.title}
                    </h3>
                    <p style={{ fontSize: '0.98rem', color: '#3D2D1E', lineHeight: 1.6, margin: 0 }}>
                      {m.desc}
                    </p>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Before vs With Fibervita Comparison */}
          <div className="pdp-before-after-grid" style={{ marginTop: '44px' }}>
            <div
              style={{
                background: '#1E0A34',
                border: '4px solid #171717',
                boxShadow: '8px 8px 0px #171717',
                padding: '28px',
                color: '#FAF7F2',
              }}
            >
              <div
                style={{
                  display: 'inline-block',
                  background: '#FF0055',
                  color: '#FFFFFF',
                  padding: '4px 12px',
                  fontWeight: 900,
                  fontSize: '0.82rem',
                  border: '2px solid #171717',
                  marginBottom: '14px',
                }}
              >
                LIFE BEFORE FIBERVITA
              </div>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px', padding: 0, margin: 0 }}>
                {[
                  'Heavy, sluggish mornings & incomplete digestion',
                  'Sharp 3 PM–5 PM sugar crashes leading to fried snacks & chai biscuits',
                  'Uncomfortable evening bloating after restaurant or heavy dinners',
                  'Struggling to swallow thick, glue-like loose medical shop Isabgol',
                ].map((item, idx) => (
                  <li key={idx} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', fontSize: '0.98rem', color: '#EADCF8' }}>
                    <span style={{ color: '#FF0055', fontWeight: 900 }}>✕</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              style={{
                background: '#FFF4DD',
                border: '4px solid #171717',
                boxShadow: '8px 8px 0px #171717',
                padding: '28px',
                color: '#171717',
              }}
            >
              <div
                style={{
                  display: 'inline-block',
                  background: '#2D114D',
                  color: '#FFA107',
                  padding: '4px 12px',
                  fontWeight: 900,
                  fontSize: '0.82rem',
                  border: '2px solid #171717',
                  marginBottom: '14px',
                }}
              >
                LIFE WITH {product.shortName}
              </div>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px', padding: 0, margin: 0 }}>
                {product.lifeBenefitsList.map((item, idx) => (
                  <li key={idx} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', fontSize: '0.98rem', fontWeight: 700 }}>
                    <CheckCircle2 size={19} color="#104B2E" strokeWidth={3} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FULL USES, PREPARATION & EVERYDAY RECIPES */}
      <section id="uses" className="section" style={{ background: 'var(--bg-amber-soft)', borderBottom: 'var(--border-thick)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '820px', margin: '0 auto 48px' }}>
            <h2 className="section-title" style={{ marginBottom: '12px' }}>
              FULL USES &amp; HOW TO TAKE IT
            </h2>
            <p style={{ fontSize: '1.15rem', fontWeight: 600, color: '#3D2D1E' }}>
              Pre-measured single-serve sachets mean zero measuring spoons, zero jars, and zero sticky clumps.
            </p>
          </div>

          {/* 3-Step Standard Ritual */}
          <div className="grid-3" style={{ marginBottom: '52px' }}>
            {[
              {
                num: '01',
                title: 'TEAR ONE SACHET',
                desc: `Open one fresh ${product.servingSize} single-serve foil sachet anytime at your desk, kitchen, or hotel room.`,
                bg: '#FFFFFF',
              },
              {
                num: '02',
                title: 'MIX IN 200 ML',
                desc: product.step2Text,
                bg: '#FFFFFF',
              },
              {
                num: '03',
                title: 'STIR & DRINK NOW',
                desc: 'Stir briskly for 5–10 seconds and drink right away, followed by an extra glass of water for peak hydration.',
                bg: '#FFFFFF',
              },
            ].map((s, idx) => (
              <div key={idx} className="brutalist-card" style={{ background: s.bg, padding: '30px' }}>
                <div
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '3.2rem',
                    fontWeight: 900,
                    color: accentColor,
                    lineHeight: 1,
                    marginBottom: '12px',
                  }}
                >
                  {s.num}
                </div>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.65rem', fontWeight: 800, marginBottom: '10px' }}>
                  {s.title}
                </h3>
                <p style={{ fontSize: '1rem', color: '#3D2D1E', lineHeight: 1.55, margin: 0 }}>{s.desc}</p>
              </div>
            ))}
          </div>

          {/* Flavor-Specific Creative Uses */}
          <h3
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '2.2rem',
              fontWeight: 900,
              textAlign: 'center',
              marginBottom: '28px',
            }}
          >
            4 WAYS TO USE {product.shortName} EVERY DAY
          </h3>

          <div className="pdp-uses-grid">
            {product.everydayUses.map((use, i) => (
              <div
                key={i}
                className="brutalist-card"
                style={{
                  background: '#FFFFFF',
                  padding: '28px',
                  display: 'flex',
                  gap: '18px',
                  alignItems: 'flex-start',
                }}
              >
                <div
                  style={{
                    minWidth: '58px',
                    height: '58px',
                    background: softBg,
                    border: '3px solid #171717',
                    boxShadow: '4px 4px 0px #171717',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.8rem',
                  }}
                >
                  {use.icon}
                </div>
                <div>
                  <div
                    style={{
                      display: 'inline-block',
                      background: '#2D114D',
                      color: '#FFA107',
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      padding: '2px 8px',
                      marginBottom: '6px',
                      letterSpacing: '0.04em',
                    }}
                  >
                    {use.tag}
                  </div>
                  <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', fontWeight: 800, marginBottom: '6px' }}>
                    {use.title}
                  </h4>
                  <p style={{ fontSize: '0.96rem', color: '#3D2D1E', lineHeight: 1.55, margin: 0 }}>
                    {use.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. FULL PRODUCT INFO: NUTRITION FACTS & COMPLETE SPECIFICATIONS */}
      <section id="nutrition" className="section" style={{ background: 'var(--bg-color)', borderBottom: 'var(--border-thick)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '820px', margin: '0 auto 48px' }}>
            <h2 className="section-title" style={{ marginBottom: '10px' }}>
              FULL PRODUCT INFO &amp; SPECS
            </h2>
            <p style={{ fontSize: '1.1rem', fontWeight: 600, color: '#4A3A2C' }}>
              Verified label nutrition facts, full ingredients, and statutory FSSAI manufacturing records.
            </p>
          </div>

          <div className="pdp-nutrition-grid">
            {/* LEFT: SIGNATURE BRUTALIST NUTRITION FACTS PANEL */}
            <div
              style={{
                background: '#FFFFFF',
                border: '4px solid #171717',
                boxShadow: '12px 12px 0px #171717',
                padding: '32px',
                position: 'relative',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: '-22px',
                  right: '16px',
                  background: '#2D114D',
                  border: '3px solid #171717',
                  color: '#FFA107',
                  fontWeight: 900,
                  fontSize: '0.95rem',
                  padding: '6px 14px',
                  transform: 'rotate(4deg)',
                  boxShadow: '4px 4px 0px #171717',
                }}
              >
                100% LABEL ACCURATE
              </div>

              <h3 className="large-title" style={{ fontSize: '2.5rem', marginBottom: '12px' }}>
                Nutrition Facts
              </h3>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  borderBottom: '4px solid #171717',
                  paddingBottom: '10px',
                  marginBottom: '14px',
                  fontWeight: 800,
                  fontSize: '1.05rem',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}
              >
                <span>Serving Size: {product.servingSize}</span>
                <span>Servings: 30 Sachets</span>
              </div>

              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '4px solid #171717', fontFamily: 'var(--font-serif)', fontSize: '1.15rem' }}>
                    <th style={{ padding: '8px 0' }}>AMOUNT PER SERVING</th>
                    <th style={{ padding: '8px 0', textAlign: 'right' }}>VALUE</th>
                    <th style={{ padding: '8px 0', textAlign: 'right' }}>% DV*</th>
                  </tr>
                </thead>
                <tbody>
                  {product.nutrition.map((row, i) => (
                    <tr key={i} style={{ borderBottom: '2px solid #171717' }}>
                      <td style={{ padding: '10px 0', fontWeight: 700, fontSize: '0.98rem' }}>{row.label}</td>
                      <td style={{ padding: '10px 0', textAlign: 'right', fontWeight: 800, fontSize: '0.98rem' }}>
                        {row.value}
                      </td>
                      <td
                        style={{
                          padding: '10px 0',
                          textAlign: 'right',
                          fontWeight: 800,
                          fontSize: '0.98rem',
                          color: 'var(--accent-strawberry)',
                        }}
                      >
                        {row.dv || '**'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div
                style={{
                  marginTop: '16px',
                  borderTop: '6px solid #171717',
                  paddingTop: '14px',
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  lineHeight: 1.5,
                  color: '#171717',
                }}
              >
                <strong>Ingredients:</strong> {product.ingredients}
              </div>
            </div>

            {/* RIGHT: COMPLETE STATUTORY & TECHNICAL SPECS */}
            <div
              style={{
                background: '#FFF4DD',
                border: '4px solid #171717',
                boxShadow: '12px 12px 0px #171717',
                padding: '32px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                <Award size={26} color="#2D114D" />
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.9rem', fontWeight: 900, margin: 0 }}>
                  Product Specifications
                </h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {product.specs.map((spec, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '12px',
                      paddingBottom: '10px',
                      borderBottom: '2px dashed #171717',
                      fontSize: '0.92rem',
                    }}
                  >
                    <span style={{ fontWeight: 700, color: '#4A3A2C' }}>{spec.label}</span>
                    <span style={{ fontWeight: 800, color: '#171717', textAlign: 'right' }}>{spec.value}</span>
                  </div>
                ))}
              </div>

              <div
                style={{
                  marginTop: '18px',
                  background: '#2D114D',
                  color: '#FAF7F2',
                  padding: '14px 16px',
                  border: '3px solid #171717',
                  fontSize: '0.84rem',
                  lineHeight: 1.5,
                }}
              >
                <strong>Marketed By:</strong> SATU PHARMTECH LLP, 410/B Ratnaakar 9 Square, Vastrapur, Ahmedabad - 380015 (FSSAI: 10726994001050)
                <br />
                <strong>Manufactured By:</strong> LivsKraft Healthcare, Pavan Ind. Park, Bakrol, Gujarat - 382430 (FSSAI: 10721001000067)
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. REAL CUSTOMER FEEDBACK SECTION */}
      <section id="reviews" className="section" style={{ background: 'var(--bg-plum)', color: '#FAF7F2', borderBottom: 'var(--border-thick)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '820px', margin: '0 auto 48px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: '#FFFFFF',
                color: '#171717',
                border: '3px solid #171717',
                boxShadow: '4px 4px 0px #FFA107',
                padding: '6px 16px',
                fontWeight: 900,
                fontSize: '0.88rem',
                marginBottom: '16px',
              }}
            >
              <Sparkles size={16} color="#FF6A00" />
              <span>4.9 ★ AVERAGE FROM REAL DAILY USERS</span>
            </div>
            <h2 className="section-title" style={{ color: '#FAF7F2', marginBottom: '12px' }}>
              REAL CUSTOMER FEEDBACK
            </h2>
            <p style={{ fontSize: '1.1rem', color: '#EADCF8' }}>
              Verified buyers sharing how <strong>{product.shortName}</strong> changed their energy, digestion, and cravings.
            </p>
          </div>

          <div className="pdp-reviews-grid">
            {product.customerReviews.map((rev, idx) => (
              <div
                key={idx}
                className="brutalist-card"
                style={{
                  background: '#FAF7F2',
                  color: '#171717',
                  padding: '28px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
                    <span style={{ color: '#FF6A00', fontSize: '1.3rem', letterSpacing: '3px', fontWeight: 900 }}>
                      ★★★★★
                    </span>
                    <span
                      style={{
                        background: '#DCFCE7',
                        color: '#166534',
                        border: '2px solid #171717',
                        fontSize: '0.75rem',
                        fontWeight: 800,
                        padding: '2px 8px',
                      }}
                    >
                      ✓ VERIFIED BUYER • {rev.usage}
                    </span>
                  </div>

                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', fontWeight: 900, marginBottom: '10px' }}>
                    “{rev.title}”
                  </h3>

                  <p style={{ fontSize: '0.98rem', color: '#3D2D1E', lineHeight: 1.6, marginBottom: '18px' }}>
                    {rev.quote}
                  </p>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    paddingTop: '12px',
                    borderTop: '2px dashed #171717',
                  }}
                >
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      background: accentColor,
                      color: product.slug === 'plain' ? '#171717' : '#FFFFFF',
                      border: '2.5px solid #171717',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 900,
                      fontSize: '0.95rem',
                    }}
                  >
                    {rev.initials}
                  </div>
                  <div>
                    <div style={{ fontWeight: 900, fontSize: '0.95rem', color: '#171717' }}>{rev.name}</div>
                    <div style={{ fontSize: '0.8rem', color: '#4A3A2C', fontWeight: 600 }}>
                      {rev.city} • {rev.role}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. INTERACTIVE FAQ ACCORDION */}
      <section className="section" style={{ background: 'var(--bg-color)', borderBottom: 'var(--border-thick)' }}>
        <div className="container" style={{ maxWidth: '920px' }}>
          <h2 className="section-title" style={{ marginBottom: '36px' }}>
            COMMON QUESTIONS
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {product.faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  style={{
                    background: '#FFFFFF',
                    border: '4px solid #171717',
                    boxShadow: isOpen ? '6px 6px 0px #2D114D' : '4px 4px 0px #171717',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    style={{
                      width: '100%',
                      padding: '20px 24px',
                      background: isOpen ? '#FFF4DD' : '#FFFFFF',
                      border: 'none',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '16px',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', fontWeight: 800, color: '#171717' }}>
                      {faq.q}
                    </span>
                    <ChevronDown
                      size={22}
                      strokeWidth={3}
                      style={{
                        flexShrink: 0,
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s',
                      }}
                    />
                  </button>
                  {isOpen && (
                    <div
                      style={{
                        padding: '18px 24px 22px',
                        borderTop: '3px solid #171717',
                        fontSize: '1rem',
                        color: '#3D2D1E',
                        lineHeight: 1.6,
                      }}
                    >
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. SIGNATURE GUARANTEE SECTION */}
      <section className="guarantee-section">
        <div className="container guarantee-container">
          <div className="guarantee-text-col">
            <h3 className="guarantee-eyebrow">Guaranteed</h3>
            <h2 className="massive-title">
              100% Satisfied.<br />
              Or Your Money<br />
              Back.
            </h2>
            <p className="guarantee-desc">
              Try <strong>{product.name}</strong> for 30 days. If it doesn’t transform your daily digestive comfort and keep you feeling lighter and fuller, we’ll refund your purchase — 100% hassle-free.
            </p>
            <button
              type="button"
              onClick={() => handleAddToCart(quantity)}
              className="btn btn-strawberry btn-huge"
              style={{ display: 'inline-block' }}
            >
              Add To Bag — ₹{displayTotal}
            </button>
          </div>

          <div className="guarantee-mascot-col">
            <img
              src="/guarantee_portrait.webp"
              alt="Smiling Fibervita customer holding a glass of citrus prebiotic fibre drink"
              loading="lazy"
              decoding="async"
              className="guarantee-mascot-img"
            />
          </div>
        </div>
      </section>

      {/* 10. SIGNATURE MASSIVE FOOTER */}
      <footer className="massive-footer">
        <div className="footer-social-section">
          <div className="footer-social-label">
            <span>Join Our Community</span>
            <span className="footer-social-handle">@fibervita.in</span>
          </div>
          <div className="footer-social-icons">
            <a
              href="https://www.instagram.com/fibervita.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="social-icon-btn"
            >
              <span>Instagram</span>
            </a>
            <a
              href="https://www.facebook.com/profile.php?id=61596710548863"
              target="_blank"
              rel="noopener noreferrer"
              className="social-icon-btn"
            >
              <span>Facebook</span>
            </a>
            <a
              href="https://www.youtube.com/@fibervitaofficial"
              target="_blank"
              rel="noopener noreferrer"
              className="social-icon-btn"
            >
              <span>YouTube</span>
            </a>
          </div>
        </div>

        <FooterGuidesNav />

        <div className="footer-top-row">
          <div className="footer-line-1">
            <span className="footer-nowrap">© 2026 fibervita.in. All Rights Reserved.</span>
            <span className="footer-divider">•</span>
            <span className="footer-nowrap">
              Developed by <strong>Abuzz Sellers</strong>
            </span>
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

      {/* Floating WhatsApp Button */}
      <a
        href={`https://wa.me/919909025015?text=Hello%20FIBERVITA%20Team%2C%20I%20would%20like%20to%20order%20${encodeURIComponent(
          product.name
        )}.`}
        target="_blank"
        rel="noopener noreferrer"
        className="floating-whatsapp-btn"
        aria-label="Chat with FIBERVITA on WhatsApp"
      >
        <span className="floating-whatsapp-tooltip">Chat on WhatsApp</span>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true">
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
        </svg>
      </a>

      {/* Sticky Mobile Add to Bag Bar */}
      <div
        className="sticky-mobile-cart"
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          background: '#FAF7F2',
          borderTop: '4px solid #171717',
          padding: '10px 14px',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          zIndex: 900,
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#4A3A2C', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {product.shortName}
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
            <span style={{ fontSize: '1.15rem', fontWeight: 900, color: '#2D114D' }}>₹{displayTotal}</span>
            {displaySavings > 0 && (
              <span style={{ fontSize: '0.76rem', textDecoration: 'line-through', color: '#78716C', fontWeight: 700 }}>
                ₹{displayMrp}
              </span>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => handleAddToCart(quantity)}
          className={`btn ${btnClass}`}
          style={{ padding: '10px 16px', fontSize: '0.86rem', whiteSpace: 'nowrap', flexShrink: 0 }}
        >
          ADD TO BAG • ₹{displayTotal}
        </button>
      </div>
    </div>
  );
}
