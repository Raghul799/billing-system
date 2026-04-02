// Image paths (served from /public/)
const IMG = (name) => `/${name}`;

export const COMPANY = {
  name: 'AK FASHION',
  tagline: 'Your Style, Our Passion',
  address: '5/684, Bhavani Main Rd, opposite Mariamman kovil,\nKalingarayanpalayam, Tamil Nadu 638301',
  phone: '098424 97983',
  gst: '',
  email: 'akfashion@gmail.com',
  website: '',
};

export const MOCK_PRODUCTS = [
  { id: 1,  name: "Men's Formal Shirt",  barcode: '8901234567890', category: 'Shirts',      originalPrice: 450,  sellingPrice: 699,  gstPercent: 5,  stock: 24, unit: 'pcs', image: IMG('product_formal_shirt_1774949549159.png') },
  { id: 2,  name: "Women's Kurti",       barcode: '8901234567891', category: 'Kurtis',      originalPrice: 380,  sellingPrice: 599,  gstPercent: 5,  stock: 3,  unit: 'pcs', image: IMG('product_womens_kurti_1774949566888.png') },
  { id: 3,  name: 'Denim Jeans',         barcode: '8901234567892', category: 'Jeans',       originalPrice: 650,  sellingPrice: 999,  gstPercent: 12, stock: 15, unit: 'pcs', image: IMG('product_denim_jeans_1774949583719.png') },
  { id: 4,  name: 'Silk Saree',          barcode: '8901234567893', category: 'Sarees',      originalPrice: 1200, sellingPrice: 1899, gstPercent: 5,  stock: 8,  unit: 'pcs', image: IMG('product_silk_saree_1774949604248.png') },
  { id: 5,  name: "Kids T-Shirt",        barcode: '8901234567894', category: 'Kids',        originalPrice: 180,  sellingPrice: 299,  gstPercent: 5,  stock: 30, unit: 'pcs', image: IMG('product_kids_tshirt_1774949635737.png') },
  { id: 6,  name: 'Blazer',              barcode: '8901234567895', category: 'Jackets',     originalPrice: 1500, sellingPrice: 2499, gstPercent: 12, stock: 2,  unit: 'pcs', image: IMG('product_blazer_1774949653888.png') },
  { id: 7,  name: 'Cotton Leggings',     barcode: '8901234567896', category: 'Leggings',    originalPrice: 120,  sellingPrice: 199,  gstPercent: 5,  stock: 50, unit: 'pcs', image: IMG('product_cotton_leggings_1774949674307.png') },
  { id: 8,  name: 'Polo T-Shirt',        barcode: '8901234567897', category: 'T-Shirts',    originalPrice: 220,  sellingPrice: 349,  gstPercent: 5,  stock: 18, unit: 'pcs', image: IMG('product_polo_tshirt_1774949687508.png') },
  { id: 9,  name: 'Chiffon Dupatta',     barcode: '8901234567898', category: 'Accessories', originalPrice: 90,   sellingPrice: 149,  gstPercent: 5,  stock: 0,  unit: 'pcs', image: IMG('product_dupatta_1774949704187.png') },
  { id: 10, name: 'Track Pants',         barcode: '8901234567899', category: 'Sports',      originalPrice: 280,  sellingPrice: 449,  gstPercent: 12, stock: 12, unit: 'pcs', image: IMG('product_track_pants_1774949721671.png') },
];

export const MOCK_SALES = [
  { id: 'INV-001', date: '2026-03-31', customer: 'Walk-in',    items: 3, subtotal: 1547,  gst: 77.35,  discount: 0,   total: 1624.35, staff: 'Admin', paymentMode: 'Cash' },
  { id: 'INV-002', date: '2026-03-31', customer: 'Priya R.',   items: 1, subtotal: 1899,  gst: 94.95,  discount: 100, total: 1893.95, staff: 'Ravi',  paymentMode: 'UPI' },
  { id: 'INV-003', date: '2026-03-30', customer: 'Walk-in',    items: 5, subtotal: 2095,  gst: 104.75, discount: 200, total: 1999.75, staff: 'Admin', paymentMode: 'Cash' },
  { id: 'INV-004', date: '2026-03-30', customer: 'Kumar S.',   items: 2, subtotal: 1348,  gst: 67.4,   discount: 0,   total: 1415.4,  staff: 'Ravi',  paymentMode: 'Card' },
  { id: 'INV-005', date: '2026-03-29', customer: 'Walk-in',    items: 1, subtotal: 599,   gst: 29.95,  discount: 0,   total: 628.95,  staff: 'Admin', paymentMode: 'UPI' },
];

export const STOCK_HISTORY = [
  { id: 1, productId: 1, type: 'sale',    qty: -2, date: '2026-03-31 10:23', ref: 'INV-001', note: 'Sold' },
  { id: 2, productId: 2, type: 'sale',    qty: -1, date: '2026-03-31 11:05', ref: 'INV-002', note: 'Sold' },
  { id: 3, productId: 3, type: 'restock', qty: 10, date: '2026-03-30 09:00', ref: 'PO-001',  note: 'New stock received' },
  { id: 4, productId: 9, type: 'sale',    qty: -5, date: '2026-03-29 15:30', ref: 'INV-005', note: 'Sold (now out of stock)' },
];

export const USERS = [
  { id: 1, name: 'Admin User',    email: 'admin@akfashion.com', role: 'admin', password: 'admin123' },
  { id: 2, name: 'Ravi (Staff)', email: 'ravi@akfashion.com',  role: 'staff', password: 'staff123' },
];
