import products from '../data/products.json';

export function lookupBarcode(barcode) {
  const entry = products[barcode];
  if (!entry) return null;
  return {
    code: entry.c,
    name: entry.n,
    price: entry.p,
    uom: entry.u,
    currency: entry.r,
    barcode,
  };
}
