import { NextResponse } from 'next/server';
import { auth } from '../../../../lib/auth';
import { readSales, readProducts, writeJSON, bumpVersion } from '../../../../lib/data-io';
import * as XLSX from 'xlsx';

function enrichSales(sales, products) {
  const enriched = {};
  for (const [barcode, sale] of Object.entries(sales)) {
    const p = products[barcode];
    enriched[barcode] = {
      ...sale,
      name: p?.n || '',
      price: p?.p || 0,
      currency: p?.r || 'ILS',
    };
  }
  return enriched;
}

export const GET = auth(async function GET(req) {
  if (!req.auth) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  return NextResponse.json(enrichSales(readSales(), readProducts()));
});

export const DELETE = auth(async function DELETE(req) {
  if (!req.auth) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  writeJSON('sales.json', {});
  bumpVersion();
  return NextResponse.json({ ok: true, sales: {} });
});

export const POST = auth(async function POST(req) {
  if (!req.auth) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const contentType = req.headers.get('content-type') || '';

  if (contentType.includes('multipart/form-data')) {
    const formData = await req.formData();
    const file = formData.get('file');
    if (!file) {
      return NextResponse.json({ error: 'no file provided' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });

    if (rows.length < 2) {
      return NextResponse.json({ error: 'empty sheet' }, { status: 400 });
    }

    const BARCODE_COL = 8;
    const PRICE_COL = 19;
    const PRICE_CAT_COL = 18;

    const products = readProducts();
    const sales = readSales();
    let added = 0;
    let skipped = 0;

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      if (!row || row.length === 0) continue;

      const cat = String(row[PRICE_CAT_COL] || '').trim();
      if (cat && !cat.includes('فئة الاسعار الاولى')) continue;

      const rawBarcode = String(row[BARCODE_COL] || '').replace(/\.0$/, '').trim();
      if (!rawBarcode) continue;

      if (!products[rawBarcode]) {
        skipped++;
        continue;
      }

      const salePrice = parseFloat(row[PRICE_COL]);

      sales[rawBarcode] = {
        onSale: true,
        salePrice: !isNaN(salePrice) && salePrice > 0 ? salePrice : null,
        featuredAt: Date.now(),
      };
      added++;
    }

    if (added > 0) {
      writeJSON('sales.json', sales);
      bumpVersion();
    }

    return NextResponse.json({
      added,
      skipped,
      total: rows.length - 1,
      sales: enrichSales(sales, products),
    });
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

  const products = readProducts();
  return NextResponse.json({ ok: true, sales: enrichSales(sales, products) });
});
