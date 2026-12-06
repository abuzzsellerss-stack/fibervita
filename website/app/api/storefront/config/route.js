import { listProducts, listPromoOffers } from '../../../../lib/db';
import { SUBSCRIPTION_DISCOUNT_RATE } from '../../../../lib/catalog';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const products = listProducts({ includeInactive: false });
    const promoOffers = listPromoOffers({ includeInactive: false });
    return Response.json({
      products,
      promoOffers,
      subscriptionDiscountRate: SUBSCRIPTION_DISCOUNT_RATE,
    });
  } catch (err) {
    console.error('Storefront config error:', err);
    return Response.json({ error: 'Unable to load storefront configuration' }, { status: 500 });
  }
}

