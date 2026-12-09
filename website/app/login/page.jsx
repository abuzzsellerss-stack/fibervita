'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import ProductHeader from '../components/ProductHeader';
import { useAuth } from '../context/AuthContext';
import { SUBSCRIPTIONS_ENABLED, useCart } from '../context/CartContext';
import { signInWithFirebaseGoogle } from '../../lib/firebaseClient';
import {
  Mail,
  Lock,
  User,
  ShieldCheck,
  RefreshCw,
  Package,
  MapPin,
  LogOut,
  Pause,
  Play,
  FastForward,
  Trash2,
  Check,
  ArrowRight,
  Plus,
} from 'lucide-react';

function formatDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export default function LoginPage() {
  const {
    user,
    isAuthHydrated,
    addresses,
    orders,
    subscriptions,
    registerWithEmail,
    loginWithEmail,
    exchangeFirebaseToken,
    logout,
    addAddress,
    setDefaultAddress,
    deleteAddress,
    createQuickSubscription,
    togglePauseSubscription,
    skipNextDelivery,
    swapSubscriptionFlavor,
    cancelSubscription,
  } = useAuth();
  const { addToCart, catalogProducts } = useCart();

  // Auth mode: Email & Password + Google Sign-In
  const [passwordAction, setPasswordAction] = useState('login'); // 'login' | 'signup'

  // Inputs
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Account dashboard state
  const [activeTab, setActiveTab] = useState(SUBSCRIPTIONS_ENABLED ? 'subscriptions' : 'orders'); // 'subscriptions' | 'orders' | 'addresses'
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    name: '',
    phone: '',
    address: '',
  });

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setLoading(true);
    try {
      if (passwordAction === 'signup') {
        await registerWithEmail({
          name: nameInput,
          email: emailInput,
          password: passwordInput,
          phone: phoneInput,
        });
      } else {
        await loginWithEmail({
          email: emailInput,
          password: passwordInput,
        });
      }
      setPasswordInput('');
    } catch (err) {
      setAuthError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setLoading(true);
    try {
      const credential = await signInWithFirebaseGoogle();
      const idToken = await credential.user.getIdToken();
      await exchangeFirebaseToken({
        idToken,
        name: credential.user.displayName || '',
      });
    } catch (err) {
      const msg = err?.message || '';
      if (msg.includes('auth/popup-closed-by-user')) {
        setAuthError('Google sign-in popup was closed before completing.');
      } else if (msg.includes('auth/operation-not-allowed')) {
        setAuthError(
          'Enable Google sign-in in Firebase Console → Security → Authentication → Sign-in method → Add new provider → Google.'
        );
      } else {
        setAuthError(msg || 'Could not sign in with Google.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    if (!newAddress.address.trim()) return;
    await addAddress({
      label: newAddress.label || 'Home',
      name: newAddress.name || user?.name || '',
      phone: newAddress.phone || user?.phone || '',
      address: newAddress.address.trim(),
    });
    setNewAddress({ label: 'Home', name: '', phone: '', address: '' });
    setShowAddAddress(false);
  };

  const handleReorder = (order) => {
    order.items.forEach((item) => {
      const cat = catalogProducts.find((p) => p.id === item.id) || catalogProducts[0];
      addToCart({ ...cat, isSubscription: SUBSCRIPTIONS_ENABLED ? item.isSubscription : false }, item.quantity);
    });
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-color)', color: '#171717' }}>
      <ProductHeader />

      {/* Marquee */}
      <div className="marquee-wrapper">
        <div className="marquee-content" style={{ animationDuration: '26s' }}>
          {[0, 1].map((idx) => (
            <React.Fragment key={idx}>
              <span className="marquee-item">
                {SUBSCRIPTIONS_ENABLED ? 'MANAGE MONTHLY AUTO-SHIP (15% OFF)' : 'TRACK ORDERS & 1-TAP REORDER'}
              </span>
              <span className="marquee-dot">✦</span>
              <span className="marquee-item">
                {SUBSCRIPTIONS_ENABLED ? 'PAUSE OR SWAP FLAVORS ANYTIME' : 'SAVED ADDRESSES FOR 1-CLICK CHECKOUT'}
              </span>
              <span className="marquee-dot">✦</span>
              <span className="marquee-item">ENCRYPTED SERVER SESSIONS</span>
              <span className="marquee-dot">✦</span>
              <span className="marquee-item">FREE EXPRESS NATIONWIDE DELIVERY</span>
              <span className="marquee-dot">✦</span>
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="container" style={{ maxWidth: '1120px', paddingTop: '44px', paddingBottom: '84px' }}>
        {!isAuthHydrated ? (
          <div className="account-empty-card" style={{ maxWidth: '520px', margin: '40px auto' }}>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', margin: 0 }}>
              Checking your session...
            </h2>
          </div>
        ) : !user ? (
          <div className="auth-grid">
            {/* LEFT: Brand Perks Card */}
            <div className="auth-perks-card">
              <div className="auth-eyebrow">FIBERVITA MEMBER PORTAL</div>
              <h1 className="auth-hero-title">
                Your Daily Gut Ritual,{' '}
                <span style={{ color: 'var(--accent-yellow)' }}>
                  {SUBSCRIPTIONS_ENABLED ? 'On Autopilot.' : 'Simplified.'}
                </span>
              </h1>
              <p style={{ fontSize: '1.02rem', lineHeight: 1.6, opacity: 0.92, marginBottom: '26px' }}>
                {SUBSCRIPTIONS_ENABLED
                  ? 'Create an account or sign in to unlock 15% monthly subscription savings, fast 1-click reorders, and complete delivery control.'
                  : 'Create an account or sign in to track deliveries, unlock fast 1-click reorders, and save shipping addresses for instant checkout.'}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {[
                  SUBSCRIPTIONS_ENABLED
                    ? {
                        icon: <RefreshCw size={20} color="#FFA107" />,
                        title: '15% OFF Every Monthly Refill (₹697 vs ₹820)',
                        desc: 'Pause, skip 30 days, or swap flavors between Orange, Strawberry & Plain in 1 tap.',
                      }
                    : {
                        icon: <RefreshCw size={20} color="#FFA107" />,
                        title: 'Save Up to ₹300 With Combo Bundles',
                        desc: 'Use FIRST100 (₹100 OFF), DUO150 (₹150 OFF on 2 boxes), or GUT300 (₹300 OFF on 3+ boxes).',
                      },
                  {
                    icon: <Package size={20} color="#FF6A00" />,
                    title: 'Live Order History & 1-Tap Reorder',
                    desc: 'Track packs from our Ahmedabad facility and refill your stash instantly.',
                  },
                  {
                    icon: <MapPin size={20} color="#FF0055" />,
                    title: 'Saved Addresses & Faster Checkout',
                    desc: 'Your default delivery address auto-fills in the shopping bag.',
                  },
                ].map((perk, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      gap: '12px',
                      alignItems: 'flex-start',
                      background: 'rgba(255, 255, 255, 0.08)',
                      border: '2px solid rgba(255, 161, 7, 0.45)',
                      padding: '12px 14px',
                    }}
                  >
                    <div style={{ marginTop: '2px', flexShrink: 0 }}>{perk.icon}</div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#FAF7F2' }}>
                        {perk.title}
                      </div>
                      <div style={{ fontSize: '0.82rem', opacity: 0.85, marginTop: '2px', lineHeight: 1.45 }}>
                        {perk.desc}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT: Sign-In Form Card */}
            <div className="auth-form-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.9rem', fontWeight: 900, color: '#2D114D', margin: 0 }}>
                  {passwordAction === 'signup' ? 'Create Account' : 'Sign In'}
                </h2>
                <span
                  style={{
                    background: '#FFF4DD',
                    border: '2.5px solid #171717',
                    padding: '4px 10px',
                    fontSize: '0.72rem',
                    fontWeight: 900,
                    color: '#2D114D',
                  }}
                >
                  ACCOUNT LOGIN
                </span>
              </div>

              {/* Google Sign-In Button */}
              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleSignIn}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  padding: '12px 16px',
                  background: '#FFFFFF',
                  color: '#171717',
                  border: '3px solid #171717',
                  boxShadow: '4px 4px 0px #171717',
                  fontWeight: 900,
                  fontSize: '0.95rem',
                  cursor: loading ? 'wait' : 'pointer',
                  marginBottom: '14px',
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                  <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                </svg>
                <span>CONTINUE WITH GOOGLE</span>
              </button>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  marginBottom: '14px',
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  color: '#78716C',
                }}
              >
                <div style={{ flex: 1, height: '2px', background: '#D6D3D1' }} />
                <span>OR USE EMAIL</span>
                <div style={{ flex: 1, height: '2px', background: '#D6D3D1' }} />
              </div>

              {authError && (
                <div className="auth-error-banner" role="alert">
                  {authError}
                </div>
              )}

              <form onSubmit={handlePasswordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setPasswordAction('login');
                        setAuthError('');
                      }}
                      style={{
                        flex: 1,
                        padding: '8px',
                        fontWeight: 900,
                        fontSize: '0.8rem',
                        border: '2.5px solid #171717',
                        background: passwordAction === 'login' ? '#FFA107' : '#FAF7F2',
                        cursor: 'pointer',
                      }}
                    >
                      EXISTING MEMBER
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPasswordAction('signup');
                        setAuthError('');
                      }}
                      style={{
                        flex: 1,
                        padding: '8px',
                        fontWeight: 900,
                        fontSize: '0.8rem',
                        border: '2.5px solid #171717',
                        background: passwordAction === 'signup' ? '#FFA107' : '#FAF7F2',
                        cursor: 'pointer',
                      }}
                    >
                      CREATE ACCOUNT
                    </button>
                  </div>

                  {passwordAction === 'signup' && (
                    <>
                      <div>
                        <label className="auth-label">FULL NAME *</label>
                        <div className="auth-input-wrap">
                          <User size={18} color="#4A3A2C" />
                          <input
                            required
                            type="text"
                            placeholder="e.g. Rohan Mehta"
                            value={nameInput}
                            onChange={(e) => setNameInput(e.target.value)}
                            className="auth-input"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="auth-label">MOBILE NUMBER (OPTIONAL)</label>
                        <div className="auth-input-wrap">
                          <span style={{ fontWeight: 900, fontSize: '0.9rem', color: '#2D114D', paddingRight: '8px', borderRight: '2px solid #D6D3D1' }}>
                            +91
                          </span>
                          <input
                            type="tel"
                            inputMode="numeric"
                            maxLength={10}
                            placeholder="98765 43210"
                            value={phoneInput}
                            onChange={(e) => setPhoneInput(e.target.value.replace(/\D/g, '').slice(0, 10))}
                            className="auth-input"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  <div>
                    <label className="auth-label">EMAIL ADDRESS *</label>
                    <div className="auth-input-wrap">
                      <Mail size={18} color="#4A3A2C" />
                      <input
                        required
                        type="email"
                        placeholder="you@example.com"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        className="auth-input"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="auth-label">PASSWORD * (MIN 8 CHARACTERS)</label>
                    <div className="auth-input-wrap">
                      <Lock size={18} color="#4A3A2C" />
                      <input
                        required
                        type="password"
                        minLength={8}
                        placeholder="••••••••"
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        className="auth-input"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary"
                    style={{ width: '100%', fontSize: '1.02rem', marginTop: '4px' }}
                  >
                    {loading
                      ? 'PLEASE WAIT...'
                      : passwordAction === 'signup'
                        ? 'CREATE MY ACCOUNT →'
                        : 'SIGN IN →'}
                  </button>
                </form>

              <div
                style={{
                  marginTop: '20px',
                  paddingTop: '14px',
                  borderTop: '2px dashed #D6D3D1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  flexWrap: 'wrap',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: '#4A3A2C',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <ShieldCheck size={15} color="#2D114D" /> HttpOnly Signed Session
                </span>
                <Link href="/" style={{ color: '#2D114D', fontWeight: 900, textDecoration: 'underline' }}>
                  Continue Browsing Store →
                </Link>
              </div>
            </div>
          </div>
        ) : (
          /* LOGGED-IN ACCOUNT PORTAL */
          <div>
            <div className="account-header-card">
              <div>
                <span
                  style={{
                    display: 'inline-block',
                    background: '#FFA107',
                    color: '#171717',
                    fontWeight: 900,
                    fontSize: '0.72rem',
                    padding: '3px 9px',
                    border: '2px solid #171717',
                    marginBottom: '8px',
                  }}
                >
                  FIBERVITA MEMBER PORTAL
                </span>
                <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.2rem', fontWeight: 900, color: '#FAF7F2', margin: '0 0 6px 0' }}>
                  Hey, {user.name}! 👋
                </h1>
                <div style={{ fontSize: '0.9rem', color: '#E9D8A6', fontWeight: 600, display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                  {user.phone && <span>📱 {user.phone}</span>}
                  {user.email && <span>✉️ {user.email}</span>}
                  {(SUBSCRIPTIONS_ENABLED || subscriptions.length > 0) && (
                    <span>• {subscriptions.filter((s) => s.status === 'active').length} Active Plans</span>
                  )}
                  <span>• {orders.length} Orders</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {user.isAdmin && (
                  <Link
                    href="/admin"
                    style={{
                      background: '#FF0055',
                      color: '#FFFFFF',
                      border: '3px solid #171717',
                      boxShadow: '4px 4px 0px #171717',
                      padding: '10px 18px',
                      fontWeight: 900,
                      fontSize: '0.88rem',
                      textDecoration: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <ShieldCheck size={16} /> ADMIN PANEL →
                  </Link>
                )}
                <Link href="/orange" className="btn btn-yellow" style={{ fontSize: '0.88rem', padding: '10px 18px' }}>
                  SHOP FLAVORS <ArrowRight size={16} />
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  style={{
                    background: '#FAF7F2',
                    color: '#171717',
                    border: '3px solid #171717',
                    boxShadow: '4px 4px 0px #171717',
                    padding: '10px 16px',
                    fontWeight: 900,
                    fontSize: '0.86rem',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <LogOut size={16} /> LOG OUT
                </button>
              </div>
            </div>

            <div className="account-tabs-row">
              {[
                ...(SUBSCRIPTIONS_ENABLED || subscriptions.length > 0
                  ? [{ id: 'subscriptions', label: `MONTHLY PLANS (${subscriptions.length})`, icon: <RefreshCw size={16} /> }]
                  : []),
                { id: 'orders', label: `ORDERS (${orders.length})`, icon: <Package size={16} /> },
                { id: 'addresses', label: `ADDRESSES (${addresses.length})`, icon: <MapPin size={16} /> },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`account-tab-btn ${activeTab === tab.id ? 'is-active' : ''}`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            {/* TAB 1: MONTHLY SUBSCRIPTIONS */}
            {activeTab === 'subscriptions' && (SUBSCRIPTIONS_ENABLED || subscriptions.length > 0) && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {subscriptions.length === 0 && SUBSCRIPTIONS_ENABLED ? (
                  <div className="account-empty-card">
                    <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', fontWeight: 900, color: '#2D114D', marginBottom: '8px' }}>
                      No Monthly Subscriptions Yet
                    </h3>
                    <p style={{ color: '#4A3A2C', fontSize: '0.95rem', marginBottom: '22px' }}>
                      Activate a Monthly Auto-Ship plan now to save <strong>15% (₹697/box instead of ₹820)</strong> with free delivery and 1-click pause/swap control:
                    </p>
                    <div className="grid-3" style={{ gap: '16px', textAlign: 'left' }}>
                      {catalogProducts.map((p) => (
                        <div
                          key={p.id}
                          style={{
                            background: '#FAF7F2',
                            border: '3px solid #171717',
                            boxShadow: '4px 4px 0px #171717',
                            padding: '14px',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            gap: '10px',
                          }}
                        >
                          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                            <img
                              src={p.image}
                              alt={p.name}
                              style={{ width: '56px', height: '56px', objectFit: 'cover', border: '2px solid #171717' }}
                            />
                            <div>
                              <div style={{ fontWeight: 900, fontSize: '0.95rem' }}>{p.shortTitle}</div>
                              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#2D114D' }}>
                                ₹697/mo <span style={{ textDecoration: 'line-through', color: '#78716C' }}>₹820</span>
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => addToCart({ ...p, isSubscription: SUBSCRIPTIONS_ENABLED }, 1)}
                            className="btn btn-primary"
                            style={{ width: '100%', padding: '9px 12px', fontSize: '0.8rem' }}
                          >
                            START 15% OFF PLAN
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  subscriptions.map((sub) => {
                    const isPaused = sub.status === 'paused';
                    const isCancelled = sub.status === 'cancelled';

                    return (
                      <div key={sub.id} className="account-item-card">
                        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                          <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                            <img
                              src={sub.image}
                              alt={sub.productName}
                              style={{ width: '76px', height: '76px', objectFit: 'cover', border: '3px solid #171717' }}
                            />
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                                <span
                                  style={{
                                    background: isCancelled ? '#E5E7EB' : isPaused ? '#FFF4DD' : '#ECFDF5',
                                    color: isCancelled ? '#57534E' : isPaused ? '#B45309' : '#065F46',
                                    border: '2px solid #171717',
                                    padding: '2px 8px',
                                    fontSize: '0.7rem',
                                    fontWeight: 900,
                                    textTransform: 'uppercase',
                                  }}
                                >
                                  {sub.status}
                                </span>
                                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#2D114D' }}>
                                  15% OFF MONTHLY PLAN
                                </span>
                              </div>

                              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', fontWeight: 900, margin: '0 0 3px 0' }}>
                                {sub.productName} ({sub.quantity} Box{sub.quantity > 1 ? 'es' : ''})
                              </h3>
                              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#4A3A2C' }}>
                                ₹{sub.subscribedPrice * sub.quantity}/month • Next Dispatch: <strong>{formatDate(sub.nextDeliveryDate)}</strong>
                              </div>
                            </div>
                          </div>

                          {!isCancelled && (
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                              <select
                                aria-label="Swap subscription flavor"
                                value={sub.productId}
                                onChange={(e) => swapSubscriptionFlavor(sub.id, e.target.value)}
                                style={{
                                  padding: '8px 10px',
                                  border: '2.5px solid #171717',
                                  background: '#FAF7F2',
                                  fontWeight: 800,
                                  fontSize: '0.8rem',
                                  cursor: 'pointer',
                                }}
                              >
                                {catalogProducts.map((p) => (
                                  <option key={p.id} value={p.id}>
                                    Flavor: {p.shortTitle}
                                  </option>
                                ))}
                              </select>

                              <button
                                type="button"
                                onClick={() => skipNextDelivery(sub.id)}
                                className="account-action-btn"
                              >
                                <FastForward size={14} /> SKIP +30D
                              </button>

                              <button
                                type="button"
                                onClick={() => togglePauseSubscription(sub.id)}
                                className="account-action-btn"
                                style={{ background: isPaused ? '#FFA107' : '#FFF4DD' }}
                              >
                                {isPaused ? <Play size={14} /> : <Pause size={14} />}
                                {isPaused ? 'RESUME' : 'PAUSE'}
                              </button>

                              <button
                                type="button"
                                onClick={() => cancelSubscription(sub.id)}
                                className="account-action-btn"
                                style={{ color: '#DC2626' }}
                              >
                                CANCEL
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* TAB 2: ORDER HISTORY */}
            {activeTab === 'orders' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {orders.length === 0 ? (
                  <div className="account-empty-card">
                    <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 900, marginBottom: '8px' }}>
                      No Past Orders Found
                    </h3>
                    <p style={{ color: '#4A3A2C', fontSize: '0.94rem', marginBottom: '20px' }}>
                      Orders placed while signed in appear here automatically with 1-click reorder support.
                    </p>
                    <Link href="/orange" className="btn btn-primary">
                      EXPLORE BESTSELLERS →
                    </Link>
                  </div>
                ) : (
                  orders.map((ord) => (
                    <div key={ord.id} className="account-item-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', borderBottom: '2px dashed #D6D3D1', paddingBottom: '12px', marginBottom: '12px' }}>
                        <div>
                          <div style={{ fontWeight: 900, fontSize: '1.05rem', color: '#2D114D' }}>
                            Order #{ord.id}
                          </div>
                          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#4A3A2C' }}>
                            Placed on {formatDate(ord.createdAt)} •{' '}
                            {ord.paymentMethod === 'cashfree_subscription'
                              ? 'Cashfree AutoPay'
                              : ord.paymentMethod === 'cashfree_pg'
                                ? 'Cashfree Online'
                                : 'Online Payment'}
                          </div>
                        </div>
                        <span style={{ background: '#ECFDF5', color: '#065F46', border: '2px solid #171717', padding: '4px 10px', fontSize: '0.74rem', fontWeight: 900 }}>
                          {ord.status}
                        </span>
                      </div>

                      {(ord.shiprocketAwb || ord.trackingNote) && (
                        <div
                          style={{
                            background: '#FFF4DD',
                            border: '2px solid #171717',
                            padding: '10px 12px',
                            fontSize: '0.82rem',
                            fontWeight: 700,
                            color: '#2D114D',
                            marginBottom: '12px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '6px',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                            <span>
                              📦{' '}
                              {ord.shiprocketAwb
                                ? `${ord.shiprocketCourier || 'Shiprocket'} • AWB ${ord.shiprocketAwb}`
                                : `Dispatch Update: ${ord.trackingNote}`}
                            </span>
                            {ord.shiprocketTrackingUrl && (
                              <a
                                href={ord.shiprocketTrackingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                  background: '#2D114D',
                                  color: '#FAF7F2',
                                  padding: '3px 9px',
                                  fontSize: '0.74rem',
                                  fontWeight: 900,
                                  textDecoration: 'none',
                                }}
                              >
                                TRACK SHIPMENT →
                              </a>
                            )}
                          </div>
                          {Array.isArray(ord.shiprocketScans) && ord.shiprocketScans.length > 0 && (
                            <div style={{ fontSize: '0.76rem', color: '#4A3A2C', borderTop: '1px dashed #2D114D', paddingTop: '5px' }}>
                              Latest: <strong>{ord.shiprocketScans[0].activity || ord.shiprocketScans[0].status}</strong>
                              {ord.shiprocketScans[0].location ? ` (${ord.shiprocketScans[0].location})` : ''}
                            </div>
                          )}
                        </div>
                      )}

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '12px' }}>
                        {ord.items.map((item, idx) => (
                          <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: 700 }}>
                            <span>
                              {item.name} × {item.quantity}{' '}
                              {item.isSubscription && (
                                <span style={{ fontSize: '0.72rem', background: '#2D114D', color: '#FFA107', padding: '1px 6px', marginLeft: '4px' }}>
                                  MONTHLY 15% OFF
                                </span>
                              )}
                            </span>
                            <span>₹{item.unitPaid * item.quantity}</span>
                          </div>
                        ))}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', paddingTop: '10px', borderTop: '2px solid #171717' }}>
                        <div style={{ fontWeight: 900, fontSize: '1.05rem', color: '#2D114D' }}>
                          Total Paid: ₹{ord.finalTotal}
                          {ord.discountTotal > 0 && (
                            <span style={{ fontSize: '0.78rem', color: '#059669', marginLeft: '8px' }}>
                              (Saved ₹{ord.discountTotal})
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleReorder(ord)}
                          className="btn btn-strawberry"
                          style={{ padding: '8px 16px', fontSize: '0.82rem' }}
                        >
                          REORDER TO BAG →
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB 3: SAVED ADDRESSES */}
            {activeTab === 'addresses' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', fontWeight: 900, margin: 0 }}>
                    Saved Delivery Addresses
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowAddAddress((v) => !v)}
                    className="btn btn-primary"
                    style={{ padding: '8px 14px', fontSize: '0.84rem', gap: '6px' }}
                  >
                    <Plus size={16} /> ADD NEW ADDRESS
                  </button>
                </div>

                {showAddAddress && (
                  <form onSubmit={handleSaveAddress} className="account-item-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
                      <input
                        type="text"
                        placeholder="Label (Home / Office)"
                        value={newAddress.label}
                        onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                        className="auth-box-input"
                      />
                      <input
                        required
                        type="text"
                        placeholder="Recipient Full Name *"
                        value={newAddress.name}
                        onChange={(e) => setNewAddress({ ...newAddress, name: e.target.value })}
                        className="auth-box-input"
                      />
                      <input
                        required
                        type="tel"
                        placeholder="Mobile Number *"
                        value={newAddress.phone}
                        onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                        className="auth-box-input"
                      />
                    </div>
                    <textarea
                      required
                      rows={2}
                      placeholder="House/Flat No., Street, City, State - Pincode *"
                      value={newAddress.address}
                      onChange={(e) => setNewAddress({ ...newAddress, address: e.target.value })}
                      className="auth-box-input"
                    />
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button type="submit" className="btn btn-strawberry" style={{ padding: '9px 18px', fontSize: '0.85rem' }}>
                        SAVE ADDRESS
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddAddress(false)}
                        className="account-action-btn"
                      >
                        CANCEL
                      </button>
                    </div>
                  </form>
                )}

                {addresses.length === 0 ? (
                  <div className="account-empty-card">
                    <p style={{ color: '#4A3A2C', fontSize: '0.95rem', margin: 0 }}>
                      No saved addresses yet. Add your address above for 1-click checkout inside the shopping bag.
                    </p>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
                    {addresses.map((addr) => (
                      <div key={addr.id} className="account-item-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                            <span style={{ fontWeight: 900, fontSize: '0.85rem', background: '#FFF4DD', border: '2px solid #171717', padding: '2px 8px' }}>
                              {addr.label}
                            </span>
                            {addr.isDefault && (
                              <span style={{ fontSize: '0.72rem', fontWeight: 900, color: '#059669', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                                <Check size={13} strokeWidth={3} /> DEFAULT
                              </span>
                            )}
                          </div>
                          <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>{addr.name}</div>
                          <div style={{ fontSize: '0.84rem', color: '#4A3A2C', margin: '4px 0', lineHeight: 1.45 }}>
                            {addr.address}
                          </div>
                          {addr.phone && (
                            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#2D114D' }}>
                              📞 {addr.phone}
                            </div>
                          )}
                        </div>

                        <div style={{ display: 'flex', gap: '8px', borderTop: '2px dashed #D6D3D1', paddingTop: '10px' }}>
                          {!addr.isDefault && (
                            <button
                              type="button"
                              onClick={() => setDefaultAddress(addr.id)}
                              className="account-action-btn"
                            >
                              SET DEFAULT
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => deleteAddress(addr.id)}
                            className="account-action-btn"
                            style={{ color: '#DC2626' }}
                          >
                            <Trash2 size={13} /> DELETE
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
