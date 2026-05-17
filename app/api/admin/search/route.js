import { NextResponse } from 'next/server';
import { auth } from '../../../../lib/auth';
import { readProducts } from '../../../../lib/data-io';

export const GET = auth(async function GET(req) {
  if (!req.auth) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') || '').toLowerCase().trim();
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '20', 10)));

  if (!q) {
    return NextResponse.json({ results: [], total: 0, page, pages: 0 });
  }

  const products = readProducts();
  const matches = [];

  for (const [barcode, p] of Object.entries(products)) {
    if (
      barcode.includes(q) ||
      (p.n || '').toLowerCase().includes(q) ||
      (p.c || '').toLowerCase().includes(q)
    ) {
      matches.push({ barcode, ...p });
    }
  }

  const total = matches.length;
  const pages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const results = matches.slice(start, start + limit);

  return NextResponse.json({ results, total, page, pages });
});
