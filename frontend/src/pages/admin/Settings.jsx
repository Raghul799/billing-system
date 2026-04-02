import React, { useState } from 'react';
import { Save, Building2, Receipt, Shield, Check, Phone, Mail, Hash, Globe } from 'lucide-react';
import { useCompanyStore } from '../../store';
import toast from 'react-hot-toast';

function SectionCard({ icon: Icon, title, children }) {
  return (
    <div className="card" style={{ marginBottom: 20 }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '18px 24px', borderBottom: '1px solid #f1f5f9',
      }}>
        <div style={{ width: 38, height: 38, background: '#eff6ff', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Icon size={18} color="#2563eb" />
        </div>
        <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1e293b' }}>{title}</h3>
      </div>
      <div style={{ padding: '22px 24px' }}>{children}</div>
    </div>
  );
}

function Field({ label, hint, children }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 7, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {label}
      </label>
      {children}
      {hint && <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 5 }}>{hint}</p>}
    </div>
  );
}

function IconInput({ icon: Icon, ...props }) {
  return (
    <div style={{ position: 'relative' }}>
      <Icon size={15} color="#94a3b8" style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
      <input {...props} className="input input-icon" />
    </div>
  );
}

export default function Settings() {
  const { company, updateCompany } = useCompanyStore();
  const [form, setForm]   = useState({ ...company });
  const [saved, setSaved] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = () => {
    updateCompany(form);
    setSaved(true);
    toast.success('Settings saved!');
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="page" style={{ maxWidth: 760 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 26, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Configure your store details and preferences</p>
        </div>
        <button onClick={handleSave} className={saved ? 'btn btn-success' : 'btn btn-primary'} style={{ padding: '10px 24px' }}>
          {saved ? <><Check size={16} /> Saved!</> : <><Save size={16} /> Save Changes</>}
        </button>
      </div>

      {/* Company Info */}
      <SectionCard icon={Building2} title="Company Information">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <Field label="Company Name">
              <input value={form.name} onChange={e => set('name', e.target.value)} className="input" placeholder="AK FASHION" />
            </Field>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <Field label="Tagline">
              <input value={form.tagline} onChange={e => set('tagline', e.target.value)} className="input" placeholder="Your Style, Our Passion" />
            </Field>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <Field label="Address" hint="Appears on all invoices">
              <textarea value={form.address} onChange={e => set('address', e.target.value)} rows={3}
                className="input" placeholder="Full store address..." />
            </Field>
          </div>
          <Field label="Phone">
            <IconInput icon={Phone} value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="09XXXXXXXXXX" />
          </Field>
          <Field label="Email">
            <IconInput icon={Mail} type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="store@akfashion.com" />
          </Field>
          <Field label="GSTIN" hint="Leave blank if not registered">
            <IconInput icon={Hash} value={form.gst} onChange={e => set('gst', e.target.value.toUpperCase())} placeholder="29XXXXX1234X1ZX" style={{ fontFamily: 'monospace', textTransform: 'uppercase' }} />
          </Field>
          <Field label="Website">
            <IconInput icon={Globe} value={form.website} onChange={e => set('website', e.target.value)} placeholder="https://akfashion.in" />
          </Field>
        </div>
      </SectionCard>

      {/* Billing Prefs */}
      <SectionCard icon={Receipt} title="Billing Preferences">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
          <Field label="Default GST Mode">
            <select value={form.defaultGstMode || 'excluded'} onChange={e => set('defaultGstMode', e.target.value)} className="input">
              <option value="excluded">GST Excluded (add on top)</option>
              <option value="included">GST Included</option>
            </select>
          </Field>
          <Field label="Default Payment Mode">
            <select value={form.defaultPayment || 'Cash'} onChange={e => set('defaultPayment', e.target.value)} className="input">
              {['Cash', 'Card', 'UPI'].map(m => <option key={m}>{m}</option>)}
            </select>
          </Field>
          <Field label="Invoice Prefix">
            <input value={form.invoicePrefix || 'INV'} onChange={e => set('invoicePrefix', e.target.value)} className="input" placeholder="INV" />
          </Field>
          <Field label="Low Stock Alert (units)">
            <input type="number" min="1" value={form.lowStockAlert || 3} onChange={e => set('lowStockAlert', Number(e.target.value))} className="input" />
          </Field>
          <div style={{ gridColumn: '1 / -1' }}>
            <Field label="Invoice Footer Message">
              <input value={form.invoiceFooter || ''} onChange={e => set('invoiceFooter', e.target.value)} className="input" placeholder="Thank you for shopping! Exchange within 7 days." />
            </Field>
          </div>
        </div>
      </SectionCard>

      {/* Login Credentials */}
      <SectionCard icon={Shield} title="Login Credentials">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[
            { name: 'Admin User', email: 'admin@akfashion.com', role: 'Admin', roleClass: 'badge-blue' },
            { name: 'Ravi (Staff)', email: 'ravi@akfashion.com', role: 'Staff', roleClass: 'badge-green' },
          ].map(u => (
            <div key={u.email} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '16px 18px', background: '#f8fafc', borderRadius: 10, border: '1px solid #f1f5f9',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 38, height: 38, background: '#2563eb', borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 15, fontWeight: 700, color: '#fff', flexShrink: 0,
                }}>{u.name[0]}</div>
                <div>
                  <p style={{ fontSize: 15, fontWeight: 600, color: '#1e293b' }}>{u.name}</p>
                  <p style={{ fontSize: 13, color: '#94a3b8' }}>{u.email}</p>
                </div>
              </div>
              <span className={`badge ${u.roleClass}`}>{u.role}</span>
            </div>
          ))}
        </div>
        <p style={{ fontSize: 13, color: '#94a3b8', marginTop: 14 }}>
          ℹ️ Full user management available after backend setup. Default passwords: <code style={{ background: '#f1f5f9', padding: '2px 6px', borderRadius: 4, fontSize: 12 }}>admin123</code> / <code style={{ background: '#f1f5f9', padding: '2px 6px', borderRadius: 4, fontSize: 12 }}>staff123</code>
        </p>
      </SectionCard>

      {/* Bottom save */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', paddingBottom: 24 }}>
        <button onClick={handleSave} className={saved ? 'btn btn-success' : 'btn btn-primary'} style={{ padding: '12px 32px', fontSize: 15 }}>
          {saved ? <><Check size={17} /> Saved!</> : <><Save size={17} /> Save All Settings</>}
        </button>
      </div>
    </div>
  );
}
