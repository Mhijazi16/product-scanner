import { useEffect, useRef, useState, useCallback } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { lookupBarcode } from '../lib/lookup';
import { addScan } from '../lib/history';
import { CloseIcon, BoltIcon } from './Icons';
import ProductSheet from './ProductSheet';

export default function Scanner({ onProductFound, scannedProduct, onDismiss }) {
  const containerRef = useRef(null);
  const scannerRef = useRef(null);
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(null);
  const processingRef = useRef(false);

  const startScanner = useCallback(async () => {
    if (!containerRef.current || scannerRef.current) return;

    const scanner = new Html5Qrcode('scanner-feed');
    scannerRef.current = scanner;

    try {
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, aspectRatio: window.innerHeight / window.innerWidth },
        (decodedText) => {
          if (processingRef.current) return;
          processingRef.current = true;

          const product = lookupBarcode(decodedText);
          if (product) {
            addScan(product);
            onProductFound(product);
            scanner.pause(true);
          } else {
            setNotFound(decodedText);
            setTimeout(() => {
              setNotFound(null);
              processingRef.current = false;
            }, 2000);
          }
        },
        () => {},
      );
    } catch (err) {
      setError(err.message || 'تعذّر الوصول إلى الكاميرا');
    }
  }, [onProductFound]);

  useEffect(() => {
    startScanner();
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
        scannerRef.current = null;
      }
    };
  }, [startScanner]);

  const handleDismiss = useCallback(() => {
    onDismiss();
    processingRef.current = false;
    if (scannerRef.current) {
      try { scannerRef.current.resume(); } catch {}
    }
  }, [onDismiss]);

  return (
    <div dir="rtl" style={{
      height: '100%', width: '100%', position: 'relative',
      background: 'var(--bg-sunk)', overflow: 'hidden',
      fontFamily: 'var(--font-sans)',
    }}>
      <div
        id="scanner-feed"
        ref={containerRef}
        style={{
          position: 'absolute', inset: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      />

      <div style={{
        position: 'absolute', top: `calc(16px + var(--safe-top))`, left: 16, right: 16,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        zIndex: 5, direction: 'rtl',
      }}>
        <GlassPill><CloseIcon /></GlassPill>
        <div style={{
          ...glassPillStyle, padding: '8px 14px', width: 'auto',
          fontSize: 13, fontWeight: 500, gap: 7, color: 'var(--ink)',
          display: 'flex', alignItems: 'center',
        }}>
          <span style={{
            width: 6, height: 6, borderRadius: 3,
            background: error ? 'var(--warn)' : 'var(--primary)',
            boxShadow: `0 0 8px ${error ? 'var(--warn)' : 'color-mix(in oklab, var(--primary) 60%, transparent)'}`,
          }} />
          <span>{error ? 'الكاميرا متوقفة' : 'ممر · يعمل'}</span>
        </div>
        <GlassPill><BoltIcon /></GlassPill>
      </div>

      <ScannerOverlay />

      <div style={{
        position: 'absolute', left: 0, right: 0, top: '60%',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
        color: 'var(--ink)', zIndex: 5, padding: '0 32px', textAlign: 'center',
      }}>
        {error ? (
          <>
            <div className="display" style={{ fontSize: 20, fontWeight: 600 }}>
              {error}
            </div>
            <div style={{ fontSize: 13, color: 'var(--ink-soft)' }}>
              تحقق من أذونات الكاميرا في إعدادات المتصفح
            </div>
          </>
        ) : notFound ? (
          <>
            <div className="display" style={{ fontSize: 20, fontWeight: 600, color: 'var(--warn)' }}>
              المنتج غير موجود
            </div>
            <div className="mono" style={{ fontSize: 12, color: 'var(--ink-soft)' }}>
              {notFound}
            </div>
          </>
        ) : (
          <>
            <div className="display" style={{ fontSize: 22, lineHeight: 1.25, fontWeight: 600 }}>
              وجّه الكاميرا نحو الباركود
            </div>
            <div style={{ fontSize: 13, color: 'var(--ink-soft)' }}>
              كشف تلقائي · أي منتج في المول
            </div>
          </>
        )}
      </div>

      {scannedProduct && (
        <ProductSheet product={scannedProduct} onClose={handleDismiss} />
      )}
    </div>
  );
}

const glassPillStyle = {
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  width: 40, height: 40, borderRadius: 999,
  background: 'color-mix(in oklab, var(--bg-elev) 80%, transparent)',
  backdropFilter: 'blur(14px) saturate(160%)',
  WebkitBackdropFilter: 'blur(14px) saturate(160%)',
  border: '0.5px solid var(--line)',
  color: 'var(--ink)',
};

function GlassPill({ children }) {
  return <div style={glassPillStyle}>{children}</div>;
}

function ScannerOverlay() {
  const size = 232;
  const corner = {
    position: 'absolute', width: 30, height: 30,
    borderColor: 'var(--primary)', borderStyle: 'solid',
  };
  return (
    <div style={{
      position: 'absolute', left: '50%', top: '24%',
      width: size, height: size,
      transform: 'translateX(-50%)',
      zIndex: 3,
    }}>
      <div style={{
        position: 'absolute', inset: 0,
        boxShadow: '0 0 0 9999px color-mix(in oklab, var(--ink) 14%, transparent)',
        borderRadius: 24,
      }} />
      <div style={{ ...corner, top: 0, left: 0, borderWidth: '3px 0 0 3px', borderTopLeftRadius: 14 }} />
      <div style={{ ...corner, top: 0, right: 0, borderWidth: '3px 3px 0 0', borderTopRightRadius: 14 }} />
      <div style={{ ...corner, bottom: 0, left: 0, borderWidth: '0 0 3px 3px', borderBottomLeftRadius: 14 }} />
      <div style={{ ...corner, bottom: 0, right: 0, borderWidth: '0 3px 3px 0', borderBottomRightRadius: 14 }} />
      <div style={{
        position: 'absolute', left: 14, right: 14, top: '52%',
        height: 2, background: 'linear-gradient(90deg, transparent, var(--primary), transparent)',
      }} />
    </div>
  );
}
