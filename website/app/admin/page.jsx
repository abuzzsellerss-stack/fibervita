'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import ProductHeader from '../components/ProductHeader';
import AdminTaxationPanel from '../components/AdminTaxationPanel';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import {
  computeOrderTaxBreakup,
  getCurrentIstMonthKey,
  SELLER_GST_PROFILE,
} from '../../lib/gst';
import {
  ShieldCheck,
  RefreshCw,
  Package,
  Users,
  Tag,
  TrendingUp,
  Download,
  Printer,
  Pause,
  Play,
  FastForward,
  Trash2,
  Plus,
  Search,
  Check,
  AlertTriangle,
  ExternalLink,
  LogOut,
  X,
  Truck,
  Receipt,
} from 'lucide-react';

const ORDER_STATUSES = [
  'Confirmed • Packing in Ahmedabad',
  'Confirmed (COD) • Packing in Ahmedabad',
  'Dispatched',
  'In Transit',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

function formatDate(iso) {
  if (!iso) return '—';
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

function csvCell(val) {
  const s = String(val ?? '').replace(/"/g, '""');
  return `"${s}"`;
}

export default function AdminPage() {
  const { user, isAuthHydrated, logout } = useAuth();
  const { refreshStorefrontConfig } = useCart();

  const [loading, setLoading] = useState(true);
  const [shippingBusyId, setShippingBusyId] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [toast, setToast] = useState(null);
  const [data, setData] = useState({
    kpis: {
      totalRevenue: 0,
      ordersCount: 0,
      activeSubsCount: 0,
      mrr: 0,
      aov: 0,
      customersCount: 0,
      lowStockCount: 0,
    },
    orders: [],
    subscriptions: [],
    products: [],
    promoOffers: [],
    customers: [],
  });

  const [activeTab, setActiveTab] = useState('overview');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('ALL');
  const [subFilter, setSubFilter] = useState('ALL');
  const [customerSearch, setCustomerSearch] = useState('');

  const [orderDrafts, setOrderDrafts] = useState({});
  const [productDrafts, setProductDrafts] = useState({});
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const [taxMonth, setTaxMonth] = useState(() => getCurrentIstMonthKey());
  const [taxReport, setTaxReport] = useState(null);
  const [taxLoading, setTaxLoading] = useState(false);

  const [newOffer, setNewOffer] = useState({
    code: '',
    title: '',
    desc: '',
    minQty: 1,
    discountAmount: 100,
    tag: 'PROMO',
  });

  const showToast = (msg, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 4000);
  };

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/admin/overview', { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || 'Unable to load admin dashboard');
        setLoading(false);
        return;
      }
      setData(json);

      const nextOrderDrafts = {};
      for (const o of json.orders || []) {
        nextOrderDrafts[o.id] = {
          status: o.status,
          trackingNote: o.trackingNote || '',
        };
      }
      setOrderDrafts(nextOrderDrafts);

      const nextProdDrafts = {};
      for (const p of json.products || []) {
        nextProdDrafts[p.id] = {
          price: p.price,
          stock: p.stock,
          benefitTag: p.benefitTag,
          isActive: p.isActive,
        };
      }
      setProductDrafts(nextProdDrafts);
    } catch {
      setErrorMsg('Network error loading admin data');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadTaxReport = useCallback(async (monthKey) => {
    setTaxLoading(true);
    try {
      const target = monthKey || getCurrentIstMonthKey();
      const res = await fetch(`/api/admin/taxation?month=${encodeURIComponent(target)}`, {
        cache: 'no-store',
      });
      const json = await res.json();
      if (res.ok && json?.ok) {
        setTaxReport(json.report);
      } else {
        showToast(json?.error || 'Failed to load GST taxation report', false);
      }
    } catch {
      showToast('Network error loading GST report', false);
    } finally {
      setTaxLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthHydrated) return;
    if (user?.isAdmin) {
      loadOverview();
    } else {
      setLoading(false);
    }
  }, [isAuthHydrated, user, loadOverview]);

  useEffect(() => {
    if (!isAuthHydrated || !user?.isAdmin) return;
    if (activeTab === 'taxation') {
      loadTaxReport(taxMonth);
    }
  }, [isAuthHydrated, user, activeTab, taxMonth, loadTaxReport]);

  const handleSaveOrder = async (orderId) => {
    const draft = orderDrafts[orderId];
    if (!draft) return;
    const res = await fetch('/api/admin/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: orderId,
        status: draft.status,
        trackingNote: draft.trackingNote,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      showToast(json.error || 'Could not update order', false);
      return;
    }
    showToast(`Order #${orderId} updated.`);
    await loadOverview();
  };

  const handleShiprocketAction = async (orderId, action) => {
    setShippingBusyId(`${orderId}:${action}`);
    try {
      const res = await fetch('/api/admin/shipping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, action }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || 'Shiprocket action failed', false);
        return;
      }
      const sr = json.shipping || {};
      if (action === 'assign_awb' && sr.shiprocketLabelUrl) {
        window.open(sr.shiprocketLabelUrl, '_blank', 'noopener,noreferrer');
      }
      const msg =
        action === 'create_order'
          ? `Order #${orderId} pushed to Shiprocket (${sr.shiprocketOrderId}).`
          : action === 'assign_awb'
            ? `AWB ${sr.shiprocketAwb} assigned via ${sr.shiprocketCourier}.`
            : action === 'generate_label'
              ? `Shipping label ready for #${orderId}.`
              : `Tracking synced for #${orderId}.`;
      showToast(msg);
      await loadOverview();
    } catch {
      showToast('Network error contacting Shiprocket API.', false);
    } finally {
      setShippingBusyId('');
    }
  };

  const handleSubAction = async (subId, action, productId) => {
    const res = await fetch('/api/admin/subscriptions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: subId, action, productId }),
    });
    const json = await res.json();
    if (!res.ok) {
      showToast(json.error || 'Could not update subscription', false);
      return;
    }
    showToast(`Subscription ${subId} updated.`);
    await loadOverview();
  };

  const handleSaveProduct = async (productId) => {
    const draft = productDrafts[productId];
    if (!draft) return;
    const res = await fetch('/api/admin/products', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: productId,
        price: Number(draft.price),
        stock: Number(draft.stock),
        benefitTag: draft.benefitTag,
        isActive: Boolean(draft.isActive),
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      showToast(json.error || 'Could not save product', false);
      return;
    }
    await refreshStorefrontConfig();
    await loadOverview();
    showToast(`${json.product?.shortTitle || productId} synced live to storefront.`);
  };

  const handleCreateOffer = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/admin/offers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newOffer),
    });
    const json = await res.json();
    if (!res.ok) {
      showToast(json.error || 'Could not create promo offer', false);
      return;
    }
    setNewOffer({ code: '', title: '', desc: '', minQty: 1, discountAmount: 100, tag: 'PROMO' });
    await refreshStorefrontConfig();
    await loadOverview();
    showToast('Promo offer published to live cart.');
  };

  const handleToggleOffer = async (code, nextActive) => {
    const res = await fetch('/api/admin/offers', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, isActive: nextActive }),
    });
    if (!res.ok) {
      showToast('Failed to toggle promo offer', false);
      return;
    }
    await refreshStorefrontConfig();
    await loadOverview();
    showToast(`Promo ${code} ${nextActive ? 'activated' : 'paused'}.`);
  };

  const handleDeleteOffer = async (code) => {
    const res = await fetch(`/api/admin/offers?code=${encodeURIComponent(code)}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      showToast('Failed to remove promo offer', false);
      return;
    }
    await refreshStorefrontConfig();
    await loadOverview();
    showToast(`Promo ${code} deleted.`);
  };

  const handleRoleChange = async (customerId, nextRole) => {
    const res = await fetch('/api/admin/customers', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: customerId, role: nextRole }),
    });
    const json = await res.json();
    if (!res.ok) {
      showToast(json.error || 'Failed to change customer role', false);
      return;
    }
    await loadOverview();
    showToast(`Customer role set to ${nextRole.toUpperCase()}.`);
  };

  const exportOrdersCsv = () => {
    const headers = [
      'Order ID',
      'Date',
      'Customer',
      'Phone',
      'Payment',
      'Status',
      'Tracking Note',
      'Items',
      'Total INR',
      'Address',
    ];
    const rows = filteredOrders.map((o) => [
      o.id,
      formatDate(o.createdAt),
      o.customerName,
      o.customerPhone,
      o.paymentMethod.toUpperCase(),
      o.status,
      o.trackingNote,
      o.items.map((i) => `${i.name} x${i.quantity}`).join(' | '),
      o.finalTotal,
      o.shippingDetails?.address || '',
    ]);
    const csv = [headers.map(csvCell).join(','), ...rows.map((r) => r.map(csvCell).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fibervita-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredOrders = data.orders.filter((o) => {
    const matchStatus = orderStatusFilter === 'ALL' || o.status === orderStatusFilter;
    const q = orderSearch.trim().toLowerCase();
    const matchQ =
      !q ||
      o.id.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.customerPhone.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  const filteredSubs = data.subscriptions.filter(
    (s) => subFilter === 'ALL' || s.status === subFilter
  );

  const filteredCustomers = data.customers.filter((c) => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-color)', color: '#171717' }}>
      <ProductHeader />

      {/* Marquee Banner */}
      <div className="marquee-wrapper">
        <div className="marquee-content" style={{ animationDuration: '28s' }}>
          {[0, 1].map((idx) => (
            <React.Fragment key={idx}>
              <span className="marquee-item">FIBERVITA ADMIN COMMAND CENTER</span>
              <span className="marquee-dot">✦</span>
              <span className="marquee-item">LIVE SQLITE STOREFRONT SYNC</span>
              <span className="marquee-dot">✦</span>
              <span className="marquee-item">AHMEDABAD FULFILLMENT &amp; SUBSCRIPTIONS</span>
              <span className="marquee-dot">✦</span>
            </React.Fragment>
          ))}
        </div>
      </div>

      <main className="admin-shell">
        {!isAuthHydrated || loading ? (
          <div className="admin-guard-card">
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.9rem', fontWeight: 900, marginBottom: '8px' }}>
              Verifying Admin Session...
            </h1>
            <p style={{ color: '#4A3A2C', fontWeight: 600 }}>
              Checking signed session cookie and store inventory from SQLite.
            </p>
          </div>
        ) : !user ? (
          <div className="admin-guard-card">
            <span className="admin-pill-badge" style={{ background: '#FF0055', color: '#FFFFFF' }}>
              ADMIN ACCESS REQUIRED
            </span>
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.1rem', fontWeight: 900, margin: '12px 0 8px' }}>
              Sign In to Command Center
            </h1>
            <p style={{ color: '#4A3A2C', fontSize: '0.96rem', marginBottom: '22px' }}>
              Sign in with an authorized Fibervita admin account to manage orders, monthly auto-ships, pricing, and promo offers.
            </p>
            <Link href="/login" className="btn btn-primary">
              SIGN IN NOW →
            </Link>
          </div>
        ) : !user.isAdmin ? (
          <div className="admin-guard-card">
            <span className="admin-pill-badge" style={{ background: '#FF0055', color: '#FFFFFF' }}>
              403 • RESTRICTED AREA
            </span>
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', fontWeight: 900, margin: '12px 0 8px' }}>
              Customer Account Signed In
            </h1>
            <p style={{ color: '#4A3A2C', fontSize: '0.96rem', marginBottom: '22px' }}>
              You are signed in as <strong>{user.email || user.phone || user.name}</strong>, which does not have admin privileges.
            </p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Link href="/login" className="btn btn-yellow">
                MEMBER PORTAL
              </Link>
              <Link href="/" className="btn btn-primary">
                RETURN HOME
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Admin Hero Bar */}
            <section className="admin-header-card">
              <div>
                <span className="admin-pill-badge" style={{ background: '#FFA107', color: '#171717' }}>
                  <ShieldCheck size={14} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                  ADMIN COMMAND CENTER
                </span>
                <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.7rem, 3vw, 2.3rem)', fontWeight: 900, color: '#FAF7F2', margin: '8px 0 4px' }}>
                  Welcome back, {user.name}
                </h1>
                <div style={{ fontSize: '0.88rem', color: '#E9D8A6', fontWeight: 600 }}>
                  Signed in as <strong>{user.email || user.phone}</strong> • Live SQLite sync active
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => {
                    loadOverview();
                    if (activeTab === 'taxation') loadTaxReport(taxMonth);
                  }}
                  className="btn btn-yellow"
                  style={{ fontSize: '0.84rem', padding: '10px 16px', gap: '6px' }}
                >
                  <RefreshCw size={15} /> REFRESH
                </button>
                <Link
                  href="/"
                  className="admin-btn-light"
                >
                  STOREFRONT <ExternalLink size={15} />
                </Link>
                <button type="button" onClick={logout} className="admin-btn-light">
                  <LogOut size={15} /> LOG OUT
                </button>
              </div>
            </section>

            {errorMsg && (
              <div className="admin-alert-bar" style={{ background: '#FEE2E2', color: '#991B1B' }}>
                {errorMsg}
              </div>
            )}

            {toast && (
              <div
                className="admin-alert-bar"
                style={{
                  background: toast.ok ? '#ECFDF5' : '#FEE2E2',
                  color: toast.ok ? '#065F46' : '#991B1B',
                }}
              >
                {toast.ok ? <Check size={16} /> : <AlertTriangle size={16} />}
                <span>{toast.msg}</span>
              </div>
            )}

            {/* KPI Strip */}
            <section className="admin-kpi-grid">
              <div className="admin-kpi-card" style={{ background: '#FFF4DD' }}>
                <div className="admin-kpi-label">TOTAL REVENUE</div>
                <div className="admin-kpi-val">₹{data.kpis.totalRevenue.toLocaleString('en-IN')}</div>
                <div className="admin-kpi-sub">AOV: ₹{data.kpis.aov.toLocaleString('en-IN')} / order</div>
              </div>

              <div className="admin-kpi-card" style={{ background: '#FFFFFF' }}>
                <div className="admin-kpi-label">ORDERS PLACED</div>
                <div className="admin-kpi-val">{data.kpis.ordersCount}</div>
                <div className="admin-kpi-sub">
                  {data.orders.filter((o) => o.status.startsWith('Confirmed')).length} pending dispatch
                </div>
              </div>

              <div className="admin-kpi-card" style={{ background: '#2D114D', color: '#FAF7F2' }}>
                <div className="admin-kpi-label" style={{ color: '#FFA107' }}>MONTHLY RECURRING (MRR)</div>
                <div className="admin-kpi-val" style={{ color: '#FFFFFF' }}>₹{data.kpis.mrr.toLocaleString('en-IN')}</div>
                <div className="admin-kpi-sub" style={{ color: '#E9D8A6' }}>
                  {data.kpis.activeSubsCount} active auto-ship plans
                </div>
              </div>

              <div className="admin-kpi-card" style={{ background: '#FFFFFF' }}>
                <div className="admin-kpi-label">CUSTOMERS &amp; STOCK</div>
                <div className="admin-kpi-val">{data.kpis.customersCount}</div>
                <div
                  className="admin-kpi-sub"
                  style={{ color: data.kpis.lowStockCount > 0 ? '#DC2626' : '#059669' }}
                >
                  {data.kpis.lowStockCount > 0
                    ? `${data.kpis.lowStockCount} low-stock SKU alert`
                    : 'All SKUs healthy'}
                </div>
              </div>
            </section>

            {/* Primary Tabs */}
            <nav className="admin-tabs-row" aria-label="Admin sections">
              {[
                { id: 'overview', label: 'OVERVIEW', icon: <TrendingUp size={16} /> },
                { id: 'orders', label: `ORDERS (${data.orders.length})`, icon: <Package size={16} /> },
                { id: 'taxation', label: 'TAXATION & GST', icon: <Receipt size={16} /> },
                { id: 'subscriptions', label: `SUBSCRIPTIONS (${data.subscriptions.length})`, icon: <RefreshCw size={16} /> },
                { id: 'catalog', label: 'PRODUCTS & OFFERS', icon: <Tag size={16} /> },
                { id: 'customers', label: `CUSTOMERS (${data.customers.length})`, icon: <Users size={16} /> },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`account-tab-btn ${activeTab === t.id ? 'is-active' : ''}`}
                >
                  {t.icon}
                  <span>{t.label}</span>
                </button>
              ))}
            </nav>

            {/* TAB 1: OVERVIEW */}
            {activeTab === 'overview' && (
              <section className="admin-two-col">
                <div className="admin-panel">
                  <div className="admin-panel-head">
                    <h2>RECENT ORDERS</h2>
                    <button type="button" onClick={() => setActiveTab('orders')} className="admin-mini-link">
                      VIEW ALL →
                    </button>
                  </div>
                  {data.orders.length === 0 ? (
                    <p style={{ color: '#4A3A2C', fontWeight: 600 }}>No orders placed yet.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {data.orders.slice(0, 5).map((o) => (
                        <div key={o.id} className="admin-list-row">
                          <div>
                            <div style={{ fontWeight: 900 }}>#{o.id} • {o.customerName}</div>
                            <div style={{ fontSize: '0.78rem', color: '#4A3A2C', fontWeight: 600 }}>
                              {formatDate(o.createdAt)} • {o.items.length} item(s) • {o.status}
                            </div>
                          </div>
                          <div style={{ fontWeight: 900, fontSize: '1rem', color: '#2D114D' }}>
                            ₹{o.finalTotal}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="admin-panel">
                  <div className="admin-panel-head">
                    <h2>INVENTORY &amp; PROMO SNAPSHOT</h2>
                    <button type="button" onClick={() => setActiveTab('catalog')} className="admin-mini-link">
                      MANAGE →
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {data.products.map((p) => (
                      <div key={p.id} className="admin-list-row">
                        <div>
                          <div style={{ fontWeight: 900 }}>{p.shortTitle}</div>
                          <div style={{ fontSize: '0.78rem', color: '#4A3A2C', fontWeight: 600 }}>
                            MRP ₹{p.price} • {p.isActive ? 'Live on Storefront' : 'Hidden'}
                          </div>
                        </div>
                        <span
                          className="admin-pill-badge"
                          style={{
                            background: p.stock <= 20 ? '#FEE2E2' : '#ECFDF5',
                            color: p.stock <= 20 ? '#991B1B' : '#065F46',
                          }}
                        >
                          {p.stock} BOXES
                        </span>
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '2px dashed #D6D3D1', fontSize: '0.84rem', fontWeight: 700 }}>
                    Active Coupons: {data.promoOffers.filter((o) => o.isActive).map((o) => o.code).join(', ') || 'None'}
                  </div>
                </div>
              </section>
            )}

            {/* TAB 2: ORDERS */}
            {activeTab === 'orders' && (
              <section className="admin-panel">
                <div className="admin-toolbar">
                  <div className="admin-search-box">
                    <Search size={16} color="#4A3A2C" />
                    <input
                      type="text"
                      placeholder="Search Order ID, Customer or Phone..."
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <select
                      aria-label="Filter order status"
                      value={orderStatusFilter}
                      onChange={(e) => setOrderStatusFilter(e.target.value)}
                      className="admin-select"
                    >
                      <option value="ALL">All Statuses</option>
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                    <button type="button" onClick={exportOrdersCsv} className="btn btn-yellow" style={{ padding: '8px 14px', fontSize: '0.8rem', gap: '6px' }}>
                      <Download size={15} /> EXPORT CSV
                    </button>
                  </div>
                </div>

                {filteredOrders.length === 0 ? (
                  <p style={{ color: '#4A3A2C', fontWeight: 700, padding: '16px 0' }}>
                    No orders match your filter.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {filteredOrders.map((ord) => {
                      const draft = orderDrafts[ord.id] || {
                        status: ord.status,
                        trackingNote: ord.trackingNote || '',
                      };
                      return (
                        <div key={ord.id} className="admin-item-card">
                          <div className="admin-item-top">
                            <div>
                              <div style={{ fontWeight: 900, fontSize: '1.05rem', color: '#2D114D' }}>
                                Order #{ord.id} • {ord.customerName}
                              </div>
                              <div style={{ fontSize: '0.8rem', color: '#4A3A2C', fontWeight: 600 }}>
                                {formatDate(ord.createdAt)} • {ord.customerPhone || 'No phone'} • {ord.paymentMethod.toUpperCase()} •{' '}
                                <span
                                  style={{
                                    color:
                                      ord.paymentStatus === 'PAID'
                                        ? '#059669'
                                        : ord.paymentStatus === 'FAILED'
                                          ? '#DC2626'
                                          : '#B45309',
                                    fontWeight: 900,
                                  }}
                                >
                                  {ord.paymentStatus || 'PAID'}
                                </span>
                              </div>
                              {ord.shippingDetails?.address && (
                                <div style={{ fontSize: '0.78rem', color: '#57534E', marginTop: '3px' }}>
                                  📍 {ord.shippingDetails.address}
                                </div>
                              )}
                            </div>

                            <div style={{ textAlign: 'right' }}>
                              <div style={{ fontWeight: 900, fontSize: '1.2rem', color: '#171717' }}>
                                ₹{ord.finalTotal}
                              </div>
                              <button
                                type="button"
                                onClick={() => setInvoiceOrder(ord)}
                                className="admin-mini-link"
                                style={{ marginTop: '4px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                              >
                                <Printer size={13} /> INVOICE
                              </button>
                            </div>
                          </div>

                          <div className="admin-order-items">
                            {ord.items.map((item, i) => (
                              <span key={i} className="admin-item-chip">
                                {item.name} × {item.quantity}
                                {item.isSubscription ? ' (MONTHLY)' : ''}
                              </span>
                            ))}
                          </div>

                          <div className="admin-order-controls">
                            <select
                              aria-label={`Order ${ord.id} status`}
                              value={draft.status}
                              onChange={(e) =>
                                setOrderDrafts((prev) => ({
                                  ...prev,
                                  [ord.id]: { ...draft, status: e.target.value },
                                }))
                              }
                              className="admin-select"
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>{st}</option>
                              ))}
                            </select>

                            <input
                              type="text"
                              placeholder="AWB / courier note (shown to member)"
                              value={draft.trackingNote}
                              onChange={(e) =>
                                setOrderDrafts((prev) => ({
                                  ...prev,
                                  [ord.id]: { ...draft, trackingNote: e.target.value },
                                }))
                              }
                              className="admin-input"
                              style={{ flex: 1, minWidth: '200px' }}
                            />

                            <button
                              type="button"
                              onClick={() => handleSaveOrder(ord.id)}
                              className="btn btn-primary"
                              style={{ padding: '8px 16px', fontSize: '0.8rem' }}
                            >
                              SAVE STATUS
                            </button>
                          </div>

                          {/* Shiprocket Fulfillment Bar */}
                          <div
                            style={{
                              marginTop: '10px',
                              padding: '10px 12px',
                              background: '#FAF7F2',
                              border: '2px solid #2D114D',
                              display: 'flex',
                              flexWrap: 'wrap',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '10px',
                            }}
                          >
                            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#2D114D' }}>
                              <Truck size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: '6px' }} />
                              <strong>Shiprocket:</strong>{' '}
                              {ord.shiprocketAwb ? (
                                <>
                                  {ord.shiprocketCourier || 'Assigned'} • AWB{' '}
                                  <code style={{ background: '#FFF4DD', padding: '1px 5px', border: '1px solid #171717' }}>
                                    {ord.shiprocketAwb}
                                  </code>
                                  {ord.shiprocketStatus ? ` (${ord.shiprocketStatus})` : ''}
                                </>
                              ) : ord.shiprocketShipmentId ? (
                                <>Draft created (Shipment #{ord.shiprocketShipmentId}) — ready for courier</>
                              ) : (
                                <>Not pushed to Shiprocket yet</>
                              )}
                            </div>

                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                              {!ord.shiprocketShipmentId && (
                                <button
                                  type="button"
                                  disabled={Boolean(shippingBusyId)}
                                  onClick={() => handleShiprocketAction(ord.id, 'create_order')}
                                  className="admin-mini-link"
                                >
                                  {shippingBusyId === `${ord.id}:create_order` ? 'PUSHING…' : 'PUSH DRAFT'}
                                </button>
                              )}

                              {!ord.shiprocketAwb && (
                                <button
                                  type="button"
                                  disabled={Boolean(shippingBusyId)}
                                  onClick={() => handleShiprocketAction(ord.id, 'assign_awb')}
                                  className="btn btn-yellow"
                                  style={{ padding: '6px 12px', fontSize: '0.76rem' }}
                                >
                                  {shippingBusyId === `${ord.id}:assign_awb`
                                    ? 'ASSIGNING…'
                                    : 'ASSIGN COURIER & PRINT LABEL'}
                                </button>
                              )}

                              {ord.shiprocketAwb && !ord.shiprocketLabelUrl && (
                                <button
                                  type="button"
                                  disabled={Boolean(shippingBusyId)}
                                  onClick={() => handleShiprocketAction(ord.id, 'generate_label')}
                                  className="btn btn-yellow"
                                  style={{ padding: '6px 12px', fontSize: '0.76rem' }}
                                >
                                  {shippingBusyId === `${ord.id}:generate_label` ? 'GENERATING…' : 'GENERATE LABEL'}
                                </button>
                              )}

                              {ord.shiprocketLabelUrl && (
                                <a
                                  href={ord.shiprocketLabelUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn btn-yellow"
                                  style={{ padding: '6px 12px', fontSize: '0.76rem', textDecoration: 'none' }}
                                >
                                  PRINT LABEL (PDF)
                                </a>
                              )}

                              {ord.shiprocketAwb && (
                                <>
                                  <button
                                    type="button"
                                    disabled={Boolean(shippingBusyId)}
                                    onClick={() => handleShiprocketAction(ord.id, 'refresh_tracking')}
                                    className="admin-mini-link"
                                  >
                                    {shippingBusyId === `${ord.id}:refresh_tracking` ? 'SYNCING…' : 'REFRESH TRACKING'}
                                  </button>
                                  {ord.shiprocketTrackingUrl && (
                                    <a
                                      href={ord.shiprocketTrackingUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="admin-mini-link"
                                      style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', textDecoration: 'none' }}
                                    >
                                      TRACK <ExternalLink size={12} />
                                    </a>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* TAB 2B: TAXATION & MONTHLY GST FILING */}
            {activeTab === 'taxation' && (
              <AdminTaxationPanel
                report={taxReport}
                loading={taxLoading}
                selectedMonth={taxMonth}
                onSelectMonth={(nextMonth) => setTaxMonth(nextMonth)}
                ordersMap={new Map(data.orders.map((o) => [o.id, o]))}
                onOpenInvoice={(ord) => setInvoiceOrder(ord)}
              />
            )}

            {/* TAB 3: SUBSCRIPTIONS */}
            {activeTab === 'subscriptions' && (
              <section className="admin-panel">
                <div className="admin-toolbar">
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 900, margin: 0 }}>
                    Monthly Subscribers
                  </h2>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {['ALL', 'active', 'paused', 'cancelled'].map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setSubFilter(f)}
                        className={`admin-filter-pill ${subFilter === f ? 'is-active' : ''}`}
                      >
                        {f.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredSubs.length === 0 ? (
                  <p style={{ color: '#4A3A2C', fontWeight: 700, padding: '14px 0' }}>
                    No subscriptions match this filter.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {filteredSubs.map((sub) => (
                      <div key={sub.id} className="admin-item-card">
                        <div className="admin-item-top">
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                              <span
                                className="admin-pill-badge"
                                style={{
                                  background:
                                    sub.status === 'active'
                                      ? '#ECFDF5'
                                      : sub.status === 'paused'
                                        ? '#FFF4DD'
                                        : '#E5E7EB',
                                  color:
                                    sub.status === 'active'
                                      ? '#065F46'
                                      : sub.status === 'paused'
                                        ? '#B45309'
                                        : '#57534E',
                                }}
                              >
                                {sub.status.toUpperCase()}
                              </span>
                              <strong>{sub.customerName}</strong>
                              <span style={{ fontSize: '0.8rem', color: '#4A3A2C' }}>
                                {sub.customerEmail || sub.customerPhone}
                              </span>
                            </div>
                            <div style={{ fontWeight: 900, fontSize: '1.05rem', marginTop: '6px' }}>
                              {sub.productName} × {sub.quantity} Box(es)
                            </div>
                            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#4A3A2C' }}>
                              ₹{sub.subscribedPrice * sub.quantity}/month • Next Dispatch: {formatDate(sub.nextDeliveryDate)}
                              {sub.cashfreeSubscriptionId && (
                                <span style={{ marginLeft: '8px', color: '#2D114D' }}>
                                  • AutoPay: {sub.cashfreeSubscriptionId} ({sub.authStatus})
                                </span>
                              )}
                            </div>
                          </div>

                          {sub.status !== 'cancelled' && (
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                              <select
                                aria-label="Swap subscriber flavor"
                                value={sub.productId}
                                onChange={(e) => handleSubAction(sub.id, 'swap', e.target.value)}
                                className="admin-select"
                              >
                                {data.products.map((p) => (
                                  <option key={p.id} value={p.id}>
                                    Swap: {p.shortTitle}
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={() => handleSubAction(sub.id, 'skip')}
                                className="account-action-btn"
                              >
                                <FastForward size={14} /> SKIP +30D
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSubAction(sub.id, 'toggle_pause')}
                                className="account-action-btn"
                              >
                                {sub.status === 'paused' ? <Play size={14} /> : <Pause size={14} />}
                                {sub.status === 'paused' ? 'RESUME' : 'PAUSE'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSubAction(sub.id, 'cancel')}
                                className="account-action-btn is-danger"
                              >
                                <Trash2 size={14} /> CANCEL
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* TAB 4: PRODUCTS & PROMO OFFERS */}
            {activeTab === 'catalog' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <section className="admin-panel">
                  <div className="admin-panel-head">
                    <h2>FLAVOR PRICING &amp; INVENTORY</h2>
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#4A3A2C' }}>
                      Updates reflect immediately in the storefront bag &amp; 15% auto-ship price
                    </span>
                  </div>

                  <div className="grid-3" style={{ gap: '16px' }}>
                    {data.products.map((p) => {
                      const draft = productDrafts[p.id] || p;
                      return (
                        <div key={p.id} className="admin-item-card" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                            <img
                              src={p.image}
                              alt={p.name}
                              style={{ width: '56px', height: '56px', objectFit: 'cover', border: '3px solid #171717' }}
                            />
                            <div>
                              <div style={{ fontWeight: 900, fontSize: '1rem' }}>{p.shortTitle}</div>
                              <div style={{ fontSize: '0.74rem', color: '#4A3A2C', fontWeight: 700 }}>
                                {p.sachets} • Sub Price: ₹{Math.round(Number(draft.price || 0) * 0.85)}
                              </div>
                            </div>
                          </div>

                          <div>
                            <label className="admin-field-label">MRP (₹)</label>
                            <input
                              type="number"
                              min={1}
                              value={draft.price}
                              onChange={(e) =>
                                setProductDrafts((prev) => ({
                                  ...prev,
                                  [p.id]: { ...draft, price: e.target.value },
                                }))
                              }
                              className="admin-input"
                              style={{ width: '100%' }}
                            />
                          </div>

                          <div>
                            <label className="admin-field-label">STOCK QTY (BOXES)</label>
                            <input
                              type="number"
                              min={0}
                              value={draft.stock}
                              onChange={(e) =>
                                setProductDrafts((prev) => ({
                                  ...prev,
                                  [p.id]: { ...draft, stock: e.target.value },
                                }))
                              }
                              className="admin-input"
                              style={{ width: '100%' }}
                            />
                          </div>

                          <div>
                            <label className="admin-field-label">BENEFIT TAGLINE</label>
                            <input
                              type="text"
                              value={draft.benefitTag}
                              onChange={(e) =>
                                setProductDrafts((prev) => ({
                                  ...prev,
                                  [p.id]: { ...draft, benefitTag: e.target.value },
                                }))
                              }
                              className="admin-input"
                              style={{ width: '100%' }}
                            />
                          </div>

                          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800, fontSize: '0.82rem', cursor: 'pointer' }}>
                            <input
                              type="checkbox"
                              checked={Boolean(draft.isActive)}
                              onChange={(e) =>
                                setProductDrafts((prev) => ({
                                  ...prev,
                                  [p.id]: { ...draft, isActive: e.target.checked },
                                }))
                              }
                            />
                            Visible &amp; Purchasable on Storefront
                          </label>

                          <button
                            type="button"
                            onClick={() => handleSaveProduct(p.id)}
                            className="btn btn-primary"
                            style={{ width: '100%', padding: '9px', fontSize: '0.82rem', marginTop: '4px' }}
                          >
                            SAVE &amp; SYNC LIVE
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="admin-panel">
                  <div className="admin-panel-head">
                    <h2>PROMO COUPONS &amp; OFFERS</h2>
                  </div>

                  <form onSubmit={handleCreateOffer} className="admin-offer-form">
                    <input
                      required
                      type="text"
                      placeholder="CODE (e.g. GUT200)"
                      value={newOffer.code}
                      onChange={(e) => setNewOffer({ ...newOffer, code: e.target.value.toUpperCase() })}
                      className="admin-input"
                    />
                    <input
                      required
                      type="text"
                      placeholder="Title (e.g. Flat ₹200 OFF)"
                      value={newOffer.title}
                      onChange={(e) => setNewOffer({ ...newOffer, title: e.target.value })}
                      className="admin-input"
                    />
                    <input
                      required
                      type="number"
                      min={1}
                      placeholder="Discount ₹"
                      value={newOffer.discountAmount}
                      onChange={(e) => setNewOffer({ ...newOffer, discountAmount: Number(e.target.value) })}
                      className="admin-input"
                    />
                    <input
                      required
                      type="number"
                      min={1}
                      placeholder="Min Boxes"
                      value={newOffer.minQty}
                      onChange={(e) => setNewOffer({ ...newOffer, minQty: Number(e.target.value) })}
                      className="admin-input"
                    />
                    <input
                      type="text"
                      placeholder="Badge (e.g. FLASH)"
                      value={newOffer.tag}
                      onChange={(e) => setNewOffer({ ...newOffer, tag: e.target.value.toUpperCase() })}
                      className="admin-input"
                    />
                    <button type="submit" className="btn btn-strawberry" style={{ padding: '9px 16px', fontSize: '0.82rem', gap: '5px' }}>
                      <Plus size={15} /> CREATE CODE
                    </button>
                  </form>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '16px' }}>
                    {data.promoOffers.map((offer) => (
                      <div key={offer.code} className="admin-list-row">
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <span className="admin-pill-badge" style={{ background: '#2D114D', color: '#FFA107' }}>
                              {offer.code}
                            </span>
                            <strong>{offer.title}</strong>
                            <span className="admin-pill-badge" style={{ background: '#FFF4DD', color: '#171717' }}>
                              {offer.tag}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.8rem', color: '#4A3A2C', fontWeight: 600, marginTop: '3px' }}>
                            {offer.desc} • Min {offer.minQty} box(es) • Save ₹{offer.discountAmount}
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <button
                            type="button"
                            onClick={() => handleToggleOffer(offer.code, !offer.isActive)}
                            className="account-action-btn"
                            style={{ background: offer.isActive ? '#ECFDF5' : '#F3F4F6' }}
                          >
                            {offer.isActive ? 'ACTIVE' : 'PAUSED'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteOffer(offer.code)}
                            className="account-action-btn is-danger"
                            aria-label={`Delete ${offer.code}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* TAB 5: CUSTOMERS */}
            {activeTab === 'customers' && (
              <section className="admin-panel">
                <div className="admin-toolbar">
                  <div className="admin-search-box">
                    <Search size={16} color="#4A3A2C" />
                    <input
                      type="text"
                      placeholder="Search customer name, email, or phone..."
                      value={customerSearch}
                      onChange={(e) => setCustomerSearch(e.target.value)}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {filteredCustomers.map((c) => (
                    <div key={c.id} className="admin-item-card">
                      <div className="admin-item-top">
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <strong style={{ fontSize: '1.05rem' }}>{c.name}</strong>
                            <span
                              className="admin-pill-badge"
                              style={{
                                background: c.isAdmin ? '#FFA107' : '#FAF7F2',
                                color: '#171717',
                              }}
                            >
                              {c.isAdmin ? 'ADMIN' : 'CUSTOMER'}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.82rem', color: '#4A3A2C', fontWeight: 600, marginTop: '3px' }}>
                            {c.email || 'No email'} • {c.phone || 'No phone'} • Joined {formatDate(c.createdAt)}
                          </div>
                          {c.addresses.length > 0 && (
                            <div style={{ fontSize: '0.78rem', color: '#57534E', marginTop: '4px' }}>
                              📍 {c.addresses[0].address}
                            </div>
                          )}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontWeight: 900, fontSize: '1.05rem', color: '#2D114D' }}>
                              ₹{c.totalSpent.toLocaleString('en-IN')}
                            </div>
                            <div style={{ fontSize: '0.76rem', color: '#4A3A2C', fontWeight: 700 }}>
                              {c.orderCount} Order(s)
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRoleChange(c.id, c.isAdmin ? 'customer' : 'admin')}
                            className="account-action-btn"
                          >
                            {c.isAdmin ? 'SET CUSTOMER' : 'MAKE ADMIN'}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {/* Printable Tax Invoice Modal */}
      {invoiceOrder && (() => {
        const taxInfo = computeOrderTaxBreakup(invoiceOrder);
        return (
          <div className="admin-modal-backdrop" onClick={() => setInvoiceOrder(null)}>
            <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '3px solid #171717', paddingBottom: '12px', marginBottom: '14px' }}>
                <div>
                  <div style={{ fontWeight: 900, fontSize: '0.74rem', color: '#FF0055' }}>
                    {SELLER_GST_PROFILE.legalName} · TAX INVOICE
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', fontWeight: 900, margin: 0 }}>
                    #{invoiceOrder.id}
                  </h3>
                  <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#2D114D' }}>
                    GSTIN: {SELLER_GST_PROFILE.gstin} · HSN: {SELLER_GST_PROFILE.hsnCode}
                  </div>
                </div>
                <button type="button" onClick={() => setInvoiceOrder(null)} className="account-action-btn" aria-label="Close invoice">
                  <X size={16} />
                </button>
              </div>

              <div style={{ fontSize: '0.86rem', lineHeight: 1.55, marginBottom: '14px' }}>
                <div><strong>Customer:</strong> {invoiceOrder.customerName}</div>
                <div><strong>Phone:</strong> {invoiceOrder.customerPhone || '—'}</div>
                <div><strong>Address:</strong> {invoiceOrder.shippingDetails?.address || '—'}</div>
                <div><strong>Place of Supply:</strong> {taxInfo.placeOfSupply} ({taxInfo.supplyType})</div>
                <div><strong>Date (IST):</strong> {taxInfo.istDate} • <strong>Status:</strong> {invoiceOrder.status}</div>
                {invoiceOrder.trackingNote && (
                  <div><strong>Tracking Note:</strong> {invoiceOrder.trackingNote}</div>
                )}
              </div>

              <div style={{ borderTop: '2px dashed #171717', borderBottom: '2px dashed #171717', padding: '10px 0', marginBottom: '12px' }}>
                {invoiceOrder.items.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '0.9rem', padding: '4px 0' }}>
                    <span>{item.name} × {item.quantity} (HSN {SELLER_GST_PROFILE.hsnCode})</span>
                    <span>₹{(Number(item.unitPaid || 0) * Number(item.quantity || 1)).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div style={{ background: '#FAF7F2', border: '2px solid #171717', padding: '10px 12px', marginBottom: '14px', fontSize: '0.82rem', fontWeight: 700 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                  <span>Taxable Value (Excl. 5% GST)</span>
                  <span>₹{taxInfo.taxableValue.toFixed(2)}</span>
                </div>
                {taxInfo.isIntraState ? (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                      <span>CGST (2.5%)</span>
                      <span>₹{taxInfo.cgst.toFixed(2)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                      <span>SGST (2.5%)</span>
                      <span>₹{taxInfo.sgst.toFixed(2)}</span>
                    </div>
                  </>
                ) : (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                    <span>IGST (5.0%)</span>
                    <span>₹{taxInfo.igst.toFixed(2)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #D6D3D1', paddingTop: '4px', marginTop: '4px', fontWeight: 900, color: '#2D114D' }}>
                  <span>Total Tax (GST 5%)</span>
                  <span>₹{taxInfo.totalTax.toFixed(2)}</span>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 900, fontSize: '1.15rem', marginBottom: '18px' }}>
                <span>GRAND TOTAL ({invoiceOrder.paymentMethod.toUpperCase()})</span>
                <span style={{ color: '#2D114D' }}>₹{invoiceOrder.finalTotal}</span>
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => window.print()} className="btn btn-primary" style={{ gap: '6px' }}>
                  <Printer size={16} /> PRINT / SAVE PDF
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

