const PRODUCTS_CACHE_KEY = 'aisle_products_cache';
const SALES_CACHE_KEY = 'aisle_sales_cache';
const VERSION_CACHE_KEY = 'aisle_data_version';

export function getCachedProducts() {
  try {
    const raw = localStorage.getItem(PRODUCTS_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function getCachedSales() {
  try {
    const raw = localStorage.getItem(SALES_CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function getCachedVersion() {
  try {
    return parseInt(localStorage.getItem(VERSION_CACHE_KEY) || '0', 10);
  } catch {
    return 0;
  }
}

function setCache(products, sales, version) {
  try {
    if (products) localStorage.setItem(PRODUCTS_CACHE_KEY, JSON.stringify(products));
    if (sales) localStorage.setItem(SALES_CACHE_KEY, JSON.stringify(sales));
    localStorage.setItem(VERSION_CACHE_KEY, String(version));
  } catch {
    // localStorage full — products.json is ~4MB, may hit quota
    // Scanning still works from in-memory data
  }
}

export async function syncData() {
  const currentVersion = getCachedVersion();
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(`/api/data?v=${currentVersion}`, { signal: controller.signal });
    clearTimeout(timeout);
    if (!res.ok) throw new Error('fetch failed');
    const json = await res.json();
    if (json.fresh) {
      return {
        products: getCachedProducts(),
        sales: getCachedSales(),
        version: currentVersion,
        synced: false,
      };
    }
    setCache(json.products, json.sales, json.v);
    return {
      products: json.products,
      sales: json.sales,
      version: json.v,
      synced: true,
    };
  } catch {
    return {
      products: getCachedProducts(),
      sales: getCachedSales(),
      version: currentVersion,
      synced: false,
    };
  }
}
