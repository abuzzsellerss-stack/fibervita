import { SELLER_GST_PROFILE } from './gst';
import { SITE_URL, buildPageMetadata } from './seo';

export const POLICY_UPDATED_DATE = '2026-12-15';
export const SUPPORT_PHONE_DISPLAY = '+91 99090 25015';
export const SUPPORT_PHONE_TEL = 'tel:+919909025015';
export const SUPPORT_WHATSAPP_URL =
  'https://wa.me/919909025015?text=Hello%20FIBERVITA%20Support%2C%20I%20need%20help%20with%20my%20order.';
export const SUPPORT_EMAIL = 'satupharmtech@gmail.com';
export const FSSAI_NUMBER = '10726994001050';

export const POLICY_ROUTES = [
  { key: 'about', path: '/about', shortLabel: 'About Us' },
  { key: 'terms', path: '/terms', shortLabel: 'Terms & Conditions' },
  { key: 'privacy-policy', path: '/privacy-policy', shortLabel: 'Privacy Policy' },
  { key: 'refund-policy', path: '/refund-policy', shortLabel: 'Refund Policy' },
  { key: 'shipping-policy', path: '/shipping-policy', shortLabel: 'Shipping Policy' },
  { key: 'contact', path: '/contact', shortLabel: 'Contact Us' },
];

export const POLICIES = {
  about: {
    key: 'about',
    path: '/about',
    badge: 'OUR STORY & QUALITY',
    title: 'About Us | FIBERVITA India (SATU PHARMTECH LLP)',
    h1: 'About FIBERVITA',
    description:
      'Meet SATU PHARMTECH LLP — the Ahmedabad, Gujarat company behind FIBERVITA 100% natural prebiotic psyllium husk daily sachets.',
    summary:
      'FIBERVITA is an Indian digestive wellness brand by SATU PHARMTECH LLP (Ahmedabad, Gujarat), built to replace thick, chalky loose isabgol jars with clean, single-serve prebiotic psyllium husk sachets.',
    sections: [
      {
        heading: '1. Why We Built FIBERVITA',
        paragraphs: [
          'Most people know daily dietary fibre supports gut regularity and lightness, yet quit traditional loose isabgol within days because coarse flakes clump into sticky sludge.',
          'FIBERVITA refines pure Gujarat Plantago Ovata husk into measured single-serve sachets (Sun Orange 4.5g, Wild Strawberry 4.5g, and Plain Unflavoured 5.5g) with 0g added sugar, 100% vegetarian ingredients, and zero lumps.',
        ],
      },
      {
        heading: '2. Manufacturing & Regulatory Compliance',
        paragraphs: [
          `Marketed by ${SELLER_GST_PROFILE.legalName} (${SELLER_GST_PROFILE.registeredAddress}; GSTIN: ${SELLER_GST_PROFILE.gstin}; Central FSSAI Lic. No.: ${FSSAI_NUMBER}).`,
          'Manufactured in Gujarat by LivsKraft Healthcare (Pavan Ind. Park, Bakrol, Gujarat - 382430; FSSAI Lic. No.: 10721001000067) under strict quality and hygiene standards.',
        ],
      },
      {
        heading: '3. Customer Promise',
        paragraphs: [
          `Every order placed on ${SITE_URL} includes free Pan-India delivery (₹0), 0–1 business day dispatch from Ahmedabad, and a 30-day money-back guarantee on your first box. Reach us anytime at ${SUPPORT_EMAIL} or ${SUPPORT_PHONE_DISPLAY}.`,
        ],
      },
    ],
  },
  terms: {
    key: 'terms',
    path: '/terms',
    badge: 'LEGAL TERMS',
    title: 'Terms & Conditions | FIBERVITA India',
    h1: 'Terms & Conditions',
    description:
      'Terms of use and purchase conditions for shop.fibervita.in operated by SATU PHARMTECH LLP (Ahmedabad, India).',
    summary:
      'By browsing or purchasing from shop.fibervita.in, you agree to the terms below governing orders, GST-inclusive pricing, delivery, refunds, and responsible dietary supplement usage under SATU PHARMTECH LLP.',
    sections: [
      {
        heading: '1. Storefront Operator & Merchant Identity',
        paragraphs: [
          `This storefront (${SITE_URL}) is owned and operated by ${SELLER_GST_PROFILE.legalName}, marketing the consumer dietary fiber brand ${SELLER_GST_PROFILE.tradeName} from ${SELLER_GST_PROFILE.registeredAddress}. Registered GSTIN: ${SELLER_GST_PROFILE.gstin}; Central FSSAI Lic. No.: ${FSSAI_NUMBER}.`,
          'Throughout these Terms, "we", "us", and "FIBERVITA" refer to SATU PHARMTECH LLP, and "you" refers to any visitor, account holder, or purchaser on this website.',
        ],
      },
      {
        heading: '2. Eligibility & Account Accuracy',
        paragraphs: [
          'You confirm that you are at least 18 years old (or using the storefront under parent/guardian supervision) and that every name, phone number, email address, and delivery pincode entered at checkout is accurate and complete.',
        ],
      },
      {
        heading: '3. Pricing, Taxes & Promotional Codes',
        paragraphs: [
          `All product prices shown on ${SITE_URL} (including ₹820 MRP per 30-sachet box) are stated in Indian Rupees (INR) and are inclusive of 5% GST under HSN ${SELLER_GST_PROFILE.hsnCode}. Tax invoices are generated automatically against your order.`,
          'Promotional discounts (such as FIRST100, DUO150, and GUT300) apply per checkout eligibility rules and cannot be redeemed for cash or combined retroactively after payment completion.',
        ],
      },
      {
        heading: '4. Payments & Order Acceptance',
        paragraphs: [
          'Online prepaid payments (UPI, debit/credit cards, net banking, and wallets) and Cash on Delivery (COD) are processed securely through Cashfree Payments. An order is confirmed only after payment verification or COD order confirmation and inventory allocation.',
          'We reserve the right to cancel or refund any order affected by unserviceable pincodes, suspected fraud, or pricing/technical errors, in which case the full paid amount is refunded within 5–7 business days.',
        ],
      },
      {
        heading: '5. Dietary Supplement Disclaimer',
        paragraphs: [
          'FIBERVITA products (Zesty Orange, Sweet Strawberry, and Plain 100%) are Plantago Ovata (psyllium husk) daily dietary fiber supplements manufactured under FSSAI guidelines. Content on this website is informational only and does not replace medical advice. Consult a qualified physician if you are pregnant, nursing, have swallowing difficulties, or take prescription medication (always space psyllium 2 hours from oral medicines).',
        ],
      },
      {
        heading: '6. Intellectual Property & Governing Law',
        paragraphs: [
          'All trademarks, packaging artwork, product copy, guides, and graphics on shop.fibervita.in belong to SATU PHARMTECH LLP. These Terms are governed by the laws of India, with exclusive jurisdiction vested in the courts of Ahmedabad, Gujarat.',
        ],
      },
    ],
  },
  'privacy-policy': {
    key: 'privacy-policy',
    path: '/privacy-policy',
    badge: 'DATA PROTECTION',
    title: 'Privacy Policy | FIBERVITA India',
    h1: 'Privacy Policy',
    description:
      'How SATU PHARMTECH LLP collects, uses, secures, and protects personal & checkout information on shop.fibervita.in.',
    summary:
      'SATU PHARMTECH LLP respects your privacy. We collect strictly the contact, shipping, and session data required to process orders, ship via Shiprocket, handle payments via Cashfree Payments, and support your account.',
    sections: [
      {
        heading: '1. Information We Collect',
        paragraphs: [
          'When you register, place an order, or submit support inquiries on shop.fibervita.in, we collect your name, email address, phone number, shipping/billing address, pincode, and order items.',
          'We also record basic technical attribution and session security data (cookies, referral UTM parameters, and page/cart events) to keep your cart active and measure storefront performance.',
        ],
      },
      {
        heading: '2. Payment Security (Cashfree Payments)',
        paragraphs: [
          'All online payments are routed through Cashfree Payments over TLS-encrypted channels. FIBERVITA does not store your full debit/credit card number, CVV, bank login credentials, or UPI PIN on its own servers.',
        ],
      },
      {
        heading: '3. How We Use & Share Information',
        paragraphs: [
          'Your order and delivery information is shared strictly with essential fulfillment and payment partners—specifically Cashfree Payments (payment processing & refund settlements) and Shiprocket courier partners (parcel pickup, AWB tracking, and doorstep delivery).',
          'We never sell, rent, or trade your personal contact details to third-party data brokers.',
        ],
      },
      {
        heading: '4. Analytics & Cookies',
        paragraphs: [
          'With essential storefront cookies enabled, we use Google Analytics (GA4) and Meta Pixel / Conversions API solely to diagnose checkout issues, prevent duplicate event firing, and measure storefront conversion performance. You can clear cookies anytime through your browser settings.',
        ],
      },
      {
        heading: '5. Data Retention & Your Rights',
        paragraphs: [
          `Order and GST tax invoice records are retained as mandated under Indian tax law. To request access, correction, or deletion of non-statutory profile records, email ${SUPPORT_EMAIL} or call ${SUPPORT_PHONE_DISPLAY}.`,
        ],
      },
    ],
  },
  'refund-policy': {
    key: 'refund-policy',
    path: '/refund-policy',
    badge: 'RETURNS & REFUNDS',
    title: 'Refund & Cancellation Policy | FIBERVITA India',
    h1: 'Refund & Cancellation Policy',
    description:
      'Order cancellation rules, damaged-parcel replacement, 30-Day Money-Back Guarantee, and 5–7 day refund timeline at FIBERVITA.',
    summary:
      'Orders can be cancelled before dispatch for a 100% refund. First-time purchases are also covered by our 30-Day Money-Back Guarantee, and approved refunds settle to your original payment method in 5–7 business days.',
    sections: [
      {
        heading: '1. Order Cancellations (Before Dispatch)',
        paragraphs: [
          `Orders are normally dispatched within 24 hours (0–1 business day). To cancel an unshipped order, contact us immediately at ${SUPPORT_EMAIL} or WhatsApp/Call ${SUPPORT_PHONE_DISPLAY} with your Order ID before AWB generation. Approved pre-dispatch cancellations receive a 100% refund.`,
        ],
      },
      {
        heading: '2. Damaged, Tampered, or Wrong Item Delivered',
        paragraphs: [
          `If your box arrives crushed, seal-broken, leaking, or with the wrong flavor, email clear photos of the outer shipping label and product box to ${SUPPORT_EMAIL} (or WhatsApp ${SUPPORT_PHONE_DISPLAY}) within 48 hours of delivery. We will ship a free replacement or issue a full refund immediately.`,
        ],
      },
      {
        heading: '3. 30-Day Money-Back Guarantee',
        paragraphs: [
          `We stand behind FIBERVITA with a 30-Day Money-Back Guarantee on your first box purchase from ${SITE_URL}. If you are unsatisfied with smoothness, taste, or comfort within 30 days of delivery, reach out to ${SUPPORT_EMAIL} with your Order ID to initiate a hassle-free return/refund review.`,
        ],
      },
      {
        heading: '4. Return Pickup & Refund Processing Timeline',
        paragraphs: [
          'Where reverse pickup applies, our Shiprocket courier partner schedules pickup from your delivery address within 2–4 business days at zero return fee for eligible orders.',
          'Once a cancellation or return refund is approved, we initiate the refund through Cashfree Payments immediately. Funds reflect back in your original UPI handle, bank account, or card within 5–7 business days depending on your issuing bank.',
        ],
      },
    ],
  },
  'shipping-policy': {
    key: 'shipping-policy',
    path: '/shipping-policy',
    badge: 'DISPATCH & DELIVERY',
    title: 'Shipping & Delivery Policy | FIBERVITA India',
    h1: 'Shipping & Delivery Policy',
    description:
      'Free Pan-India shipping from Ahmedabad within 0–1 business day handling and 2–7 business days delivery via Shiprocket.',
    summary:
      'Every order placed on shop.fibervita.in qualifies for ₹0 free Pan-India shipping, dispatched within 0–1 business day from Ahmedabad, Gujarat and delivered within 2–7 business days across serviceable pincodes.',
    sections: [
      {
        heading: '1. Free Pan-India Shipping Charges',
        paragraphs: [
          'All orders (both Prepaid and Cash on Delivery) across India ship at zero shipping charge (₹0) directly from our fulfillment hub at B-410, Ratnaakar Nine Square, Vastrapur, Ahmedabad, Gujarat (380015), with no minimum cart threshold.',
        ],
      },
      {
        heading: '2. Handling & Dispatch Time',
        paragraphs: [
          'Confirmed orders placed before 2:00 PM IST on business days (Monday–Saturday) are packed and handed over to courier partners the same or next business day (0–1 business day handling time).',
        ],
      },
      {
        heading: '3. Estimated Delivery Timeline',
        paragraphs: [
          'Once dispatched via Shiprocket courier partners (DTDC, Xpressbees, Delhivery, or Amazon Shipping), parcels typically arrive within 2–4 business days in Gujarat and major metros, and 4–7 business days across rest-of-India and remote pincodes.',
        ],
      },
      {
        heading: '4. Tracking & Failed Delivery Re-Attempts',
        paragraphs: [
          `Tracking details (AWB number and live link) are accessible in your customer account and shared once shipped. Couriers make up to 3 delivery attempts. If a parcel returns due to an incorrect address or repeated unavailability, contact ${SUPPORT_EMAIL} or ${SUPPORT_PHONE_DISPLAY} to arrange re-dispatch.`,
        ],
      },
    ],
  },
  contact: {
    key: 'contact',
    path: '/contact',
    badge: 'CUSTOMER CARE & GRIEVANCE',
    title: 'Contact Us | FIBERVITA India (SATU PHARMTECH LLP)',
    h1: 'Contact Us & Merchant Support',
    description:
      'Official customer support, grievance officer, registered business address, GSTIN & FSSAI details for SATU PHARMTECH LLP (FIBERVITA).',
    summary:
      'Reach SATU PHARMTECH LLP customer support for order assistance, batch/FSSAI queries, cancellations, or grievance redressal Monday to Saturday between 10:00 AM and 6:30 PM IST.',
    sections: [
      {
        heading: '1. Registered Merchant & Brand Identity',
        paragraphs: [
          `Legal Entity: ${SELLER_GST_PROFILE.legalName}`,
          `Brand / Storefront: ${SELLER_GST_PROFILE.tradeName} (${SITE_URL})`,
          `Registered / Fulfillment Office: ${SELLER_GST_PROFILE.registeredAddress}`,
          `GSTIN: ${SELLER_GST_PROFILE.gstin} · Central FSSAI Lic. No.: ${FSSAI_NUMBER}`,
        ],
      },
      {
        heading: '2. Direct Customer Support Channels',
        paragraphs: [
          `Support Email: ${SUPPORT_EMAIL} (we respond to all order, refund, and billing inquiries within 24–48 business hours).`,
          `Phone & WhatsApp: ${SUPPORT_PHONE_DISPLAY} (Monday–Saturday, 10:00 AM – 6:30 PM IST).`,
        ],
      },
      {
        heading: '3. Grievance Redressal Officer',
        paragraphs: [
          `In accordance with the Consumer Protection (E-Commerce) Rules, 2020 and IT Act guidelines, any unresolved order, privacy, or compliance grievance may be addressed to our Grievance Team at ${SUPPORT_EMAIL} or by post at ${SELLER_GST_PROFILE.registeredAddress} with your Order ID and contact number. Acknowledgments are issued within 48 hours and resolved within 30 days.`,
        ],
      },
    ],
  },
};

export function buildPolicyMetadata(policy) {
  return buildPageMetadata({
    title: policy.title,
    description: policy.description,
    path: policy.path,
    keywords: [policy.h1, 'FIBERVITA', 'SATU PHARMTECH LLP', 'shop.fibervita.in'],
  });
}

export function buildPolicyJsonLd(policy) {
  const url = `${SITE_URL}${policy.path}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: policy.h1, item: url },
        ],
      },
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: policy.title,
        description: policy.description,
        dateModified: POLICY_UPDATED_DATE,
        inLanguage: 'en-IN',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
    ],
  };
}

