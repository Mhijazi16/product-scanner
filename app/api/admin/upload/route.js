import { NextResponse } from 'next/server';
import { auth } from '../../../../lib/auth';
import { readProducts, writeJSON, bumpVersion } from '../../../../lib/data-io';
import * as XLSX from 'xlsx';

export const POST = auth(async function POST(req) {
  if (!req.auth) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  try {
    const contentType = req.headers.get('content-type') || '';

    // Manual JSON update (single product price edit)
    if (contentType.includes('application/json')) {
      const body = await req.json();
      if (body.manualUpdate) {
        const products = readProducts();
        let updated = 0;
        for (const [barcode, price] of Object.entries(body.manualUpdate)) {
          if (products[barcode]) {
            products[barcode].p = parseFloat(price);
            updated++;
          }
        }
        if (updated > 0) {
          writeJSON('products.json', products);
          bumpVersion();
        }
        return NextResponse.json({ updated });
      }
      return NextResponse.json({ error: 'invalid body' }, { status: 400 });
    }

    // XLS file upload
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

    // XLS column indices (fixed per spec):
    // 0=رقم الصنف, 3=اسم الصنف, 8=باركود, 18=فئة الاسعار, 19=سعر البيع
    const BARCODE_COL = 8;
    const PRICE_COL = 19;
    const PRICE_CAT_COL = 18;
    const NAME_COL = 3;

    const products = readProducts();
    let updated = 0;
    const notFound = [];

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      if (!row || row.length === 0) continue;

      const cat = String(row[PRICE_CAT_COL] || '').trim();
      if (cat && !cat.includes('فئة الاسعار الاولى')) continue;

      const rawBarcode = String(row[BARCODE_COL] || '').replace(/\.0$/, '').trim();
      if (!rawBarcode) continue;

      const price = parseFloat(row[PRICE_COL]);
      if (isNaN(price) || price <= 0) continue;

      if (products[rawBarcode]) {
        products[rawBarcode].p = price;
        updated++;
      } else {
        notFound.push({ barcode: rawBarcode, name: row[NAME_COL] || '' });
      }
    }

    if (updated > 0) {
      writeJSON('products.json', products);
      bumpVersion();
    }

    return NextResponse.json({
      updated,
      notFound: notFound.slice(0, 50),
      total: rows.length - 1,
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
});
