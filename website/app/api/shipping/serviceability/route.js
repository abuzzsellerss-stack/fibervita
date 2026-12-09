import { NextResponse } from 'next/server';
import {
  checkPincodeServiceability,
  isShiprocketConfigured,
} from '../../../../lib/shiprocket';

export const dynamic = 'force-dynamic';

function formatFallbackWindow() {
  return {
    ok: true,
    live: false,
    serviceable: true,
    courierName: 'Express Courier',
    estimatedDays: 5,
    etd: '2–7 business days',
    message: 'Free Express Delivery across India (Dispatches within 24 hrs)',
  };
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const pincode = String(searchParams.get('pincode') || '')
      .replace(/\D/g, '')
      .slice(0, 6);
    const qty = Math.max(1, Math.min(10, Number(searchParams.get('qty') || 1)));

    if (!/^[1-9]\d{5}$/.test(pincode)) {
      return NextResponse.json(
        { ok: false, error: 'Please enter a valid 6-digit Indian pincode.' },
        { status: 400 }
      );
    }

    if (!isShiprocketConfigured()) {
      return NextResponse.json({
        ...formatFallbackWindow(),
        pincode,
      });
    }

    const weightKg = Number((0.21 * qty).toFixed(2));
    const result = await checkPincodeServiceability({
      deliveryPincode: pincode,
      weightKg,
      cod: 0,
    });

    if (!result.serviceable || !result.recommended) {
      return NextResponse.json({
        ok: true,
        live: true,
        serviceable: false,
        pincode,
        message: 'Courier pickup may require manual dispatch for this pincode. Contact support on WhatsApp.',
      });
    }

    return NextResponse.json({
      ok: true,
      live: true,
      serviceable: true,
      pincode,
      courierName: result.recommended.courierName,
      estimatedDays: result.recommended.estimatedDays,
      etd: result.recommended.etd || `${result.recommended.estimatedDays} days`,
      message: `Free Express Delivery via ${result.recommended.courierName}${
        result.recommended.etd ? ` • Est. by ${result.recommended.etd}` : ''
      }`,
      couriers: result.couriers,
    });
  } catch (err) {
    console.warn('Shiprocket serviceability check fallback:', err?.message || err);
    return NextResponse.json(formatFallbackWindow());
  }
}

