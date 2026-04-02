import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuthStore } from '../store';
import toast from 'react-hot-toast';

export default function Login() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [loading, setLoading]   = useState(false);
  const login    = useAuthStore(s => s.login);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    await new Promise(r => setTimeout(r, 500));
    const result = login(email, password);
    setLoading(false);
    if (result.success) {
      const user = useAuthStore.getState().user;
      toast.success(`Welcome, ${user.name}!`);
      navigate(user.role === 'admin' ? '/admin/dashboard' : '/pos');
    } else {
      toast.error(result.error);
    }
  };

  const quickFill = (role) => {
    if (role === 'admin') { setEmail('admin@akfashion.com'); setPassword('admin123'); }
    else                  { setEmail('ravi@akfashion.com');  setPassword('staff123'); }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f0f4f8' }}>

      {/* ── Left panel ── */}
      <div style={{
        width: 420, flexShrink: 0, background: '#1e40af',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', padding: 48,
      }} className="hidden lg:flex">
        <div style={{
          width: 64, height: 64, background: 'rgba(255,255,255,0.15)',
          borderRadius: 16, display: 'flex', alignItems: 'center',
          justifyContent: 'center', marginBottom: 24,
          border: '1px solid rgba(255,255,255,0.2)',
        }}>
          <ShoppingBag size={32} color="#fff" />
        </div>
        <h1 style={{ color: '#fff', fontSize: 28, fontWeight: 800, marginBottom: 6 }}>AK FASHION</h1>
        <p style={{ color: '#bfdbfe', fontSize: 14, marginBottom: 4 }}>Your Style, Our Passion</p>
        <p style={{ color: '#93c5fd', fontSize: 12, textAlign: 'center', lineHeight: 1.6 }}>
          5/684, Bhavani Main Rd,{'\n'}Tamil Nadu 638301
        </p>
        <div style={{ marginTop: 40, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, width: '100%' }}>
          {[['Inventory','Products'],['Reports','Analytics'],['Billing','Fast POS']].map(([t, s]) => (
            <div key={t} style={{
              background: 'rgba(255,255,255,0.09)', borderRadius: 10, padding: '12px 10px',
              border: '1px solid rgba(255,255,255,0.12)', textAlign: 'center',
            }}>
              <p style={{ color: '#fff', fontWeight: 700, fontSize: 13 }}>{t}</p>
              <p style={{ color: '#93c5fd', fontSize: 11, marginTop: 2 }}>{s}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right panel ── */}
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center',
        justifyContent: 'center', padding: 24,
      }}>
        <div className="anim-scale-in" style={{ width: '100%', maxWidth: 380 }}>

          {/* Mobile logo */}
          <div className="lg:hidden" style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{
              width: 52, height: 52, background: '#2563eb', borderRadius: 14,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10,
            }}>
              <ShoppingBag size={26} color="#fff" />
            </div>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#1e293b' }}>AK FASHION</h1>
          </div>

          {/* Card */}
          <div className="card" style={{ padding: 32 }}>
            <div style={{ marginBottom: 24 }}>
              <h2 style={{ fontSize: 22, fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>Sign in</h2>
              <p style={{ fontSize: 14, color: '#64748b' }}>Access your billing dashboard</p>
            </div>

            <form onSubmit={handleLogin}>
              {/* Email */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>
                  Email address
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail size={15} color="#94a3b8"
                    style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }} />
                  <input className="input input-icon" type="email" value={email}
                    onChange={e => setEmail(e.target.value)} placeholder="admin@akfashion.com" required />
                </div>
              </div>

              {/* Password */}
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock size={15} color="#94a3b8"
                    style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }} />
                  <input className="input input-icon" type={showPw ? 'text' : 'password'}
                    value={password} onChange={e => setPassword(e.target.value)}
                    placeholder="Enter password" required style={{ paddingRight: 40 }} />
                  <button type="button" onClick={() => setShowPw(!showPw)} style={{
                    position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', lineHeight: 0,
                  }}>
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button type="submit" className="btn btn-primary" disabled={loading}
                style={{ width: '100%', padding: '11px 18px', fontSize: 15 }}>
                {loading
                  ? 'Signing in...'
                  : <><span>Sign In</span><ArrowRight size={16} /></>
                }
              </button>
            </form>

            {/* Quick fill */}
            <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid #f1f5f9' }}>
              <p style={{ fontSize: 12, color: '#94a3b8', marginBottom: 8 }}>⚡ Quick demo login</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <button onClick={() => quickFill('admin')} className="btn btn-outline"
                  style={{ padding: '8px 12px', fontSize: 13 }}>
                  👑 Admin
                </button>
                <button onClick={() => quickFill('staff')} className="btn btn-outline"
                  style={{ padding: '8px 12px', fontSize: 13, color: '#16a34a', borderColor: '#bbf7d0' }}>
                  🧑‍💼 Staff
                </button>
              </div>
            </div>
          </div>

          <p style={{ textAlign: 'center', fontSize: 12, color: '#94a3b8', marginTop: 16 }}>
            © 2026 AK Fashion · Billing System v1.0
          </p>
        </div>
      </div>
    </div>
  );
}
