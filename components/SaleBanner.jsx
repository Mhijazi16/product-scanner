'use client';

import ProductCard from './ProductCard';

export default function SaleBanner({ items }) {
  if (!items || items.length === 0) return null;

  return (
    <div style={{ padding: '12px 0 0' }}>
      <div style={{ padding: '0 20px 8px', fontSize: 12, fontWeight: 600, color: 'var(--primary)' }}>
        عروض اليوم
      </div>
      <div style={{
        display: 'flex', gap: 10, overflowX: 'auto', padding: '0 16px 8px',
        scrollbarWidth: 'none', direction: 'rtl',
      }}>
        {items.map((item) => (
          <div key={item.barcode} style={{
            flexShrink: 0, width: 130,
            background: 'var(--bg-elev)',
            borderRadius: 'var(--radius-m)',
            border: '0.5px solid var(--line)',
            overflow: 'hidden',
          }}>
            <div style={{ width: '100%', height: 60 }}>
              <ProductCard name={item.name} />
            </div>
            <div style={{ padding: '8px 10px 10px' }}>
              <div style={{
                fontSize: 11.5, fontWeight: 500, lineHeight: 1.3,
                overflow: 'hidden', textOverflow: 'ellipsis',
                display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
              }}>
                {item.name}
              </div>
              <div style={{ marginTop: 6, display: 'flex', alignItems: 'baseline', gap: 4 }}>
                {item.salePrice != null ? (
                  <>
                    <span className="tnum" style={{ fontSize: 14, fontWeight: 700, color: 'var(--primary)' }}>
                      {item.salePrice.toFixed(2)}
                    </span>
                    <span className="tnum" style={{
                      fontSize: 11, textDecoration: 'line-through', color: 'var(--ink-faint)',
                    }}>
                      {item.price.toFixed(2)}
                    </span>
                  </>
                ) : (
                  <span className="tnum" style={{ fontSize: 14, fontWeight: 700, color: 'var(--primary)' }}>
                    {item.price.toFixed(2)}
                  </span>
                )}
                <span style={{ fontSize: 10, color: 'var(--ink-faint)' }}>
                  {item.currency === 'ILS' ? '₪' : item.currency === 'JOD' ? 'د.ا' : item.currency}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
