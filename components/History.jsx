'use client';

import { useState, useMemo } from 'react';
import { getHistory, groupByDate, clearHistory } from '../lib/history';
import { SearchIcon } from './Icons';
import ProductCard from './ProductCard';
import SaleBanner from './SaleBanner';

export default function History({ sales, products }) {
  const [history, setHistory] = useState(getHistory);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    if (!query) return history;
    const q = query.toLowerCase();
    return history.filter(s =>
      s.name.toLowerCase().includes(q) ||
      s.barcode.includes(q) ||
      s.code.toLowerCase().includes(q)
    );
  }, [history, query]);

  const groups = useMemo(() => groupByDate(filtered), [filtered]);

  const formatTime = (ts) => {
    const d = new Date(ts);
    return d.toLocaleTimeString('ar', { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  const formatGroupTotal = (items) => {
    const total = items.reduce((s, i) => s + (i.salePrice ?? i.price), 0);
    return `${items.length} عناصر · ${total.toFixed(2)} ₪`;
  };

  const saleItems = useMemo(() => {
    if (!sales || !products) return [];
    return Object.entries(sales)
      .filter(([, v]) => v.onSale)
      .map(([barcode, sale]) => {
        const p = products[barcode];
        if (!p) return null;
        return { barcode, name: p.n, price: p.p, salePrice: sale.salePrice, currency: p.r };
      })
      .filter(Boolean)
      .sort((a, b) => (sales[b.barcode].featuredAt || 0) - (sales[a.barcode].featuredAt || 0))
      .slice(0, 10);
  }, [sales, products]);

  return (
    <div dir="rtl" style={{
      height: '100%', display: 'flex', flexDirection: 'column',
      fontFamily: 'var(--font-sans)', background: 'var(--bg)',
    }}>
      <div style={{ padding: `calc(16px + var(--safe-top)) 20px 8px` }}>
        <div className="eyebrow">السجل</div>
        <h1 className="display" style={{
          fontSize: 30, fontWeight: 500,
          margin: '6px 0 0', letterSpacing: '-0.02em', lineHeight: 1.1,
        }}>المسوحات الأخيرة</h1>
      </div>

      {saleItems.length > 0 && (
        <SaleBanner items={saleItems} />
      )}

      <div style={{ padding: '14px 16px 0' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          background: 'var(--bg-sunk)', borderRadius: 14, padding: '11px 14px',
          color: 'var(--ink-soft)', direction: 'rtl',
        }}>
          <SearchIcon />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="ابحث في المسوحات والعلامات…"
            style={{
              flex: 1, border: 'none', background: 'none', outline: 'none',
              fontSize: 16, fontFamily: 'var(--font-sans)', color: 'var(--ink)',
              direction: 'rtl',
            }}
          />
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 16px 120px' }}>
        {groups.length === 0 && (
          <div style={{
            textAlign: 'center', padding: '60px 20px',
            color: 'var(--ink-faint)', fontSize: 15,
          }}>
            {query ? 'لا توجد نتائج' : 'لم تقم بأي مسح بعد'}
          </div>
        )}
        {groups.map((g, gi) => (
          <div key={gi} style={{ marginTop: gi === 0 ? 0 : 18 }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
              padding: '0 4px 8px', direction: 'rtl',
            }}>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{g.label}</div>
              <div className="tnum" style={{ fontSize: 12, color: 'var(--ink-soft)' }}>
                {formatGroupTotal(g.items)}
              </div>
            </div>
            <div className="card" style={{ overflow: 'hidden' }}>
              {g.items.map((scan, i) => (
                <div key={scan.timestamp + '-' + i}>
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '12px', direction: 'rtl',
                  }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: 10,
                      overflow: 'hidden', flexShrink: 0,
                    }}>
                      <ProductCard name={scan.name} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{
                        fontSize: 13.5, fontWeight: 500,
                        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                      }}>
                        {scan.name}
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--ink-soft)', marginTop: 2 }}>
                        {formatTime(scan.timestamp)}
                      </div>
                    </div>
                    <div style={{ textAlign: 'left', flexShrink: 0 }}>
                      <div className="display tnum" style={{ fontSize: 15, lineHeight: 1, fontWeight: 500 }}>
                        {(scan.salePrice ?? scan.price).toFixed(2)}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--ink-faint)', marginTop: 3 }}>
                        {scan.currency === 'ILS' ? '₪' : scan.currency === 'JOD' ? 'د.ا' : scan.currency}
                      </div>
                    </div>
                  </div>
                  {i < g.items.length - 1 && (
                    <div style={{ height: 0.5, background: 'var(--line)', marginRight: 68 }} />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        {history.length > 0 && (
          <button
            onClick={() => { clearHistory(); setHistory([]); }}
            style={{
              marginTop: 24, width: '100%', padding: '14px',
              background: 'none', border: '1px solid var(--line-strong)',
              borderRadius: 14, color: 'var(--warn)',
              fontSize: 14, fontWeight: 600,
              fontFamily: 'var(--font-sans)', cursor: 'pointer',
            }}
          >
            مسح السجل
          </button>
        )}
      </div>
    </div>
  );
}
