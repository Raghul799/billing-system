import React, { useRef } from 'react';
import { X, Printer, Download, CheckCircle } from 'lucide-react';
import { useCompanyStore } from '../../store';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function ReceiptModal({ invoice, onClose }) {
  const company  = useCompanyStore(s => s.company);
  const printRef = useRef(null);
  const now      = new Date();

  /* ── Print ── */
  const handlePrint = () => {
    const el = printRef.current;
    if (!el) return;
    const w = window.open('', '_blank', 'width=400,height=700');
    w.document.write(`
      <html><head>
        <title>Invoice ${invoice.id}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
          * { margin:0; padding:0; box-sizing:border-box; }
          body { font-family:'Inter',monospace; font-size:13px; background:#fff; padding:16px; max-width:320px; margin:0 auto; }
        </style>
      </head><body>${el.innerHTML}</body></html>
    `);
    w.document.close();
    w.focus();
    setTimeout(() => { w.print(); w.close(); }, 400);
  };

  /* ── PDF via browser print-to-PDF ── */
  const handlePDF = () => {
    const el = printRef.current;
    if (!el) return;
    const w = window.open('', '_blank', 'width=400,height=700');
    w.document.write(`
      <html><head>
        <title>Invoice ${invoice.id}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
          @page { size: 80mm auto; margin: 0; }
          * { margin:0; padding:0; box-sizing:border-box; }
          body { font-family:'Inter',monospace; font-size:12px; background:#fff; padding:12px; width:80mm; }
        </style>
      </head><body>${el.innerHTML}</body></html>
    `);
    w.document.close();
    w.focus();
    setTimeout(() => { w.print(); w.close(); toast.success('Save as PDF from print dialog'); }, 400);
  };

  /* ── Separator ── */
  const Sep = () => (
    <div style={{ borderTop: '1.5px dashed #d1d5db', margin: '10px 0' }} />
  );

  return (
    <div className="no-print" style={{
      position: 'fixed', inset: 0,
      background: 'rgba(15,23,42,0.45)',
      backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 9999, padding: 20,
    }}>
      <div className="anim-scale-in" style={{
        background: '#fff', borderRadius: 16,
        width: '100%', maxWidth: 460,
        maxHeight: '92vh',
        display: 'flex', flexDirection: 'column',
        boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
        overflow: 'hidden',
      }}>

        {/* ── Modal Header ── */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '16px 20px', borderBottom: '1px solid #f1f5f9', flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 38, height: 38, background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle size={20} color="#16a34a" />
            </div>
            <div>
              <p style={{ fontSize: 16, fontWeight: 700, color: '#1e293b', lineHeight: 1.2 }}>Sale Complete!</p>
              <p style={{ fontSize: 13, color: '#94a3b8' }}>{invoice.id}</p>
            </div>
          </div>
          <button onClick={onClose} style={{
            width: 32, height: 32, border: 'none', background: '#f8fafc',
            borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', color: '#94a3b8', transition: 'background 0.12s',
          }} onMouseEnter={e => e.currentTarget.style.background='#f1f5f9'}
             onMouseLeave={e => e.currentTarget.style.background='#f8fafc'}>
            <X size={17} />
          </button>
        </div>

        {/* ── Scrollable receipt area ── */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>

          {/* Thermal-style receipt */}
          <div ref={printRef} style={{
            background: '#fff',
            border: '1.5px solid #e2e8f0',
            borderRadius: 12,
            padding: '20px 18px',
            fontFamily: "'Courier New', Courier, monospace",
          }}>
            {/* Company Header */}
            <div style={{ textAlign: 'center', marginBottom: 14 }}>
              <p style={{ fontSize: 17, fontWeight: 900, color: '#0f172a', letterSpacing: 1 }}>{company.name}</p>
              <p style={{ fontSize: 11, color: '#64748b', lineHeight: 1.6, marginTop: 4, whiteSpace: 'pre-line' }}>{company.address}</p>
              <p style={{ fontSize: 11, color: '#64748b' }}>Ph: {company.phone}</p>
              {company.gst && <p style={{ fontSize: 11, color: '#64748b' }}>GSTIN: {company.gst}</p>}
            </div>

            <Sep />

            {/* Invoice meta */}
            <div style={{ fontSize: 12, color: '#374151' }}>
              {[
                ['Invoice',  invoice.id],
                ['Date',     format(now, 'dd/MM/yyyy HH:mm')],
                ['Customer', invoice.customer || 'Walk-in'],
                ['Payment',  invoice.paymentMode],
                ['Staff',    invoice.staff],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                  <span style={{ color: '#64748b' }}>{k}</span>
                  <span style={{ fontWeight: 600, color: '#1e293b' }}>{v}</span>
                </div>
              ))}
            </div>

            <Sep />

            {/* Items table header */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 36px 72px 80px',
              gap: '0 8px',
              fontSize: 11,
              fontWeight: 700,
              color: '#64748b',
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              marginBottom: 6,
            }}>
              <span>Item</span>
              <span style={{ textAlign: 'center' }}>Qty</span>
              <span style={{ textAlign: 'right' }}>Rate</span>
              <span style={{ textAlign: 'right' }}>Total</span>
            </div>

            {/* Item rows */}
            {invoice.cart?.map((item, i) => (
              <div key={i} style={{ marginBottom: 10 }}>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 36px 72px 80px',
                  gap: '0 8px',
                  alignItems: 'baseline',
                }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#1e293b' }}>{item.name}</span>
                  <span style={{ fontSize: 13, textAlign: 'center', color: '#374151' }}>{item.qty}</span>
                  <span style={{ fontSize: 13, textAlign: 'right', color: '#374151' }}>₹{item.sellingPrice}</span>
                  <span style={{ fontSize: 13, textAlign: 'right', fontWeight: 700, color: '#1e293b' }}>
                    ₹{(item.sellingPrice * item.qty).toFixed(2)}
                  </span>
                </div>
                <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 1, paddingLeft: 0 }}>
                  GST {item.gstPercent}%
                </div>
              </div>
            ))}

            <Sep />

            {/* Totals */}
            <div style={{ fontSize: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ color: '#64748b' }}>Subtotal (ex. GST)</span>
                <span style={{ fontWeight: 600, color: '#374151' }}>₹{(invoice.subtotal || 0).toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ color: '#64748b' }}>GST</span>
                <span style={{ fontWeight: 600, color: '#374151' }}>₹{(invoice.totalGst || 0).toFixed(2)}</span>
              </div>
              {invoice.discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ color: '#16a34a' }}>Discount</span>
                  <span style={{ fontWeight: 600, color: '#16a34a' }}>− ₹{(invoice.discount || 0).toFixed(2)}</span>
                </div>
              )}
            </div>

            <Sep />

            {/* Grand total */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span style={{ fontSize: 15, fontWeight: 800, color: '#0f172a' }}>TOTAL</span>
              <span style={{ fontSize: 20, fontWeight: 900, color: '#2563eb' }}>₹{(invoice.total || 0).toFixed(2)}</span>
            </div>

            <Sep />

            {/* Footer message */}
            <div style={{ textAlign: 'center', fontSize: 11, color: '#94a3b8', lineHeight: 1.7 }}>
              <p>Thank you for shopping at <strong style={{ color: '#64748b' }}>{company.name}</strong>!</p>
              <p>{company.invoiceFooter || 'Exchange within 7 days with this receipt.'}</p>
            </div>
          </div>
        </div>

        {/* ── Action Buttons ── */}
        <div style={{
          padding: '14px 20px',
          borderTop: '1px solid #f1f5f9',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: 10,
          flexShrink: 0,
          background: '#fff',
        }}>
          <button onClick={handlePrint} className="btn btn-outline" style={{ padding: '10px 0', fontSize: 14 }}>
            <Printer size={16} /> Print
          </button>
          <button onClick={handlePDF} className="btn btn-primary" style={{ padding: '10px 0', fontSize: 14 }}>
            <Download size={16} /> PDF
          </button>
          <button onClick={onClose} className="btn btn-success" style={{ padding: '10px 0', fontSize: 14 }}>
            New Sale ›
          </button>
        </div>
      </div>
    </div>
  );
}
