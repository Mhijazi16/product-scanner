import { CheckIcon, CloseIcon, ShareIcon } from './Icons';
import ProductCard from './ProductCard';

export default function ProductSheet({ product, onClose }) {
  const { name, price, currency, uom, barcode, code } = product;
  const whole = Math.floor(price);
  const fraction = (price % 1).toFixed(2).slice(1);
  const symbol = currency === 'ILS' ? '₪' : currency === 'JOD' ? 'د.ا' : currency;
  const shortBarcode = barcode.length > 8
    ? barcode.slice(0, 4) + '·' + barcode.slice(-4)
    : barcode;

  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: 'absolute', inset: 0, zIndex: 50,
          background: 'rgba(0,0,0,0.48)',
          backdropFilter: 'blur(3px)',
          WebkitBackdropFilter: 'blur(3px)',
        }}
      />

      <div dir="rtl" style={{
        position: 'absolute', left: 0, right: 0, bottom: 0,
        maxHeight: '82%',
        background: 'var(--bg)',
        color: 'var(--ink)',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        zIndex: 55,
        overflow: 'hidden',
        boxShadow: '0 -20px 50px rgba(0,0,0,0.35)',
        fontFamily: 'var(--font-sans)',
        letterSpacing: '-0.01em',
        display: 'flex', flexDirection: 'column',
      }}>
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 10 }}>
          <div style={{ width: 38, height: 4, borderRadius: 2, background: 'var(--line-strong)' }} />
        </div>

        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '12px 14px 0', direction: 'rtl',
        }}>
          <CircleBtn onClick={onClose}><CloseIcon /></CircleBtn>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            color: 'var(--primary)',
            fontSize: 11, fontWeight: 600,
          }}>
            <CheckIcon />
            <span>تم التعرف عليه</span>
            <span className="mono" style={{
              color: 'var(--ink-faint)', fontSize: 10.5,
              letterSpacing: 0.04, marginRight: 4,
            }}>{shortBarcode}</span>
          </div>
          <CircleBtn><ShareIcon /></CircleBtn>
        </div>

        <div style={{ flex: 1, overflow: 'auto', padding: '14px 18px 100px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, direction: 'rtl' }}>
            <div style={{
              width: 56, height: 56, borderRadius: 14, overflow: 'hidden', flexShrink: 0,
              border: '0.5px solid var(--line)',
            }}>
              <ProductCard name={name} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="eyebrow" style={{ fontSize: 10 }}>{code}</div>
              <div className="display" style={{
                fontSize: 17, lineHeight: 1.25, marginTop: 3,
                fontWeight: 600, letterSpacing: '-0.02em',
              }}>{name}</div>
            </div>
          </div>

          <div style={{
            marginTop: 18,
            background: 'var(--bg-sunk)',
            borderRadius: 'var(--radius-l)',
            padding: '20px 20px 18px',
          }}>
            <div className="eyebrow" style={{ fontSize: 10 }}>السعر · {uom}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 6, direction: 'rtl' }}>
              <div className="display tnum" style={{
                fontSize: 56, lineHeight: 1, fontWeight: 700,
                letterSpacing: '-0.04em',
              }}>
                {whole}<span style={{ fontSize: 32, color: 'var(--ink-soft)' }}>{fraction}</span>
              </div>
              <div style={{ fontSize: 22, fontWeight: 600, color: 'var(--ink-soft)' }}>{symbol}</div>
            </div>
          </div>

          <div style={{ marginTop: 18 }}>
            <InfoRow
              icon={<span className="mono" style={{ fontSize: 11, fontWeight: 600 }}>#</span>}
              title={barcode}
              meta="الباركود"
            />
          </div>
        </div>

        <div style={{
          position: 'absolute', left: 0, right: 0, bottom: 0,
          padding: `14px 16px calc(18px + var(--safe-bottom))`,
          background: 'linear-gradient(180deg, transparent, var(--bg) 30%)',
          direction: 'rtl',
        }}>
          <button className="cta" onClick={onClose}>
            إغلاق
          </button>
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
    }}>{children}</button>
  );
}

function InfoRow({ icon, title, meta }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 14,
      padding: '14px 4px', direction: 'rtl',
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: 10,
        background: 'var(--bg-sunk)', color: 'var(--ink)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}>{icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="mono" style={{ fontSize: 13.5, fontWeight: 600 }}>{title}</div>
        <div style={{ fontSize: 11.5, color: 'var(--ink-soft)', marginTop: 2 }}>{meta}</div>
      </div>
    </div>
  );
}
