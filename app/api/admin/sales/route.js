import { NextResponse } from 'next/server';
import { auth } from '../../../../lib/auth';
import { readSales, writeJSON, bumpVersion } from '../../../../lib/data-io';

export const GET = auth(async function GET(req) {
  if (!req.auth) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  return NextResponse.json(readSales());
});

export const POST = auth(async function POST(req) {
  if (!req.auth) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const { barcode, onSale, salePrice } = body;

  if (!barcode) {
    return NextResponse.json({ error: 'barcode required' }, { status: 400 });
  }

  const sales = readSales();

  if (onSale) {
    sales[barcode] = {
      onSale: true,
      salePrice: salePrice != null ? parseFloat(salePrice) : null,
      featuredAt: Date.now(),
    };
  } else {
    delete sales[barcode];
  }

  writeJSON('sales.json', sales);
  bumpVersion();

  return NextResponse.json({ ok: true, sales });
});
