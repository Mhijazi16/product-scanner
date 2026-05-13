let products = null;

export function setProducts(data) {
  products = data;
}

export function getProducts() {
  return products;
}

export function lookupBarcode(barcode) {
  if (!products) return null;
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
