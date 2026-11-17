/**
 * KasFlow Database Engine (LocalStorage)
 * Keys: kasflow_db_v1, kasflow_goals
 */

const STORAGE_KEY = 'kasflow_db_v1';
const GOALS_KEY = 'kasflow_goals';
const INIT_KEY = 'kasflow_initialized';

// Helper to get active year and month (e.g. '2026-11')
function getActiveYearMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

const currentYM = getActiveYearMonth();

// Clean empty database schema
const EMPTY_DB = {
  settings: {
    currency: 'IDR',
    theme: 'dark'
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
  transactions: []
};

// Default initial database schema with synchronized active month dates (Demo Package)
const DEFAULT_DB = {
  settings: {
    currency: 'IDR',
    theme: 'dark'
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
      id: 'tx_seed_1',
      type: 'income',
      amount: 6500000,
      category: 'Gaji',
      note: 'Gaji Bulanan',
      date: `${currentYM}-01`
    },
    {
      id: 'tx_seed_2',
      type: 'expense',
      amount: 350000,
      category: 'Belanja Harian',
      note: 'Belanja Mingguan Pasar & Sayur',
      date: `${currentYM}-03`
    },
    {
      id: 'tx_seed_3',
      type: 'expense',
      amount: 275000,
      category: 'Tagihan & Kuota',
      note: 'Token Listrik PLN & Kuota Internet',
      date: `${currentYM}-06`
    },
    {
      id: 'tx_seed_4',
      type: 'expense',
      amount: 35000,
      category: 'Makan',
      note: 'Nasi Padang Spesial',
      date: `${currentYM}-10`
    },
    {
      id: 'tx_seed_5',
      type: 'expense',
      amount: 50000,
      category: 'Transportasi',
      note: 'Bensin Motor Pertalite',
      date: `${currentYM}-12`
    }
  ]
};

// Default sample goals
const DEFAULT_GOALS = [
  {
    id: 'goal_1',
    name: 'Dana Darurat Keluarga',
    targetAmount: 10000000,
    currentAmount: 3500000,
    deadline: `${currentYM.slice(0, 4)}-12-31`
  },
  {
    id: 'goal_2',
    name: 'Liburan Akhir Tahun',
    targetAmount: 5000000,
    currentAmount: 2000000,
    deadline: `${currentYM.slice(0, 4)}-12-25`
  }
];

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
 * Initialize Database Lifecycle
 * Uses 'kasflow_initialized' key to ensure auto-seeding only occurs upon first install,
 * preventing unwanted auto-seed when transactions array is legitimately empty.
 */
function initDB() {
  const isInitialized = storageAdapter.getItem(INIT_KEY) === 'true';
  if (!isInitialized) {
    seedInitialData();
  }
}

/**
 * Seed initial demo data (First install or manual demo restore)
 */
function seedInitialData() {
  const demoDB = JSON.parse(JSON.stringify(DEFAULT_DB));
  saveDB(demoDB);
  storageAdapter.setItem(GOALS_KEY, JSON.stringify(DEFAULT_GOALS));
  storageAdapter.setItem(INIT_KEY, 'true');
  return demoDB;
}

/**
 * Seed demo data package (explicit user trigger from Settings)
 */
function seedDemoData() {
  return seedInitialData();
}

/**
 * Clear all transaction and goal data to start clean from Rp 0
 * Resets transactions = [], goals = [], keeps budget limits at clean defaults,
 * preserves kasflow_initialized = 'true' without injecting dummy records.
 */
function clearAllData() {
  const cleanDB = {
    settings: {
      currency: 'IDR',
      theme: (storageAdapter.getItem('kasflow_theme') === 'light') ? 'light' : 'dark'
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
    transactions: []
  };

  saveDB(cleanDB);
  storageAdapter.setItem(GOALS_KEY, JSON.stringify([]));
  storageAdapter.setItem(INIT_KEY, 'true');
  return cleanDB;
}

/**
 * Retrieve database object and auto-sync legacy seed dates to current month
 */
function getDB() {
  try {
    const raw = storageAdapter.getItem(STORAGE_KEY);
    if (!raw) {
      const isInitialized = storageAdapter.getItem(INIT_KEY) === 'true';
      if (!isInitialized) {
        return seedInitialData();
      } else {
        saveDB(EMPTY_DB);
        return JSON.parse(JSON.stringify(EMPTY_DB));
      }
    }
    const data = JSON.parse(raw);
    if (!data.settings) data.settings = { ...EMPTY_DB.settings };
    if (!data.budgets) data.budgets = { ...EMPTY_DB.budgets };
    if (!data.budgets.categories) data.budgets.categories = { ...EMPTY_DB.budgets.categories };
    if (!Array.isArray(data.transactions)) data.transactions = [];

    // Auto-fix legacy sample dates (e.g. '2025-05-01') to active current month
    let modified = false;
    data.transactions.forEach(tx => {
      if (tx.date && tx.date.startsWith('2025-05')) {
        tx.date = tx.date.replace('2025-05', currentYM);
        modified = true;
      }
    });

    if (modified) {
      saveDB(data);
    }

    return data;
  } catch (err) {
    console.error('[KasFlow DB] Parse error, restoring clean empty DB:', err);
    saveDB(EMPTY_DB);
    return JSON.parse(JSON.stringify(EMPTY_DB));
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
    if (filterMonth && (!tx.date || !tx.date.startsWith(filterMonth))) return;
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

  const report = {};
  let totalExpense = 0;
  let totalBudget = 0;

  Object.keys(categories).forEach(cat => {
    const limit = categories[cat] || 0;
    const spent = spending[cat] || 0;
    totalExpense += spent;
    totalBudget += limit;
    const percentage = limit > 0 ? (spent / limit) * 100 : 0;
    
    let status = 'normal';
    let colorClass = 'bg-emerald-500';
    let textClass = 'text-emerald-700 dark:text-emerald-400';

    if (percentage > 90) {
      status = 'danger';
      colorClass = 'bg-rose-500';
      textClass = 'text-rose-700 dark:text-rose-400';
    } else if (percentage >= 75) {
      status = 'warning';
      colorClass = 'bg-amber-500';
      textClass = 'text-amber-700 dark:text-amber-400';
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

// ==========================================
// Celengan Target (Savings Goals)
// ==========================================

function getGoals() {
  try {
    const raw = storageAdapter.getItem(GOALS_KEY);
    if (!raw) {
      const isInitialized = storageAdapter.getItem(INIT_KEY) === 'true';
      if (!isInitialized) {
        storageAdapter.setItem(GOALS_KEY, JSON.stringify(DEFAULT_GOALS));
        return JSON.parse(JSON.stringify(DEFAULT_GOALS));
      }
      storageAdapter.setItem(GOALS_KEY, JSON.stringify([]));
      return [];
    }
    const goals = JSON.parse(raw);
    return Array.isArray(goals) ? goals : [];
  } catch (e) {
    return [];
  }
}

function saveGoal(goal) {
  if (!goal || typeof goal !== 'object') throw new Error('Goal data is required');
  const goals = getGoals();
  const id = goal.id || `goal_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const targetAmount = Math.max(0, Number(goal.targetAmount) || 0);
  const currentAmount = Math.max(0, Number(goal.currentAmount) || 0);
  const deadline = goal.deadline || `${currentYM.slice(0, 4)}-12-31`;

  const existingIdx = goals.findIndex(g => g.id === id);
  const goalObj = {
    id,
    name: (goal.name || 'Target Impian').trim(),
    targetAmount,
    currentAmount,
    deadline
  };

  if (existingIdx >= 0) {
    goals[existingIdx] = goalObj;
  } else {
    goals.push(goalObj);
  }

  storageAdapter.setItem(GOALS_KEY, JSON.stringify(goals));
  return goalObj;
}

function depositGoal(id, amount) {
  const numericAmount = Math.max(0, Number(amount) || 0);
  if (numericAmount <= 0) throw new Error('Nominal setor harus lebih dari 0');

  const goals = getGoals();
  const goal = goals.find(g => g.id === id);
  if (!goal) throw new Error('Target celengan tidak ditemukan');

  goal.currentAmount = (goal.currentAmount || 0) + numericAmount;
  storageAdapter.setItem(GOALS_KEY, JSON.stringify(goals));
  return goal;
}

function deleteGoal(id) {
  const goals = getGoals();
  const filtered = goals.filter(g => g.id !== id);
  if (filtered.length !== goals.length) {
    storageAdapter.setItem(GOALS_KEY, JSON.stringify(filtered));
    return true;
  }
  return false;
}

/**
 * Calculate recommended daily & weekly savings
 */
function calculateSavingsPlan(goal, referenceDate = new Date()) {
  const target = Number(goal.targetAmount) || 0;
  const current = Number(goal.currentAmount) || 0;
  const remaining = Math.max(0, target - current);

  const refTime = new Date(referenceDate).setHours(0, 0, 0, 0);
  const deadTime = new Date(goal.deadline).setHours(0, 0, 0, 0);
  const diffDays = Math.max(1, Math.ceil((deadTime - refTime) / (1000 * 60 * 60 * 24)));

  const daily = remaining > 0 ? Math.ceil(remaining / diffDays) : 0;
  const weekly = remaining > 0 ? Math.ceil(remaining / Math.max(1, Math.ceil(diffDays / 7))) : 0;
  const progressPercent = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;

  return {
    remainingDays: diffDays,
    remainingAmount: remaining,
    dailyRecommendation: daily,
    weeklyRecommendation: weekly,
    progressPercent
  };
}

// ==========================================
// Analytics Aggregation Functions
// ==========================================

function getMonthlyCashflow(monthsCount = 6) {
  const db = getDB();
  const txs = db.transactions;

  const monthKeys = [];
  const monthLabels = [];
  const now = new Date();

  for (let i = monthsCount - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    monthKeys.push(key);
    monthLabels.push(d.toLocaleDateString('id-ID', { month: 'short', year: '2-digit' }));
  }

  const incomeData = new Array(monthsCount).fill(0);
  const expenseData = new Array(monthsCount).fill(0);

  txs.forEach(tx => {
    if (!tx.date) return;
    const txMonth = tx.date.slice(0, 7);
    const idx = monthKeys.indexOf(txMonth);
    if (idx >= 0) {
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'income') {
        incomeData[idx] += amt;
      } else {
        expenseData[idx] += amt;
      }
    }
  });

  return {
    monthKeys,
    labels: monthLabels,
    income: incomeData,
    expense: expenseData
  };
}

function getCategoryBreakdown(filterMonth = null) {
  const db = getDB();
  const spending = {};

  db.transactions.forEach(tx => {
    if (tx.type !== 'expense') return;
    if (filterMonth && (!tx.date || !tx.date.startsWith(filterMonth))) return;
    const cat = tx.category || 'Lainnya';
    const amt = Number(tx.amount) || 0;
    spending[cat] = (spending[cat] || 0) + amt;
  });

  const categories = Object.keys(spending);
  const amounts = categories.map(c => spending[c]);
  const total = amounts.reduce((a, b) => a + b, 0);

  return {
    categories,
    amounts,
    total
  };
}

// ==========================================
// Backup, Export & Import CSV / JSON
// ==========================================

function generateCSV(transactions) {
  const header = 'Tanggal,Jenis,Kategori,Nominal,Keterangan';
  if (!Array.isArray(transactions) || transactions.length === 0) {
    return header;
  }

  const rows = transactions.map(t => {
    const date = t.date || '';
    const type = t.type === 'income' ? 'Pemasukan' : 'Pengeluaran';
    const cat = `"${(t.category || '').replace(/"/g, '""')}"`;
    const amt = Number(t.amount) || 0;
    const note = `"${(t.note || '').replace(/"/g, '""')}"`;
    return `${date},${type},${cat},${amt},${note}`;
  });

  return [header, ...rows].join('\n');
}

function exportTransactionsToCSV() {
  const db = getDB();
  const csvContent = generateCSV(db.transactions);
  if (typeof window === 'undefined' || !window.Blob) return csvContent;

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `KasFlow_Transaksi_${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return true;
}

function exportBackupJSON() {
  const payload = {
    app: 'KasFlow',
    version: '2.0.0',
    exportedAt: new Date().toISOString(),
    db: getDB(),
    goals: getGoals()
  };

  const jsonStr = JSON.stringify(payload, null, 2);
  if (typeof window === 'undefined' || !window.Blob) return jsonStr;

  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `KasFlow_Backup_${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return true;
}

function importBackupJSON(jsonString) {
  try {
    const data = (typeof jsonString === 'string') ? JSON.parse(jsonString) : jsonString;
    if (!data || typeof data !== 'object') throw new Error('Format JSON tidak valid');

    const dbToRestore = data.db || data;
    if (!dbToRestore.transactions && !dbToRestore.budgets) {
      throw new Error('Skema JSON tidak valid: wajib memiliki minimal key "transactions" atau "budgets"');
    }

    const currentDB = getDB();
    const finalDB = {
      settings: dbToRestore.settings || currentDB.settings || { currency: 'IDR', theme: 'dark' },
      budgets: dbToRestore.budgets || currentDB.budgets || { monthlyLimit: 3000000, categories: {} },
      transactions: Array.isArray(dbToRestore.transactions) ? dbToRestore.transactions : (currentDB.transactions || [])
    };

    saveDB(finalDB);

    if (data.goals && Array.isArray(data.goals)) {
      storageAdapter.setItem(GOALS_KEY, JSON.stringify(data.goals));
    }

    return true;
  } catch (err) {
    throw new Error('Gagal impor backup: ' + err.message);
  }
}

// Auto-initialize DB on module load if needed
initDB();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    STORAGE_KEY,
    GOALS_KEY,
    INIT_KEY,
    DEFAULT_DB,
    DEFAULT_GOALS,
    EMPTY_DB,
    storageAdapter,
    initDB,
    seedInitialData,
    seedDemoData,
    clearAllData,
    formatRupiah,
    parseRupiah,
    getDB,
    saveDB,
    addTx,
    deleteTx,
    updateBudget,
    updateMonthlyLimit,
    getTotals,
    getCategorySpending,
    getGoals,
    saveGoal,
    depositGoal,
    deleteGoal,
    calculateSavingsPlan,
    getMonthlyCashflow,
    getCategoryBreakdown,
    generateCSV,
    exportTransactionsToCSV,
    exportBackupJSON,
    importBackupJSON
  };
}

if (typeof window !== 'undefined') {
  window.KasFlowDB = {
    STORAGE_KEY,
    GOALS_KEY,
    INIT_KEY,
    DEFAULT_DB,
    DEFAULT_GOALS,
    EMPTY_DB,
    storageAdapter,
    initDB,
    seedInitialData,
    seedDemoData,
    clearAllData,
    formatRupiah,
    parseRupiah,
    getDB,
    saveDB,
    addTx,
    deleteTx,
    updateBudget,
    updateMonthlyLimit,
    getTotals,
    getCategorySpending,
    getGoals,
    saveGoal,
    depositGoal,
    deleteGoal,
    calculateSavingsPlan,
    getMonthlyCashflow,
    getCategoryBreakdown,
    generateCSV,
    exportTransactionsToCSV,
    exportBackupJSON,
    importBackupJSON
  };
  window.DB = window.KasFlowDB;
}
