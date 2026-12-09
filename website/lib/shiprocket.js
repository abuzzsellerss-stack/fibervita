const SHIPROCKET_BASE_URL = 'https://apiv2.shiprocket.in/v1/external';
const DEFAULT_PICKUP_LOCATION = 'Primary';
const DEFAULT_PICKUP_PINCODE = '380015';
const UNIT_BOX_DIMS = { length: 14.5, breadth: 9.5, height: 7.5, weightKg: 0.21 };
const HSN_PSYLLIUM = '12119032';

let cachedToken = { token: '', expiresAt: 0 };

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'New Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
];

export function getShiprocketConfig() {
  return {
    email: String(process.env.SHIPROCKET_API_EMAIL || '').trim(),
    password: String(process.env.SHIPROCKET_API_PASSWORD || ''),
    pickupLocation: String(process.env.SHIPROCKET_PICKUP_LOCATION || DEFAULT_PICKUP_LOCATION).trim(),
    pickupPincode: String(process.env.SHIPROCKET_PICKUP_PINCODE || DEFAULT_PICKUP_PINCODE).trim(),
    webhookToken: String(process.env.SHIPROCKET_WEBHOOK_TOKEN || '').trim(),
  };
}

export function isShiprocketConfigured() {
  const cfg = getShiprocketConfig();
  return Boolean(cfg.email && cfg.password);
}

async function getShiprocketToken(forceRefresh = false) {
  const cfg = getShiprocketConfig();
  if (!cfg.email || !cfg.password) {
    throw new Error(
      'Shiprocket API credentials are missing. Set SHIPROCKET_API_EMAIL and SHIPROCKET_API_PASSWORD in .env.local.'
    );
  }

  if (!forceRefresh && cachedToken.token && Date.now() < cachedToken.expiresAt) {
    return cachedToken.token;
  }

  const res = await fetch(`${SHIPROCKET_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: cfg.email, password: cfg.password }),
    cache: 'no-store',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.token) {
    throw new Error(data?.message || `Shiprocket auth failed (${res.status})`);
  }

  // Tokens last 10 days; refresh after 9 days to stay safely ahead of expiry.
  cachedToken = {
    token: data.token,
    expiresAt: Date.now() + 9 * 24 * 60 * 60 * 1000,
  };
  return cachedToken.token;
}

async function shiprocketRequest(path, { method = 'GET', body } = {}, retryOnAuth = true) {
  const token = await getShiprocketToken(false);
  const res = await fetch(`${SHIPROCKET_BASE_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    cache: 'no-store',
  });

  if (res.status === 401 && retryOnAuth) {
    await getShiprocketToken(true);
    return shiprocketRequest(path, { method, body }, false);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const firstError =
      data?.message ||
      (data?.errors ? JSON.stringify(data.errors) : '') ||
      `Shiprocket HTTP ${res.status}`;
    throw new Error(firstError);
  }

  return data;
}

export function calculatePackageSpecs(items = []) {
  const totalBoxes = Math.max(
    1,
    items.reduce((sum, item) => sum + Math.max(1, Number(item.quantity) || 1), 0)
  );
  return {
    totalBoxes,
    length: UNIT_BOX_DIMS.length,
    breadth: UNIT_BOX_DIMS.breadth,
    height: Number((UNIT_BOX_DIMS.height * totalBoxes).toFixed(1)),
    weight: Number((UNIT_BOX_DIMS.weightKg * totalBoxes).toFixed(2)),
  };
}

export function parseShippingAddress(shippingDetails = {}) {
  const rawAddress = String(shippingDetails.address || '').trim();
  let pincode = String(shippingDetails.pincode || '').replace(/\D/g, '').slice(0, 6);
  if (!/^\d{6}$/.test(pincode)) {
    const match = rawAddress.match(/\b([1-9]\d{5})\b/);
    pincode = match ? match[1] : '';
  }

  let city = String(shippingDetails.city || '').trim();
  let state = String(shippingDetails.state || '').trim();

  if (!state && rawAddress) {
    const lower = rawAddress.toLowerCase();
    const matchedState = INDIAN_STATES.find((st) => lower.includes(st.toLowerCase()));
    if (matchedState) state = matchedState;
  }

  if (!city && rawAddress) {
    const cleaned = rawAddress
      .replace(/\b[1-9]\d{5}\b/g, '')
      .replace(new RegExp(state, 'i'), '')
      .split(',')
      .map((part) => part.replace(/^[\s\-–]+|[\s\-–]+$/g, '').trim())
      .filter(Boolean);
    city = cleaned.length > 0 ? cleaned[cleaned.length - 1] : '';
  }

  return {
    address: rawAddress || 'Address on order',
    pincode,
    city: city || 'Ahmedabad',
    state: state || 'Gujarat',
  };
}

function formatShiprocketOrderDate(isoDate) {
  const d = isoDate ? new Date(isoDate) : new Date();
  const safe = Number.isNaN(d.getTime()) ? new Date() : d;
  // Format as YYYY-MM-DD HH:mm in IST
  const ist = new Date(safe.getTime() + 5.5 * 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${ist.getUTCFullYear()}-${pad(ist.getUTCMonth() + 1)}-${pad(ist.getUTCDate())} ${pad(
    ist.getUTCHours()
  )}:${pad(ist.getUTCMinutes())}`;
}

function splitName(fullName = '') {
  const parts = String(fullName || 'Customer').trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return { firstName: parts[0] || 'Customer', lastName: 'User' };
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' '),
  };
}

export async function checkPincodeServiceability({ deliveryPincode, weightKg = 0.21, cod = 0 }) {
  const cfg = getShiprocketConfig();
  const cleanPin = String(deliveryPincode || '').replace(/\D/g, '').slice(0, 6);
  if (!/^[1-9]\d{5}$/.test(cleanPin)) {
    throw new Error('Enter a valid 6-digit Indian pincode.');
  }

  const query = new URLSearchParams({
    pickup_postcode: cfg.pickupPincode || DEFAULT_PICKUP_PINCODE,
    delivery_postcode: cleanPin,
    weight: String(Math.max(0.1, Number(weightKg) || 0.21)),
    cod: cod ? '1' : '0',
  });

  const res = await shiprocketRequest(`/courier/serviceability/?${query.toString()}`);
  const companies = Array.isArray(res?.data?.available_courier_companies)
    ? res.data.available_courier_companies
    : [];

  if (companies.length === 0) {
    return {
      serviceable: false,
      pincode: cleanPin,
      couriers: [],
      recommended: null,
    };
  }

  const sortedByEta = [...companies].sort(
    (a, b) => Number(a.estimated_delivery_days || 99) - Number(b.estimated_delivery_days || 99)
  );
  const recommendedId = res?.data?.recommended_courier_company_id;
  const recommended =
    companies.find((c) => c.courier_company_id === recommendedId) || sortedByEta[0];

  return {
    serviceable: true,
    pincode: cleanPin,
    recommended: {
      courierId: recommended.courier_company_id,
      courierName: recommended.courier_name,
      etd: recommended.etd || '',
      estimatedDays: Number(recommended.estimated_delivery_days || 4),
      rate: Number(recommended.rate || 0),
    },
    couriers: sortedByEta.slice(0, 5).map((c) => ({
      courierId: c.courier_company_id,
      courierName: c.courier_name,
      etd: c.etd || '',
      estimatedDays: Number(c.estimated_delivery_days || 4),
      rate: Number(c.rate || 0),
      rating: Number(c.rating || 0),
    })),
  };
}

export async function createShiprocketOrder(order) {
  const cfg = getShiprocketConfig();
  const shipping =
    typeof order.shipping_json === 'string'
      ? JSON.parse(order.shipping_json || '{}')
      : order.shippingDetails || {};
  const items =
    typeof order.items_json === 'string' ? JSON.parse(order.items_json || '[]') : order.items || [];

  const parsedAddr = parseShippingAddress(shipping);
  if (!/^[1-9]\d{5}$/.test(parsedAddr.pincode)) {
    throw new Error(`Order ${order.id} is missing a valid 6-digit delivery pincode.`);
  }

  const phone = String(shipping.phone || order.guest_phone || '').replace(/\D/g, '').slice(-10);
  if (!/^\d{10}$/.test(phone)) {
    throw new Error(`Order ${order.id} is missing a valid 10-digit customer phone number.`);
  }

  const { firstName, lastName } = splitName(shipping.name || order.guest_name || 'Customer');
  const pkg = calculatePackageSpecs(items);
  const isCod =
    String(order.payment_status || '').toUpperCase() === 'COD' ||
    String(order.payment_method || '').toLowerCase().includes('cod');

  const payload = {
    order_id: order.id,
    order_date: formatShiprocketOrderDate(order.created_at),
    pickup_location: cfg.pickupLocation || DEFAULT_PICKUP_LOCATION,
    billing_customer_name: firstName,
    billing_last_name: lastName,
    billing_address: parsedAddr.address.slice(0, 190),
    billing_city: parsedAddr.city,
    billing_pincode: parsedAddr.pincode,
    billing_state: parsedAddr.state,
    billing_country: 'India',
    billing_email: shipping.email || 'care@fibervita.in',
    billing_phone: phone,
    shipping_is_billing: true,
    order_items: items.map((item) => ({
      name: item.name || item.shortTitle || 'FIBERVITA Psyllium Husk',
      sku: `FV-${String(item.id || 'ITEM').toUpperCase()}`,
      units: Math.max(1, Number(item.quantity) || 1),
      selling_price: Number(item.unitPaid || item.price || 820),
      hsn: HSN_PSYLLIUM,
    })),
    payment_method: isCod ? 'COD' : 'Prepaid',
    shipping_charges: 0,
    total_discount: Number(order.discount_total || 0),
    sub_total: Number(order.final_total || 0),
    length: pkg.length,
    breadth: pkg.breadth,
    height: pkg.height,
    weight: pkg.weight,
  };

  const res = await shiprocketRequest('/orders/create/adhoc', {
    method: 'POST',
    body: payload,
  });

  if (!res?.order_id && !res?.shipment_id) {
    throw new Error(res?.message || 'Shiprocket did not return an order_id / shipment_id.');
  }

  return {
    shiprocketOrderId: String(res.order_id || ''),
    shipmentId: String(res.shipment_id || ''),
    awbCode: String(res.awb_code || ''),
    courierName: String(res.courier_name || ''),
    status: String(res.status || 'NEW'),
  };
}

export async function assignShiprocketAwb({ shipmentId, courierId } = {}) {
  if (!shipmentId) {
    throw new Error('Shiprocket shipmentId is required to assign AWB.');
  }

  const body = { shipment_id: Number(shipmentId) || shipmentId };
  if (courierId) {
    body.courier_id = Number(courierId) || courierId;
  }

  const res = await shiprocketRequest('/courier/assign/awb', {
    method: 'POST',
    body,
  });

  const inner = res?.response?.data || res?.data || res;
  const awbCode = String(inner?.awb_code || '');
  if (!awbCode) {
    throw new Error(res?.message || inner?.message || 'Shiprocket did not assign an AWB.');
  }

  return {
    awbCode,
    courierName: String(inner?.courier_name || ''),
    trackingUrl: `https://shiprocket.co/tracking/${encodeURIComponent(awbCode)}`,
  };
}

export async function generateShiprocketLabel(shipmentId) {
  if (!shipmentId) throw new Error('shipmentId is required to generate shipping label.');
  const res = await shiprocketRequest('/courier/generate/label', {
    method: 'POST',
    body: { shipment_id: [Number(shipmentId) || shipmentId] },
  });
  return String(res?.label_url || '');
}

export async function requestShiprocketPickup(shipmentId) {
  if (!shipmentId) throw new Error('shipmentId is required to schedule pickup.');
  return shiprocketRequest('/courier/generate/pickup', {
    method: 'POST',
    body: { shipment_id: [Number(shipmentId) || shipmentId] },
  });
}

export async function trackShiprocketByAwb(awbCode) {
  if (!awbCode) throw new Error('AWB code is required.');
  const res = await shiprocketRequest(`/courier/track/awb/${encodeURIComponent(awbCode)}`);
  const td = res?.tracking_data || {};
  const shipmentTrack = Array.isArray(td?.shipment_track) ? td.shipment_track[0] || {} : {};
  const activities = Array.isArray(td?.shipment_track_activities)
    ? td.shipment_track_activities
    : [];

  return {
    currentStatus: String(shipmentTrack.current_status || td?.shipment_status || ''),
    courierName: String(shipmentTrack.courier_name || ''),
    etd: String(td?.etd || shipmentTrack.edd || ''),
    trackingUrl: String(td?.track_url || `https://shiprocket.co/tracking/${encodeURIComponent(awbCode)}`),
    scans: activities.slice(0, 12).map((act) => ({
      date: String(act.date || ''),
      status: String(act.status || act['sr-status-label'] || ''),
      activity: String(act.activity || ''),
      location: String(act.location || ''),
    })),
  };
}

export function mapShiprocketStatusToLocal(srStatus, fallbackStatus) {
  const s = String(srStatus || '').toUpperCase();
  if (!s) return fallbackStatus || 'Confirmed • Packing in Ahmedabad';
  if (s.includes('DELIVERED') && !s.includes('RTO') && !s.includes('UNDELIVERED')) {
    return 'Delivered';
  }
  if (s.includes('OUT FOR DELIVERY')) return 'Out for Delivery';
  if (s.includes('IN TRANSIT') || s.includes('REACHED') || s.includes('DISPATCH')) {
    return 'In Transit';
  }
  if (s.includes('PICKED UP') || s.includes('SHIPPED') || s.includes('MANIFEST')) {
    return 'Dispatched';
  }
  if (s.includes('CANCEL')) return 'Cancelled';
  if (s.includes('RTO')) return 'In Transit';
  return fallbackStatus || 'Confirmed • Packing in Ahmedabad';
}

