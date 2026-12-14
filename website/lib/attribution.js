'use client';

const ATTRIBUTION_STORAGE_KEY = 'fv_attribution_v1';
const ATTRIBUTION_PARAM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'utm_id',
  'fbclid',
  'gclid',
];

function readCookie(name) {
  if (typeof document === 'undefined' || !document.cookie) return '';
  const prefix = `${name}=`;
  const parts = document.cookie.split(';');
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length));
    }
  }
  return '';
}

function cleanParamValue(raw, maxLen = 150) {
  return String(raw || '').trim().slice(0, maxLen);
}

/**
 * Capture UTM parameters and ad click IDs (fbclid, gclid, _fbp, _fbc) from the
 * current browser URL into localStorage so checkout and server CAPI preserve attribution.
 */
export function captureAttributionFromUrl() {
  if (typeof window === 'undefined') return {};

  let existing = {};
  try {
    const raw = window.localStorage?.getItem(ATTRIBUTION_STORAGE_KEY);
    if (raw) existing = JSON.parse(raw) || {};
  } catch {
    existing = {};
  }

  const params = new URLSearchParams(window.location.search || '');
  const next = { ...existing };
  let hasCampaignTouch = false;

  for (const key of ATTRIBUTION_PARAM_KEYS) {
    const val = cleanParamValue(params.get(key));
    if (val) {
      next[key] = key.startsWith('utm_') ? val.toLowerCase() : val;
      hasCampaignTouch = true;
    }
  }

  const fbp = cleanParamValue(readCookie('_fbp'), 180);
  if (fbp) next.fbp = fbp;

  let fbc = cleanParamValue(readCookie('_fbc'), 180);
  if (!fbc && next.fbclid) {
    fbc = `fb.1.${Math.floor(Date.now() / 1000)}.${next.fbclid}`;
  }
  if (fbc) next.fbc = fbc;

  if (!next.landing_page || hasCampaignTouch) {
    next.landing_page = `${window.location.pathname}${window.location.search}`.slice(0, 300);
  }
  if (!next.referrer && typeof document !== 'undefined' && document.referrer) {
    next.referrer = document.referrer.slice(0, 300);
  }
  if (hasCampaignTouch || !next.captured_at) {
    next.captured_at = new Date().toISOString();
  }

  try {
    window.localStorage?.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }

  return next;
}

/**
 * Read persisted UTM parameters, click IDs, and Meta browser cookies for checkout attribution.
 */
export function getStoredAttribution() {
  if (typeof window === 'undefined') return {};
  const captured = captureAttributionFromUrl();
  const out = {};
  for (const key of [...ATTRIBUTION_PARAM_KEYS, 'fbp', 'fbc', 'landing_page', 'referrer', 'captured_at']) {
    if (captured[key]) out[key] = captured[key];
  }
  return out;
}

