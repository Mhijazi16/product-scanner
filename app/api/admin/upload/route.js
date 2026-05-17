import { NextResponse } from 'next/server';
import { auth } from '../../../../lib/auth';
import { readProducts, readSales, writeJSON, bumpVersion } from '../../../../lib/data-io';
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
        const sales = readSales();
        let updated = 0;
        let salesCleared = 0;
        for (const [barcode, price] of Object.entries(body.manualUpdate)) {
          if (products[barcode]) {
            const newPrice = parseFloat(price);
            products[barcode].p = newPrice;
            updated++;
            if (sales[barcode]?.onSale && sales[barcode].salePrice != null && sales[barcode].salePrice >= newPrice) {
              delete sales[barcode];
              salesCleared++;
            }
          }
        }
        if (updated > 0) {
          writeJSON('products.json', products);
          if (salesCleared > 0) writeJSON('sales.json', sales);
          bumpVersion();
        }
        return NextResponse.json({ updated, salesCleared });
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

    const BARCODE_COL = 8;
    const PRICE_COL = 19;
    const PRICE_CAT_COL = 18;
    const NAME_COL = 3;
    const GROUP_COL = 6;
    const UNIT_COL = 9;
    const CURRENCY_COL = 20;

    const products = readProducts();
    const sales = readSales();
    let updated = 0;
    let created = 0;
    let salesCleared = 0;

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      if (!row || row.length === 0) continue;

      const cat = String(row[PRICE_CAT_COL] || '').trim();
      if (cat && !cat.includes('فئة الاسعار الاولى')) continue;

      const rawBarcode = String(row[BARCODE_COL] || '').replace(/\.0$/, '').trim();
      if (!rawBarcode) continue;

      const price = parseFloat(row[PRICE_COL]);
      if (isNaN(price) || price <= 0) continue;

      const name = String(row[NAME_COL] || '').trim();
      const group = String(row[GROUP_COL] || '').trim();
      const unit = String(row[UNIT_COL] || '').trim();
      const rawCurrency = String(row[CURRENCY_COL] || '').trim();
      const currency = rawCurrency.includes('شيكل') ? 'ILS' : rawCurrency.includes('دينار') ? 'JOD' : rawCurrency || 'ILS';

      if (products[rawBarcode]) {
        products[rawBarcode].p = price;
        if (name) products[rawBarcode].n = name;
        if (group) products[rawBarcode].g = group;
        if (unit) products[rawBarcode].u = unit;
        if (rawCurrency) products[rawBarcode].r = currency;
        updated++;
        if (sales[rawBarcode]?.onSale && sales[rawBarcode].salePrice != null && sales[rawBarcode].salePrice >= price) {
          delete sales[rawBarcode];
          salesCleared++;
        }
      } else {
        products[rawBarcode] = { n: name, p: price, r: currency, u: unit, g: group };
        created++;
      }
    }

    if (updated > 0 || created > 0) {
      writeJSON('products.json', products);
      if (salesCleared > 0) writeJSON('sales.json', sales);
      bumpVersion();
    }

    return NextResponse.json({
      updated,
      created,
      salesCleared,
      total: rows.length - 1,
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
});
