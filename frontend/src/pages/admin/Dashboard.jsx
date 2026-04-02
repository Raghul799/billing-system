import React, { useMemo } from 'react';
import { TrendingUp, ShoppingBag, AlertTriangle, DollarSign, Package, Clock } from 'lucide-react';
import { useProductStore, useSalesStore } from '../../store';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format, subDays } from 'date-fns';

const ChartTip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="card" style={{ padding: '10px 14px', fontSize: 13 }}>
      <p style={{ color: '#64748b', marginBottom: 3 }}>{label}</p>
      <p style={{ fontWeight: 700, color: '#2563eb' }}>₹{payload[0]?.value?.toFixed(0)}</p>
    </div>
  );
};

function KpiCard({ icon: Icon, label, value, sub, bg, iconColor }) {
  return (
    <div className="card" style={{ padding: '22px 24px' }}>
      <div style={{ width: 44, height: 44, borderRadius: 11, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 18 }}>
        <Icon size={21} color={iconColor} />
      </div>
      <p style={{ fontSize: 28, fontWeight: 900, color: '#1e293b', lineHeight: 1 }}>{value}</p>
      <p style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginTop: 6 }}>{label}</p>
      {sub && <p style={{ fontSize: 13, color: '#94a3b8', marginTop: 3 }}>{sub}</p>}
    </div>
  );
}

export default function Dashboard() {
  const products = useProductStore(s => s.products);
  const sales    = useSalesStore(s => s.sales);
  const today    = new Date().toISOString().split('T')[0];

  const todaySales   = useMemo(() => sales.filter(s => s.date === today), [sales, today]);
  const todayRevenue = useMemo(() => todaySales.reduce((a, s) => a + (s.total || 0), 0), [todaySales]);
  const totalRevenue = useMemo(() => sales.reduce((a, s) => a + (s.total || 0), 0), [sales]);
  const lowStock     = useMemo(() => products.filter(p => p.stock <= 3), [products]);

  const weeklyData = useMemo(() =>
    Array.from({ length: 7 }, (_, i) => {
      const d = format(subDays(new Date(), 6 - i), 'yyyy-MM-dd');
      return {
        day: format(subDays(new Date(), 6 - i), 'EEE'),
        revenue: sales.filter(s => s.date === d).reduce((a, s) => a + (s.total || 0), 0),
      };
    }), [sales]);

  const topProducts = useMemo(() => {
    const map = {};
    sales.forEach(s => s.cart?.forEach(item => {
      if (!map[item.name]) map[item.name] = { name: item.name, qty: 0, revenue: 0 };
      map[item.name].qty     += item.qty || 0;
      map[item.name].revenue += (item.sellingPrice || 0) * (item.qty || 1);
    }));
    return Object.values(map).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  }, [sales]);

  const rankBg = ['#dbeafe', '#dcfce7', '#fef9c3', '#ffedd5', '#ede9fe'];
  const rankFg = ['#1d4ed8', '#15803d', '#a16207', '#c2410c', '#6d28d9'];

  return (
    <div className="page">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">{format(new Date(), 'EEEE, dd MMMM yyyy')}</p>
        </div>
        {lowStock.length > 0 && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '9px 16px', background: '#fef2f2', border: '1px solid #fecaca',
            borderRadius: 9, fontSize: 14,
          }}>
            <AlertTriangle size={16} color="#dc2626" />
            <span style={{ fontWeight: 600, color: '#b91c1c' }}>{lowStock.length} low stock items</span>
          </div>
        )}
      </div>

      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        <KpiCard icon={DollarSign}    label="Today's Revenue"  value={`₹${todayRevenue.toFixed(0)}`}  sub={`${todaySales.length} transactions today`}       bg="#dbeafe" iconColor="#2563eb" />
        <KpiCard icon={TrendingUp}    label="Total Revenue"    value={`₹${totalRevenue.toFixed(0)}`}  sub="All time"                                         bg="#dcfce7" iconColor="#16a34a" />
        <KpiCard icon={ShoppingBag}   label="Total Products"   value={products.length}                 sub="In catalogue"                                     bg="#fff7ed" iconColor="#ea580c" />
        <KpiCard icon={AlertTriangle} label="Low Stock Items"  value={lowStock.length}                 sub={`${products.filter(p => p.stock === 0).length} out of stock`} bg="#fef2f2" iconColor="#dc2626" />
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 16, marginBottom: 24 }}>
        <div className="card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <div>
              <p style={{ fontSize: 16, fontWeight: 700, color: '#1e293b' }}>Weekly Revenue</p>
              <p style={{ fontSize: 13, color: '#94a3b8' }}>Last 7 days</p>
            </div>
            <span className="badge badge-blue">Live</span>
          </div>
          <ResponsiveContainer width="100%" height={210}>
            <AreaChart data={weeklyData}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb" stopOpacity={0.15} />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v}`} />
              <Tooltip content={<ChartTip />} />
              <Area type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2.5}
                fill="url(#rev)" dot={{ r: 4, fill: '#2563eb', strokeWidth: 0 }} activeDot={{ r: 6 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card" style={{ padding: 24 }}>
          <p style={{ fontSize: 16, fontWeight: 700, color: '#1e293b', marginBottom: 20 }}>Top Products</p>
          {topProducts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#cbd5e1' }}>
              <Package size={40} strokeWidth={1} style={{ marginBottom: 8 }} />
              <p style={{ fontSize: 14 }}>No sales yet</p>
            </div>
          ) : topProducts.map((p, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14, paddingBottom: 14, borderBottom: i < topProducts.length - 1 ? '1px solid #f8fafc' : 'none' }}>
              <div style={{ width: 30, height: 30, background: rankBg[i], borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800, color: rankFg[i], flexShrink: 0 }}>
                {i + 1}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 14, fontWeight: 600, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</p>
                <p style={{ fontSize: 12, color: '#94a3b8' }}>{p.qty} units</p>
              </div>
              <p style={{ fontSize: 14, fontWeight: 700, color: '#2563eb', flexShrink: 0 }}>₹{p.revenue.toFixed(0)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Low Stock + Recent Sales */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <AlertTriangle size={17} color="#dc2626" />
            <p style={{ fontSize: 16, fontWeight: 700, color: '#1e293b' }}>Low Stock Alerts</p>
          </div>
          {lowStock.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#94a3b8', padding: '24px 0', fontSize: 14 }}>✓ All stock levels are healthy</p>
          ) : lowStock.map(p => (
            <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14, paddingBottom: 14, borderBottom: '1px solid #f8fafc' }}>
              <img src={p.image} alt={p.name} style={{ width: 42, height: 42, borderRadius: 9, objectFit: 'cover', background: '#f1f5f9', flexShrink: 0, border: '1px solid #f1f5f9' }}
                onError={e => e.target.style.display = 'none'} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 14, fontWeight: 600, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</p>
                <p style={{ fontSize: 12, color: '#94a3b8' }}>{p.category}</p>
              </div>
              <span className={p.stock === 0 ? 'badge badge-red' : 'badge badge-yellow'}>
                {p.stock === 0 ? 'Out of Stock' : `${p.stock} left`}
              </span>
            </div>
          ))}
        </div>

        <div className="card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <Clock size={17} color="#2563eb" />
            <p style={{ fontSize: 16, fontWeight: 700, color: '#1e293b' }}>Recent Sales</p>
          </div>
          {sales.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#94a3b8', padding: '24px 0', fontSize: 14 }}>No sales recorded yet</p>
          ) : sales.slice(0, 7).map(s => (
            <div key={s.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, paddingBottom: 14, borderBottom: '1px solid #f8fafc' }}>
              <div>
                <p style={{ fontSize: 14, fontWeight: 600, color: '#1e293b' }}>{s.id}</p>
                <p style={{ fontSize: 12, color: '#94a3b8' }}>{s.customer} · {s.paymentMode} · {s.date}</p>
              </div>
              <p style={{ fontSize: 15, fontWeight: 800, color: '#2563eb' }}>₹{(s.total || 0).toFixed(0)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
