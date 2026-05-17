'use client';

import { useState, useEffect, useMemo } from 'react';
import ProductCard from '../../components/ProductCard';
import Dock from '../../components/Dock';
import { syncData, getCachedProducts, getCachedSales } from '../../lib/data-sync';

export default function SalesPage() {
  const [products, setProducts] = useState(getCachedProducts);
  const [sales, setSales] = useState(getCachedSales);
  const [loading, setLoading] = useState(() => !getCachedProducts() || !getCachedSales() || Object.keys(getCachedSales()).length === 0);

  useEffect(() => {
    syncData().then(({ products: p, sales: s }) => {
      if (p) setProducts(p);
      if (s) setSales(s);
      setLoading(false);
    });

    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        syncData().then(({ products: p, sales: s }) => {
          if (p) setProducts(p);
          if (s) setSales(s);
        });
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  const saleItems = useMemo(() => {
    if (!sales || !products) return [];
    return Object.entries(sales)
      .filter(([, v]) => v.onSale)
      .map(([barcode, sale]) => {
        const p = products[barcode];
        if (!p) return null;
        const hasDiscount = sale.salePrice != null && sale.salePrice < p.p;
        return {
          barcode,
          name: p.n,
          price: p.p,
          salePrice: sale.salePrice,
          currency: p.r,
          hasDiscount,
          discount: hasDiscount ? Math.round((1 - sale.salePrice / p.p) * 100) : 0,
          featuredAt: sale.featuredAt || 0,
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.featuredAt - a.featuredAt);
  }, [sales, products]);

  const symbol = (c) => c === 'ILS' ? '₪' : c === 'JOD' ? 'د.ا' : c;

  const featured = saleItems.filter(i => i.hasDiscount).slice(0, 5);

  return (
    <div dir="rtl" style={{
      height: '100%', display: 'flex', flexDirection: 'column',
      fontFamily: 'var(--font-sans)', background: 'var(--bg)',
    }}>
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {/* Hero */}
        <div style={{
          background: 'linear-gradient(145deg, var(--primary-deep) 0%, var(--primary) 100%)',
          padding: `calc(18px + var(--safe-top)) 20px 0`,
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute', top: -50, left: -50,
            width: 200, height: 200, borderRadius: '50%',
            background: 'rgba(255,255,255,0.06)',
          }} />
          <div style={{
            position: 'absolute', bottom: -30, right: -30,
            width: 120, height: 120, borderRadius: '50%',
            background: 'rgba(255,255,255,0.04)',
          }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <img
              src="/logo.png"
              alt="بيت المونة"
              style={{ width: 44, height: 44, borderRadius: 10, objectFit: 'contain', background: '#fff' }}
              onError={e => { e.target.style.display = 'none'; }}
            />
            <div>
              <div className="display" style={{ fontSize: 20, fontWeight: 700, color: '#fff' }}>
                بيت المونة
              </div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)' }}>بيت كل الناس</div>
            </div>
          </div>

          <h1 className="display" style={{
            fontSize: 26, fontWeight: 600, color: '#fff',
            margin: 0, letterSpacing: '-0.02em', lineHeight: 1.2,
          }}>
            عروض اليوم
          </h1>
          {!loading && saleItems.length > 0 && (
            <div style={{ marginTop: 6, fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>
              {saleItems.length} منتج بأسعار مخفّضة
            </div>
          )}

          {/* Featured horizontal scroll */}
          {featured.length > 0 && (
            <div style={{
              display: 'flex', gap: 10, overflowX: 'auto',
              padding: '16px 0 20px', margin: '0 -20px',
              paddingRight: 20, paddingLeft: 20,
              WebkitOverflowScrolling: 'touch',
              scrollbarWidth: 'none',
            }}>
              {featured.map((item, idx) => (
                <div key={item.barcode} style={{
                  flexShrink: 0, width: 130,
                  background: 'rgba(255,255,255,0.12)',
                  backdropFilter: 'blur(8px)',
                  borderRadius: 14,
                  overflow: 'hidden',
                  animation: 'sale-card-in 0.4s ease both',
                  animationDelay: `${idx * 80}ms`,
                }}>
                  <div style={{ width: '100%', height: 72 }}>
                    <ProductCard name={item.name} />
                  </div>
                  <div style={{ padding: '8px 10px 10px' }}>
                    <div style={{
                      fontSize: 11, fontWeight: 500, color: 'rgba(255,255,255,0.85)',
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>
                      {item.name}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginTop: 4 }}>
                      <span className="tnum" style={{ fontSize: 16, fontWeight: 700, color: '#fff' }}>
                        {item.salePrice.toFixed(2)}
                      </span>
                      <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)' }}>
                        {symbol(item.currency)}
                      </span>
                    </div>
                    <div className="tnum" style={{
                      fontSize: 11, color: 'rgba(255,255,255,0.4)',
                      textDecoration: 'line-through',
                    }}>
                      {item.price.toFixed(2)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          {featured.length === 0 && <div style={{ height: 20 }} />}
        </div>

        {/* Main grid */}
        <div style={{ padding: '14px 14px 120px' }}>
          {loading ? (
            <div style={{
              textAlign: 'center', padding: '60px 20px',
              color: 'var(--ink-faint)', fontSize: 15,
            }}>
              <div style={{
                width: 32, height: 32, margin: '0 auto 12px',
                border: '3px solid var(--line)',
                borderTopColor: 'var(--primary)',
                borderRadius: '50%',
                animation: 'aisle-spin 0.7s linear infinite',
              }} />
              جاري تحميل العروض...
            </div>
          ) : saleItems.length === 0 ? (
            <div style={{
              textAlign: 'center', padding: '60px 20px',
              color: 'var(--ink-faint)', fontSize: 15,
            }}>
              لا توجد عروض حالياً
            </div>
          ) : (
            <>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, color: 'var(--ink-soft)' }}>
                جميع العروض
              </div>
              <div style={{
                columnCount: 2,
                columnGap: 10,
              }}>
                {saleItems.map((item, idx) => (
                  <div
                    key={item.barcode}
                    className="card"
                    style={{
                      breakInside: 'avoid',
                      marginBottom: 10,
                      overflow: 'hidden',
                      animation: `sale-card-in 0.4s ease both`,
                      animationDelay: `${idx * 60}ms`,
                    }}
                  >
                    <div style={{
                      position: 'relative',
                      width: '100%',
                      height: item.hasDiscount ? 100 : 72,
                    }}>
                      <ProductCard name={item.name} />
                      {item.hasDiscount && (
                        <div style={{
                          position: 'absolute', top: 8, left: 8,
                          background: 'var(--primary)',
                          color: '#fff',
                          fontSize: 11, fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: 8,
                          boxShadow: '0 2px 8px rgba(120,166,61,0.3)',
                        }}>
                          {item.discount}%-
                        </div>
                      )}
                    </div>

                    <div style={{ padding: '10px 12px 14px' }}>
                      <div style={{
                        fontSize: 13, fontWeight: 500, lineHeight: 1.4,
                        overflow: 'hidden', textOverflow: 'ellipsis',
                        display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                        minHeight: 36,
                      }}>
                        {item.name}
                      </div>

                      {item.hasDiscount ? (
                        <div style={{ marginTop: 10 }}>
                          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                            <span className="display tnum" style={{
                              fontSize: 20, fontWeight: 700, color: 'var(--primary)',
                            }}>
                              {item.salePrice.toFixed(2)}
                            </span>
                            <span style={{ fontSize: 11, color: 'var(--ink-faint)' }}>
                              {symbol(item.currency)}
                            </span>
                          </div>
                          <div className="tnum" style={{
                            fontSize: 12, color: 'var(--ink-faint)',
                            textDecoration: 'line-through',
                            marginTop: 2,
                          }}>
                            {item.price.toFixed(2)}
                          </div>
                        </div>
                      ) : (
                        <div style={{ marginTop: 10, display: 'flex', alignItems: 'baseline', gap: 6 }}>
                          <span className="display tnum" style={{
                            fontSize: 18, fontWeight: 700, color: 'var(--primary)',
                          }}>
                            {item.price.toFixed(2)}
                          </span>
                          <span style={{ fontSize: 11, color: 'var(--ink-faint)' }}>
                            {symbol(item.currency)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
      <Dock />
    </div>
  );
}
