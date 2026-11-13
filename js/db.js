/**
 * KasFlow Database Engine (LocalStorage)
 * Key: kasflow_db_v1
 */

const STORAGE_KEY = 'kasflow_db_v1';

// Default initial database schema
const DEFAULT_DB = {
  settings: {
    currency: 'IDR',
    theme: 'light'
  },
  budgets: {
    monthlyLimit: 5000000,
    categories: {
      'Makan': 1500000,
      'Belanja Harian': 1000000,
      'Tagihan & Kuota': 500000,
      'Transportasi': 500000,
      'Pendidikan/Anak': 500000,
      'Lainnya': 1000000
    }
  },
  transactions: [
    {
      id: 'tx_1700000000000',
      type: 'expense',
      amount: 25000,
      category: 'Makan',
      note: 'Nasi Padang',
      date: '2025-05-01'
    }
  ]
};

// Node.js localStorage fallback for testing
let _memoryStorage = {};
const storageAdapter = {
  getItem: (key) => {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
    return _memoryStorage[key] || null;
  },
  setItem: (key, val) => {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, val);
    } else {
      _memoryStorage[key] = String(val);
    }
  },
  removeItem: (key) => {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    } else {
      delete _memoryStorage[key];
    }
  },
  clear: () => {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.clear();
    } else {
      _memoryStorage = {};
    }
  }
};

/**
 * Format number to Indonesian Rupiah (e.g. Rp 25.000)
 */
function formatRupiah(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(num);
}

/**
 * Parse string or formatted rupiah to raw integer
 */
function parseRupiah(str) {
  if (typeof str === 'number') return Math.max(0, Math.floor(str));
  if (!str) return 0;
  const cleaned = String(str).replace(/[^\d]/g, '');
  return cleaned ? parseInt(cleaned, 10) : 0;
}

/**
 * Retrieve database object
 */
function getDB() {
  try {
    const raw = storageAdapter.getItem(STORAGE_KEY);
    if (!raw) {
      saveDB(DEFAULT_DB);
      return JSON.parse(JSON.stringify(DEFAULT_DB));
    }
    const data = JSON.parse(raw);
    // Ensure all critical sections exist
    if (!data.settings) data.settings = { ...DEFAULT_DB.settings };
    if (!data.budgets) data.budgets = { ...DEFAULT_DB.budgets };
    if (!data.budgets.categories) data.budgets.categories = { ...DEFAULT_DB.budgets.categories };
    if (!Array.isArray(data.transactions)) data.transactions = [...DEFAULT_DB.transactions];
    return data;
  } catch (err) {
    console.error('[KasFlow DB] Parse error, restoring default:', err);
    saveDB(DEFAULT_DB);
    return JSON.parse(JSON.stringify(DEFAULT_DB));
  }
}

/**
 * Save database object
 */
function saveDB(data) {
  storageAdapter.setItem(STORAGE_KEY, JSON.stringify(data));
  return data;
}

/**
 * Add a transaction
 * tx: { type: 'expense'|'income', amount: number, category: string, note: string, date: string }
 */
function addTx(tx) {
  if (!tx || typeof tx !== 'object') throw new Error('Transaction data is required');
  const amount = Number(tx.amount) || 0;
  if (amount <= 0) throw new Error('Nominal transaksi harus lebih dari 0');
  
  const type = tx.type === 'income' ? 'income' : 'expense';
  if (type === 'expense' && !tx.category) {
    throw new Error('Kategori wajib diisi untuk pengeluaran');
  }

  const db = getDB();
  const newTx = {
    id: tx.id || `tx_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    type: type,
    amount: amount,
    category: tx.category || (type === 'income' ? 'Pemasukan' : 'Lainnya'),
    note: (tx.note || '').trim(),
    date: tx.date || new Date().toISOString().split('T')[0]
  };

  db.transactions.unshift(newTx);
  saveDB(db);
  return newTx;
}

/**
 * Delete a transaction by id
 */
function deleteTx(id) {
  if (!id) return false;
  const db = getDB();
  const initialLen = db.transactions.length;
  db.transactions = db.transactions.filter(t => t.id !== id);
  if (db.transactions.length !== initialLen) {
    saveDB(db);
    return true;
  }
  return false;
}

/**
 * Update budget for a category
 */
function updateBudget(cat, limit) {
  if (!cat) return false;
  const db = getDB();
  const numericLimit = Math.max(0, Number(limit) || 0);
  db.budgets.categories[cat] = numericLimit;
  saveDB(db);
  return db.budgets.categories;
}

/**
 * Update total monthly budget limit
 */
function updateMonthlyLimit(limit) {
  const db = getDB();
  db.budgets.monthlyLimit = Math.max(0, Number(limit) || 0);
  saveDB(db);
  return db.budgets.monthlyLimit;
}

/**
 * Get totals (income, expense, balance)
 */
function getTotals(filterMonth = null) {
  const db = getDB();
  let income = 0;
  let expense = 0;

  db.transactions.forEach(tx => {
    if (filterMonth) {
      // filterMonth format: 'YYYY-MM'
      if (!tx.date || !tx.date.startsWith(filterMonth)) return;
    }
    const amt = Number(tx.amount) || 0;
    if (tx.type === 'income') {
      income += amt;
    } else {
      expense += amt;
    }
  });

  return {
    income,
    expense,
    balance: income - expense
  };
}

/**
 * Get category spending summary against budget
 */
function getCategorySpending(filterMonth = null) {
  const db = getDB();
  const categories = db.budgets.categories;
  const spending = {};

  // Initialize all known categories with 0
  Object.keys(categories).forEach(cat => {
    spending[cat] = 0;
  });

  db.transactions.forEach(tx => {
    if (tx.type !== 'expense') return;
    if (filterMonth && (!tx.date || !tx.date.startsWith(filterMonth))) return;
    
    const cat = tx.category || 'Lainnya';
    const amt = Number(tx.amount) || 0;
    spending[cat] = (spending[cat] || 0) + amt;
  });

  // Calculate percentage and status color
  const report = {};
  let totalExpense = 0;
  let totalBudget = 0;

  Object.keys(categories).forEach(cat => {
    const limit = categories[cat] || 0;
    const spent = spending[cat] || 0;
    totalExpense += spent;
    totalBudget += limit;
    const percentage = limit > 0 ? (spent / limit) * 100 : 0;
    
    let status = 'normal'; // < 75% hijau
    let colorClass = 'bg-emerald-500';
    let textClass = 'text-emerald-700';

    if (percentage > 90) {
      status = 'danger'; // > 90% merah
      colorClass = 'bg-rose-500';
      textClass = 'text-rose-700';
    } else if (percentage >= 75) {
      status = 'warning'; // 75-90% kuning/oranye
      colorClass = 'bg-amber-500';
      textClass = 'text-amber-700';
    }

    report[cat] = {
      limit,
      spent,
      remaining: Math.max(0, limit - spent),
      over: spent > limit ? spent - limit : 0,
      percentage: Math.round(percentage),
      status,
      colorClass,
      textClass
    };
  });

  return {
    categories: report,
    totalExpense,
    totalBudget,
    monthlyLimit: db.budgets.monthlyLimit,
    overallPercentage: db.budgets.monthlyLimit > 0 ? Math.round((totalExpense / db.budgets.monthlyLimit) * 100) : 0
  };
}

// Export for module/Node.js or assign to window in browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    STORAGE_KEY,
    DEFAULT_DB,
    storageAdapter,
    formatRupiah,
    parseRupiah,
    getDB,
    saveDB,
    addTx,
    deleteTx,
    updateBudget,
    updateMonthlyLimit,
    getTotals,
    getCategorySpending
  };
}

if (typeof window !== 'undefined') {
  window.KasFlowDB = {
    STORAGE_KEY,
    DEFAULT_DB,
    storageAdapter,
    formatRupiah,
    parseRupiah,
    getDB,
    saveDB,
    addTx,
    deleteTx,
    updateBudget,
    updateMonthlyLimit,
    getTotals,
    getCategorySpending
  };
}
