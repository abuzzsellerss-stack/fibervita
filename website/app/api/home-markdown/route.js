import { NextResponse } from 'next/server';

const HOME_MARKDOWN = `# FIBERVITA India — Prebiotic Psyllium Husk Sachets

> Plant-based prebiotic psyllium husk (isabgol) sachets by **SATU PHARMTECH LLP**, Ahmedabad, India. 0g added sugar, zero lumps, 100% vegetarian, non-habitual daily dietary fibre.

## Products (30 Single-Serve Sachets per Box — ₹820 MRP)
- **Sun Orange (30 × 4.5g):** 3.5g dietary fibre per sachet, crisp natural citrus, 0g added sugar — https://shop.fibervita.in/orange
- **Wild Strawberry (30 × 4.5g):** 3.5g dietary fibre per sachet, smooth berry flavour, 0g added sugar — https://shop.fibervita.in/strawberry
- **Plain Unflavoured (30 × 5.5g):** 4.4g pure Gujarat isabgol fibre per sachet, neutral taste for water, warm dal, curd, or shakes — https://shop.fibervita.in/plain

## Offers & Delivery
- **FIRST100:** ₹100 OFF first box
- **DUO150:** ₹150 OFF 2-box combo
- **GUT300:** ₹300 OFF 3-box trio
- **Shipping:** Free Pan-India delivery (₹0), 0–1 business day dispatch, 2–7 business days delivery
- **Returns:** 30-day money-back guarantee on first box purchase (₹0 return fee)

## Merchant Identity & Policies
- **Legal Entity:** SATU PHARMTECH LLP
- **GSTIN:** 24AFLFS9322P1Z9 · **Central FSSAI:** 10726994001050
- **Registered Address:** B-410, Ratnaakar Nine Square, Opp. ITC Narmada Hotel, Vastrapur, Ahmedabad, Gujarat 380015, India
- **Support:** +91 99090 25015 · satupharmtech@gmail.com
- **Pages:** [About Us](https://shop.fibervita.in/about) · [Contact](https://shop.fibervita.in/contact) · [Shipping Policy](https://shop.fibervita.in/shipping-policy) · [Refund Policy](https://shop.fibervita.in/refund-policy) · [Privacy Policy](https://shop.fibervita.in/privacy-policy) · [Terms & Conditions](https://shop.fibervita.in/terms) · [Guides](https://shop.fibervita.in/guides)
`;

export function GET() {
  return new NextResponse(HOME_MARKDOWN, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Vary': 'Accept',
      'Link': '</llms.txt>; rel="alternate"; type="text/plain", </.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json"',
    },
  });
}

