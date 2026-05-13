'use client';

import { useState, useEffect, useMemo } from 'react';
import ProductCard from '../../components/ProductCard';
import Dock from '../../components/Dock';
import { syncData, getCachedProducts, getCachedSales } from '../../lib/data-sync';

export default function SalesPage() {
  const [products, setProducts] = useState(getCachedProducts);
  const [sales, setSales] = useState(getCachedSales);

  useEffect(() => {
    syncData().then(({ products: p, sales: s }) => {
      if (p) setProducts(p);
      if (s) setSales(s);
    });
  }, []);

  const saleItems = useMemo(() => {
    if (!sales || !products) return [];
    return Object.entries(sales)
      .filter(([, v]) => v.onSale)
      .map(([barcode, sale]) => {
        const p = products[barcode];
        if (!p) return null;
        return {
          barcode,
          name: p.n,
          price: p.p,
          salePrice: sale.salePrice,
          currency: p.r,
          uom: p.u,
          featuredAt: sale.featuredAt || 0,
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.featuredAt - a.featuredAt);
  }, [sales, products]);

  const symbol = (c) => c === 'ILS' ? '₪' : c === 'JOD' ? 'د.ا' : c;

  return (
    <div dir="rtl" style={{
      height: '100%', display: 'flex', flexDirection: 'column',
      fontFamily: 'var(--font-sans)', background: 'var(--bg)',
    }}>
      <div style={{ padding: `calc(16px + var(--safe-top)) 20px 8px` }}>
        <div className="eyebrow">العروض</div>
        <h1 className="display" style={{
          fontSize: 30, fontWeight: 500,
          margin: '6px 0 0', letterSpacing: '-0.02em', lineHeight: 1.1,
        }}>منتجات مخفّضة</h1>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 16px 120px' }}>
        {saleItems.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '60px 20px',
            color: 'var(--ink-faint)', fontSize: 15,
          }}>
            لا توجد عروض حالياً
          </div>
        ) : (
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12,
          }}>
            {saleItems.map((item) => (
              <div key={item.barcode} className="card" style={{ overflow: 'hidden' }}>
                <div style={{ width: '100%', height: 80 }}>
                  <ProductCard name={item.name} />
                </div>
                <div style={{ padding: '10px 12px 14px' }}>
                  <div style={{
                    fontSize: 13, fontWeight: 500, lineHeight: 1.3,
                    overflow: 'hidden', textOverflow: 'ellipsis',
                    display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                    minHeight: 34,
                  }}>
                    {item.name}
                  </div>
                  <div style={{ marginTop: 8, display: 'flex', alignItems: 'baseline', gap: 6 }}>
                    {item.salePrice != null ? (
                      <>
                        <span className="display tnum" style={{ fontSize: 18, fontWeight: 700, color: 'var(--primary)' }}>
                          {item.salePrice.toFixed(2)}
                        </span>
                        <span className="tnum" style={{
                          fontSize: 12, textDecoration: 'line-through', color: 'var(--ink-faint)',
                        }}>
                          {item.price.toFixed(2)}
                        </span>
                      </>
                    ) : (
                      <span className="display tnum" style={{ fontSize: 18, fontWeight: 700, color: 'var(--primary)' }}>
                        {item.price.toFixed(2)}
                      </span>
                    )}
                    <span style={{ fontSize: 11, color: 'var(--ink-faint)' }}>
                      {symbol(item.currency)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Dock />
    </div>
  );
}
