'use client';

import { useState, useCallback, useEffect } from 'react';
import { SearchIcon } from '../../../components/Icons';
import ProductCard from '../../../components/ProductCard';

export default function AdminSalesPage() {
  const [sales, setSales] = useState({});
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [products, setProducts] = useState(null);
  const [salePriceInputs, setSalePriceInputs] = useState({});

  useEffect(() => {
    fetch('/api/data?v=0').then(r => r.json()).then(d => {
      setProducts(d.products || {});
    });
    fetch('/api/admin/sales').then(r => r.json()).then(d => {
      setSales(d || {});
    });
  }, []);

  const handleSearch = useCallback(() => {
    if (!search.trim() || !products) { setSearchResults([]); return; }
    const q = search.toLowerCase();
    const results = Object.entries(products)
      .filter(([barcode, p]) =>
        p.n.toLowerCase().includes(q) ||
        barcode.includes(q) ||
        (p.c || '').toLowerCase().includes(q)
      )
      .slice(0, 20)
      .map(([barcode, p]) => ({ barcode, name: p.n, price: p.p, currency: p.r }));
    setSearchResults(results);
  }, [search, products]);

  const toggleSale = async (barcode, onSale, salePrice) => {
    const res = await fetch('/api/admin/sales', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        barcode,
        onSale,
        salePrice: salePrice || null,
      }),
    });
    const json = await res.json();
    if (json.sales) setSales(json.sales);
  };

  const currentSaleItems = Object.entries(sales)
    .filter(([, v]) => v.onSale)
    .map(([barcode, sale]) => {
      const p = products?.[barcode];
      if (!p) return null;
      return { barcode, name: p.n, price: p.p, currency: p.r, salePrice: sale.salePrice };
    })
    .filter(Boolean);

  return (
    <div>
      <h1 className="display" style={{ fontSize: 24, fontWeight: 600, marginBottom: 24 }}>
        إدارة العروض
      </h1>

      {/* Current sale items */}
      {currentSaleItems.length > 0 && (
        <div className="card" style={{ padding: 24, marginBottom: 24 }}>
          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>
            المنتجات المعروضة ({currentSaleItems.length})
          </div>
          {currentSaleItems.map((item) => (
            <div key={item.barcode} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '12px 0',
              borderBottom: '1px solid var(--line)',
            }}>
              <div style={{ width: 44, height: 44, borderRadius: 10, overflow: 'hidden', flexShrink: 0 }}>
                <ProductCard name={item.name} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{item.name}</div>
                <div className="mono" style={{ fontSize: 11, color: 'var(--ink-soft)' }}>
                  {item.barcode}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="tnum" style={{ fontSize: 14, fontWeight: 600 }}>
                  {item.price.toFixed(2)}
                </span>
                {item.salePrice != null && (
                  <span className="tnum" style={{ fontSize: 14, fontWeight: 700, color: 'var(--primary)' }}>
                    → {item.salePrice.toFixed(2)}
                  </span>
                )}
                <button
                  onClick={() => toggleSale(item.barcode, false)}
                  style={{
                    padding: '6px 12px', borderRadius: 8,
                    border: '1px solid #FECACA', background: '#FEF2F2',
                    fontSize: 12, cursor: 'pointer', color: 'var(--warn)',
                    fontWeight: 600,
                  }}
                >
                  إزالة
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add products to sale */}
      <div className="card" style={{ padding: 24 }}>
        <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>إضافة منتج للعروض</div>
        <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
          <div style={{
            flex: 1, display: 'flex', alignItems: 'center', gap: 10,
            background: 'var(--bg-sunk)', borderRadius: 14, padding: '11px 14px',
          }}>
            <SearchIcon />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              placeholder="ابحث بالاسم أو الباركود..."
              style={{
                flex: 1, border: 'none', background: 'none', outline: 'none',
                fontSize: 15, fontFamily: 'var(--font-sans)', color: 'var(--ink)',
                direction: 'rtl',
              }}
            />
          </div>
          <button onClick={handleSearch} className="cta" style={{ width: 'auto', padding: '0 24px' }}>
            بحث
          </button>
        </div>

        {searchResults.length > 0 && (
          <div style={{ borderRadius: 'var(--radius-m)', border: '1px solid var(--line)', overflow: 'hidden' }}>
            {searchResults.map((p, i) => {
              const isOnSale = !!sales[p.barcode]?.onSale;
              return (
                <div key={p.barcode} style={{
                  padding: '12px 16px',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  borderBottom: i < searchResults.length - 1 ? '1px solid var(--line)' : 'none',
                  background: isOnSale ? 'var(--primary-soft)' : 'transparent',
                }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{p.name}</div>
                    <div className="mono" style={{ fontSize: 11, color: 'var(--ink-soft)', marginTop: 2 }}>
                      {p.barcode} · {p.price.toFixed(2)} {p.currency === 'ILS' ? '₪' : p.currency}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {!isOnSale && (
                      <>
                        <input
                          type="number"
                          placeholder="سعر العرض"
                          value={salePriceInputs[p.barcode] || ''}
                          onChange={e => setSalePriceInputs(prev => ({
                            ...prev,
                            [p.barcode]: e.target.value,
                          }))}
                          style={{
                            width: 90, padding: '6px 10px',
                            border: '1px solid var(--line-strong)', borderRadius: 8,
                            fontSize: 13, direction: 'ltr', textAlign: 'center',
                          }}
                        />
                        <button
                          onClick={() => {
                            const sp = salePriceInputs[p.barcode];
                            toggleSale(p.barcode, true, sp ? parseFloat(sp) : null);
                            setSalePriceInputs(prev => { const n = {...prev}; delete n[p.barcode]; return n; });
                          }}
                          style={{
                            padding: '6px 14px', borderRadius: 8, border: 'none',
                            background: 'var(--primary)', color: '#fff',
                            fontSize: 13, fontWeight: 600, cursor: 'pointer',
                          }}
                        >
                          إضافة
                        </button>
                      </>
                    )}
                    {isOnSale && (
                      <span style={{
                        padding: '6px 14px', borderRadius: 8,
                        background: 'var(--primary)', color: '#fff',
                        fontSize: 12, fontWeight: 600,
                      }}>
                        معروض ✓
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
