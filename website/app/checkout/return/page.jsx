'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import ProductHeader from '../../components/ProductHeader';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { GOOGLE_MERCHANT_ID, getProductGtin, trackMetaPurchase } from '../../../lib/meta';
import { Check, AlertTriangle, RefreshCw } from 'lucide-react';

function getEstimatedDeliveryDate(daysToAdd = 7) {
  const date = new Date(Date.now() + daysToAdd * 24 * 60 * 60 * 1000);
  const ist = new Date(date.getTime() + 330 * 60 * 1000);
  return ist.toISOString().slice(0, 10);
}

function loadGoogleCustomerReviewsOptIn({ orderId, email, items = [] }) {
  if (typeof window === 'undefined' || !orderId || !email) return;

  const dedupeKey = `fv_gcr_optin_${orderId}`;
  try {
    if (window.sessionStorage?.getItem(dedupeKey)) return;
  } catch {
    // Ignore storage access errors in restricted browsing modes
  }

  const products = (Array.isArray(items) ? items : [])
    .map((item) => getProductGtin(item.slug || item.id))
    .filter(Boolean)
    .filter((gtin, idx, arr) => arr.indexOf(gtin) === idx)
    .map((gtin) => ({ gtin }));

  const renderDialog = () => {
    try {
      window.gapi.load('surveyoptin', () => {
        window.gapi.surveyoptin.render({
          merchant_id: GOOGLE_MERCHANT_ID,
          order_id: String(orderId),
          email: String(email).trim(),
          delivery_country: 'IN',
          estimated_delivery_date: getEstimatedDeliveryDate(7),
          ...(products.length > 0 ? { products } : {}),
        });
        try {
          window.sessionStorage?.setItem(dedupeKey, '1');
        } catch {
          // Ignore storage quota errors
        }
      });
    } catch (err) {
      console.warn('Google Customer Reviews opt-in skipped:', err);
    }
  };

  window.renderOptIn = renderDialog;
  if (window.gapi?.load) {
    renderDialog();
    return;
  }

  const existing = document.getElementById('google-gcr-platform-js');
  if (existing) return;

  const script = document.createElement('script');
  script.id = 'google-gcr-platform-js';
  script.src = 'https://apis.google.com/js/platform.js?onload=renderOptIn';
  script.async = true;
  script.defer = true;
  document.body.appendChild(script);
}

function CheckoutReturnInner() {
  const params = useSearchParams();
  const orderId = params.get('order_id') || '';
  const subscriptionId = params.get('subscription_id') || '';

  const { clearCart } = useCart();
  const { refreshSession } = useAuth();

  const [state, setState] = useState({
    loading: true,
    verified: false,
    mode: '',
    isCod: false,
    statusLabel: 'VERIFYING PAYMENT...',
    orderId,
    subscriptionId,
    finalTotal: 0,
    shippingAddress: '',
    error: '',
  });

  useEffect(() => {
    let active = true;
    async function verify() {
      if (!orderId && !subscriptionId) {
        if (active) {
          setState((s) => ({
            ...s,
            loading: false,
            error: 'Missing Cashfree order or subscription reference.',
          }));
        }
        return;
      }

      try {
        const res = await fetch('/api/cashfree/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId, subscriptionId }),
        });
        const data = await res.json();
        if (!active) return;

        if (!res.ok || !data.ok) {
          setState((s) => ({
            ...s,
            loading: false,
            error: data.error || 'Could not verify Cashfree transaction.',
          }));
          return;
        }

        if (data.verified) {
          const confirmedOrderId = data.orderId || data.subscriptionId || orderId || subscriptionId;
          trackMetaPurchase({
            orderId: confirmedOrderId,
            total: data.finalTotal,
            items: data.items || [],
          });
          loadGoogleCustomerReviewsOptIn({
            orderId: confirmedOrderId,
            email: data.customerEmail || data.shippingDetails?.email || '',
            items: data.items || [],
          });
          clearCart();
          await refreshSession();
        }

        setState({
          loading: false,
          verified: Boolean(data.verified),
          mode: data.mode || '',
          isCod: Boolean(data.isCod),
          statusLabel: data.verified
            ? data.isCod
              ? 'COD CONFIRMED'
              : 'CONFIRMED & AUTHORIZED'
            : data.subscriptionStatus || data.orderStatus || 'PENDING',
          orderId: data.orderId || orderId,
          subscriptionId: data.subscriptionId || subscriptionId,
          finalTotal: Number(data.finalTotal || 0),
          shippingAddress: data.shippingDetails?.address || '',
          error: '',
        });
      } catch (err) {
        if (active) {
          setState((s) => ({
            ...s,
            loading: false,
            error: err?.message || 'Network error verifying payment.',
          }));
        }
      }
    }

    verify();
    return () => {
      active = false;
    };
  }, [orderId, subscriptionId]);

  return (
    <main className="admin-shell" style={{ maxWidth: '680px', paddingTop: '48px' }}>
      <div className="admin-guard-card" style={{ maxWidth: '100%', margin: 0 }}>
        {state.loading ? (
          <div style={{ textAlign: 'center', padding: '16px 0' }}>
            <RefreshCw size={36} color="#2D114D" />
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.9rem', fontWeight: 900, margin: '12px 0 6px' }}>
              Verifying Cashfree Payment...
            </h1>
            <p style={{ color: '#4A3A2C', fontWeight: 600 }}>
              Confirming payment settlement with Cashfree gateway. Do not close this tab.
            </p>
          </div>
        ) : state.error ? (
          <div>
            <span className="admin-pill-badge" style={{ background: '#FEE2E2', color: '#991B1B' }}>
              <AlertTriangle size={14} style={{ marginRight: '5px' }} />
              VERIFICATION ERROR
            </span>
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.9rem', fontWeight: 900, margin: '12px 0 8px' }}>
              Could Not Confirm Payment
            </h1>
            <p style={{ color: '#991B1B', fontWeight: 700, marginBottom: '20px' }}>{state.error}</p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Link href="/login" className="btn btn-yellow">CHECK MY ORDERS</Link>
              <Link href="/" className="btn btn-primary">RETURN HOME</Link>
            </div>
          </div>
        ) : state.verified ? (
          <div>
            <span className="admin-pill-badge" style={{ background: '#ECFDF5', color: '#065F46' }}>
              <Check size={14} style={{ marginRight: '5px' }} />
              {state.statusLabel}
            </span>
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.1rem', fontWeight: 900, color: '#2D114D', margin: '12px 0 8px' }}>
              {state.mode === 'subscription'
                ? 'Monthly AutoPay Mandate Active!'
                : state.isCod
                  ? 'COD Order Confirmed!'
                  : 'Payment Successful & Order Confirmed!'}
            </h1>
            <p style={{ color: '#4A3A2C', fontSize: '0.96rem', lineHeight: 1.55, marginBottom: '16px' }}>
              Your Fibervita order {state.orderId ? <strong>#{state.orderId}</strong> : ''} is confirmed and queued for dispatch from Ahmedabad.
              {state.finalTotal > 0 && (
                <>
                  {' '}
                  {state.isCod ? 'Pay on delivery:' : 'Amount paid:'} <strong>₹{state.finalTotal}</strong>.
                </>
              )}
            </p>
            {state.shippingAddress && (
              <div
                style={{
                  background: '#FAF7F2',
                  border: '2px solid #171717',
                  padding: '8px 12px',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  marginBottom: '14px',
                }}
              >
                📦 Deliver to: <strong>{state.shippingAddress}</strong>
              </div>
            )}
            {state.subscriptionId && (
              <div
                style={{
                  background: '#FFF4DD',
                  border: '2.5px solid #171717',
                  padding: '10px 12px',
                  fontSize: '0.84rem',
                  fontWeight: 800,
                  marginBottom: '18px',
                }}
              >
                🔄 Cashfree AutoPay ID: <strong>{state.subscriptionId}</strong> • Pause or cancel anytime in your Member Portal.
              </div>
            )}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Link href="/login" className="btn btn-yellow">VIEW ORDER &amp; SUBSCRIPTION →</Link>
              <Link href="/" className="btn btn-primary">CONTINUE SHOPPING</Link>
            </div>
          </div>
        ) : (
          <div>
            <span className="admin-pill-badge" style={{ background: '#FFF4DD', color: '#B45309' }}>
              STATUS: {state.statusLabel}
            </span>
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.9rem', fontWeight: 900, margin: '12px 0 8px' }}>
              Payment Not Completed Yet
            </h1>
            <p style={{ color: '#4A3A2C', fontSize: '0.95rem', marginBottom: '20px' }}>
              Cashfree reported status <strong>{state.statusLabel}</strong>. If your bank confirms shortly, our webhook updates your order automatically.
            </p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Link href="/login" className="btn btn-yellow">CHECK MEMBER ORDERS</Link>
              <Link href="/" className="btn btn-primary">BACK TO STORE</Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default function CheckoutReturnPage() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-color)', color: '#171717' }}>
      <ProductHeader />
      <Suspense fallback={<main className="admin-shell"><div className="admin-guard-card">Loading payment status...</div></main>}>
        <CheckoutReturnInner />
      </Suspense>
    </div>
  );
}

