'use client';

import { CheckIcon, CloseIcon } from './Icons';
import ProductCard from './ProductCard';

export default function ProductSheet({ product, onClose }) {
  const { name, price, currency, uom, barcode, code, salePrice } = product;
  const displayPrice = salePrice != null ? salePrice : price;
  const whole = Math.floor(displayPrice);
  const fraction = (displayPrice % 1).toFixed(2).slice(1);
  const symbol = currency === 'ILS' ? '₪' : currency === 'JOD' ? 'د.ا' : currency;

  return (
    <>
      <div className="fade-in" onClick={onClose} style={{
        position: 'absolute', inset: 0, zIndex: 50,
        background: 'rgba(0,0,0,0.55)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
      }} />

      <div dir="rtl" className="sheet-slide-up" style={{
        position: 'absolute', left: 0, right: 0, bottom: 0,
        maxHeight: '82%',
        background: 'var(--bg)',
        color: 'var(--ink)',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        zIndex: 55,
        overflow: 'hidden',
        boxShadow: '0 -16px 60px rgba(0,0,0,0.3)',
        fontFamily: 'var(--font-sans)',
        display: 'flex', flexDirection: 'column',
      }}>
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 10, paddingBottom: 4 }}>
          <div style={{ width: 38, height: 4, borderRadius: 2, background: 'var(--line-strong)' }} />
        </div>

        <div className="stagger-1" style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '8px 16px 0', direction: 'rtl',
        }}>
          <CircleBtn onClick={onClose}><CloseIcon size={18} /></CircleBtn>
          <div className="badge-pop" style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: 'var(--primary-soft)',
            padding: '6px 14px',
            borderRadius: 99,
            color: 'var(--primary)',
            fontSize: 11, fontWeight: 600,
          }}>
            <CheckIcon />
            <span>تم التعرف عليه</span>
          </div>
        </div>

        <div style={{ flex: 1, overflow: 'auto', padding: '18px 18px 110px' }}>
          <div className="stagger-2" style={{
            display: 'flex', alignItems: 'center', gap: 14, direction: 'rtl',
          }}>
            <div style={{
              width: 62, height: 62, borderRadius: 16, overflow: 'hidden', flexShrink: 0,
              border: '0.5px solid var(--line)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
            }}>
              <ProductCard name={name} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="display" style={{
                fontSize: 18, lineHeight: 1.3, fontWeight: 600,
                letterSpacing: '-0.02em',
              }}>{name}</div>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 6, marginTop: 5,
                fontSize: 11.5, color: 'var(--ink-soft)',
              }}>
                <span className="mono">{code}</span>
                <span style={{ opacity: 0.4 }}>·</span>
                <span className="mono">{barcode}</span>
              </div>
            </div>
          </div>

          <div className="stagger-3" style={{
            marginTop: 20,
            background: 'linear-gradient(145deg, var(--primary-deep) 0%, var(--primary) 100%)',
            borderRadius: 'var(--radius-l)',
            padding: '24px 24px 22px',
            color: '#fff',
            position: 'relative',
            overflow: 'hidden',
          }}>
            <div style={{
              position: 'absolute', top: -40, left: -40,
              width: 140, height: 140, borderRadius: '50%',
              background: 'rgba(255,255,255,0.06)',
            }} />
            <div style={{
              position: 'absolute', bottom: -20, right: -20,
              width: 80, height: 80, borderRadius: '50%',
              background: 'rgba(255,255,255,0.04)',
            }} />
            <div className="eyebrow" style={{ fontSize: 10, color: 'rgba(255,255,255,0.65)', letterSpacing: '0.14em' }}>
              السعر · {uom}
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 8, direction: 'rtl', position: 'relative' }}>
              <div className="display tnum price-pop" style={{
                fontSize: 'clamp(36px, 12vw, 54px)', lineHeight: 1, fontWeight: 700,
                letterSpacing: '-0.04em',
              }}>
                {whole}<span style={{ fontSize: 'clamp(20px, 7vw, 30px)', color: 'rgba(255,255,255,0.55)' }}>{fraction}</span>
              </div>
              <div style={{ fontSize: 22, fontWeight: 600, color: 'rgba(255,255,255,0.6)' }}>{symbol}</div>
            </div>
            {salePrice != null && (
              <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ textDecoration: 'line-through', fontSize: 16, color: 'rgba(255,255,255,0.5)' }}>
                  {price.toFixed(2)}
                </span>
                <span style={{
                  background: 'rgba(255,255,255,0.2)', borderRadius: 6,
                  padding: '2px 8px', fontSize: 11, fontWeight: 600,
                }}>تخفيض</span>
              </div>
            )}
          </div>

          <div className="stagger-4" style={{
            marginTop: 16,
            display: 'flex', alignItems: 'center', gap: 14,
            padding: '14px 4px', direction: 'rtl',
          }}>
            <div style={{
              width: 38, height: 38, borderRadius: 11,
              background: 'var(--bg-sunk)', color: 'var(--ink)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0, fontSize: 13, fontWeight: 700,
            }}>
              <span className="mono">#</span>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="mono" style={{ fontSize: 13.5, fontWeight: 600 }}>{barcode}</div>
              <div style={{ fontSize: 11.5, color: 'var(--ink-soft)', marginTop: 2 }}>الباركود</div>
            </div>
          </div>
        </div>

        <div className="stagger-4" style={{
          position: 'absolute', left: 0, right: 0, bottom: 0,
          padding: `14px 16px calc(18px + var(--safe-bottom))`,
          background: 'linear-gradient(180deg, transparent, var(--bg) 30%)',
          direction: 'rtl',
        }}>
          <button className="cta" onClick={onClose}>إغلاق</button>
        </div>
      </div>
    </>
  );
}

function CircleBtn({ children, onClick }) {
  return (
    <button onClick={onClick} style={{
      width: 38, height: 38, borderRadius: 19,
      background: 'var(--bg-elev)', border: '0.5px solid var(--line)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: 'var(--ink)', cursor: 'pointer', padding: 0,
      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
      transition: 'transform 0.15s ease',
    }}>{children}</button>
  );
}
