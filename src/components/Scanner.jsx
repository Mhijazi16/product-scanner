import { useEffect, useRef, useState, useCallback, lazy, Suspense } from 'react';
let BarcodeDetector;
const loadDetector = async () => {
  if (!BarcodeDetector) {
    const mod = await import('barcode-detector/ponyfill');
    BarcodeDetector = mod.BarcodeDetector;
  }
  return BarcodeDetector;
};
import { lookupBarcode } from '../lib/lookup';
import { addScan } from '../lib/history';
import { CloseIcon, BoltIcon } from './Icons';

const ProductSheet = lazy(() => import('./ProductSheet'));

export default function Scanner({ onProductFound, scannedProduct, onDismiss }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const detectorRef = useRef(null);
  const rafRef = useRef(null);
  const processingRef = useRef(false);

  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(null);
  const [loading, setLoading] = useState(false);
  const [debug, setDebug] = useState({
    state: 'init',       // init | loading-wasm | camera-starting | scanning | detected | looking-up | found | not-found | error
    fps: 0,
    resolution: '',
    framesScanned: 0,
    detectionsTotal: 0,
    lastBarcode: '',
    lastFormat: '',
    lastError: '',
  });

  const debugRef = useRef(debug);
  const fpsCountRef = useRef(0);
  const fpsTimerRef = useRef(null);

  const updateDebug = useCallback((patch) => {
    debugRef.current = { ...debugRef.current, ...patch };
    setDebug(debugRef.current);
  }, []);

  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (fpsTimerRef.current) {
      clearInterval(fpsTimerRef.current);
      fpsTimerRef.current = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    try {
      updateDebug({ state: 'loading-wasm' });
      const Detector = await loadDetector();
      detectorRef.current = new Detector({
        formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'qr_code'],
      });

      updateDebug({ state: 'camera-starting' });
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;

      const video = videoRef.current;
      if (!video) { stopCamera(); return; }

      video.srcObject = stream;
      await video.play();

      const track = stream.getVideoTracks()[0];
      try { await track.applyConstraints({ width: { ideal: 1920 }, height: { ideal: 1080 } }); } catch {}
      try { await track.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }); } catch {}

      const settings = track.getSettings();
      updateDebug({
        state: 'scanning',
        resolution: `${settings.width || video.videoWidth}×${settings.height || video.videoHeight}`,
      });

      fpsTimerRef.current = setInterval(() => {
        updateDebug({ fps: fpsCountRef.current });
        fpsCountRef.current = 0;
      }, 1000);

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      let frameCount = 0;
      let totalDetections = 0;

      const scan = async () => {
        if (!videoRef.current || video.readyState < 2) {
          rafRef.current = requestAnimationFrame(scan);
          return;
        }

        if (!processingRef.current) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          ctx.drawImage(video, 0, 0);
          frameCount++;
          fpsCountRef.current++;

          try {
            const results = await detectorRef.current.detect(canvas);

            if (frameCount % 30 === 0) {
              updateDebug({ framesScanned: frameCount, detectionsTotal: totalDetections });
            }

            if (results.length > 0 && !processingRef.current) {
              processingRef.current = true;
              totalDetections++;
              const barcode = results[0].rawValue;
              const format = results[0].format || '?';

              updateDebug({
                state: 'looking-up',
                lastBarcode: barcode,
                lastFormat: format,
                detectionsTotal: totalDetections,
              });

              const product = lookupBarcode(barcode);
              if (product) {
                updateDebug({ state: 'found' });
                setLoading(true);
                setTimeout(() => {
                  addScan(product);
                  setLoading(false);
                  onProductFound(product);
                }, 800);
              } else {
                updateDebug({ state: 'not-found' });
                setNotFound(barcode);
                setTimeout(() => {
                  setNotFound(null);
                  processingRef.current = false;
                  updateDebug({ state: 'scanning' });
                }, 2000);
              }
            }
          } catch (err) {
            updateDebug({ lastError: err.message || String(err) });
          }
        }

        rafRef.current = requestAnimationFrame(scan);
      };

      rafRef.current = requestAnimationFrame(scan);
    } catch (err) {
      setError(err.message || 'تعذّر الوصول إلى الكاميرا');
      updateDebug({ state: 'error', lastError: err.message || String(err) });
    }
  }, [onProductFound, stopCamera, updateDebug]);

  useEffect(() => {
    startCamera();
    return stopCamera;
  }, [startCamera, stopCamera]);

  const handleDismiss = useCallback(() => {
    onDismiss();
    processingRef.current = false;
    updateDebug({ state: 'scanning' });
  }, [onDismiss, updateDebug]);

  const stateColors = {
    'init': '#888',
    'loading-wasm': '#F59E0B',
    'camera-starting': '#F59E0B',
    'scanning': '#3B82F6',
    'detected': '#8B5CF6',
    'looking-up': '#F59E0B',
    'found': '#22C55E',
    'not-found': '#EF4444',
    'error': '#EF4444',
  };

  const stateLabels = {
    'init': 'جاري التهيئة',
    'loading-wasm': 'تحميل محرك المسح',
    'camera-starting': 'تشغيل الكاميرا',
    'scanning': 'يبحث عن باركود',
    'detected': 'تم الكشف',
    'looking-up': 'جاري البحث',
    'found': 'تم العثور على المنتج',
    'not-found': 'غير موجود في القاعدة',
    'error': 'خطأ',
  };

  return (
    <div dir="rtl" style={{
      height: '100%', width: '100%', position: 'relative',
      background: '#000', overflow: 'hidden',
      fontFamily: 'var(--font-sans)',
    }}>
      <video
        ref={videoRef}
        playsInline
        muted
        style={{
          position: 'absolute', inset: 0,
          width: '100%', height: '100%',
          objectFit: 'cover',
        }}
      />

      {/* top bar */}
      <div style={{
        position: 'absolute', top: `calc(16px + var(--safe-top))`, left: 16, right: 16,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        zIndex: 5, direction: 'rtl',
      }}>
        <GlassPill><CloseIcon /></GlassPill>
        <div style={{
          ...glassPillStyle, padding: '8px 14px', width: 'auto',
          fontSize: 13, fontWeight: 500, gap: 7, color: '#fff',
          display: 'flex', alignItems: 'center',
        }}>
          <span style={{
            width: 6, height: 6, borderRadius: 3,
            background: error ? 'var(--warn)' : 'var(--primary)',
            boxShadow: `0 0 8px ${error ? 'var(--warn)' : 'rgba(217,119,6,0.6)'}`,
          }} />
          <span>{error ? 'الكاميرا متوقفة' : 'ممر · يعمل'}</span>
        </div>
        <GlassPill><BoltIcon /></GlassPill>
      </div>

      {/* scanner overlay */}
      <BarcodeOverlay />

      {/* debug HUD */}
      <div dir="ltr" style={{
        position: 'absolute', bottom: `calc(110px + var(--safe-bottom))`, left: 10, right: 10,
        zIndex: 45, display: 'flex', flexDirection: 'column', gap: 6,
        pointerEvents: 'none',
      }}>
        {/* state pill */}
        <div style={{
          alignSelf: 'center',
          display: 'flex', alignItems: 'center', gap: 8,
          background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          borderRadius: 99, padding: '8px 16px',
          border: `1.5px solid ${stateColors[debug.state] || '#888'}`,
        }}>
          <span style={{
            width: 8, height: 8, borderRadius: 4,
            background: stateColors[debug.state] || '#888',
            boxShadow: `0 0 8px ${stateColors[debug.state] || '#888'}`,
            animation: debug.state === 'scanning' ? 'debug-blink 1.2s ease-in-out infinite' : 'none',
          }} />
          <span style={{ color: '#fff', fontSize: 13, fontWeight: 600, fontFamily: 'var(--font-sans)' }}>
            {stateLabels[debug.state] || debug.state}
          </span>
        </div>

      </div>

      {/* loading overlay */}
      {loading && <LoadingOverlay />}

      {/* hint text */}
      <div style={{
        position: 'absolute', left: 0, right: 0, top: '62%',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
        color: '#fff', zIndex: 5, padding: '0 32px', textAlign: 'center',
      }}>
        {loading ? (
          <div className="display" style={{ fontSize: 20, fontWeight: 600, color: 'var(--primary)' }}>
            جارٍ التحقق...
          </div>
        ) : error ? (
          <>
            <div className="display" style={{ fontSize: 20, fontWeight: 600 }}>
              {error}
            </div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>
              تحقق من أذونات الكاميرا في إعدادات المتصفح
            </div>
          </>
        ) : notFound ? (
          <>
            <div className="display" style={{ fontSize: 20, fontWeight: 600, color: 'var(--warn)' }}>
              المنتج غير موجود
            </div>
            <div className="mono" style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>
              {notFound}
            </div>
          </>
        ) : null}
      </div>

      {scannedProduct && (
        <Suspense fallback={null}>
          <ProductSheet product={scannedProduct} onClose={handleDismiss} />
        </Suspense>
      )}
    </div>
  );
}

function DebugRow({ label, value, color, span }) {
  return (
    <div style={span ? { gridColumn: '1 / -1' } : undefined}>
      <span style={{ color: '#888', marginRight: 6 }}>{label}</span>
      <span style={{ color: color || '#fff' }}>{value}</span>
    </div>
  );
}

const glassPillStyle = {
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  width: 40, height: 40, borderRadius: 999,
  background: 'rgba(0,0,0,0.45)',
  backdropFilter: 'blur(14px) saturate(160%)',
  WebkitBackdropFilter: 'blur(14px) saturate(160%)',
  border: '0.5px solid rgba(255,255,255,0.15)',
  color: '#fff',
};

function GlassPill({ children }) {
  return <div style={glassPillStyle}>{children}</div>;
}

function LoadingOverlay() {
  return (
    <div className="fade-in" style={{
      position: 'absolute', inset: 0, zIndex: 40,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(0,0,0,0.3)',
      backdropFilter: 'blur(4px)',
      WebkitBackdropFilter: 'blur(4px)',
    }}>
      <div className="pop-in" style={{
        width: 80, height: 80, borderRadius: 24,
        background: 'var(--bg-elev)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{
          width: 36, height: 36,
          border: '3px solid var(--line)',
          borderTopColor: 'var(--primary)',
          borderRadius: '50%',
          animation: 'aisle-spin 0.7s linear infinite',
        }} />
      </div>
    </div>
  );
}

function BarcodeOverlay() {
  const w = 260;
  const h = 160;
  const corner = {
    position: 'absolute', width: 24, height: 24,
    borderColor: 'var(--primary)', borderStyle: 'solid',
  };

  return (
    <div style={{
      position: 'absolute', left: '50%', top: '26%',
      width: w, height: h,
      transform: 'translateX(-50%)',
      zIndex: 3,
    }}>
      <div style={{
        position: 'absolute', inset: 0,
        boxShadow: '0 0 0 9999px rgba(0,0,0,0.45)',
        borderRadius: 16,
      }} />

      <div style={{ ...corner, top: 0, left: 0, borderWidth: '3px 0 0 3px', borderTopLeftRadius: 10 }} />
      <div style={{ ...corner, top: 0, right: 0, borderWidth: '3px 3px 0 0', borderTopRightRadius: 10 }} />
      <div style={{ ...corner, bottom: 0, left: 0, borderWidth: '0 0 3px 3px', borderBottomLeftRadius: 10 }} />
      <div style={{ ...corner, bottom: 0, right: 0, borderWidth: '0 3px 3px 0', borderBottomRightRadius: 10 }} />

      <div style={{
        position: 'absolute', left: 28, right: 28, top: '50%',
        transform: 'translateY(-50%)',
        height: 50, display: 'flex', alignItems: 'center', justifyContent: 'center',
        gap: 3, opacity: 0.18,
      }}>
        {[28, 20, 32, 14, 26, 20, 34, 16, 28, 22, 30, 18, 26, 20, 32].map((h, i) => (
          <div key={i} style={{
            width: i % 3 === 0 ? 3 : 2,
            height: h,
            background: '#fff',
            borderRadius: 1,
          }} />
        ))}
      </div>

      <div className="scan-laser" style={{
        position: 'absolute', left: 12, right: 12,
        height: 2,
        background: 'var(--primary)',
        borderRadius: 1,
        boxShadow: '0 0 12px var(--primary), 0 0 4px var(--primary)',
      }} />
    </div>
  );
}
