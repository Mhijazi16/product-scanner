'use client';

import { useState, useCallback, useEffect } from 'react';
import { SearchIcon } from '../../../components/Icons';
import ProductCard from '../../../components/ProductCard';

export default function AdminSalesPage() {
  const [sales, setSales] = useState({});
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchMeta, setSearchMeta] = useState({ total: 0, page: 1, pages: 0 });
  const [salePriceInputs, setSalePriceInputs] = useState({});
  const [editingBarcode, setEditingBarcode] = useState(null);
  const [editSalePrice, setEditSalePrice] = useState('');
  const [clearing, setClearing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [uploadError, setUploadError] = useState('');

  useEffect(() => {
    fetch('/api/admin/sales').then(r => r.json()).then(d => {
      setSales(d || {});
    });
  }, []);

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

  const toggleSale = async (barcode, onSale, salePrice) => {
    const res = await fetch('/api/admin/sales', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ barcode, onSale, salePrice: salePrice || null }),
    });
    const json = await res.json();
    if (json.sales) setSales(json.sales);
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadResult(null);
    setUploadError('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/admin/sales', { method: 'POST', body: formData });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setUploadResult(json);
      if (json.sales) setSales(json.sales);
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const clearAllSales = async () => {
    if (!confirm('هل أنت متأكد من إزالة جميع العروض؟')) return;
    setClearing(true);
    try {
      const res = await fetch('/api/admin/sales', { method: 'DELETE' });
      const json = await res.json();
      if (json.sales !== undefined) setSales(json.sales);
    } catch {}
    setClearing(false);
  };

  const currentSaleItems = Object.entries(sales)
    .filter(([, v]) => v.onSale)
    .map(([barcode, sale]) => ({
      barcode,
      name: sale.name || barcode,
      price: sale.price || 0,
      currency: sale.currency || 'ILS',
      salePrice: sale.salePrice,
    }));

  return (
    <div>
      <h1 className="display" style={{ fontSize: 24, fontWeight: 600, marginBottom: 24 }}>
        إدارة العروض
      </h1>

      {/* XLS Upload */}
      <div className="card" style={{ padding: 24, marginBottom: 24 }}>
        <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>رفع ملف عروض</div>
        <div style={{ fontSize: 13, color: 'var(--ink-soft)', marginBottom: 16 }}>
          ارفع ملف Excel (.xls أو .xlsx) لإضافة منتجات للعروض دفعة واحدة.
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

        {uploadError && (
          <div style={{
            marginTop: 16, padding: '12px 16px',
            background: '#FEF2F2', border: '1px solid #FECACA',
            borderRadius: 'var(--radius-s)', color: 'var(--warn)',
            fontSize: 13,
          }}>
            {uploadError}
          </div>
        )}

        {uploadResult && (
          <div style={{
            marginTop: 16, padding: '16px',
            background: 'var(--primary-soft)',
            borderRadius: 'var(--radius-s)',
          }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--primary-deep)' }}>
              تمت إضافة {uploadResult.added} منتج للعروض من أصل {uploadResult.total} صف
            </div>
            {uploadResult.skipped > 0 && (
              <div style={{ marginTop: 8, fontSize: 13, color: 'var(--ink-soft)' }}>
                تم تجاوز {uploadResult.skipped} منتج غير موجود
              </div>
            )}
          </div>
        )}
      </div>

      {/* Current sale items */}
      {currentSaleItems.length > 0 && (
        <div className="card" style={{ padding: 24, marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ fontSize: 16, fontWeight: 600 }}>
              المنتجات المعروضة ({currentSaleItems.length})
            </div>
            <button
              onClick={clearAllSales}
              disabled={clearing}
              style={{
                padding: '6px 14px', borderRadius: 8,
                border: '1px solid #FECACA', background: '#FEF2F2',
                fontSize: 12, cursor: 'pointer', color: 'var(--warn)',
                fontWeight: 600, opacity: clearing ? 0.6 : 1,
              }}
            >
              {clearing ? 'جاري الحذف...' : 'إزالة الكل'}
            </button>
          </div>
          {currentSaleItems.map((item) => (
            <div key={item.barcode} style={{
              display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 12px',
              padding: '12px 0',
              borderBottom: '1px solid var(--line)',
            }}>
              <div style={{ width: 44, height: 44, borderRadius: 10, overflow: 'hidden', flexShrink: 0 }}>
                <ProductCard name={item.name} />
              </div>
              <div style={{ flex: '1 1 140px', minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</div>
                <div className="mono" style={{ fontSize: 11, color: 'var(--ink-soft)' }}>
                  {item.barcode}
                </div>
              </div>
              {editingBarcode === item.barcode ? (
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
                  <input
                    type="number"
                    value={editSalePrice}
                    onChange={e => setEditSalePrice(e.target.value)}
                    style={{
                      width: 80, padding: '6px 8px',
                      border: '1px solid var(--line-strong)', borderRadius: 8,
                      fontSize: 14, direction: 'ltr', textAlign: 'center',
                    }}
                    autoFocus
                  />
                  <button
                    onClick={() => {
                      const sp = parseFloat(editSalePrice);
                      toggleSale(item.barcode, true, !isNaN(sp) && sp > 0 ? sp : null);
                      setEditingBarcode(null);
                      setEditSalePrice('');
                    }}
                    style={{
                      padding: '6px 12px', borderRadius: 8, border: 'none',
                      background: 'var(--primary)', color: '#fff',
                      fontSize: 13, fontWeight: 600, cursor: 'pointer',
                    }}
                  >
                    حفظ
                  </button>
                  <button
                    onClick={() => { setEditingBarcode(null); setEditSalePrice(''); }}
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
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  {item.price > 0 && (
                    <span className="tnum" style={{ fontSize: 14, fontWeight: 600 }}>
                      {item.price.toFixed(2)}
                    </span>
                  )}
                  {item.salePrice != null && (
                    <span className="tnum" style={{ fontSize: 14, fontWeight: 700, color: 'var(--primary)' }}>
                      → {item.salePrice.toFixed(2)}
                    </span>
                  )}
                  <button
                    onClick={() => {
                      setEditingBarcode(item.barcode);
                      setEditSalePrice(item.salePrice != null ? String(item.salePrice) : '');
                    }}
                    style={{
                      padding: '6px 12px', borderRadius: 8,
                      border: '1px solid var(--line-strong)', background: 'none',
                      fontSize: 12, cursor: 'pointer', color: 'var(--primary)',
                      fontWeight: 600,
                    }}
                  >
                    تعديل
                  </button>
                  <button
                    onClick={() => toggleSale(item.barcode, false)}
                    style={{
                      padding: '6px 12px', borderRadius: 8,
                      border: '1px solid #FECACA', background: '#FEF2F2',
                      fontSize: 12, cursor: 'pointer', color: 'var(--warn)',
                      fontWeight: 600,
                    }}
                  >
                    إزالة
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add products to sale */}
      <div className="card" style={{ padding: 24 }}>
        <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>إضافة منتج للعروض</div>
        <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
          <div style={{
            flex: 1, display: 'flex', alignItems: 'center', gap: 10,
            background: 'var(--bg-sunk)', borderRadius: 14, padding: '11px 14px',
          }}>
            <SearchIcon />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              placeholder="ابحث بالاسم أو الباركود..."
              style={{
                flex: 1, border: 'none', background: 'none', outline: 'none',
                fontSize: 15, fontFamily: 'var(--font-sans)', color: 'var(--ink)',
                direction: 'rtl',
              }}
            />
          </div>
          <button onClick={handleSearch} className="cta" style={{ width: 'auto', padding: '0 24px' }}>
            بحث
          </button>
        </div>

        {searchResults.length > 0 && (
          <>
            <div style={{ fontSize: 12, color: 'var(--ink-faint)', marginBottom: 10 }}>
              {searchMeta.total} نتيجة · صفحة {searchMeta.page} من {searchMeta.pages}
            </div>
            <div style={{ borderRadius: 'var(--radius-m)', border: '1px solid var(--line)', overflow: 'hidden' }}>
              {searchResults.map((p, i) => {
                const isOnSale = !!sales[p.barcode]?.onSale;
                return (
                  <div key={p.barcode} style={{
                    padding: '12px 14px',
                    display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 12px',
                    borderBottom: i < searchResults.length - 1 ? '1px solid var(--line)' : 'none',
                    background: isOnSale ? 'var(--primary-soft)' : 'transparent',
                  }}>
                    <div style={{ flex: '1 1 140px', minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.n}</div>
                      <div className="mono" style={{ fontSize: 11, color: 'var(--ink-soft)', marginTop: 2 }}>
                        {p.barcode} · {p.p.toFixed(2)} {p.r === 'ILS' ? '₪' : p.r}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                      {!isOnSale && (
                        <>
                          <input
                            type="number"
                            placeholder="سعر العرض"
                            value={salePriceInputs[p.barcode] || ''}
                            onChange={e => setSalePriceInputs(prev => ({
                              ...prev,
                              [p.barcode]: e.target.value,
                            }))}
                            style={{
                              width: 90, padding: '6px 10px',
                              border: '1px solid var(--line-strong)', borderRadius: 8,
                              fontSize: 13, direction: 'ltr', textAlign: 'center',
                            }}
                          />
                          <button
                            onClick={() => {
                              const sp = salePriceInputs[p.barcode];
                              toggleSale(p.barcode, true, sp ? parseFloat(sp) : null);
                              setSalePriceInputs(prev => { const n = {...prev}; delete n[p.barcode]; return n; });
                            }}
                            style={{
                              padding: '6px 14px', borderRadius: 8, border: 'none',
                              background: 'var(--primary)', color: '#fff',
                              fontSize: 13, fontWeight: 600, cursor: 'pointer',
                            }}
                          >
                            إضافة
                          </button>
                        </>
                      )}
                      {isOnSale && (
                        <span style={{
                          padding: '6px 14px', borderRadius: 8,
                          background: 'var(--primary)', color: '#fff',
                          fontSize: 12, fontWeight: 600,
                        }}>
                          معروض ✓
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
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
