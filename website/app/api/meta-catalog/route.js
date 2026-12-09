import { listProducts } from '../../../lib/db';
import { buildMetaCatalogItems } from '../../../lib/meta';
import { BRAND_NAME, SITE_URL } from '../../../lib/seo';

export const dynamic = 'force-dynamic';

function escapeXml(value = '') {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeCsv(value = '') {
  const text = String(value ?? '');
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function renderXmlFeed(items) {
  const itemNodes = items
    .map((item) => {
      const additionalImages = item.additionalImageLinks
        .map((url) => `      <g:additional_image_link>${escapeXml(url)}</g:additional_image_link>`)
        .join('\n');

      return `    <item>
      <g:id>${escapeXml(item.id)}</g:id>
      <g:item_group_id>${escapeXml(item.itemGroupId)}</g:item_group_id>
      <g:title>${escapeXml(item.title)}</g:title>
      <g:description>${escapeXml(item.description)}</g:description>
      <g:availability>${escapeXml(item.availability)}</g:availability>
      <g:condition>${escapeXml(item.condition)}</g:condition>
      <g:price>${escapeXml(item.priceFormatted)}</g:price>
      <g:link>${escapeXml(item.link)}</g:link>
      <g:image_link>${escapeXml(item.imageLink)}</g:image_link>
${additionalImages}
      <g:brand>${escapeXml(item.brand)}</g:brand>
      <g:gtin>${escapeXml(item.gtin)}</g:gtin>
      <g:mpn>${escapeXml(item.mpn)}</g:mpn>
      <g:google_product_category>${escapeXml(item.googleProductCategory)}</g:google_product_category>
      <g:product_type>${escapeXml(item.productType)}</g:product_type>
      <g:flavor>${escapeXml(item.flavor)}</g:flavor>
      <g:size>${escapeXml(item.size)}</g:size>
      <g:shipping_weight>${escapeXml(item.shippingWeight)}</g:shipping_weight>
      <g:inventory>${item.inventory}</g:inventory>
      <g:shipping>
        <g:country>IN</g:country>
        <g:service>Free Express Delivery</g:service>
        <g:price>0.00 INR</g:price>
      </g:shipping>
    </item>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>${escapeXml(BRAND_NAME)} Product Catalog</title>
    <link>${escapeXml(SITE_URL)}</link>
    <description>Official Meta Commerce Manager &amp; Google Merchant product feed for ${escapeXml(BRAND_NAME)}.</description>
${itemNodes}
  </channel>
</rss>`;
}

function renderCsvFeed(items) {
  const headers = [
    'id',
    'item_group_id',
    'title',
    'description',
    'availability',
    'condition',
    'price',
    'link',
    'image_link',
    'additional_image_link',
    'brand',
    'gtin',
    'mpn',
    'google_product_category',
    'product_type',
    'flavor',
    'size',
    'shipping_weight',
    'quantity_to_sell_on_facebook',
  ];

  const rows = items.map((item) =>
    [
      item.id,
      item.itemGroupId,
      item.title,
      item.description,
      item.availability,
      item.condition,
      item.priceFormatted,
      item.link,
      item.imageLink,
      item.additionalImageLinks.join(','),
      item.brand,
      item.gtin,
      item.mpn,
      item.googleProductCategory,
      item.productType,
      item.flavor,
      item.size,
      item.shippingWeight,
      item.inventory,
    ]
      .map(escapeCsv)
      .join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const format = String(searchParams.get('format') || 'xml').toLowerCase();
    const dbProducts = listProducts({ includeInactive: true });
    const items = buildMetaCatalogItems(dbProducts);

    if (format === 'csv') {
      return new Response(renderCsvFeed(items), {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'inline; filename="fibervita-meta-catalog.csv"',
          'Cache-Control': 'no-store',
        },
      });
    }

    return new Response(renderXmlFeed(items), {
      status: 200,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('Meta catalog feed error:', err);
    return Response.json({ ok: false, error: 'Unable to generate Meta catalog feed' }, { status: 500 });
  }
}

