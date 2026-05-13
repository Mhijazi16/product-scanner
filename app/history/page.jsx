'use client';

import { useState, useEffect } from 'react';
import HistoryComponent from '../../components/History';
import Dock from '../../components/Dock';
import { syncData, getCachedProducts, getCachedSales } from '../../lib/data-sync';

export default function HistoryPage() {
  const [products, setProducts] = useState(getCachedProducts);
  const [sales, setSales] = useState(getCachedSales);

  useEffect(() => {
    syncData().then(({ products: p, sales: s }) => {
      if (p) setProducts(p);
      if (s) setSales(s);
    });
  }, []);

  return (
    <div style={{ position: 'fixed', inset: 0, overflow: 'hidden' }}>
      <HistoryComponent sales={sales} products={products} />
      <Dock />
    </div>
  );
}
