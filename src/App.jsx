import { useState, useCallback } from 'react';
import Scanner from './components/Scanner';
import History from './components/History';
import Dock from './components/Dock';

export default function App() {
  const [screen, setScreen] = useState('scanner');
  const [scannedProduct, setScannedProduct] = useState(null);

  const handleNavigate = useCallback((s) => {
    setScannedProduct(null);
    setScreen(s);
  }, []);

  return (
    <div style={{ height: '100%', width: '100%', position: 'relative' }}>
      {screen === 'scanner' && (
        <Scanner
          onProductFound={setScannedProduct}
          scannedProduct={scannedProduct}
          onDismiss={() => setScannedProduct(null)}
        />
      )}
      {screen === 'history' && <History />}
      {!scannedProduct && <Dock active={screen} onNavigate={handleNavigate} />}
    </div>
  );
}
