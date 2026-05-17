'use client';

import { useState, useCallback } from 'react';
import { SearchIcon } from '../../../components/Icons';

export default function PricesPage() {
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchMeta, setSearchMeta] = useState({ total: 0, page: 1, pages: 0 });
  const [editingBarcode, setEditingBarcode] = useState(null);
  const [editPrice, setEditPrice] = useState('');

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setResult(null);
    setError('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/admin/upload', { method: 'POST', body: formData });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setResult(json);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const doSearch = useCallback(async (page = 1) => {
    if (!search.trim()) { setSearchResults([]); setSearchMeta({ total: 0, page: 1, pages: 0 }); return; }
    try {
      const res = await fetch(`/api/admin/search?q=${encodeURIComponent(search)}&page=${page}&limit=20`);
      const json = await res.json();
      setSearchResults(json.results || []);
      setSearchMeta({ total: json.total, page: json.page, pages: json.pages });
    } catch {}
  }, [search]);

  const handleSearch = useCallback(() => doSearch(1), [doSearch]);

  const handleSavePrice = async (barcode) => {
    const price = parseFloat(editPrice);
    if (isNaN(price) || price <= 0) return;

    try {
      await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ manualUpdate: { [barcode]: price } }),
      });
    } catch {}
    setEditingBarcode(null);
    setEditPrice('');
    doSearch(searchMeta.page);
  };

  return (
    <div>
      <h1 className="display" style={{ fontSize: 24, fontWeight: 600, marginBottom: 24 }}>
        إدارة الأسعار
      </h1>

      {/* XLS Upload */}
      <div className="card" style={{ padding: 24, marginBottom: 24 }}>
        <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>رفع ملف أسعار</div>
        <div style={{ fontSize: 13, color: 'var(--ink-soft)', marginBottom: 16 }}>
          ارفع ملف Excel (.xls أو .xlsx) لتحديث الأسعار. المنتجات الجديدة ستُضاف تلقائياً.
        </div>
        <label style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          padding: '12px 24px', borderRadius: 14,
          background: 'var(--primary)', color: 'var(--primary-ink)',
          fontSize: 14, fontWeight: 600, cursor: 'pointer',
          opacity: uploading ? 0.7 : 1,
        }}>
          {uploading ? 'جاري الرفع...' : 'اختيار ملف'}
          <input
            type="file"
            accept=".xls,.xlsx"
            onChange={handleUpload}
            disabled={uploading}
            style={{ display: 'none' }}
          />
        </label>

        {error && (
          <div style={{
            marginTop: 16, padding: '12px 16px',
            background: '#FEF2F2', border: '1px solid #FECACA',
            borderRadius: 'var(--radius-s)', color: 'var(--warn)',
            fontSize: 13,
          }}>
            {error}
          </div>
        )}

        {result && (
          <div style={{
            marginTop: 16, padding: '16px',
            background: 'var(--primary-soft)',
            borderRadius: 'var(--radius-s)',
          }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--primary-deep)' }}>
              تم تحديث {result.updated} منتج من أصل {result.total} صف
            </div>
            {result.created > 0 && (
              <div style={{ marginTop: 8, fontSize: 13, color: 'var(--primary-deep)' }}>
                تمت إضافة {result.created} منتج جديد
              </div>
            )}
          </div>
        )}
      </div>

      {/* Manual Search + Edit */}
      <div className="card" style={{ padding: '20px 16px' }}>
        <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>تعديل سعر يدوي</div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <div style={{
            flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 8,
            background: 'var(--bg-sunk)', borderRadius: 14, padding: '11px 12px',
          }}>
            <SearchIcon />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              placeholder="ابحث بالاسم أو الباركود..."
              style={{
                flex: 1, minWidth: 0, border: 'none', background: 'none', outline: 'none',
                fontSize: 15, fontFamily: 'var(--font-sans)', color: 'var(--ink)',
                direction: 'rtl',
              }}
            />
          </div>
          <button onClick={handleSearch} className="cta" style={{ width: 'auto', padding: '0 20px', flexShrink: 0 }}>
            بحث
          </button>
        </div>

        {searchResults.length > 0 && (
          <>
            <div style={{ fontSize: 12, color: 'var(--ink-faint)', marginBottom: 10 }}>
              {searchMeta.total} نتيجة · صفحة {searchMeta.page} من {searchMeta.pages}
            </div>
            <div style={{ borderRadius: 'var(--radius-m)', border: '1px solid var(--line)', overflow: 'hidden' }}>
              {searchResults.map((p, i) => (
                <div key={p.barcode} style={{
                  padding: '12px 14px',
                  display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 12px',
                  borderBottom: i < searchResults.length - 1 ? '1px solid var(--line)' : 'none',
                }}>
                  <div style={{ flex: '1 1 140px', minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.n}</div>
                    <div className="mono" style={{ fontSize: 11, color: 'var(--ink-soft)', marginTop: 2 }}>
                      {p.barcode}
                    </div>
                  </div>
                  {editingBarcode === p.barcode ? (
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
                      <input
                        type="number"
                        value={editPrice}
                        onChange={e => setEditPrice(e.target.value)}
                        style={{
                          width: 70, padding: '6px 8px',
                          border: '1px solid var(--line-strong)', borderRadius: 8,
                          fontSize: 14, direction: 'ltr', textAlign: 'center',
                        }}
                        autoFocus
                      />
                      <button
                        onClick={() => handleSavePrice(p.barcode)}
                        style={{
                          padding: '6px 12px', borderRadius: 8, border: 'none',
                          background: 'var(--primary)', color: '#fff',
                          fontSize: 13, fontWeight: 600, cursor: 'pointer',
                        }}
                      >
                        حفظ
                      </button>
                      <button
                        onClick={() => { setEditingBarcode(null); setEditPrice(''); }}
                        style={{
                          padding: '6px 12px', borderRadius: 8,
                          border: '1px solid var(--line-strong)', background: 'none',
                          fontSize: 13, cursor: 'pointer',
                        }}
                      >
                        إلغاء
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                      <span className="tnum" style={{ fontSize: 15, fontWeight: 600 }}>
                        {p.p.toFixed(2)} ₪
                      </span>
                      <button
                        onClick={() => { setEditingBarcode(p.barcode); setEditPrice(String(p.p)); }}
                        style={{
                          padding: '6px 12px', borderRadius: 8,
                          border: '1px solid var(--line-strong)', background: 'none',
                          fontSize: 13, cursor: 'pointer', color: 'var(--primary)',
                          fontWeight: 500,
                        }}
                      >
                        تعديل
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Pagination */}
            {searchMeta.pages > 1 && (
              <div style={{
                display: 'flex', justifyContent: 'center', gap: 8, marginTop: 16,
              }}>
                <button
                  onClick={() => doSearch(searchMeta.page - 1)}
                  disabled={searchMeta.page <= 1}
                  style={{
                    padding: '8px 16px', borderRadius: 8,
                    border: '1px solid var(--line-strong)', background: 'none',
                    fontSize: 13, cursor: searchMeta.page <= 1 ? 'default' : 'pointer',
                    opacity: searchMeta.page <= 1 ? 0.4 : 1,
                  }}
                >
                  السابق
                </button>
                <button
                  onClick={() => doSearch(searchMeta.page + 1)}
                  disabled={searchMeta.page >= searchMeta.pages}
                  style={{
                    padding: '8px 16px', borderRadius: 8,
                    border: '1px solid var(--line-strong)', background: 'none',
                    fontSize: 13, cursor: searchMeta.page >= searchMeta.pages ? 'default' : 'pointer',
                    opacity: searchMeta.page >= searchMeta.pages ? 0.4 : 1,
                  }}
                >
                  التالي
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
