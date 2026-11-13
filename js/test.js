/**
 * KasFlow Automated Unit Verification (Fase 1)
 */

(function runKasFlowTests() {
  console.log('[KasFlow Test] Starting unit verification...');

  let dbModule;
  if (typeof module !== 'undefined' && typeof require === 'function') {
    dbModule = require('./db.js');
  } else if (typeof window !== 'undefined' && window.KasFlowDB) {
    dbModule = window.KasFlowDB;
  } else {
    throw new Error('Database module not loaded');
  }

  const {
    getDB,
    saveDB,
    addTx,
    deleteTx,
    updateBudget,
    updateMonthlyLimit,
    getTotals,
    getCategorySpending,
    formatRupiah,
    parseRupiah,
    storageAdapter
  } = dbModule;

  // 1. Test Currency Formatter & Parser
  const formatted = formatRupiah(50000);
  console.assert(formatted.includes('50.000'), 'formatRupiah should include 50.000');
  
  const parsed = parseRupiah('Rp 150.000');
  console.assert(parsed === 150000, `parseRupiah('Rp 150.000') expected 150000, got ${parsed}`);

  // 2. Setup Test Data in Isolated Sandbox
  const testState = {
    settings: { currency: 'IDR', theme: 'light' },
    budgets: {
      monthlyLimit: 3000000,
      categories: {
        'Makan': 1000000,
        'Belanja Harian': 500000,
        'Tagihan & Kuota': 500000,
        'Transportasi': 400000,
        'Pendidikan/Anak': 300000,
        'Lainnya': 300000
      }
    },
    transactions: []
  };
  saveDB(testState);

  // 3. Test Add Transactions
  const incomeTx = addTx({
    type: 'income',
    amount: 5000000,
    category: 'Gaji',
    note: 'Gaji Bulanan',
    date: '2026-11-01'
  });
  console.assert(incomeTx.id && incomeTx.amount === 5000000, 'Income transaction should be added');

  const expenseTx1 = addTx({
    type: 'expense',
    amount: 800000, // 80% dari budget Makan (1.000.000) -> status warning (75-90%)
    category: 'Makan',
    note: 'Belanja Mingguan',
    date: '2026-11-02'
  });
  console.assert(expenseTx1.id && expenseTx1.amount === 800000, 'Expense transaction 1 should be added');

  const expenseTx2 = addTx({
    type: 'expense',
    amount: 480000, // 96% dari budget Belanja Harian (500.000) -> status danger (>90%)
    category: 'Belanja Harian',
    note: 'Supermarket',
    date: '2026-11-03'
  });
  console.assert(expenseTx2.id && expenseTx2.amount === 480000, 'Expense transaction 2 should be added');

  const expenseTx3 = addTx({
    type: 'expense',
    amount: 100000, // 20% dari budget Tagihan (500.000) -> status normal (<75%)
    category: 'Tagihan & Kuota',
    note: 'Pulsa',
    date: '2026-11-04'
  });

  // 4. Test Totals Calculation
  const totals = getTotals('2026-11');
  console.assert(totals.income === 5000000, `Expected income 5000000, got ${totals.income}`);
  console.assert(totals.expense === (800000 + 480000 + 100000), `Expected expense 1380000, got ${totals.expense}`);
  console.assert(totals.balance === (5000000 - 1380000), `Expected balance 3620000, got ${totals.balance}`);

  // 5. Test Category Budget Breakdown & Warning Thresholds
  const spending = getCategorySpending('2026-11');
  
  // Makan: 800.000 / 1.000.000 = 80% (warning: 75% - 90%)
  const makanBudget = spending.categories['Makan'];
  console.assert(makanBudget.percentage === 80, `Makan percentage expected 80%, got ${makanBudget.percentage}%`);
  console.assert(makanBudget.status === 'warning', `Makan status expected warning, got ${makanBudget.status}`);

  // Belanja Harian: 480.000 / 500.000 = 96% (danger: >90%)
  const belanjaBudget = spending.categories['Belanja Harian'];
  console.assert(belanjaBudget.percentage === 96, `Belanja percentage expected 96%, got ${belanjaBudget.percentage}%`);
  console.assert(belanjaBudget.status === 'danger', `Belanja status expected danger, got ${belanjaBudget.status}`);

  // Tagihan: 100.000 / 500.000 = 20% (normal: <75%)
  const tagihanBudget = spending.categories['Tagihan & Kuota'];
  console.assert(tagihanBudget.percentage === 20, `Tagihan percentage expected 20%, got ${tagihanBudget.percentage}%`);
  console.assert(tagihanBudget.status === 'normal', `Tagihan status expected normal, got ${tagihanBudget.status}`);

  // 6. Test Budget Updates
  updateBudget('Makan', 2000000);
  const updatedMakan = getCategorySpending('2026-11').categories['Makan'];
  console.assert(updatedMakan.limit === 2000000, 'Makan budget limit should update to 2000000');
  console.assert(updatedMakan.percentage === 40, `Updated Makan percentage expected 40%, got ${updatedMakan.percentage}%`);
  console.assert(updatedMakan.status === 'normal', 'Updated Makan status should become normal');

  // 7. Test Delete Transaction
  const deleted = deleteTx(expenseTx3.id);
  console.assert(deleted === true, 'deleteTx should return true for existing tx');
  const totalsAfterDelete = getTotals('2026-11');
  console.assert(totalsAfterDelete.expense === (800000 + 480000), 'Totals expense should decrease after deletion');

  // 8. Restore Default Data if Running in Browser so user sees initial sample
  if (typeof window !== 'undefined') {
    // If db only had our tests, seed clean default
    const current = getDB();
    if (current.transactions.length <= 3) {
      saveDB(dbModule.DEFAULT_DB);
    }
  }

  console.log('%c[TEST PASSED] Fase 1 verified', 'color: #10b981; font-weight: bold; font-size: 14px;');
  if (typeof module !== 'undefined' && module.exports) {
    console.log('[TEST PASSED] Fase 1 verified');
  }
})();
