'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { load as loadCashfree } from '@cashfreepayments/cashfree-js';
import { X, Truck, ShieldCheck, Trash2, Tag, RefreshCw, Sparkles, Plus, Check, User, ChevronDown, ChevronUp } from 'lucide-react';
import {
  SUBSCRIPTIONS_ENABLED,
  useCart,
  getSubscribedUnitPrice,
} from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import PincodeChecker from './PincodeChecker';
import { getMetaSku, trackMetaEvent, trackMetaPurchase } from '../../lib/meta';
import { getStoredAttribution } from '../../lib/attribution';

export default function CartDrawer() {
  const {
    cart,
    catalogProducts,
    promoOffers,
    isCartOpen,
    setIsCartOpen,
    addToCart,
    updateQuantity,
    setItemSubscription,
    removeFromCart,
    clearCart,
    totalItems,
    mrpSubtotal,
    subscriptionDiscount,
    activeOffer,
    offerDiscount,
    applyOfferCode,
    removeOfferCode,
    finalTotal,
    totalSavings,
    hasSubscription,
  } = useCart();

  const { user, addresses, defaultAddress, refreshSession } = useAuth();

  const [checkoutStep, setCheckoutStep] = useState(false);
  const [occFallbackRequired, setOccFallbackRequired] = useState(false);
  const [editingQuickPhone, setEditingQuickPhone] = useState(false);
  const [showOffers, setShowOffers] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', address: '' });
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [placedSummary, setPlacedSummary] = useState({
    total: 0,
    savings: 0,
    subscribed: false,
    isCod: false,
    orderId: '',
    customerName: '',
    shippingAddress: '',
  });
  const [couponInput, setCouponInput] = useState('');
  const [offerFeedback, setOfferFeedback] = useState(null);

  const normalizeLocalPhone = (raw) => {
    const digits = String(raw || '').replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
    if (digits.length > 10) return digits.slice(-10);
    return digits;
  };

  useEffect(() => {
    if (!isCartOpen) return;
    setCheckoutError('');
    setFormData((prev) => ({
      ...prev,
      name: prev.name || defaultAddress?.name || user?.name || '',
      email: prev.email || user?.email || '',
      phone:
        prev.phone ||
        normalizeLocalPhone(defaultAddress?.phone || user?.phone || ''),
      address: prev.address || defaultAddress?.address || '',
    }));
  }, [isCartOpen, checkoutStep, user, defaultAddress]);

  if (!isCartOpen) return null;

  const activePhoneDigits = normalizeLocalPhone(formData.phone);
  const savedPhoneDigits = normalizeLocalPhone(defaultAddress?.phone || user?.phone || '');

  const launchCashfreeCheckout = async ({ shippingPayload, forceStandardPg = false }) => {
    setCheckoutError('');
    const phoneDigits = normalizeLocalPhone(shippingPayload?.phone);
    if (!/^\d{10}$/.test(phoneDigits)) {
      setCheckoutError('Enter a valid 10-digit mobile number for Cashfree 1-Click OTP & delivery updates.');
      return;
    }

    setCheckoutLoading(true);
    try {
      const res = await fetch('/api/cashfree/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart,
          offerCode: activeOffer?.code || '',
          shippingDetails: { ...shippingPayload, phone: phoneDigits },
          forceStandardPg,
          attribution: getStoredAttribution(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        if (data?.occNotEnabled && !forceStandardPg) {
          setOccFallbackRequired(true);
          setCheckoutStep(true);
        }
        setCheckoutError(data.error || 'Could not initialize Cashfree checkout.');
        return;
      }

      const cashfree = await loadCashfree({
        mode: data.cashfreeMode === 'sandbox' ? 'sandbox' : 'production',
      });

      const checkoutContents = cart.map((item) => ({
        id: getMetaSku(item.slug || item.id),
        quantity: Math.max(1, Number(item.quantity) || 1),
        item_price: Number(item.price || 820),
      }));
      trackMetaEvent('InitiateCheckout', {
        content_type: 'product',
        content_ids: checkoutContents.map((c) => c.id),
        contents: checkoutContents,
        num_items: checkoutContents.reduce((sum, c) => sum + c.quantity, 0),
        currency: 'INR',
        value: Number(finalTotal || 0),
      });

      if (data.mode === 'subscription') {
        const subResult = await cashfree.subscriptionsCheckout({
          subsSessionId: data.subscriptionSessionId,
          redirectTarget: '_self',
        });
        if (subResult?.error) {
          setCheckoutError(subResult.error.message || 'AutoPay mandate authorization failed.');
        }
        return;
      }

      const pgResult = await cashfree.checkout({
        paymentSessionId: data.paymentSessionId,
        redirectTarget: '_modal',
      });

      if (pgResult?.error) {
        setCheckoutError(pgResult.error.message || 'Checkout cancelled or failed. Please try again.');
        return;
      }

      const verifyRes = await fetch('/api/cashfree/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: data.orderId }),
      });
      const verifyJson = await verifyRes.json();

      if (!verifyRes.ok || !verifyJson.verified) {
        setCheckoutError(
          verifyJson.error || `Order status is ${verifyJson.orderStatus || 'PENDING'}. Please retry if not completed.`
        );
        return;
      }

      await refreshSession();
      trackMetaPurchase({
        orderId: data.orderId,
        total: verifyJson.finalTotal || finalTotal,
        items: verifyJson.items?.length ? verifyJson.items : cart,
      });
      setPlacedSummary({
        total: verifyJson.finalTotal || finalTotal,
        savings: totalSavings,
        subscribed: hasSubscription,
        isCod: Boolean(verifyJson.isCod),
        orderId: data.orderId,
        customerName: verifyJson.shippingDetails?.name || shippingPayload?.name || 'Friend',
        shippingAddress: verifyJson.shippingDetails?.address || shippingPayload?.address || '',
      });
      setOccFallbackRequired(false);
      setOrderPlaced(true);
      clearCart();
    } catch (err) {
      setCheckoutError(err?.message || 'Unable to process Cashfree checkout right now.');
    } finally {
      setCheckoutLoading(false);
    }
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    await launchCashfreeCheckout({
      shippingPayload: formData,
      forceStandardPg: !hasSubscription && occFallbackRequired,
    });
  };

  const handleApplyCode = (code) => {
    const res = applyOfferCode(code);
    setOfferFeedback(res);
    if (res.ok) setCouponInput('');
  };

  // Suggest flavors not yet in cart first; if all 3 flavors are in cart, suggest topping up favorites
  const cartIds = new Set(cart.map((item) => item.id));
  const missingFlavors = catalogProducts.filter((p) => !cartIds.has(p.id));
  const suggestedProducts = missingFlavors.length > 0 ? missingFlavors : catalogProducts.slice(0, 2);

  const shippingBannerText =
    totalItems === 0
      ? SUBSCRIPTIONS_ENABLED
        ? 'Free Express Shipping • Save 15% with Monthly'
        : 'Free Express Shipping · Instant ₹100–₹300 OFF auto-applied in bag'
      : activeOffer
        ? totalItems === 1
          ? `✓ ${activeOffer.code} (-₹${offerDiscount}) applied · Add 1 box for ₹150 OFF`
          : totalItems === 2
            ? `✓ ${activeOffer.code} (-₹${offerDiscount}) applied · Add 1 box for ₹300 OFF`
            : `✓ ${activeOffer.code} (-₹${offerDiscount}) + Free Express Shipping applied!`
        : totalItems === 1
          ? 'Free Shipping unlocked · Code FIRST100 gives ₹100 OFF'
          : totalItems === 2
            ? 'Free Shipping unlocked · Code DUO150 gives ₹150 OFF'
            : 'Free Shipping unlocked · Code GUT300 gives ₹300 OFF';

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', justifyContent: 'flex-end' }}>
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(30, 10, 52, 0.7)',
          backdropFilter: 'blur(4px)',
        }}
      />

      {/* Slide-over Neo-Brutalist Panel */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '460px',
          height: '100%',
          background: '#FAF7F2',
          borderLeft: '4px solid #171717',
          boxShadow: '-10px 0 0 rgba(23, 23, 23, 0.25)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 10000,
          fontFamily: 'var(--font-sans)',
        }}
      >
        {/* Drawer Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '13px 18px',
            borderBottom: '3px solid #171717',
            background: '#2D114D',
            color: '#FAF7F2',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 900, letterSpacing: '0.01em' }}>
              YOUR BAG
            </span>
            <span
              style={{
                fontSize: '0.8rem',
                fontWeight: 900,
                background: '#FFA107',
                color: '#171717',
                border: '2px solid #171717',
                padding: '1px 9px',
              }}
            >
              {totalItems}
            </span>
          </div>

          <button
            onClick={() => setIsCartOpen(false)}
            aria-label="Close cart"
            style={{
              background: '#FAF7F2',
              border: '2.5px solid #171717',
              boxShadow: '2px 2px 0px #171717',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#171717',
            }}
          >
            <X size={18} strokeWidth={3} />
          </button>
        </div>

        {/* Shipping & Bundle Progress Banner */}
        <div
          style={{
            background: '#FFF6E6',
            borderBottom: '1.5px solid #E5D9C3',
            padding: '8px 18px',
            fontSize: '0.76rem',
            color: '#4A3A2C',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <Truck size={15} strokeWidth={2.5} color="#FF6A00" style={{ flexShrink: 0 }} />
          <span>{shippingBannerText}</span>
        </div>

        {/* Scrollable Cart Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '14px 18px' }}>
          {orderPlaced ? (
            <div
              style={{
                textAlign: 'center',
                padding: '32px 20px',
                background: '#FFFFFF',
                border: '4px solid #171717',
                boxShadow: '6px 6px 0px #171717',
              }}
            >
              <div style={{ fontSize: '3rem', marginBottom: '10px' }}>🎉</div>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.7rem', color: '#2D114D', fontWeight: 900, marginBottom: '8px' }}>
                {placedSummary.isCod ? 'COD Order Confirmed!' : 'Order Confirmed!'}
              </h3>
              <p style={{ color: '#4A3A2C', fontSize: '0.94rem', lineHeight: 1.55, marginBottom: '14px' }}>
                Thank you for choosing Fibervita, <strong>{placedSummary.customerName || formData.name || 'Friend'}</strong>! Order total: <strong>₹{placedSummary.total}</strong>
                {placedSummary.isCod ? ' (Cash on Delivery)' : ''}
                {placedSummary.savings > 0 && (
                  <> (you saved <strong>₹{placedSummary.savings}</strong>!)</>
                )}
              </p>
              {placedSummary.shippingAddress && (
                <div
                  style={{
                    background: '#FAF7F2',
                    border: '2px solid #171717',
                    padding: '8px 10px',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    color: '#4A3A2C',
                    marginBottom: '10px',
                    textAlign: 'left',
                  }}
                >
                  📦 Deliver to: <strong style={{ color: '#171717' }}>{placedSummary.shippingAddress}</strong>
                </div>
              )}
              {placedSummary.orderId && (
                <div style={{ fontSize: '0.82rem', fontWeight: 900, color: '#2D114D', marginBottom: '8px' }}>
                  Order ID: #{placedSummary.orderId}
                </div>
              )}
              {placedSummary.subscribed && (
                <div
                  style={{
                    background: '#FFF4DD',
                    border: '2px solid #171717',
                    padding: '10px 12px',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    color: '#2D114D',
                    marginBottom: '16px',
                  }}
                >
                  🔄 Monthly Auto-Delivery Active (15% OFF). Pause, skip, or swap flavors anytime in your Account Portal!
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <Link
                  href="/login"
                  onClick={() => {
                    setOrderPlaced(false);
                    setCheckoutStep(false);
                    setIsCartOpen(false);
                  }}
                  className="btn btn-yellow"
                  style={{ width: '100%' }}
                >
                  VIEW ORDER &amp; MANAGE PLANS →
                </Link>
                <button
                  onClick={() => {
                    setOrderPlaced(false);
                    setCheckoutStep(false);
                    setIsCartOpen(false);
                  }}
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                >
                  CONTINUE SHOPPING
                </button>
              </div>
            </div>
          ) : cart.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 10px' }}>
              <div style={{ fontSize: '3.2rem', marginBottom: '12px' }}>📦</div>
              <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.55rem', color: '#171717', fontWeight: 800, marginBottom: '8px' }}>
                Your bag is empty
              </h4>
              <p style={{ color: '#4A3A2C', fontSize: '0.92rem', marginBottom: '20px' }}>
                {SUBSCRIPTIONS_ENABLED ? (
                  <>
                    Subscribe Monthly &amp; save <strong>15% OFF (₹697/box)</strong> on every delivery:
                  </>
                ) : (
                  <>Pick your daily Fibervita flavour to get started:</>
                )}
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {catalogProducts.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      background: '#FFFFFF',
                      border: '2px solid #171717',
                      padding: '10px',
                      textAlign: 'left',
                    }}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      style={{ width: '54px', height: '54px', objectFit: 'cover', border: '1.5px solid #171717' }}
                    />
                    <div style={{ flex: 1 }}>
                      <Link
                        href={`/${item.slug}`}
                        onClick={() => setIsCartOpen(false)}
                        style={{ fontWeight: 800, fontSize: '0.92rem', color: '#171717', textDecoration: 'none', display: 'block' }}
                      >
                        {item.shortTitle}
                      </Link>
                      <div style={{ fontSize: '0.75rem', color: '#4A3A2C', fontWeight: 600 }}>
                        {item.benefitTag}
                      </div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 900, color: '#2D114D', marginTop: '2px' }}>
                        {SUBSCRIPTIONS_ENABLED ? (
                          <>
                            ₹697/mo <span style={{ textDecoration: 'line-through', color: '#78716C', fontWeight: 600 }}>₹{item.price}</span>
                          </>
                        ) : (
                          <>₹{item.price} · 30 Sachets</>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => addToCart({ ...item, isSubscription: SUBSCRIPTIONS_ENABLED }, 1)}
                      style={{
                        background: item.accentColor,
                        color: item.id === 'plain' ? '#171717' : '#FFFFFF',
                        border: '2px solid #171717',
                        padding: '8px 11px',
                        fontWeight: 900,
                        fontSize: '0.75rem',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {SUBSCRIPTIONS_ENABLED ? '+ SUB 15%' : '+ ADD'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : checkoutStep ? (
            <form onSubmit={handleCheckoutSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontFamily: 'var(--font-serif)', fontWeight: 900, color: '#171717', fontSize: '1.25rem' }}>
                  Delivery Details
                </span>
                <button
                  type="button"
                  onClick={() => setCheckoutStep(false)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#2D114D',
                    fontSize: '0.88rem',
                    fontWeight: 800,
                    cursor: 'pointer',
                    textDecoration: 'underline',
                  }}
                >
                  ← Back to Bag
                </button>
              </div>

              {!user ? (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    background: '#FAF7F2',
                    border: '2.5px solid #171717',
                    padding: '9px 11px',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#171717' }}>
                    <User size={14} color="#2D114D" /> Have a Fibervita account?
                  </span>
                  <Link
                    href="/login"
                    onClick={() => setIsCartOpen(false)}
                    style={{ color: '#FF0055', fontWeight: 900, textDecoration: 'underline', whiteSpace: 'nowrap' }}
                  >
                    Sign in →
                  </Link>
                </div>
              ) : (
                addresses.length > 0 && (
                  <div
                    style={{
                      background: '#ECFDF5',
                      border: '2px solid #059669',
                      padding: '8px 11px',
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      color: '#065F46',
                    }}
                  >
                    <div>✓ Signed in as <strong>{user.name}</strong> • Pick saved address:</div>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '6px' }}>
                      {addresses.slice(0, 3).map((addr) => (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              name: addr.name || prev.name,
                              phone: addr.phone?.replace(/^\+91\s*/, '') || prev.phone,
                              address: addr.address,
                            }))
                          }
                          style={{
                            background: '#FFFFFF',
                            border: '2px solid #171717',
                            padding: '3px 8px',
                            fontSize: '0.7rem',
                            fontWeight: 800,
                            cursor: 'pointer',
                            color: '#171717',
                          }}
                        >
                          {addr.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )
              )}

              {hasSubscription && (
                <div
                  style={{
                    background: '#FFF4DD',
                    border: '2.5px solid #171717',
                    padding: '10px 12px',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    color: '#2D114D',
                  }}
                >
                  🔄 <strong>Monthly Subscribe Active:</strong> 15% OFF locked in every 30 days. Zero lock-in, cancel anytime.
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 800, color: '#171717', marginBottom: '5px' }}>
                  FULL NAME *
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Rahul Patel"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '11px 12px',
                    border: '3px solid #171717',
                    background: '#FFFFFF',
                    fontSize: '0.95rem',
                    fontWeight: 600,
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 800, color: '#171717', marginBottom: '5px' }}>
                  EMAIL ADDRESS (FOR RECEIPTS) *
                </label>
                <input
                  required
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '11px 12px',
                    border: '3px solid #171717',
                    background: '#FFFFFF',
                    fontSize: '0.95rem',
                    fontWeight: 600,
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 800, color: '#171717', marginBottom: '5px' }}>
                  MOBILE NUMBER (FOR TRACKING) *
                </label>
                <input
                  required
                  type="tel"
                  placeholder="10-digit WhatsApp / Mobile No."
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '11px 12px',
                    border: '3px solid #171717',
                    background: '#FFFFFF',
                    fontSize: '0.95rem',
                    fontWeight: 600,
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 800, color: '#171717', marginBottom: '5px' }}>
                  COMPLETE ADDRESS & PINCODE *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="House/Flat No., Landmark, City, State - Pincode"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '11px 12px',
                    border: '3px solid #171717',
                    background: '#FFFFFF',
                    fontSize: '0.95rem',
                    fontWeight: 600,
                    resize: 'vertical',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 800, color: '#171717', marginBottom: '6px' }}>
                  ONLINE PAYMENT GATEWAY
                </label>
                <div
                  style={{
                    padding: '12px 14px',
                    border: '3px solid #171717',
                    boxShadow: '4px 4px 0px #2D114D',
                    background: '#FFF4DD',
                  }}
                >
                  <div style={{ fontSize: '0.9rem', fontWeight: 900, color: '#171717' }}>
                    {hasSubscription
                      ? '⚡ Cashfree AutoPay e-Mandate (UPI AutoPay / Cards / e-NACH)'
                      : '⚡ Cashfree Secure Checkout (UPI / Cards / NetBanking)'}
                  </div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#4A3A2C', marginTop: '4px' }}>
                    {hasSubscription
                      ? 'Authorizes Box #1 today & locks in 15% OFF monthly refills.'
                      : '100% encrypted prepaid checkout • Instant order confirmation.'}
                  </div>
                </div>
              </div>

              {checkoutError && (
                <div
                  style={{
                    background: '#FEE2E2',
                    border: '2.5px solid #171717',
                    color: '#991B1B',
                    padding: '10px 12px',
                    fontSize: '0.82rem',
                    fontWeight: 800,
                  }}
                >
                  {checkoutError}
                </div>
              )}

              <button
                type="submit"
                disabled={checkoutLoading}
                className="btn btn-strawberry"
                style={{
                  marginTop: '8px',
                  width: '100%',
                  opacity: checkoutLoading ? 0.75 : 1,
                  cursor: checkoutLoading ? 'wait' : 'pointer',
                }}
              >
                {checkoutLoading
                  ? 'CONNECTING TO CASHFREE...'
                  : hasSubscription
                    ? `AUTHORIZE & PAY • ₹${finalTotal}`
                    : `PAY ONLINE WITH CASHFREE • ₹${finalTotal}`}
              </button>
            </form>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* 1. Cart Items + Clean Segmented Purchase Mode Toggle */}
              {cart.map((item) => {
                const subUnit = getSubscribedUnitPrice(item.price);
                const activeUnit = item.isSubscription ? subUnit : item.price;
                const mrpLine = item.price * item.quantity;
                const activeLine = activeUnit * item.quantity;

                return (
                  <div
                    key={item.id}
                    style={{
                      padding: '12px',
                      border: '2px solid #171717',
                      background: '#FFFFFF',
                    }}
                  >
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <img
                        src={item.image}
                        alt={item.name}
                        style={{
                          width: '60px',
                          height: '60px',
                          objectFit: 'cover',
                          border: '1.5px solid #171717',
                          background: '#FFF4DD',
                          flexShrink: 0,
                        }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '6px' }}>
                          <h4 style={{ fontFamily: 'var(--font-serif)', margin: 0, fontSize: '0.96rem', fontWeight: 800, color: '#171717' }}>
                            {item.name}
                          </h4>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#78716C',
                              cursor: 'pointer',
                              padding: '2px',
                            }}
                            title="Remove item"
                            aria-label={`Remove ${item.name}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>

                        <div style={{ fontSize: '0.74rem', color: '#6B5B4E', fontWeight: 600, margin: '1px 0 8px 0' }}>
                          {item.sachets || '30 Sachets'}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              border: '1.5px solid #171717',
                              background: '#FAF7F2',
                              height: '26px',
                            }}
                          >
                            <button
                              onClick={() => updateQuantity(item.id, -1)}
                              aria-label="Decrease item quantity"
                              style={{
                                background: 'none',
                                border: 'none',
                                width: '24px',
                                height: '100%',
                                cursor: 'pointer',
                                fontWeight: 800,
                                color: '#171717',
                              }}
                            >
                              -
                            </button>
                            <span style={{ padding: '0 8px', fontSize: '0.84rem', fontWeight: 800, color: '#171717' }}>
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, 1)}
                              aria-label="Increase item quantity"
                              style={{
                                background: 'none',
                                border: 'none',
                                width: '24px',
                                height: '100%',
                                cursor: 'pointer',
                                fontWeight: 800,
                                color: '#171717',
                              }}
                            >
                              +
                            </button>
                          </div>

                          <div style={{ textAlign: 'right' }}>
                            {item.isSubscription && (
                              <span style={{ fontSize: '0.76rem', textDecoration: 'line-through', color: '#78716C', marginRight: '6px', fontWeight: 600 }}>
                                ₹{mrpLine}
                              </span>
                            )}
                            <span style={{ fontSize: '1rem', fontWeight: 900, color: '#2D114D' }}>
                              ₹{activeLine}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Clean Segmented Toggle: One-Time vs Monthly Subscribe (when active) */}
                    {SUBSCRIPTIONS_ENABLED && (
                      <>
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '4px',
                            marginTop: '10px',
                            padding: '3px',
                            background: '#FAF7F2',
                            border: '1.5px solid #E2D9CC',
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => setItemSubscription(item.id, false)}
                            style={{
                              padding: '6px 8px',
                              border: !item.isSubscription ? '1.5px solid #171717' : '1.5px solid transparent',
                              background: !item.isSubscription ? '#FFFFFF' : 'transparent',
                              fontWeight: !item.isSubscription ? 800 : 600,
                              fontSize: '0.73rem',
                              color: !item.isSubscription ? '#171717' : '#6B5B4E',
                              cursor: 'pointer',
                              textAlign: 'center',
                            }}
                          >
                            One-Time · ₹{item.price}
                          </button>

                          <button
                            type="button"
                            onClick={() => setItemSubscription(item.id, true)}
                            style={{
                              padding: '6px 8px',
                              border: item.isSubscription ? '1.5px solid #2D114D' : '1.5px solid transparent',
                              background: item.isSubscription ? '#2D114D' : 'transparent',
                              fontWeight: item.isSubscription ? 800 : 700,
                              fontSize: '0.73rem',
                              color: item.isSubscription ? '#FFA107' : '#2D114D',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '4px',
                            }}
                          >
                            <RefreshCw size={11} />
                            <span>Subscribe · ₹{subUnit} (-15%)</span>
                          </button>
                        </div>
                        {item.isSubscription && (
                          <div style={{ fontSize: '0.7rem', color: '#059669', fontWeight: 700, marginTop: '6px', textAlign: 'center' }}>
                            ✓ Auto-refills every 30 days · Saving ₹{(item.price - subUnit) * item.quantity}/mo · Cancel anytime
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              })}

              {/* 2. Collapsible Offers & Promo Codes */}
              <div
                style={{
                  background: '#FFFFFF',
                  border: '1.5px solid #171717',
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowOffers((prev) => !prev)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    padding: '10px 12px',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                    <Tag size={15} color="#FF0055" strokeWidth={2.5} style={{ flexShrink: 0 }} />
                    <span style={{ fontWeight: 800, fontSize: '0.8rem', color: '#171717' }}>
                      Offers &amp; Promo Codes
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                    {activeOffer ? (
                      <span
                        style={{
                          fontSize: '0.68rem',
                          fontWeight: 900,
                          color: '#065F46',
                          background: '#ECFDF5',
                          border: '1px solid #059669',
                          padding: '2px 7px',
                        }}
                      >
                        {activeOffer.code} (-₹{offerDiscount})
                      </span>
                    ) : (
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#2D114D' }}>
                        {promoOffers.length} available
                      </span>
                    )}
                    {showOffers ? <ChevronUp size={16} color="#171717" /> : <ChevronDown size={16} color="#171717" />}
                  </div>
                </button>

                {showOffers && (
                  <div style={{ padding: '0 12px 12px', borderTop: '1px solid #EFECE6', paddingTop: '10px' }}>
                    {/* Coupon Code Entry */}
                    <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
                      <input
                        type="text"
                        placeholder="Enter code (e.g. FIRST100)"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        style={{
                          flex: 1,
                          padding: '7px 10px',
                          border: '1.5px solid #171717',
                          background: '#FAF7F2',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyCode(couponInput)}
                        style={{
                          background: '#171717',
                          color: '#FFA107',
                          border: '1.5px solid #171717',
                          padding: '0 14px',
                          fontWeight: 800,
                          fontSize: '0.75rem',
                          cursor: 'pointer',
                        }}
                      >
                        APPLY
                      </button>
                    </div>

                    {offerFeedback && (
                      <div
                        style={{
                          fontSize: '0.73rem',
                          fontWeight: 700,
                          color: offerFeedback.ok ? '#059669' : '#DC2626',
                          marginBottom: '8px',
                        }}
                      >
                        {offerFeedback.message}
                      </div>
                    )}

                    {/* Selectable Offer Cards */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {promoOffers.map((offer) => {
                        const isApplied = activeOffer?.code === offer.code;
                        const isUnlocked = totalItems >= offer.minQty;
                        const needCount = offer.minQty - totalItems;

                        return (
                          <div
                            key={offer.code}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '8px',
                              padding: '8px 10px',
                              background: isApplied ? '#FFF4DD' : '#FAF7F2',
                              border: isApplied ? '1.5px solid #2D114D' : '1px dashed #C7BDB0',
                            }}
                          >
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span
                                  style={{
                                    background: '#2D114D',
                                    color: '#FFA107',
                                    fontSize: '0.65rem',
                                    fontWeight: 900,
                                    padding: '2px 6px',
                                  }}
                                >
                                  {offer.code}
                                </span>
                                <span style={{ fontWeight: 800, fontSize: '0.78rem', color: '#171717' }}>
                                  {offer.title}
                                </span>
                              </div>
                              <div style={{ fontSize: '0.7rem', color: '#5A493A', fontWeight: 600, marginTop: '2px' }}>
                                {offer.desc}
                              </div>
                            </div>

                            {isApplied ? (
                              <button
                                type="button"
                                onClick={() => {
                                  removeOfferCode();
                                  setOfferFeedback(null);
                                }}
                                style={{
                                  background: '#059669',
                                  color: '#FFFFFF',
                                  border: '1.5px solid #171717',
                                  padding: '4px 8px',
                                  fontWeight: 800,
                                  fontSize: '0.67rem',
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '3px',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                <Check size={11} strokeWidth={3} /> APPLIED
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleApplyCode(offer.code)}
                                style={{
                                  background: isUnlocked ? '#FF0055' : '#EFECE6',
                                  color: isUnlocked ? '#FFFFFF' : '#4A3A2C',
                                  border: '1.5px solid #171717',
                                  padding: '4px 9px',
                                  fontWeight: 800,
                                  fontSize: '0.67rem',
                                  cursor: 'pointer',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {isUnlocked ? 'APPLY' : `+${needCount} BOX`}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Flavor Suggestions ("Complete Your Ritual") */}
              <div style={{ paddingTop: '2px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                  <Sparkles size={14} color="#FF6A00" strokeWidth={2.5} />
                  <span style={{ fontWeight: 800, fontSize: '0.76rem', color: '#4A3A2C', letterSpacing: '0.04em' }}>
                    {missingFlavors.length > 0 ? 'PAIR WITH ANOTHER FLAVOUR' : 'ADD ANOTHER BOX'}
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {suggestedProducts.map((sug) => (
                    <div
                      key={sug.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '8px 10px',
                        background: '#FFFFFF',
                        border: '1.5px solid #DFD7CA',
                      }}
                    >
                      <img
                        src={sug.image}
                        alt={sug.name}
                        style={{ width: '42px', height: '42px', objectFit: 'cover', border: '1px solid #171717', flexShrink: 0 }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 800, fontSize: '0.82rem', color: '#171717' }}>
                          {sug.shortTitle}
                        </div>
                        <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#2D114D' }}>
                          ₹{SUBSCRIPTIONS_ENABLED && hasSubscription ? getSubscribedUnitPrice(sug.price) : sug.price}
                          <span style={{ fontSize: '0.68rem', color: '#6B5B4E', fontWeight: 600 }}>
                            {' · '}{sug.benefitTag}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => addToCart({ ...sug, isSubscription: SUBSCRIPTIONS_ENABLED && hasSubscription }, 1)}
                        style={{
                          background: '#FAF7F2',
                          color: '#171717',
                          border: '1.5px solid #171717',
                          padding: '5px 10px',
                          fontWeight: 800,
                          fontSize: '0.72rem',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <Plus size={12} strokeWidth={3} /> ADD
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer Summary */}
        {!orderPlaced && cart.length > 0 && !checkoutStep && (
          <div
            style={{
              padding: '12px 18px 14px',
              borderTop: '3px solid #171717',
              background: '#FFFFFF',
            }}
          >
            {totalSavings > 0 ? (
              <div style={{ marginBottom: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 600, color: '#6B5B4E', marginBottom: '3px' }}>
                  <span>MRP ({totalItems} box{totalItems > 1 ? 'es' : ''})</span>
                  <span>₹{mrpSubtotal}</span>
                </div>
                {subscriptionDiscount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 700, color: '#059669', marginBottom: '3px' }}>
                    <span>Subscribe 15% OFF</span>
                    <span>-₹{subscriptionDiscount}</span>
                  </div>
                )}
                {offerDiscount > 0 && activeOffer && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 700, color: '#FF0055', marginBottom: '3px' }}>
                    <span>Offer ({activeOffer.code})</span>
                    <span>-₹{offerDiscount}</span>
                  </div>
                )}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    fontSize: '1.12rem',
                    fontWeight: 900,
                    color: '#2D114D',
                    borderTop: '1.5px dashed #D6D0C4',
                    paddingTop: '6px',
                    marginTop: '4px',
                  }}
                >
                  <span>
                    Total{' '}
                    <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#059669' }}>
                      (Saving ₹{totalSavings} · Free Shipping)
                    </span>
                  </span>
                  <span>
                    ₹{finalTotal}
                    {hasSubscription && <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#4A3A2C' }}>/mo</span>}
                  </span>
                </div>
              </div>
            ) : (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  marginBottom: '10px',
                }}
              >
                <div>
                  <span style={{ fontSize: '1.08rem', fontWeight: 900, color: '#2D114D' }}>
                    Total
                  </span>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#059669', marginLeft: '8px' }}>
                    FREE Express Shipping
                  </span>
                </div>
                <span style={{ fontSize: '1.16rem', fontWeight: 900, color: '#2D114D' }}>
                  ₹{finalTotal}
                </span>
              </div>
            )}

            {!hasSubscription && (
              <PincodeChecker qty={totalItems} compact />
            )}

            {!hasSubscription && (
              <div style={{ marginBottom: '10px' }}>
                {savedPhoneDigits && !editingQuickPhone && activePhoneDigits === savedPhoneDigits ? (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      background: '#ECFDF5',
                      border: '1.5px solid #059669',
                      padding: '6px 10px',
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      color: '#065F46',
                    }}
                  >
                    <span>⚡ 1-Click OTP prefill for +91 {savedPhoneDigits}</span>
                    <button
                      type="button"
                      onClick={() => setEditingQuickPhone(true)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#2D114D',
                        fontWeight: 800,
                        fontSize: '0.72rem',
                        cursor: 'pointer',
                        textDecoration: 'underline',
                      }}
                    >
                      Change
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', border: '2px solid #171717', background: '#FAF7F2' }}>
                    <span
                      style={{
                        padding: '8px 10px',
                        background: '#FFF4DD',
                        borderRight: '2px solid #171717',
                        fontWeight: 900,
                        fontSize: '0.82rem',
                        color: '#2D114D',
                      }}
                    >
                      +91
                    </span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      aria-label="Mobile number for 1-click checkout"
                      placeholder="Mobile No. for 1-Click Checkout *"
                      value={formData.phone}
                      onChange={(e) => {
                        setCheckoutError('');
                        setFormData((prev) => ({
                          ...prev,
                          phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                        }));
                      }}
                      style={{
                        flex: 1,
                        padding: '8px 10px',
                        border: 'none',
                        outline: 'none',
                        background: 'transparent',
                        fontSize: '0.86rem',
                        fontWeight: 700,
                        color: '#171717',
                      }}
                    />
                  </div>
                )}
              </div>
            )}

            {checkoutError && !checkoutStep && (
              <div
                style={{
                  background: '#FEE2E2',
                  border: '1.5px solid #171717',
                  color: '#991B1B',
                  padding: '7px 10px',
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  marginBottom: '8px',
                }}
              >
                {checkoutError}
              </div>
            )}

            <button
              type="button"
              disabled={checkoutLoading}
              onClick={() => {
                if (hasSubscription) {
                  setOccFallbackRequired(false);
                  setCheckoutStep(true);
                } else {
                  launchCashfreeCheckout({ shippingPayload: formData, forceStandardPg: false });
                }
              }}
              className="btn btn-primary"
              style={{
                width: '100%',
                fontSize: '0.96rem',
                fontWeight: 900,
                padding: '12px 16px',
                opacity: checkoutLoading ? 0.75 : 1,
                cursor: checkoutLoading ? 'wait' : 'pointer',
              }}
            >
              {checkoutLoading
                ? 'OPENING 1-CLICK CHECKOUT...'
                : hasSubscription
                  ? `PROCEED TO AUTO-SHIP • ₹${finalTotal}`
                  : `1-CLICK CHECKOUT • ₹${finalTotal}`}
            </button>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '5px',
                marginTop: '7px',
                fontSize: '0.71rem',
                fontWeight: 600,
                color: '#6B5B4E',
              }}
            >
              <ShieldCheck size={13} color="#2D114D" />
              <span>
                {hasSubscription
                  ? 'Cashfree UPI, Cards & AutoPay · Cancel anytime'
                  : 'Cashfree 1-Click Checkout · UPI, Cards & COD'}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
