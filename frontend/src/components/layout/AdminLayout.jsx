import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, QrCode, BarChart3,
  FileText, Settings, LogOut, ShoppingBag, Menu, X, Scan,
} from 'lucide-react';
import { useAuthStore, useProductStore } from '../../store';
import toast from 'react-hot-toast';

const NAV = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/inventory', icon: Package,          label: 'Inventory' },
  { to: '/admin/barcode',   icon: QrCode,           label: 'Barcodes' },
  { to: '/admin/stock',     icon: BarChart3,        label: 'Stock' },
  { to: '/admin/reports',   icon: FileText,         label: 'Reports' },
  { to: '/admin/settings',  icon: Settings,         label: 'Settings' },
];

export default function AdminLayout() {
  const [open, setOpen]  = useState(true);
  const user     = useAuthStore(s => s.user);
  const logout   = useAuthStore(s => s.logout);
  const products = useProductStore(s => s.products);
  const navigate = useNavigate();
  const lowCount = products.filter(p => p.stock <= 3).length;

  const handleLogout = () => { logout(); toast.success('Logged out'); navigate('/login'); };

  const W = open ? 230 : 60;

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#f0f4f8' }}>
      {/* ── Sidebar ── */}
      <aside style={{
        width: W, minWidth: W, flexShrink: 0,
        background: '#fff', borderRight: '1px solid #e2e8f0',
        display: 'flex', flexDirection: 'column',
        transition: 'width 0.2s ease, min-width 0.2s ease',
        overflow: 'hidden',
      }}>
        {/* Brand header */}
        <div style={{
          height: 60, display: 'flex', alignItems: 'center',
          padding: '0 14px', borderBottom: '1px solid #f1f5f9',
          gap: 10, flexShrink: 0,
        }}>
          <div style={{
            width: 34, height: 34, background: '#2563eb', borderRadius: 9,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0, boxShadow: '0 2px 6px rgba(37,99,235,0.3)',
          }}>
            <ShoppingBag size={18} color="#fff" />
          </div>
          {open && (
            <div style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}>
              <p style={{ fontSize: 14, fontWeight: 800, color: '#1e293b', lineHeight: 1.2, whiteSpace: 'nowrap' }}>AK FASHION</p>
              <p style={{ fontSize: 11, color: '#94a3b8', lineHeight: 1.2 }}>Admin Panel</p>
            </div>
          )}
          <button onClick={() => setOpen(!open)} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: '#94a3b8', display: 'flex', padding: 6, borderRadius: 6,
            marginLeft: 'auto', flexShrink: 0, transition: 'background 0.12s',
          }} onMouseEnter={e => e.currentTarget.style.background='#f1f5f9'}
             onMouseLeave={e => e.currentTarget.style.background='none'}>
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '10px 8px', overflowY: 'auto', overflowX: 'hidden' }}>
          {NAV.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              style={{ marginBottom: 3 }}
              title={!open ? label : undefined}>
              <Icon size={18} style={{ flexShrink: 0 }} />
              {open && <span style={{ flex: 1 }}>{label}</span>}
              {open && label === 'Stock' && lowCount > 0 && (
                <span className="badge badge-red" style={{ fontSize: 10, padding: '2px 7px' }}>{lowCount}</span>
              )}
            </NavLink>
          ))}

          <div style={{ height: 1, background: '#f1f5f9', margin: '10px 4px' }} />

          <button onClick={() => navigate('/pos')}
            className="nav-item"
            style={{ color: '#2563eb', fontWeight: 600 }}
            title={!open ? 'Billing POS' : undefined}>
            <Scan size={18} style={{ flexShrink: 0 }} />
            {open && <span>Billing POS</span>}
          </button>
        </nav>

        {/* User footer */}
        <div style={{ padding: '10px 8px', borderTop: '1px solid #f1f5f9', flexShrink: 0 }}>
          {open ? (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              background: '#f8fafc', borderRadius: 9, padding: '9px 11px',
            }}>
              <div style={{
                width: 32, height: 32, background: '#2563eb', borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 13, fontWeight: 700, color: '#fff', flexShrink: 0,
              }}>{user?.name?.[0]}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</p>
                <p style={{ fontSize: 11, color: '#94a3b8', textTransform: 'capitalize' }}>{user?.role}</p>
              </div>
              <button onClick={handleLogout} title="Logout" style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: '#94a3b8', display: 'flex', padding: 4, borderRadius: 6, flexShrink: 0,
              }} onMouseEnter={e => e.currentTarget.style.color='#dc2626'}
                 onMouseLeave={e => e.currentTarget.style.color='#94a3b8'}>
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button onClick={handleLogout} title="Logout" style={{
              width: '100%', display: 'flex', justifyContent: 'center',
              background: 'none', border: 'none', cursor: 'pointer',
              color: '#94a3b8', padding: '9px 0', borderRadius: 8,
            }}>
              <LogOut size={17} />
            </button>
          )}
        </div>
      </aside>

      {/* ── Main ── */}
      <main style={{ flex: 1, overflowY: 'auto', minWidth: 0 }}>
        <Outlet />
      </main>
    </div>
  );
}
