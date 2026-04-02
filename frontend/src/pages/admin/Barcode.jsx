import React, { useState, useEffect, useRef } from 'react';
import JsBarcode from 'jsbarcode';
import { useProductStore } from '../../store';
import { Download, Printer, RotateCcw, Search, QrCode } from 'lucide-react';
import toast from 'react-hot-toast';

function BarcodeImage({ value, id }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current || !value) return;
    try {
      JsBarcode(ref.current, value, {
        format: 'CODE128', width: 2, height: 60,
        displayValue: true, fontSize: 14, margin: 10,
        background: '#ffffff', lineColor: '#000000',
      });
    } catch {}
  }, [value]);
  return <svg ref={ref} id={id} style={{ maxWidth: '100%' }} />;
}

function CustomBarcode() {
  const [label, setLabel] = useState('');
  const [code, setCode]   = useState('');
  const ref = useRef(null);

  const generate = () => {
    if (!code.trim()) { toast.error('Enter a barcode number'); return; }
    try {
      JsBarcode(ref.current, code, {
        format: 'CODE128', width: 2.5, height: 70,
        displayValue: true, fontSize: 14, margin: 12,
        background: '#ffffff', lineColor: '#000',
      });
    } catch { toast.error('Invalid barcode value'); }
  };

  const downloadPNG = () => {
    if (!ref.current?.dataset.processed) { toast.error('Generate first'); return; }
    const svg = ref.current;
    const canvas = document.createElement('canvas');
    const svgData = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width; canvas.height = img.height;
      canvas.getContext('2d').drawImage(img, 0, 0);
      const a = document.createElement('a');
      a.download = `barcode-${code}.png`;
      a.href = canvas.toDataURL('image/png'); a.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  };

  const handlePrint = () => {
    const el = ref.current;
    if (!el?.dataset.processed) { toast.error('Generate first'); return; }
    const w = window.open('', '_blank');
    w.document.write(`<html><body style="text-align:center;padding:24px">${label ? `<p style="font-size:16px;font-weight:700;margin-bottom:8px">${label}</p>` : ''}${el.outerHTML}</body></html>`);
    w.document.close(); w.print(); w.close();
  };

  return (
    <div className="card" style={{ padding: 28, marginBottom: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 22 }}>
        <div style={{ width: 36, height: 36, background: '#eff6ff', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <QrCode size={19} color="#2563eb" />
        </div>
        <div>
          <p style={{ fontSize: 16, fontWeight: 700, color: '#1e293b' }}>Custom Barcode</p>
          <p style={{ fontSize: 13, color: '#64748b' }}>Create a barcode for any product</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 14, alignItems: 'end' }}>
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Label (optional)</label>
          <input value={label} onChange={e => setLabel(e.target.value)}
            placeholder="e.g. Men's Formal Shirt" className="input" />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Barcode Number *</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input value={code} onChange={e => setCode(e.target.value)}
              placeholder="8901234567890" className="input" style={{ fontFamily: 'monospace' }} />
            <button onClick={() => setCode(Math.floor(1000000000000 + Math.random() * 9000000000000).toString())}
              className="btn btn-outline" style={{ padding: '9px 12px', flexShrink: 0 }} title="Random">
              <RotateCcw size={15} />
            </button>
          </div>
        </div>
        <button onClick={generate} className="btn btn-primary" style={{ padding: '10px 22px' }}>
          Generate
        </button>
      </div>

      {/* Preview */}
      <div style={{
        marginTop: 24, border: '2px dashed #e2e8f0', borderRadius: 12,
        padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', background: '#fafafa',
      }}>
        {code ? (
          <>
            {label && <p style={{ fontSize: 15, fontWeight: 700, color: '#1e293b', marginBottom: 6 }}>{label}</p>}
            <svg ref={ref} style={{ maxWidth: 360, width: '100%' }} />
            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <button onClick={downloadPNG} className="btn btn-outline">
                <Download size={15} /> PNG
              </button>
              <button onClick={handlePrint} className="btn btn-outline">
                <Printer size={15} /> Print
              </button>
            </div>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: '16px 0', color: '#94a3b8' }}>
            <QrCode size={40} strokeWidth={1} style={{ marginBottom: 8 }} />
            <p style={{ fontSize: 14 }}>Enter a barcode number and click Generate</p>
          </div>
        )}
      </div>
    </div>
  );
}

function ProductCard({ product }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current) return;
    try {
      JsBarcode(ref.current, product.barcode, {
        format: 'CODE128', width: 1.8, height: 55,
        displayValue: true, fontSize: 12, margin: 8,
        background: '#fff', lineColor: '#000',
      });
    } catch {}
  }, [product.barcode]);

  const download = () => {
    const svg = ref.current; if (!svg) return;
    const canvas = document.createElement('canvas');
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width; canvas.height = img.height;
      canvas.getContext('2d').drawImage(img, 0, 0);
      const a = document.createElement('a');
      a.download = `${product.name.replace(/\s+/g, '-')}-${product.barcode}.png`;
      a.href = canvas.toDataURL('image/png'); a.click();
      toast.success('Barcode downloaded!');
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(new XMLSerializer().serializeToString(svg));
  };

  const print = () => {
    const svg = ref.current?.outerHTML; if (!svg) return;
    const w = window.open('', '_blank');
    w.document.write(`<html><body style="text-align:center;padding:20px"><p style="font-size:15px;font-weight:700;margin-bottom:4px">${product.name}</p><p style="font-size:13px;color:#666;margin-bottom:12px">${product.category} · ₹${product.sellingPrice}</p>${svg}</body></html>`);
    w.document.close(); w.print(); w.close();
  };

  return (
    <div className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <p style={{ fontSize: 14, fontWeight: 700, color: '#1e293b', textAlign: 'center', marginBottom: 2, lineHeight: 1.3 }}>{product.name}</p>
      <p style={{ fontSize: 12, color: '#64748b', marginBottom: 12 }}>{product.category} · ₹{product.sellingPrice}</p>
      <div style={{ background: '#fff', border: '1px solid #f1f5f9', borderRadius: 8, padding: 8, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <svg ref={ref} style={{ maxWidth: '100%' }} />
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 14, width: '100%' }}>
        <button onClick={download} className="btn btn-outline" style={{ flex: 1, fontSize: 13 }}>
          <Download size={14} /> PNG
        </button>
        <button onClick={print} className="btn btn-outline" style={{ flex: 1, fontSize: 13 }}>
          <Printer size={14} /> Print
        </button>
      </div>
    </div>
  );
}

export default function Barcode() {
  const [search, setSearch] = useState('');
  const products = useProductStore(s => s.products);
  const displayed = products.filter(p =>
    !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.barcode.includes(search)
  );

  return (
    <div className="page">
      {/* Header */}
      <div className="page-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">Barcode Generator</h1>
          <p className="page-subtitle">Generate and print barcodes for your products</p>
        </div>
      </div>

      {/* Custom barcode builder */}
      <CustomBarcode />

      {/* Product barcodes */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
        <h2 style={{ fontSize: 17, fontWeight: 700, color: '#1e293b' }}>Product Barcodes ({displayed.length})</h2>
        <div style={{ position: 'relative', width: 280 }}>
          <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }} />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search products…" className="input input-icon" />
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
        gap: 16,
      }}>
        {displayed.map(p => <ProductCard key={p.id} product={p} />)}
      </div>
    </div>
  );
}
