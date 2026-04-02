import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { USERS, MOCK_PRODUCTS, MOCK_SALES, STOCK_HISTORY, COMPANY } from '../data/mockData';

// Auth Store
export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      login: (email, password) => {
        const user = USERS.find(u => u.email === email && u.password === password);
        if (user) { set({ user }); return { success: true }; }
        return { success: false, error: 'Invalid credentials' };
      },
      logout: () => set({ user: null }),
    }),
    { name: 'auth-storage' }
  )
);

// Company Store
export const useCompanyStore = create(
  persist(
    (set, get) => ({
      company: COMPANY,
      updateCompany: (data) => set({ company: { ...get().company, ...data } }),
    }),
    { name: 'company-storage' }
  )
);

// Products Store
export const useProductStore = create(
  persist(
    (set, get) => ({
      products: MOCK_PRODUCTS,
      addProduct: (product) => {
        const id = Math.max(0, ...get().products.map(p => p.id)) + 1;
        set({ products: [...get().products, { ...product, id }] });
      },
      updateProduct: (id, data) => set({ products: get().products.map(p => p.id === id ? { ...p, ...data } : p) }),
      deleteProduct: (id) => set({ products: get().products.filter(p => p.id !== id) }),
      reduceStock: (id, qty) => set({ products: get().products.map(p => p.id === id ? { ...p, stock: Math.max(0, p.stock - qty) } : p) }),
      getByBarcode: (barcode) => get().products.find(p => p.barcode === barcode),
    }),
    { name: 'products-storage' }
  )
);

// Sales Store
export const useSalesStore = create(
  persist(
    (set, get) => ({
      sales: MOCK_SALES,
      stockHistory: STOCK_HISTORY,
      addSale: (sale) => {
        const id = `INV-${String(get().sales.length + 1).padStart(3, '0')}`;
        set({ sales: [{ ...sale, id, date: new Date().toISOString().split('T')[0] }, ...get().sales] });
        return id;
      },
      addStockHistory: (entry) => {
        const id = Math.max(0, ...get().stockHistory.map(s => s.id)) + 1;
        set({ stockHistory: [{ ...entry, id, date: new Date().toLocaleString() }, ...get().stockHistory] });
      },
      getTodaySales: () => {
        const today = new Date().toISOString().split('T')[0];
        return get().sales.filter(s => s.date === today);
      },
    }),
    { name: 'sales-storage' }
  )
);

// Billing Cart Store
export const useBillingStore = create((set, get) => ({
  cart: [],
  discountType: 'flat',
  discountValue: 0,
  gstMode: 'excluded',
  paymentMode: 'Cash',
  customerName: '',

  addToCart: (product) => {
    const existing = get().cart.find(i => i.id === product.id);
    if (existing) {
      set({ cart: get().cart.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i) });
    } else {
      set({ cart: [...get().cart, { ...product, qty: 1 }] });
    }
  },
  removeFromCart: (id) => set({ cart: get().cart.filter(i => i.id !== id) }),
  updateQty: (id, qty) => {
    if (qty <= 0) { set({ cart: get().cart.filter(i => i.id !== id) }); return; }
    set({ cart: get().cart.map(i => i.id === id ? { ...i, qty } : i) });
  },
  clearCart: () => set({ cart: [], discountValue: 0, customerName: '' }),
  setDiscountType: (type) => set({ discountType: type }),
  setDiscountValue: (val) => set({ discountValue: parseFloat(val) || 0 }),
  setGstMode: (mode) => set({ gstMode: mode }),
  setPaymentMode: (mode) => set({ paymentMode: mode }),
  setCustomerName: (name) => set({ customerName: name }),

  getCalculations: () => {
    const { cart, discountType, discountValue, gstMode } = get();
    let subtotalExGst = 0;
    let totalGst = 0;

    cart.forEach(item => {
      const basePrice = gstMode === 'included'
        ? item.sellingPrice / (1 + item.gstPercent / 100)
        : item.sellingPrice;
      const gstAmt = basePrice * (item.gstPercent / 100);
      subtotalExGst += basePrice * item.qty;
      totalGst += gstAmt * item.qty;
    });

    const subtotal = gstMode === 'included' ? subtotalExGst : subtotalExGst;
    const grossTotal = subtotal + (gstMode === 'excluded' ? totalGst : 0);

    let discount = 0;
    if (discountType === 'flat') discount = discountValue;
    else discount = (grossTotal * discountValue) / 100;

    const finalTotal = Math.max(0, grossTotal - discount);

    return { subtotal: subtotalExGst, totalGst, grossTotal, discount, finalTotal };
  },
}));
