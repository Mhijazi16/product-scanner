'use client';

import { useState, useCallback, useEffect } from 'react';
import Scanner from '../components/Scanner';
import Dock from '../components/Dock';
import { setProducts, getProducts } from '../lib/lookup';
import { syncData, getCachedProducts, getCachedSales } from '../lib/data-sync';

export default function ScannerPage() {
  const [scannedProduct, setScannedProduct] = useState(null);
  const [sales, setSales] = useState(() => getCachedSales());
  const [ready, setReady] = useState(() => {
    if (getProducts()) return true;
    const cached = getCachedProducts();
    if (cached) {
      setProducts(cached);
      return true;
    }
    return false;
  });

  useEffect(() => {
    syncData().then(({ products, sales: freshSales }) => {
      if (products) {
        setProducts(products);
        if (freshSales) setSales(freshSales);
      }
      setReady(true);
    });

    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        syncData().then(({ products, sales: freshSales }) => {
          if (products) {
            setProducts(products);
            if (freshSales) setSales(freshSales);
          }
        });
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  if (!ready) {
    return (
      <div style={{
        height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: '#000', color: '#fff', fontFamily: 'var(--font-sans)',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: 36, height: 36, margin: '0 auto 16px',
            border: '3px solid rgba(255,255,255,0.2)',
            borderTopColor: 'var(--primary)',
            borderRadius: '50%',
            animation: 'aisle-spin 0.7s linear infinite',
          }} />
          <div>جاري تحميل البيانات...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ position: 'fixed', inset: 0, overflow: 'hidden' }}>
      <Scanner
        onProductFound={setScannedProduct}
        scannedProduct={scannedProduct}
        onDismiss={() => setScannedProduct(null)}
        sales={sales}
      />
      {!scannedProduct && <Dock />}
    </div>
  );
}
