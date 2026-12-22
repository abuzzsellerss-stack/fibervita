'use client';

import { useEffect } from 'react';

const PRODUCTS_DATA = [
  {
    id: 'orange',
    name: 'FIBERVITA Sun Orange Psyllium Husk Sachets (30 × 4.5g)',
    flavour: 'Sun Orange',
    mrpInr: 820,
    dietaryFibrePerSachet: '3.5g',
    addedSugar: '0g',
    url: 'https://shop.fibervita.in/orange',
  },
  {
    id: 'strawberry',
    name: 'FIBERVITA Wild Strawberry Psyllium Husk Sachets (30 × 4.5g)',
    flavour: 'Wild Strawberry',
    mrpInr: 820,
    dietaryFibrePerSachet: '3.5g',
    addedSugar: '0g',
    url: 'https://shop.fibervita.in/strawberry',
  },
  {
    id: 'plain',
    name: 'FIBERVITA Plain Unflavoured Psyllium Husk Sachets (30 × 5.5g)',
    flavour: 'Plain Unflavoured',
    mrpInr: 820,
    dietaryFibrePerSachet: '4.4g',
    addedSugar: '0g',
    url: 'https://shop.fibervita.in/plain',
  },
];

const STORE_INFO = {
  brand: 'FIBERVITA',
  legalEntity: 'SATU PHARMTECH LLP',
  gstin: '24AFLFS9322P1Z9',
  fssai: '10726994001050',
  address: 'B-410, Ratnaakar Nine Square, Opp. ITC Narmada Hotel, Vastrapur, Ahmedabad, Gujarat - 380015, India',
  phone: '+91 99090 25015',
  email: 'satupharmtech@gmail.com',
  shipping: 'Free Pan-India shipping (₹0), 0-1 business day handling, 2-7 business days delivery',
  returns: '30-day money-back guarantee on first box purchase, ₹0 return fee',
  urls: {
    home: 'https://shop.fibervita.in',
    about: 'https://shop.fibervita.in/about',
    contact: 'https://shop.fibervita.in/contact',
    shippingPolicy: 'https://shop.fibervita.in/shipping-policy',
    refundPolicy: 'https://shop.fibervita.in/refund-policy',
    privacyPolicy: 'https://shop.fibervita.in/privacy-policy',
    terms: 'https://shop.fibervita.in/terms',
  },
};

export default function WebMcpTools() {
  useEffect(() => {
    if (typeof navigator === 'undefined') return;
    const mc = navigator.modelContext;
    if (!mc || typeof mc.registerTool !== 'function') return;

    const tools = [
      {
        name: 'list_fibervita_products',
        description: 'List all FIBERVITA prebiotic psyllium husk sachet variants with MRP, fibre per sachet, and product URLs.',
        inputSchema: {
          type: 'object',
          properties: {},
          additionalProperties: false,
        },
        execute: async () => ({
          content: [{ type: 'text', text: JSON.stringify(PRODUCTS_DATA, null, 2) }],
        }),
      },
      {
        name: 'get_fibervita_product',
        description: 'Get details for a specific FIBERVITA flavour (orange, strawberry, or plain).',
        inputSchema: {
          type: 'object',
          properties: {
            slug: {
              type: 'string',
              enum: ['orange', 'strawberry', 'plain'],
              description: 'Product flavour slug',
            },
          },
          required: ['slug'],
          additionalProperties: false,
        },
        execute: async ({ slug } = {}) => {
          const item = PRODUCTS_DATA.find((p) => p.id === slug) || PRODUCTS_DATA[0];
          return {
            content: [{ type: 'text', text: JSON.stringify(item, null, 2) }],
          };
        },
      },
      {
        name: 'get_fibervita_store_info',
        description: 'Get verified merchant identity, GSTIN, FSSAI license, customer support contact, shipping, and return policies for FIBERVITA India.',
        inputSchema: {
          type: 'object',
          properties: {},
          additionalProperties: false,
        },
        execute: async () => ({
          content: [{ type: 'text', text: JSON.stringify(STORE_INFO, null, 2) }],
        }),
      },
    ];

    for (const tool of tools) {
      try {
        mc.registerTool(tool);
      } catch {
        // Ignore duplicate registration across client transitions
      }
    }
  }, []);

  return null;
}

