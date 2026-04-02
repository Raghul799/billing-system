import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Search, Package, X, Check, AlertTriangle } from 'lucide-react';
import { useProductStore } from '../../store';
import toast from 'react-hot-toast';

const CATEGORIES = ['Shirts','Kurtis','Jeans','Sarees','Kids','Jackets','Leggings','T-Shirts','Accessories','Sports','Other'];
const GST_RATES  = [0, 5, 12, 18, 28];
const UNITS      = ['pcs','pair','set','dozen','kg'];

const emptyForm = { name:'', barcode:'', category:'Shirts', originalPrice:'', sellingPrice:'', gstPercent:5, stock:'', unit:'pcs', image:'' };

function ProductModal({ product, onClose, onSave }) {
  const [form, setForm] = useState(product ? { ...product } : emptyForm);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const margin = form.originalPrice && form.sellingPrice
    ? (((Number(form.sellingPrice) - Number(form.originalPrice)) / Number(form.sellingPrice)) * 100).toFixed(1) : null;

  const save = () => {
    if (!form.name || !form.barcode || !form.sellingPrice) { toast.error('Name, barcode and price are required'); return; }
    onSave({
      ...form,
      originalPrice: Number(form.originalPrice),
      sellingPrice:  Number(form.sellingPrice),
      stock:         Number(form.stock),
      gstPercent:    Number(form.gstPercent),
    });
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999, padding: 20 }}>
      <div className="card anim-scale-in" style={{ width: '100%', maxWidth: 540, maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
        {/* Modal header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 24px', borderBottom: '1px solid #f1f5f9' }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, color: '#1e293b' }}>{product ? 'Edit Product' : 'Add New Product'}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex', padding: 6, borderRadius: 7 }}
            onMouseEnter={e=>e.currentTarget.style.background='#f1f5f9'} onMouseLeave={e=>e.currentTarget.style.background='none'}>
            <X size={20} />
          </button>
        </div>

        {/* Fields */}
        <div style={{ padding: '20px 24px', overflowY: 'auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Product Name *</label>
            <input value={form.name} onChange={e => set('name', e.target.value)} className="input" placeholder="e.g. Men's Formal Shirt" />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Barcode *</label>
            <input value={form.barcode} onChange={e => set('barcode', e.target.value)} className="input" placeholder="8901234567890" style={{ fontFamily: 'monospace' }} />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Category</label>
            <select value={form.category} onChange={e => set('category', e.target.value)} className="input">
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Cost Price (₹)</label>
            <input type="number" value={form.originalPrice} onChange={e => set('originalPrice', e.target.value)} className="input" placeholder="450" />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Selling Price (₹) *</label>
            <input type="number" value={form.sellingPrice} onChange={e => set('sellingPrice', e.target.value)} className="input" placeholder="699" />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>GST %</label>
            <select value={form.gstPercent} onChange={e => set('gstPercent', Number(e.target.value))} className="input">
              {GST_RATES.map(r => <option key={r} value={r}>{r}%</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Stock Qty</label>
            <input type="number" value={form.stock} onChange={e => set('stock', e.target.value)} className="input" placeholder="0" />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Unit</label>
            <select value={form.unit} onChange={e => set('unit', e.target.value)} className="input">
              {UNITS.map(u => <option key={u}>{u}</option>)}
            </select>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Image URL (optional)</label>
            <input value={form.image || ''} onChange={e => set('image', e.target.value)} className="input" placeholder="https://... or /product.png" />
          </div>

          {margin && (
            <div style={{ gridColumn: '1 / -1', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 9, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Check size={16} color="#16a34a" />
              <p style={{ fontSize: 14, color: '#15803d', fontWeight: 600 }}>
                Margin: ₹{Number(form.sellingPrice) - Number(form.originalPrice)} ({margin}%)
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: '16px 24px', borderTop: '1px solid #f1f5f9', display: 'flex', gap: 12 }}>
          <button onClick={onClose} className="btn btn-outline" style={{ flex: 1, padding: '11px' }}>Cancel</button>
          <button onClick={save} className="btn btn-primary" style={{ flex: 1, padding: '11px' }}>
            {product ? 'Save Changes' : 'Add Product'}
          </button>
        </div>
      </div>
    </div>
  );
}

function DeleteModal({ onConfirm, onClose }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
      <div className="card anim-scale-in" style={{ width: 380, padding: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
          <div style={{ width: 46, height: 46, background: '#fef2f2', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <AlertTriangle size={22} color="#dc2626" />
          </div>
          <div>
            <p style={{ fontSize: 16, fontWeight: 700, color: '#1e293b' }}>Delete Product?</p>
            <p style={{ fontSize: 13, color: '#64748b', marginTop: 2 }}>This action cannot be undone.</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={onClose} className="btn btn-outline" style={{ flex: 1, padding: '11px' }}>Cancel</button>
          <button onClick={onConfirm} style={{ flex: 1, padding: '11px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>Delete</button>
        </div>
      </div>
    </div>
  );
}

export default function Inventory() {
  const [search, setSearch]       = useState('');
  const [cat, setCat]             = useState('All');
  const [editProd, setEditProd]   = useState(null);
  const [showAdd, setShowAdd]     = useState(false);
  const [deleteId, setDeleteId]   = useState(null);

  const { products, addProduct, updateProduct, deleteProduct } = useProductStore();

  const filtered = products.filter(p => {
    const ms = p.name.toLowerCase().includes(search.toLowerCase()) || p.barcode.includes(search);
    return ms && (cat === 'All' || p.category === cat);
  });

  const totalValue = products.reduce((a, p) => a + p.sellingPrice * p.stock, 0);

  const handleSave = (data) => {
    if (editProd) { updateProduct(editProd.id, data); toast.success('Product updated!'); setEditProd(null); }
    else { addProduct(data); toast.success('Product added!'); setShowAdd(false); }
  };

  return (
    <div className="page">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">Inventory</h1>
          <p className="page-subtitle">{products.length} products · Stock value ₹{totalValue.toLocaleString()}</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn btn-primary">
          <Plus size={16} /> Add Product
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 18, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '0 0 280px' }}>
          <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or barcode..."
            className="input input-icon" />
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {['All', ...CATEGORIES].map(c => (
            <button key={c} onClick={() => setCat(c)} style={{
              padding: '7px 14px', borderRadius: 20, fontSize: 13, fontWeight: 600,
              cursor: 'pointer', border: 'none', transition: 'all 0.12s', fontFamily: 'Inter,sans-serif',
              background: cat === c ? '#2563eb' : '#fff',
              color: cat === c ? '#fff' : '#64748b',
              boxShadow: cat === c ? '0 1px 4px rgba(37,99,235,0.3)' : '0 1px 2px rgba(0,0,0,0.06)',
              outline: cat === c ? 'none' : '1.5px solid #e2e8f0',
            }}>{c}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Barcode</th>
              <th style={{ textAlign: 'right' }}>Cost</th>
              <th style={{ textAlign: 'right' }}>Price</th>
              <th style={{ textAlign: 'center' }}>GST</th>
              <th style={{ textAlign: 'center' }}>Stock</th>
              <th style={{ textAlign: 'right' }}>Margin</th>
              <th style={{ textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>
                  <Package size={36} strokeWidth={1} style={{ marginBottom: 8 }} />
                  <p>No products found</p>
                </td>
              </tr>
            ) : filtered.map(p => {
              const margin = p.originalPrice ? ((p.sellingPrice - p.originalPrice) / p.sellingPrice * 100).toFixed(0) : '-';
              return (
                <tr key={p.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <img src={p.image} alt={p.name} style={{ width: 42, height: 42, borderRadius: 9, objectFit: 'cover', background: '#f1f5f9', flexShrink: 0, border: '1px solid #f1f5f9' }}
                        onError={e => e.target.style.display = 'none'} />
                      <div>
                        <p style={{ fontSize: 14, fontWeight: 600, color: '#1e293b' }}>{p.name}</p>
                        <p style={{ fontSize: 12, color: '#94a3b8' }}>{p.category} · {p.unit}</p>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontFamily: 'monospace', fontSize: 13, color: '#94a3b8' }}>{p.barcode}</td>
                  <td style={{ textAlign: 'right', color: '#64748b' }}>₹{p.originalPrice}</td>
                  <td style={{ textAlign: 'right', fontWeight: 700, color: '#1e293b' }}>₹{p.sellingPrice}</td>
                  <td style={{ textAlign: 'center' }}>
                    <span className="badge badge-blue">{p.gstPercent}%</span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span className={p.stock === 0 ? 'badge badge-red' : p.stock <= 3 ? 'badge badge-yellow' : 'badge badge-green'}>
                      {p.stock === 0 ? 'OOS' : p.stock}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right', fontWeight: 600, color: '#16a34a' }}>
                    ₹{p.sellingPrice - p.originalPrice} ({margin}%)
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 4 }}>
                      <button onClick={() => setEditProd(p)} style={{
                        width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        borderRadius: 8, border: 'none', background: '#eff6ff', color: '#2563eb', cursor: 'pointer',
                      }}>
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => setDeleteId(p.id)} style={{
                        width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        borderRadius: 8, border: 'none', background: '#fef2f2', color: '#dc2626', cursor: 'pointer',
                      }}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {(showAdd || editProd) && (
        <ProductModal product={editProd} onClose={() => { setShowAdd(false); setEditProd(null); }} onSave={handleSave} />
      )}
      {deleteId && (
        <DeleteModal onConfirm={() => { deleteProduct(deleteId); setDeleteId(null); toast.success('Deleted'); }} onClose={() => setDeleteId(null)} />
      )}
    </div>
  );
}
