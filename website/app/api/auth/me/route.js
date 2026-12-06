import { NextResponse } from 'next/server';
import { getSessionUser } from '../../../../lib/auth';
import { getAccountSnapshot } from '../../../../lib/accountData';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ ok: true, user: null, addresses: [], orders: [], subscriptions: [] });
    }
    const snapshot = getAccountSnapshot(user.id);
    return NextResponse.json({ ok: true, user, ...snapshot });
  } catch (err) {
    console.error('Auth/me error:', err);
    return NextResponse.json({ ok: false, user: null }, { status: 500 });
  }
}
