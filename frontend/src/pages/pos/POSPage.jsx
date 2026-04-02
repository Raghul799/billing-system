import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, Plus, Minus, Trash2, Scan, ShoppingCart, LogOut,
  Receipt, Percent, DollarSign, Volume2, ShoppingBag, X,
} from 'lucide-react';
import { useBillingStore, useProductStore, useSalesStore, useAuthStore } from '../../store';
import toast from 'react-hot-toast';
import { useHotkeys } from 'react-hotkeys-hook';
import ReceiptModal from '../../components/pos/ReceiptModal';

const CAT_COLORS = {
  Shirts:'#dbeafe/#1d4ed8', Kurtis:'#fce7f3/#be185d', Jeans:'#ede9fe/#6d28d9',
  Sarees:'#fee2e2/#b91c1c', Kids:'#fef9c3/#a16207', Jackets:'#ffedd5/#c2410c',
  Leggings:'#f3e8ff/#7e22ce', 'T-Shirts':'#cffafe/#0e7490',
  Accessories:'#fdf4ff/#a21caf', Sports:'#dcfce7/#15803d',
};
const catStyle = (cat) => {
  const [bg, color] = (CAT_COLORS[cat] || '#f1f5f9/#475569').split('/');
  return { background: bg, color };
};

export default function POSPage() {
  const [barcode, setBarcode]         = useState('');
  const [search, setSearch]           = useState('');
  const [searchRes, setSearchRes]     = useState([]);
  const [catFilter, setCatFilter]     = useState('All');
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastInvoice, setLastInvoice] = useState(null);
  const [sound, setSound]             = useState(true);
  const barcodeRef = useRef(null);
  const searchRef  = useRef(null);

  const products     = useProductStore(s => s.products);
  const getByBarcode = useProductStore(s => s.getByBarcode);
  const reduceStock  = useProductStore(s => s.reduceStock);
  const addSale      = useSalesStore(s => s.addSale);
  const addStockHist = useSalesStore(s => s.addStockHistory);
  const user         = useAuthStore(s => s.user);
  const logout       = useAuthStore(s => s.logout);
  const navigate     = useNavigate();

  const {
    cart, discountType, discountValue, gstMode, paymentMode, customerName,
    addToCart, removeFromCart, updateQty, clearCart,
    setDiscountType, setDiscountValue, setGstMode, setPaymentMode, setCustomerName,
    getCalculations,
  } = useBillingStore();

  const { subtotal, totalGst, discount, finalTotal } = getCalculations();
  const categories = ['All', ...new Set(products.map(p => p.category))];
  const displayed  = products.filter(p =>
    (catFilter === 'All' || p.category === catFilter)
  );

  useEffect(() => { barcodeRef.current?.focus(); }, []);
  useEffect(() => {
    if (!search.trim()) { setSearchRes([]); return; }
    setSearchRes(products.filter(p =>
      p.name.toLowerCase().includes(search.toLowerCase()) || p.barcode.includes(search)
    ).slice(0, 8));
  }, [search, products]);

  const beep = () => {
    try {
      const ctx = new AudioContext(); const o = ctx.createOscillator(); const g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination); o.frequency.value = 880; g.gain.value = 0.06;
      o.start(); o.stop(ctx.currentTime + 0.08);
    } catch {}
  };

  const add = (product) => {
    if (product.stock <= 0) { toast.error(`${product.name} out of stock`); return; }
    addToCart(product); if (sound) beep();
    toast.success(`Added: ${product.name}`, { duration: 1200 });
  };

  const handleBarcode = (e) => {
    e.preventDefault();
    const val = barcode.trim(); if (!val) return;
    const p = getByBarcode(val);
    if (p) add(p); else toast.error('Product not found: ' + val);
    setBarcode(''); barcodeRef.current?.focus();
  };

  const handleCheckout = () => {
    if (!cart.length) { toast.error('Cart is empty'); return; }
    const inv = {
      customer: customerName || 'Walk-in', items: cart.length,
      subtotal, totalGst, discount, total: finalTotal,
      staff: user.name, paymentMode, cart: [...cart], gstMode, discountType, discountValue,
    };
    const id = addSale(inv);
    cart.forEach(item => {
      reduceStock(item.id, item.qty);
      addStockHist({ productId: item.id, type: 'sale', qty: -item.qty, ref: id, note: 'POS sale' });
    });
    setLastInvoice({ ...inv, id }); clearCart(); setShowReceipt(true);
  };

  useHotkeys('f2', () => barcodeRef.current?.focus(),  { preventDefault: true });
  useHotkeys('f3', () => searchRef.current?.focus(),   { preventDefault: true });
  useHotkeys('f5', handleCheckout,                      { preventDefault: true });
  useHotkeys('escape', clearCart,                       { preventDefault: true });

  /* ── Shared style values ── */
  const S = {
    header: {
      height: 52, background: '#fff', borderBottom: '1px solid #e2e8f0',
      display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px', flexShrink: 0,
    },
    pillActive: { background: '#2563eb', color: '#fff' },
    pill: { background: '#f1f5f9', color: '#475569', border: 'none', cursor: 'pointer',
            borderRadius: 20, padding: '5px 12px', fontSize: 12, fontWeight: 600, transition: 'all 0.12s', fontFamily: 'Inter,sans-serif' },
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#f0f4f8' }}>

      {/* ═══ LEFT PANEL ═══════════════════════════════════ */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', borderRight: '1px solid #e2e8f0' }}>

        {/* Header bar */}
        <div style={S.header}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingRight: 12, borderRight: '1px solid #e2e8f0', flexShrink: 0 }}>
            <div style={{ width: 30, height: 30, background: '#2563eb', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShoppingBag size={15} color="#fff" />
            </div>
            <span style={{ fontWeight: 800, fontSize: 13, color: '#1e293b' }}>AK POS</span>
          </div>

          {/* Barcode */}
          <form onSubmit={handleBarcode} style={{ flex: '0 0 220px' }}>
            <div style={{ position: 'relative' }}>
              <Scan size={14} color="#94a3b8" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }} />
              <input ref={barcodeRef} value={barcode} onChange={e => setBarcode(e.target.value)}
                placeholder="Scan barcode… (F2)"
                className="input input-icon" style={{ fontFamily: 'monospace', fontSize: 13, padding: '7px 10px 7px 32px' }} />
            </div>
          </form>

          {/* Search */}
          <div style={{ flex: 1, position: 'relative', maxWidth: 280 }}>
            <Search size={14} color="#94a3b8" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }} />
            <input ref={searchRef} value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search products… (F3)"
              className="input input-icon" style={{ fontSize: 13, padding: '7px 10px 7px 32px' }} />
            {searchRes.length > 0 && (
              <div className="card anim-fade-up" style={{
                position: 'absolute', top: '110%', left: 0, right: 0, zIndex: 100,
                maxHeight: 300, overflowY: 'auto',
              }}>
                {searchRes.map(p => (
                  <button key={p.id} onClick={() => { add(p); setSearch(''); setSearchRes([]); }}
                    style={{
                      width: '100%', display: 'flex', alignItems: 'center', gap: 10,
                      padding: '8px 12px', border: 'none', background: 'none', cursor: 'pointer',
                      borderBottom: '1px solid #f8fafc', textAlign: 'left', fontFamily: 'Inter,sans-serif',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = '#eff6ff'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}>
                    <img src={p.image} alt={p.name} style={{ width: 36, height: 36, borderRadius: 8, objectFit: 'cover', background: '#f8fafc', flexShrink: 0 }}
                      onError={e => e.target.style.display = 'none'} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</p>
                      <p style={{ fontSize: 11, color: '#94a3b8' }}>{p.barcode}</p>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <p style={{ fontSize: 13, fontWeight: 700, color: '#2563eb' }}>₹{p.sellingPrice}</p>
                      <p style={{ fontSize: 11, color: p.stock <= 3 ? '#dc2626' : '#94a3b8' }}>Stk: {p.stock}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
            <button onClick={() => setSound(!sound)} style={{
              ...S.pill, padding: '6px', background: sound ? '#eff6ff' : '#f1f5f9', color: sound ? '#2563eb' : '#94a3b8',
            }} title="Toggle sound"><Volume2 size={15} /></button>
            {user?.role === 'admin' && (
              <button onClick={() => navigate('/admin/dashboard')} style={{ ...S.pill }}>Admin ↗</button>
            )}
            <button onClick={() => { logout(); navigate('/login'); }} style={{ ...S.pill, color: '#dc2626', background: '#fef2f2' }}>
              <LogOut size={14} />
            </button>
          </div>
        </div>

        {/* Category strip */}
        <div style={{
          background: '#fff', borderBottom: '1px solid #e2e8f0',
          padding: '8px 14px', display: 'flex', gap: 6, overflowX: 'auto', flexShrink: 0, alignItems: 'center',
        }}>
          {categories.map(c => (
            <button key={c} onClick={() => setCatFilter(c)}
              style={{ ...S.pill, ...(catFilter === c ? S.pillActive : {}) }}>
              {c}
            </button>
          ))}
        </div>

        {/* Product grid */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 14 }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
            gap: 12,
          }}>
            {displayed.map(p => (
              <button key={p.id} onClick={() => add(p)} disabled={p.stock === 0}
                style={{
                  background: '#fff', border: '1.5px solid #e2e8f0', borderRadius: 10,
                  padding: 0, cursor: p.stock === 0 ? 'not-allowed' : 'pointer',
                  textAlign: 'left', transition: 'all 0.15s', overflow: 'hidden',
                  opacity: p.stock === 0 ? 0.5 : 1,
                  fontFamily: 'Inter, sans-serif',
                }}
                onMouseEnter={e => { if (p.stock > 0) { e.currentTarget.style.borderColor = '#2563eb'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(37,99,235,0.12)'; } }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.boxShadow = 'none'; }}>

                {/* Image */}
                <div style={{ position: 'relative', height: 120, background: '#f8fafc', overflow: 'hidden' }}>
                  <img src={p.image} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={e => { e.target.style.display = 'none'; }} />
                  {p.stock === 0 && (
                    <div style={{
                      position: 'absolute', top: 6, right: 6,
                      ...Object.fromEntries('badge badge-red'.split(' ').map(() => [])),
                    }}>
                      <span className="badge badge-red" style={{ fontSize: 10 }}>OOS</span>
                    </div>
                  )}
                  {p.stock > 0 && p.stock <= 3 && (
                    <span className="badge badge-yellow" style={{ position: 'absolute', top: 6, right: 6, fontSize: 10 }}>Low</span>
                  )}
                </div>

                {/* Info */}
                <div style={{ padding: '8px 10px' }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: '#1e293b', lineHeight: 1.3, marginBottom: 5,
                    display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {p.name}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 800, color: '#2563eb' }}>₹{p.sellingPrice}</span>
                    <span style={{
                      ...catStyle(p.category), fontSize: 10, fontWeight: 600,
                      borderRadius: 20, padding: '2px 6px',
                    }}>{p.category}</span>
                  </div>
                  <p style={{ fontSize: 10, color: '#94a3b8' }}>GST {p.gstPercent}%</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Shortcuts bar */}
        <div style={{
          height: 30, background: '#fff', borderTop: '1px solid #f1f5f9',
          display: 'flex', alignItems: 'center', gap: 20, padding: '0 14px',
          fontSize: 11, color: '#94a3b8', flexShrink: 0,
        }}>
          {[['F2','Scan'],['F3','Search'],['F5','Checkout'],['ESC','Clear']].map(([k, v]) => (
            <span key={k}>
              <code style={{
                background: '#f1f5f9', color: '#475569', padding: '1px 5px',
                borderRadius: 4, fontSize: 10, fontFamily: 'monospace',
              }}>{k}</code>{' '}{v}
            </span>
          ))}
        </div>
      </div>

      {/* ═══ RIGHT PANEL (CART) ═══════════════════════════ */}
      <div style={{ width: 340, flexShrink: 0, background: '#fff', display: 'flex', flexDirection: 'column' }}>

        {/* Cart header */}
        <div style={{
          height: 52, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 14px', borderBottom: '1px solid #e2e8f0', flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShoppingCart size={18} color="#2563eb" />
            <span style={{ fontWeight: 700, fontSize: 15, color: '#1e293b' }}>Cart</span>
            {cart.length > 0 && (
              <span style={{
                background: '#2563eb', color: '#fff', fontSize: 11, fontWeight: 700,
                width: 20, height: 20, borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>{cart.length}</span>
            )}
          </div>
          {cart.length > 0 && (
            <button onClick={clearCart} className="btn btn-danger"
              style={{ padding: '5px 10px', fontSize: 12 }}>
              <Trash2 size={13} /> Clear
            </button>
          )}
        </div>

        {/* Customer */}
        <div style={{ padding: '10px 12px', borderBottom: '1px solid #f1f5f9', flexShrink: 0 }}>
          <input value={customerName} onChange={e => setCustomerName(e.target.value)}
            placeholder="Customer name (optional)"
            className="input" style={{ fontSize: 13, padding: '7px 10px' }} />
        </div>

        {/* Items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 12px' }}>
          {cart.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#cbd5e1' }}>
              <ShoppingCart size={44} strokeWidth={1} />
              <p style={{ marginTop: 10, fontSize: 13, fontWeight: 500 }}>Cart is empty</p>
              <p style={{ fontSize: 12, color: '#e2e8f0' }}>Scan or click a product</p>
            </div>
          ) : cart.map(item => (
            <div key={item.id} className="anim-fade-up" style={{
              border: '1px solid #f1f5f9', borderRadius: 10, padding: 10, marginBottom: 8, background: '#fafafa',
            }}>
              <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                <img src={item.image} alt={item.name} style={{
                  width: 44, height: 44, borderRadius: 8, objectFit: 'cover', background: '#f1f5f9', flexShrink: 0,
                }} onError={e => e.target.style.display = 'none'} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</p>
                  <p style={{ fontSize: 11, color: '#94a3b8' }}>₹{item.sellingPrice} × {item.qty}</p>
                </div>
                <button onClick={() => removeFromCart(item.id)} style={{
                  background: 'none', border: 'none', cursor: 'pointer', color: '#cbd5e1', padding: 2,
                }}>
                  <X size={14} />
                </button>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button onClick={() => updateQty(item.id, item.qty - 1)} style={{
                    width: 26, height: 26, borderRadius: 6, border: '1px solid #e2e8f0',
                    background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}><Minus size={12} color="#475569" /></button>
                  <span style={{ fontSize: 14, fontWeight: 700, width: 24, textAlign: 'center', color: '#1e293b' }}>{item.qty}</span>
                  <button onClick={() => {
                    if (item.qty < item.stock) updateQty(item.id, item.qty + 1);
                    else toast.error('No more stock');
                  }} style={{
                    width: 26, height: 26, borderRadius: 6, border: '1px solid #e2e8f0',
                    background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}><Plus size={12} color="#475569" /></button>
                </div>
                <span style={{ fontSize: 14, fontWeight: 800, color: '#2563eb' }}>₹{(item.sellingPrice * item.qty).toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Bill controls */}
        <div style={{ flexShrink: 0, padding: '10px 12px', borderTop: '1px solid #e2e8f0' }}>

          {/* GST Mode */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <span style={{ fontSize: 12, color: '#64748b', fontWeight: 500, width: 72, flexShrink: 0 }}>GST Mode</span>
            <div style={{ display: 'flex', gap: 4, flex: 1 }}>
              {['excluded', 'included'].map(m => (
                <button key={m} onClick={() => setGstMode(m)} style={{
                  flex: 1, fontSize: 12, fontWeight: 600, padding: '6px 0', borderRadius: 7,
                  border: gstMode === m ? 'none' : '1.5px solid #e2e8f0',
                  background: gstMode === m ? '#2563eb' : '#fff',
                  color: gstMode === m ? '#fff' : '#64748b', cursor: 'pointer', fontFamily: 'Inter,sans-serif',
                }}>
                  GST {m === 'excluded' ? 'Excl.' : 'Incl.'}
                </button>
              ))}
            </div>
          </div>

          {/* Discount */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <span style={{ fontSize: 12, color: '#64748b', fontWeight: 500, width: 72, flexShrink: 0 }}>Discount</span>
            <div style={{ display: 'flex', gap: 4, flex: 1, alignItems: 'center' }}>
              <button onClick={() => setDiscountType('flat')} style={{
                padding: '6px 10px', fontSize: 12, fontWeight: 600, borderRadius: 7, cursor: 'pointer',
                background: discountType === 'flat' ? '#f59e0b' : '#fff',
                color: discountType === 'flat' ? '#fff' : '#64748b',
                border: discountType === 'flat' ? 'none' : '1.5px solid #e2e8f0', fontFamily: 'Inter,sans-serif',
              }}>₹ Flat</button>
              <button onClick={() => setDiscountType('percent')} style={{
                padding: '6px 10px', fontSize: 12, fontWeight: 600, borderRadius: 7, cursor: 'pointer',
                background: discountType === 'percent' ? '#f59e0b' : '#fff',
                color: discountType === 'percent' ? '#fff' : '#64748b',
                border: discountType === 'percent' ? 'none' : '1.5px solid #e2e8f0', fontFamily: 'Inter,sans-serif',
              }}>% Off</button>
              <input type="number" value={discountValue || ''} onChange={e => setDiscountValue(e.target.value)}
                placeholder="0" min="0" className="input"
                style={{ flex: 1, padding: '6px 8px', fontSize: 13, textAlign: 'center' }} />
            </div>
          </div>

          {/* Payment */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <span style={{ fontSize: 12, color: '#64748b', fontWeight: 500, width: 72, flexShrink: 0 }}>Payment</span>
            <div style={{ display: 'flex', gap: 4, flex: 1 }}>
              {['Cash', 'Card', 'UPI'].map(m => (
                <button key={m} onClick={() => setPaymentMode(m)} style={{
                  flex: 1, fontSize: 12, fontWeight: 600, padding: '6px 0', borderRadius: 7, cursor: 'pointer',
                  border: paymentMode === m ? 'none' : '1.5px solid #e2e8f0',
                  background: paymentMode === m ? '#16a34a' : '#fff',
                  color: paymentMode === m ? '#fff' : '#64748b', fontFamily: 'Inter,sans-serif',
                }}>{m}</button>
              ))}
            </div>
          </div>

          {/* Totals */}
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: '10px 12px', marginBottom: 10 }}>
            {[
              ['Subtotal (ex. GST)', `₹${subtotal.toFixed(2)}`],
              ['GST', `₹${totalGst.toFixed(2)}`],
              ...(discount > 0 ? [['Discount', `− ₹${discount.toFixed(2)}`, '#16a34a']] : []),
            ].map(([l, v, c]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 13 }}>
                <span style={{ color: '#64748b' }}>{l}</span>
                <span style={{ fontWeight: 600, color: c || '#374151' }}>{v}</span>
              </div>
            ))}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              paddingTop: 8, marginTop: 4, borderTop: '1px solid #e2e8f0',
            }}>
              <span style={{ fontSize: 15, fontWeight: 700, color: '#1e293b' }}>TOTAL</span>
              <span style={{ fontSize: 20, fontWeight: 900, color: '#2563eb' }}>₹{finalTotal.toFixed(2)}</span>
            </div>
          </div>

          {/* Checkout */}
          <button onClick={handleCheckout} disabled={cart.length === 0} className="btn btn-primary"
            style={{ width: '100%', padding: '13px', fontSize: 15, borderRadius: 10 }}>
            <Receipt size={17} />
            Checkout (F5) · ₹{finalTotal.toFixed(2)}
          </button>
        </div>
      </div>

      {showReceipt && lastInvoice && (
        <ReceiptModal invoice={lastInvoice} onClose={() => setShowReceipt(false)} />
      )}
    </div>
  );
}
