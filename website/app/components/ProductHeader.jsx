'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Menu, X, User } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function ProductHeader({ currentSlug = '', isGuidePage = false }) {
  const { totalItems, setIsCartOpen } = useCart();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const accountLabel = user ? user.name.split(' ')[0].toUpperCase() : 'LOGIN';

  return (
    <>
      <nav className="navbar">
        <Link href="/" className="nav-brand-logo">
          <img
            src="/fibervita_horizontal_purple.png"
            alt="FIBERVITA"
            className="nav-logo-img"
          />
        </Link>

        <div className="nav-links">
          <Link href="/">HOME</Link>
          <Link
            href="/orange"
            style={
              currentSlug === 'orange'
                ? { borderBottom: '3px solid var(--accent-orange)', color: 'var(--accent-orange)' }
                : undefined
            }
          >
            ORANGE
          </Link>
          <Link
            href="/strawberry"
            style={
              currentSlug === 'strawberry'
                ? { borderBottom: '3px solid var(--accent-strawberry)', color: 'var(--accent-strawberry)' }
                : undefined
            }
          >
            STRAWBERRY
          </Link>
          <Link
            href="/plain"
            style={
              currentSlug === 'plain'
                ? { borderBottom: '3px solid var(--accent-yellow)', color: '#B86B1E' }
                : undefined
            }
          >
            PLAIN
          </Link>
          <Link
            href="/guides"
            style={
              currentSlug === 'guides'
                ? { borderBottom: '3px solid var(--accent-plum)', color: 'var(--bg-plum)' }
                : undefined
            }
          >
            GUIDES
          </Link>
          {!isGuidePage && <a href="#daily-life">LIFE IMPACT</a>}
          {!isGuidePage && <a href="#reviews">REVIEWS</a>}
          <Link href="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#2D114D' }}>
            <User size={15} strokeWidth={2.5} />
            <span>{accountLabel}</span>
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

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={() => setIsCartOpen(true)}
            aria-label="Open cart"
            className="btn"
            style={{
              padding: '8px 14px',
              fontSize: '0.9rem',
              fontWeight: 800,
              gap: '7px',
              background: '#FFF4DD',
              border: '3px solid #171717',
              boxShadow: '4px 4px 0px #171717',
              whiteSpace: 'nowrap',
            }}
          >
            <ShoppingBag size={18} />
            <span>BAG</span>
            <span
              style={{
                background: 'var(--bg-plum)',
                color: 'var(--accent-yellow)',
                borderRadius: '999px',
                fontSize: '0.78rem',
                padding: '1px 8px',
                fontWeight: 800,
              }}
            >
              {totalItems}
            </span>
          </button>

          <a
            href={isGuidePage ? '/#products' : '#buy-box'}
            className="btn btn-strawberry nav-cta pdp-hide-mobile-cta"
            style={{ whiteSpace: 'nowrap' }}
          >
            ORDER NOW
          </a>

          <button className="menu-toggle" onClick={() => setMenuOpen(true)} aria-label="Open menu">
            <Menu size={30} color="#171717" />
          </button>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {menuOpen && (
        <div className="mobile-menu-overlay">
          <div className="mobile-menu-header">
            <Link href="/" className="nav-brand-logo" onClick={() => setMenuOpen(false)}>
              <img
                src="/fibervita_horizontal_purple.png"
                alt="FIBERVITA"
                className="nav-logo-img"
              />
            </Link>
            <button className="menu-toggle" onClick={() => setMenuOpen(false)} aria-label="Close menu">
              <X size={32} color="#171717" />
            </button>
          </div>
          <div className="mobile-menu-links">
            <Link href="/" onClick={() => setMenuOpen(false)}>HOME</Link>
            <Link href="/orange" onClick={() => setMenuOpen(false)}>ZESTY ORANGE</Link>
            <Link href="/strawberry" onClick={() => setMenuOpen(false)}>SWEET STRAWBERRY</Link>
            <Link href="/plain" onClick={() => setMenuOpen(false)}>PLAIN 100%</Link>
            <Link href="/guides" onClick={() => setMenuOpen(false)}>FIBER GUIDES</Link>
            {!isGuidePage && (
              <>
                <a href="#daily-life" onClick={() => setMenuOpen(false)}>DAILY LIFE IMPACT</a>
                <a href="#nutrition" onClick={() => setMenuOpen(false)}>NUTRITION &amp; SPECS</a>
                <a href="#reviews" onClick={() => setMenuOpen(false)}>REVIEWS</a>
              </>
            )}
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
    </>
  );
}
