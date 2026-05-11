import { readFileSync, writeFileSync, mkdirSync } from 'fs';

// Minimal RFC 4180-compliant CSV parser
function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  let i = 0;

  while (i < text.length) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        // Check for escaped quote ("")
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
        } else {
          inQuotes = false;
          i++;
        }
      } else {
        field += ch;
        i++;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
        i++;
      } else if (ch === ',') {
        row.push(field);
        field = '';
        i++;
      } else if (ch === '\r' && text[i + 1] === '\n') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
        i += 2;
      } else if (ch === '\n') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
        i++;
      } else {
        field += ch;
        i++;
      }
    }
  }

  // Push the last field/row if there's remaining content
  if (field || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

const csv = readFileSync('data/products.csv', 'utf-8').trim();
const rows = parseCSV(csv);
const headers = rows[0];

const barcodeIdx = headers.indexOf('barcode');
const itemCodeIdx = headers.indexOf('item_code');
const itemNameIdx = headers.indexOf('item_name');
const priceIdx = headers.indexOf('price');
const uomIdx = headers.indexOf('uom');
const currencyIdx = headers.indexOf('currency');

const products = {};

for (let i = 1; i < rows.length; i++) {
  const vals = rows[i];
  const barcode = vals[barcodeIdx];
  if (!barcode) continue;

  products[barcode] = {
    c: vals[itemCodeIdx],
    n: vals[itemNameIdx],
    p: parseFloat(vals[priceIdx]),
    u: vals[uomIdx],
    r: vals[currencyIdx],
  };
}

mkdirSync('src/data', { recursive: true });
writeFileSync('src/data/products.json', JSON.stringify(products));

const count = Object.keys(products).length;
console.log(`Built products.json: ${count} barcodes`);
