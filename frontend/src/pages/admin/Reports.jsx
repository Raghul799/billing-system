import React, { useState, useMemo } from 'react';
import { FileText, Download, TrendingUp, DollarSign, ShoppingBag, Receipt } from 'lucide-react';
import { useSalesStore, useProductStore } from '../../store';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { format, parseISO, isWithinInterval } from 'date-fns';
import jsPDF from 'jspdf';
import toast from 'react-hot-toast';

const PIE_COLORS = ['#2563eb', '#16a34a', '#f59e0b', '#ef4444'];

const ChartTip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="card" style={{ padding: '10px 14px', fontSize: 13 }}>
      <p style={{ color: '#64748b', marginBottom: 4 }}>{label}</p>
      <p style={{ fontWeight: 700, color: '#2563eb' }}>₹{payload[0]?.value?.toFixed(0)}</p>
    </div>
  );
};

function KpiCard({ icon: Icon, label, value, bg, iconColor }) {
  return (
    <div className="card" style={{ padding: '22px 24px' }}>
      <div style={{ width: 44, height: 44, borderRadius: 11, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
        <Icon size={21} color={iconColor} />
      </div>
      <p style={{ fontSize: 26, fontWeight: 900, color: '#1e293b', lineHeight: 1 }}>{value}</p>
      <p style={{ fontSize: 14, fontWeight: 600, color: '#64748b', marginTop: 6 }}>{label}</p>
    </div>
  );
}

export default function Reports() {
  const [tab, setTab]         = useState('daily');
  const [selDate, setSelDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selMonth, setSelMonth] = useState(format(new Date(), 'yyyy-MM'));

  const sales    = useSalesStore(s => s.sales);
  const products = useProductStore(s => s.products);

  const current = useMemo(() => {
    if (tab === 'daily')   return sales.filter(s => s.date === selDate);
    if (tab === 'monthly') {
      const [y, m] = selMonth.split('-').map(Number);
      const start = new Date(y, m - 1, 1), end = new Date(y, m, 0);
      return sales.filter(s => {
        try { return isWithinInterval(parseISO(s.date), { start, end }); } catch { return false; }
      });
    }
    return sales;
  }, [sales, tab, selDate, selMonth]);

  const revenue  = useMemo(() => current.reduce((a, s) => a + (s.total || 0), 0), [current]);
  const gstTotal = useMemo(() => current.reduce((a, s) => a + (s.totalGst || 0), 0), [current]);
  const discount = useMemo(() => current.reduce((a, s) => a + (s.discount || 0), 0), [current]);
  const profit   = useMemo(() => {
    let p = 0;
    current.forEach(s => s.cart?.forEach(i => {
      const pr = products.find(x => x.id === i.id);
      if (pr) p += (pr.sellingPrice - pr.originalPrice) * (i.qty || 1);
    }));
    return p;
  }, [current, products]);

  const payBreak = useMemo(() => {
    const m = {};
    current.forEach(s => { m[s.paymentMode] = (m[s.paymentMode] || 0) + (s.total || 0); });
    return Object.entries(m).map(([name, value]) => ({ name, value }));
  }, [current]);

  const dayBreak = useMemo(() => {
    if (tab !== 'monthly') return [];
    const m = {};
    current.forEach(s => { const d = format(parseISO(s.date), 'dd'); m[d] = (m[d] || 0) + (s.total || 0); });
    return Object.entries(m).map(([day, revenue]) => ({ day, revenue })).sort((a, b) => +a.day - +b.day);
  }, [current, tab]);

  // GST slab breakdown — uses either cart items or falls back on sale.totalGst
  const gstSlabs = useMemo(() => {
    const slabs = { 5: 0, 12: 0, 18: 0, 28: 0 };
    current.forEach(s => {
      if (s.cart?.length) {
        s.cart.forEach(item => {
          const pr = products.find(x => x.id === item.id);
          const rate = pr?.gstPercent || item.gstPercent || 0;
          const taxable = (pr?.sellingPrice || item.sellingPrice || 0) / (1 + rate / 100) * (item.qty || 1);
          if (slabs[rate] !== undefined) slabs[rate] += taxable * rate / 100;
        });
      } else if (s.totalGst) {
        // distribute evenly to 5% slab if no cart breakdown
        slabs[5] += s.totalGst;
      }
    });
    return slabs;
  }, [current, products]);

  const tabStyle = (id) => ({
    padding: '10px 20px', fontSize: 14, fontWeight: 600, cursor: 'pointer',
    border: 'none', background: 'none', fontFamily: 'Inter,sans-serif',
    borderBottom: `2px solid ${tab === id ? '#2563eb' : 'transparent'}`,
    color: tab === id ? '#2563eb' : '#64748b', transition: 'all 0.12s',
  });

  const downloadCSV = () => {
    const rows = [['Invoice','Date','Customer','Items','Subtotal','GST','Discount','Total','Payment','Staff']];
    current.forEach(s => rows.push([s.id, s.date, s.customer, s.items,
      (s.subtotal||0).toFixed(2), (s.totalGst||0).toFixed(2),
      (s.discount||0).toFixed(2), (s.total||0).toFixed(2), s.paymentMode, s.staff]));
    const csv = rows.map(r => r.join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `report-${tab}-${selDate || selMonth}.csv`;
    a.click(); toast.success('CSV downloaded!');
  };

  const downloadPDF = () => {
    const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
    pdf.setFontSize(18); pdf.setFont('helvetica', 'bold');
    pdf.text('AK FASHION – Sales Report', 20, 22);
    pdf.setFontSize(11); pdf.setFont('helvetica', 'normal');
    pdf.text(`Period: ${tab.toUpperCase()} | Generated: ${format(new Date(), 'dd/MM/yyyy HH:mm')}`, 20, 32);
    pdf.line(20, 38, 190, 38);
    [['Revenue', `Rs. ${revenue.toFixed(2)}`], ['GST Collected', `Rs. ${gstTotal.toFixed(2)}`],
      ['Est. Profit', `Rs. ${profit.toFixed(2)}`], ['Transactions', String(current.length)]
    ].forEach(([l, v], i) => pdf.text(`${l}: ${v}`, 20, 48 + i * 9));
    let y = 96; pdf.line(20, 90, 190, 90);
    current.slice(0, 35).forEach(s => {
      pdf.text(`${s.id} | ${s.date} | ${s.customer} | Rs.${(s.total||0).toFixed(2)} | ${s.paymentMode}`, 20, y);
      y += 8; if (y > 270) { pdf.addPage(); y = 20; }
    });
    pdf.save(`report-${tab}.pdf`); toast.success('PDF downloaded!');
  };

  return (
    <div className="page">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">Reports</h1>
          <p className="page-subtitle">Sales analytics and GST summary</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={downloadCSV} className="btn btn-outline">
            <Download size={16} /> Export CSV
          </button>
          <button onClick={downloadPDF} className="btn btn-primary">
            <FileText size={16} /> PDF Report
          </button>
        </div>
      </div>

      {/* Tabs + date filter */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', borderBottom: '1px solid #e2e8f0' }}>
          {[['daily','Daily'],['monthly','Monthly'],['all','All Time']].map(([id, label]) => (
            <button key={id} style={tabStyle(id)} onClick={() => setTab(id)}>{label}</button>
          ))}
        </div>
        {tab === 'daily' && (
          <input type="date" value={selDate} onChange={e => setSelDate(e.target.value)}
            className="input" style={{ width: 180 }} />
        )}
        {tab === 'monthly' && (
          <input type="month" value={selMonth} onChange={e => setSelMonth(e.target.value)}
            className="input" style={{ width: 180 }} />
        )}
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        <KpiCard icon={DollarSign}  label="Revenue"        value={`₹${revenue.toFixed(0)}`}  bg="#dbeafe" iconColor="#2563eb" />
        <KpiCard icon={TrendingUp}  label="Est. Profit"    value={`₹${profit.toFixed(0)}`}   bg="#dcfce7" iconColor="#16a34a" />
        <KpiCard icon={Receipt}     label="GST Collected"  value={`₹${gstTotal.toFixed(0)}`} bg="#fff7ed" iconColor="#ea580c" />
        <KpiCard icon={ShoppingBag} label="Transactions"   value={current.length}             bg="#f3e8ff" iconColor="#7c3aed" />
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16, marginBottom: 24 }}>
        <div className="card" style={{ padding: 24 }}>
          <p style={{ fontSize: 16, fontWeight: 700, color: '#1e293b', marginBottom: 18 }}>
            {tab === 'monthly' ? 'Daily Sales (This Month)' : 'Sales Summary'}
          </p>
          {tab === 'monthly' && dayBreak.length > 0 ? (
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={dayBreak}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v}`} />
                <Tooltip content={<ChartTip />} />
                <Bar dataKey="revenue" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : current.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 0', color: '#cbd5e1' }}>
              <FileText size={36} strokeWidth={1} style={{ marginBottom: 8 }} />
              <p>No data for this period</p>
            </div>
          ) : (
            <div style={{ maxHeight: 260, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {current.map(s => (
                <div key={s.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: '#f8fafc', borderRadius: 10, border: '1px solid #f1f5f9' }}>
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 600, color: '#1e293b' }}>{s.id}</p>
                    <p style={{ fontSize: 12, color: '#94a3b8' }}>{s.customer} · {s.paymentMode} · {s.date}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: 15, fontWeight: 800, color: '#2563eb' }}>₹{(s.total||0).toFixed(0)}</p>
                    <p style={{ fontSize: 12, color: '#94a3b8' }}>GST: ₹{(s.totalGst||0).toFixed(0)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card" style={{ padding: 24 }}>
          <p style={{ fontSize: 16, fontWeight: 700, color: '#1e293b', marginBottom: 18 }}>Payment Methods</p>
          {payBreak.length > 0 ? (
            <ResponsiveContainer width="100%" height={230}>
              <PieChart>
                <Pie data={payBreak} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" paddingAngle={3}>
                  {payBreak.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 10, fontSize: 13 }} formatter={v => [`₹${v.toFixed(0)}`]} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 13, color: '#64748b' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : <p style={{ textAlign: 'center', color: '#94a3b8', padding: '60px 0', fontSize: 14 }}>No data</p>}
        </div>
      </div>

      {/* GST Summary */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '18px 24px', borderBottom: '1px solid #f1f5f9' }}>
          <p style={{ fontSize: 16, fontWeight: 700, color: '#1e293b' }}>GST Summary (CGST + SGST)</p>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>GST Slab</th>
                <th style={{ textAlign: 'right' }}>Taxable Amount</th>
                <th style={{ textAlign: 'right' }}>CGST</th>
                <th style={{ textAlign: 'right' }}>SGST</th>
                <th style={{ textAlign: 'right' }}>Total GST</th>
              </tr>
            </thead>
            <tbody>
              {[5, 12, 18, 28].map(rate => {
                // Compute taxable per slab from cart items
                let taxable = 0;
                current.forEach(s => {
                  if (s.cart?.length) {
                    s.cart.forEach(item => {
                      const pr = products.find(x => x.id === item.id);
                      const r = pr?.gstPercent || item.gstPercent || 0;
                      if (r === rate) taxable += ((pr?.sellingPrice || item.sellingPrice || 0) / (1 + r / 100)) * (item.qty || 1);
                    });
                  }
                });
                if (taxable < 0.01) return null;
                const gst = taxable * rate / 100;
                return (
                  <tr key={rate}>
                    <td><span className="badge badge-blue">{rate}%</span></td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>₹{taxable.toFixed(2)}</td>
                    <td style={{ textAlign: 'right', color: '#64748b' }}>₹{(gst / 2).toFixed(2)}</td>
                    <td style={{ textAlign: 'right', color: '#64748b' }}>₹{(gst / 2).toFixed(2)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: '#1e293b' }}>₹{gst.toFixed(2)}</td>
                  </tr>
                );
              })}
              {/* Grand total row */}
              <tr style={{ background: '#eff6ff' }}>
                <td style={{ fontWeight: 800, color: '#1d4ed8' }}>TOTAL</td>
                <td style={{ textAlign: 'right', fontWeight: 700, color: '#1d4ed8' }}>₹{(revenue - gstTotal).toFixed(2)}</td>
                <td style={{ textAlign: 'right', fontWeight: 700, color: '#1d4ed8' }}>₹{(gstTotal / 2).toFixed(2)}</td>
                <td style={{ textAlign: 'right', fontWeight: 700, color: '#1d4ed8' }}>₹{(gstTotal / 2).toFixed(2)}</td>
                <td style={{ textAlign: 'right', fontWeight: 900, color: '#1d4ed8' }}>₹{gstTotal.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
