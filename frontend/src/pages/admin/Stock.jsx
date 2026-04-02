import React, { useState } from 'react';
import { Plus, Search, TrendingDown, TrendingUp } from 'lucide-react';
import { useProductStore, useSalesStore } from '../../store';
import toast from 'react-hot-toast';

function RestockModal({ product, onClose, onRestock }) {
  const [qty, setQty]   = useState('');
  const [note, setNote] = useState('');
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
      <div className="card anim-scale-in" style={{ width: 400, padding: 28 }}>
        <h3 style={{ fontSize: 18, fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>Restock Product</h3>
        <p style={{ fontSize: 14, color: '#64748b', marginBottom: 22 }}>{product.name} · Current: {product.stock} {product.unit}</p>
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Quantity to Add</label>
          <input type="number" value={qty} onChange={e => setQty(e.target.value)} placeholder="e.g. 20" min="1" className="input" />
        </div>
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Note (optional)</label>
          <input value={note} onChange={e => setNote(e.target.value)} placeholder="e.g. New stock received" className="input" />
        </div>
        {qty && Number(qty) > 0 && (
          <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 9, padding: '11px 14px', marginBottom: 20 }}>
            <p style={{ fontSize: 14, fontWeight: 600, color: '#15803d' }}>
              New total: {product.stock + Number(qty)} {product.unit}
            </p>
          </div>
        )}
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={onClose} className="btn btn-outline" style={{ flex: 1, padding: '11px' }}>Cancel</button>
          <button onClick={() => {
            if (!qty || Number(qty) <= 0) { toast.error('Enter a valid quantity'); return; }
            onRestock(product, Number(qty), note); onClose();
          }} className="btn btn-success" style={{ flex: 1, padding: '11px' }}>
            Add Stock
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Stock() {
  const [tab, setTab]           = useState('stock');
  const [search, setSearch]     = useState('');
  const [filter, setFilter]     = useState('all');
  const [restockProd, setRestockProd] = useState(null);

  const { products, updateProduct } = useProductStore();
  const { stockHistory, addStockHistory } = useSalesStore();

  const handleRestock = (p, qty, note) => {
    updateProduct(p.id, { stock: p.stock + qty });
    addStockHistory({ productId: p.id, type: 'restock', qty, ref: 'MANUAL', note: note || 'Manual restock' });
    toast.success(`+${qty} added to ${p.name}`);
  };

  const filtered = products.filter(p => {
    const ms = p.name.toLowerCase().includes(search.toLowerCase());
    if (filter === 'low') return ms && p.stock > 0 && p.stock <= 3;
    if (filter === 'out') return ms && p.stock === 0;
    if (filter === 'ok')  return ms && p.stock > 3;
    return ms;
  });

  const total    = products.reduce((a, p) => a + p.stock, 0);
  const lowCount = products.filter(p => p.stock > 0 && p.stock <= 3).length;
  const outCount = products.filter(p => p.stock === 0).length;
  const getProduct = id => products.find(p => p.id === id);

  const tabStyle = (id) => ({
    padding: '10px 20px', fontSize: 14, fontWeight: 600, cursor: 'pointer',
    border: 'none', background: 'none', fontFamily: 'Inter,sans-serif',
    borderBottom: `2px solid ${tab === id ? '#2563eb' : 'transparent'}`,
    color: tab === id ? '#2563eb' : '#64748b', transition: 'all 0.12s',
  });

  return (
    <div className="page">
      <div style={{ marginBottom: 24 }}>
        <h1 className="page-title">Stock Management</h1>
        <p className="page-subtitle">Monitor inventory levels and adjust stock</p>
      </div>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 28 }}>
        {[
          { label: 'Total Units', value: total,    cls: { border: '1px solid #e2e8f0', valColor: '#1e293b' }},
          { label: 'Low Stock',   value: lowCount, cls: { background: '#fffbeb', border: '1px solid #fde68a', valColor: '#d97706' }},
          { label: 'Out of Stock',value: outCount, cls: { background: '#fef2f2', border: '1px solid #fecaca', valColor: '#dc2626' }},
        ].map(({ label, value, cls }) => (
          <div key={label} style={{ background: '#fff', borderRadius: 12, padding: '22px 24px', textAlign: 'center', ...cls }}>
            <p style={{ fontSize: 36, fontWeight: 900, lineHeight: 1, color: cls.valColor, marginBottom: 6 }}>{value}</p>
            <p style={{ fontSize: 14, fontWeight: 600, color: '#64748b' }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid #e2e8f0', marginBottom: 20, gap: 4 }}>
        <button style={tabStyle('stock')} onClick={() => setTab('stock')}>Stock Levels</button>
        <button style={tabStyle('history')} onClick={() => setTab('history')}>Movement History</button>
      </div>

      {tab === 'stock' && (
        <>
          {/* Filters */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: '0 0 260px' }}>
              <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }} />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..."
                className="input input-icon" />
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {[['all','All'],['ok','✓ Good'],['low','⚠ Low'],['out','✕ Out']].map(([v, l]) => (
                <button key={v} onClick={() => setFilter(v)} style={{
                  padding: '7px 14px', borderRadius: 20, fontSize: 13, fontWeight: 600,
                  cursor: 'pointer', border: 'none', fontFamily: 'Inter,sans-serif',
                  background: filter === v ? '#2563eb' : '#fff',
                  color: filter === v ? '#fff' : '#64748b',
                  outline: filter === v ? 'none' : '1.5px solid #e2e8f0',
                }}>{l}</button>
              ))}
            </div>
          </div>

          <div className="card table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th style={{ textAlign: 'center' }}>Stock Level</th>
                  <th style={{ textAlign: 'center' }}>Status</th>
                  <th style={{ textAlign: 'right' }}>Value</th>
                  <th style={{ textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <img src={p.image} alt={p.name} style={{ width: 42, height: 42, borderRadius: 9, objectFit: 'cover', background: '#f1f5f9', flexShrink: 0, border: '1px solid #f1f5f9' }}
                          onError={e => e.target.style.display = 'none'} />
                        <div>
                          <p style={{ fontSize: 14, fontWeight: 600, color: '#1e293b' }}>{p.name}</p>
                          <p style={{ fontSize: 12, color: '#94a3b8' }}>{p.category}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                        <div style={{ width: 120, height: 8, background: '#f1f5f9', borderRadius: 99 }}>
                          <div style={{
                            height: 8, borderRadius: 99, transition: 'width 0.4s',
                            background: p.stock === 0 ? '#ef4444' : p.stock <= 3 ? '#f59e0b' : '#22c55e',
                            width: `${Math.min(100, (p.stock / 50) * 100)}%`,
                          }} />
                        </div>
                        <span style={{ fontSize: 14, fontWeight: 700, color: '#1e293b', minWidth: 28 }}>{p.stock}</span>
                      </div>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={p.stock === 0 ? 'badge badge-red' : p.stock <= 3 ? 'badge badge-yellow' : 'badge badge-green'}>
                        {p.stock === 0 ? 'Out of Stock' : p.stock <= 3 ? 'Low Stock' : 'In Stock'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 600, color: '#374151' }}>
                      ₹{(p.sellingPrice * p.stock).toLocaleString()}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button onClick={() => setRestockProd(p)} style={{
                        display: 'inline-flex', alignItems: 'center', gap: 6,
                        padding: '6px 14px', border: '1.5px solid #bbf7d0', borderRadius: 8,
                        background: '#f0fdf4', color: '#16a34a', fontSize: 13, fontWeight: 600,
                        cursor: 'pointer', fontFamily: 'Inter,sans-serif',
                      }}>
                        <Plus size={14} /> Restock
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'history' && (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th style={{ textAlign: 'center' }}>Type</th>
                <th style={{ textAlign: 'center' }}>Change</th>
                <th>Reference</th>
                <th>Note</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {stockHistory.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 48, color: '#94a3b8' }}>No stock movement recorded yet</td></tr>
              ) : stockHistory.map(h => {
                const p = getProduct(h.productId);
                return (
                  <tr key={h.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {p && <img src={p.image} alt={p.name} style={{ width: 34, height: 34, borderRadius: 8, objectFit: 'cover', background: '#f1f5f9', flexShrink: 0 }} onError={e => e.target.style.display = 'none'} />}
                        <span style={{ fontSize: 14, fontWeight: 600, color: '#1e293b' }}>{p?.name || 'Unknown'}</span>
                      </div>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <span className={h.type === 'sale' ? 'badge badge-red' : 'badge badge-green'}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        {h.type === 'sale' ? <TrendingDown size={12} /> : <TrendingUp size={12} />}
                        {h.type === 'sale' ? 'Sale' : 'Restock'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center', fontWeight: 800, fontSize: 15, color: h.qty < 0 ? '#dc2626' : '#16a34a' }}>
                      {h.qty > 0 ? '+' : ''}{h.qty}
                    </td>
                    <td style={{ fontFamily: 'monospace', fontSize: 13, color: '#64748b' }}>{h.ref}</td>
                    <td style={{ fontSize: 13, color: '#64748b' }}>{h.note}</td>
                    <td style={{ fontSize: 13, color: '#94a3b8' }}>{h.date}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {restockProd && <RestockModal product={restockProd} onClose={() => setRestockProd(null)} onRestock={handleRestock} />}
    </div>
  );
}
