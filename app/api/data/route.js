import { NextResponse } from 'next/server';
import { readProducts, readSales, getVersion } from '../../../lib/data-io';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const clientVersion = parseInt(searchParams.get('v') || '0', 10);
  const serverVersion = getVersion();

  if (clientVersion === serverVersion) {
    return NextResponse.json({ fresh: true });
  }

  return NextResponse.json({
    fresh: false,
    products: readProducts(),
    sales: readSales(),
    v: serverVersion,
  });
}
