'use client';

import { useCallback, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Download, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

const DISMISS_STORAGE_KEY = 'fibervita_pwa_dismissed_at';
const INSTALLED_STORAGE_KEY = 'fibervita_pwa_installed';
const DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;
const EXCLUDED_ROUTE_PREFIXES = ['/admin', '/login', '/checkout'];

function isExcludedRoute(pathname) {
  if (!pathname) return false;
  return EXCLUDED_ROUTE_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function isMobileViewport() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(max-width: 768px)').matches;
}

function isStandaloneMode() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true ||
    document.referrer.startsWith('android-app://')
  );
}

function isAppleMobileDevice() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isIPadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  return isIOS || isIPadOS;
}

function readCooldownActive() {
  try {
    const raw = localStorage.getItem(DISMISS_STORAGE_KEY);
    if (!raw) return false;
    const timestamp = Number(raw);
    return Number.isFinite(timestamp) && Date.now() - timestamp < DISMISS_COOLDOWN_MS;
  } catch {
    return false;
  }
}

function persistDismissCooldown() {
  try {
    localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function readMarkedInstalled() {
  try {
    return localStorage.getItem(INSTALLED_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function persistInstalledFlag(installed) {
  try {
    if (installed) {
      localStorage.setItem(INSTALLED_STORAGE_KEY, '1');
    } else {
      localStorage.removeItem(INSTALLED_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function AppleShareIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3v12" />
      <path d="m7 8 5-5 5 5" />
      <path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
    </svg>
  );
}

function AddHomeIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M12 8v8" />
      <path d="M8 12h8" />
    </svg>
  );
}

export default function InstallAppBanner() {
  const pathname = usePathname();
  const { isCartOpen } = useCart();

  const [ready, setReady] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isDismissed, setIsDismissed] = useState(true);
  const [isInstalled, setIsInstalled] = useState(false);
  const [hasStickyCart, setHasStickyCart] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showManualHint, setShowManualHint] = useState(false);

  // Register minimal network-first Service Worker across the storefront
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
      // Service worker registration failed (e.g. insecure origin); ignore silently
    });
  }, []);

  // Initialize environment, cooldown, and native install prompt listeners
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mobileMq = window.matchMedia('(max-width: 768px)');
    const standaloneMq = window.matchMedia('(display-mode: standalone)');

    const syncEnvironment = () => {
      setIsMobile(mobileMq.matches);
      setIsStandalone(isStandaloneMode());
    };

    syncEnvironment();
    setIsIOS(isAppleMobileDevice());
    setIsDismissed(readCooldownActive());
    setIsInstalled(readMarkedInstalled());

    if (window.__deferredInstallPrompt) {
      setDeferredPrompt(window.__deferredInstallPrompt);
      persistInstalledFlag(false);
      setIsInstalled(false);
    }

    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      window.__deferredInstallPrompt = event;
      setDeferredPrompt(event);
      persistInstalledFlag(false);
      setIsInstalled(false);
    };

    const handlePromptReady = () => {
      if (window.__deferredInstallPrompt) {
        setDeferredPrompt(window.__deferredInstallPrompt);
        persistInstalledFlag(false);
        setIsInstalled(false);
      }
    };

    const handleAppInstalled = () => {
      window.__deferredInstallPrompt = null;
      setDeferredPrompt(null);
      persistInstalledFlag(true);
      setIsInstalled(true);
    };

    mobileMq.addEventListener('change', syncEnvironment);
    standaloneMq.addEventListener('change', syncEnvironment);
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('fibervita:installpromptready', handlePromptReady);
    window.addEventListener('appinstalled', handleAppInstalled);
    setReady(true);

    return () => {
      mobileMq.removeEventListener('change', syncEnvironment);
      standaloneMq.removeEventListener('change', syncEnvironment);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('fibervita:installpromptready', handlePromptReady);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  // Detect sticky mobile Add-to-Cart bar on product pages so banner clears both it and WhatsApp
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const checkStickyBar = () => {
      setHasStickyCart(Boolean(document.querySelector('.sticky-mobile-cart')));
    };
    checkStickyBar();
    const rafId = window.requestAnimationFrame(checkStickyBar);
    return () => window.cancelAnimationFrame(rafId);
  }, [pathname]);

  const handleDismiss = useCallback(() => {
    persistDismissCooldown();
    setIsDismissed(true);
    setShowManualHint(false);
  }, []);

  const handleAndroidInstall = useCallback(async () => {
    const promptEvent = deferredPrompt || (typeof window !== 'undefined' ? window.__deferredInstallPrompt : null);
    if (!promptEvent) {
      setShowManualHint((prev) => !prev);
      return;
    }

    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (typeof window !== 'undefined') {
        window.__deferredInstallPrompt = null;
      }
      setDeferredPrompt(null);

      if (choice?.outcome === 'accepted') {
        persistInstalledFlag(true);
        setIsInstalled(true);
      } else {
        persistDismissCooldown();
        setIsDismissed(true);
      }
    } catch {
      setShowManualHint(true);
    }
  }, [deferredPrompt]);

  const shouldShow =
    ready &&
    isMobile &&
    !isStandalone &&
    !isInstalled &&
    !isDismissed &&
    !isCartOpen &&
    !isExcludedRoute(pathname);

  if (!shouldShow) return null;

  return (
    <aside
      className={`pwa-install-banner${hasStickyCart ? ' is-above-sticky-cart' : ''}`}
      role="region"
      aria-label="Install FIBERVITA mobile app"
    >
      <div className="pwa-install-top">
        <div className="pwa-install-brand">
          <img
            src="/icons/icon-192x192.png"
            alt="FIBERVITA app icon"
            width={44}
            height={44}
            className="pwa-install-icon"
          />
          <div className="pwa-install-copy">
            <div className="pwa-install-title">Install FIBERVITA App</div>
            <div className="pwa-install-sub">
              {isIOS
                ? '1-tap home screen access & faster reorder'
                : 'Faster checkout & 1-tap daily reorder'}
            </div>
          </div>
        </div>

        <div className="pwa-install-actions">
          {!isIOS && (
            <button
              type="button"
              onClick={handleAndroidInstall}
              className="pwa-install-btn"
            >
              <Download size={15} strokeWidth={2.5} aria-hidden="true" />
              <span>Install</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleDismiss}
            className="pwa-install-close"
            aria-label="Dismiss install app banner"
          >
            <X size={18} strokeWidth={2.5} aria-hidden="true" />
          </button>
        </div>
      </div>

      {isIOS && (
        <div className="pwa-ios-guide">
          <span className="pwa-ios-step">
            Tap <AppleShareIcon /> <strong>Share</strong>
          </span>
          <span className="pwa-ios-arrow" aria-hidden="true">→</span>
          <span className="pwa-ios-step">
            <AddHomeIcon /> <strong>Add to Home Screen</strong>
          </span>
        </div>
      )}

      {!isIOS && showManualHint && (
        <div className="pwa-manual-hint">
          Open your browser menu (<strong>⋮</strong>) and tap <strong>Add to Home screen</strong>.
        </div>
      )}
    </aside>
  );
}

