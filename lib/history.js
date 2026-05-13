const STORAGE_KEY = 'aisle_scan_history';

export function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

export function addScan(product) {
  const history = getHistory();
  history.unshift({
    ...product,
    timestamp: Date.now(),
  });
  if (history.length > 500) history.length = 500;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  return history;
}

export function clearHistory() {
  localStorage.removeItem(STORAGE_KEY);
  return [];
}

export function groupByDate(history) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const yesterday = today - 86400000;

  const groups = [];
  let current = null;

  for (const scan of history) {
    const scanDate = new Date(scan.timestamp);
    const scanDay = new Date(scanDate.getFullYear(), scanDate.getMonth(), scanDate.getDate()).getTime();

    let label;
    if (scanDay >= today) label = 'اليوم';
    else if (scanDay >= yesterday) label = 'أمس';
    else label = scanDate.toLocaleDateString('ar', { day: 'numeric', month: 'long' });

    if (!current || current.label !== label) {
      current = { label, items: [] };
      groups.push(current);
    }
    current.items.push(scan);
  }

  return groups;
}
