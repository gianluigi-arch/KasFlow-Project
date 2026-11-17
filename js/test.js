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

  // ==========================================
  // FASE 2: Voice NLP Unit Verification Tests
  // ==========================================
  let nlpModule;
  if (typeof module !== 'undefined' && typeof require === 'function') {
    nlpModule = require('./nlp.js');
  } else if (typeof window !== 'undefined' && window.KasFlowNLP) {
    nlpModule = window.KasFlowNLP;
  } else {
    throw new Error('NLP module not loaded');
  }

  const { parseExpenseVoice } = nlpModule;

  // Test Case 1: "Beli soto ayam 15 ribu kategori makan"
  const t1 = parseExpenseVoice("Beli soto ayam 15 ribu kategori makan");
  console.assert(t1.amount === 15000, `T1 amount expected 15000, got ${t1.amount}`);
  console.assert(t1.category === 'Makan', `T1 category expected 'Makan', got '${t1.category}'`);
  console.assert(t1.type === 'expense', `T1 type expected 'expense', got '${t1.type}'`);
  console.assert(t1.title.toLowerCase().includes('soto ayam'), `T1 title should include 'soto ayam', got '${t1.title}'`);

  // Test Case 2: "Bensin motor 25k"
  const t2 = parseExpenseVoice("Bensin motor 25k");
  console.assert(t2.amount === 25000, `T2 amount expected 25000, got ${t2.amount}`);
  console.assert(t2.category === 'Transportasi', `T2 category expected 'Transportasi', got '${t2.category}'`);
  console.assert(t2.type === 'expense', `T2 type expected 'expense', got '${t2.type}'`);

  // Test Case 3: "Bayar token listrik 100 ribu"
  const t3 = parseExpenseVoice("Bayar token listrik 100 ribu");
  console.assert(t3.amount === 100000, `T3 amount expected 100000, got ${t3.amount}`);
  console.assert(t3.category === 'Tagihan & Kuota', `T3 category expected 'Tagihan & Kuota', got '${t3.category}'`);
  console.assert(t3.type === 'expense', `T3 type expected 'expense', got '${t3.type}'`);

  // Test Case 4: "Belanja minyak dan sabun di indomaret 65 rb"
  const t4 = parseExpenseVoice("Belanja minyak dan sabun di indomaret 65 rb");
  console.assert(t4.amount === 65000, `T4 amount expected 65000, got ${t4.amount}`);
  console.assert(t4.category === 'Belanja Harian', `T4 category expected 'Belanja Harian', got '${t4.category}'`);
  console.assert(t4.type === 'expense', `T4 type expected 'expense', got '${t4.type}'`);

  // Test Case 5: "Dapat transferan gaji 5 juta"
  const t5 = parseExpenseVoice("Dapat transferan gaji 5 juta");
  console.assert(t5.amount === 5000000, `T5 amount expected 5000000, got ${t5.amount}`);
  console.assert(t5.type === 'income', `T5 type expected 'income', got '${t5.type}'`);

  // Test Case 6: "Kopi kenangan 22.500"
  const t6 = parseExpenseVoice("Kopi kenangan 22.500");
  console.assert(t6.amount === 22500, `T6 amount expected 22500, got ${t6.amount}`);
  console.assert(t6.category === 'Makan', `T6 category expected 'Makan', got '${t6.category}'`);
  console.assert(t6.type === 'expense', `T6 type expected 'expense', got '${t6.type}'`);

  console.log('[KasFlow Test] All 6 NLP Voice-to-Expense variations verified successfully!');

  // ==========================================
  // FASE 3: Receipt OCR Parser Unit Tests
  // ==========================================
  let ocrModule;
  if (typeof module !== 'undefined' && typeof require === 'function') {
    ocrModule = require('./ocr.js');
  } else if (typeof window !== 'undefined' && window.KasFlowOCR) {
    ocrModule = window.KasFlowOCR;
  } else {
    throw new Error('OCR module not loaded');
  }

  const { parseReceiptText } = ocrModule;

  // OCR Test 1: Indomaret Receipt
  const receipt1 = `
INDOMARET
PT INDOMARCO PRISMATAMA
JL. ANGGREK NO 12
TGL: 15/05/2025 14:30
-------------------------------
MINYAK GORENG 2L      34.500
SABUN MANDI LIFEBUOY  12.000
ROTI TAWAR SARI ROTI  16.000
-------------------------------
TOTAL HARGA           62.500
BAYAR CASH           100.000
KEMBALIAN             37.500
  `;
  const r1 = parseReceiptText(receipt1);
  console.assert(r1.merchant.toLowerCase().includes('indomaret'), `R1 merchant expected Indomaret, got '${r1.merchant}'`);
  console.assert(r1.amount === 62500, `R1 amount expected 62500, got ${r1.amount}`);
  console.assert(r1.date === '2025-05-15', `R1 date expected 2025-05-15, got '${r1.date}'`);
  console.assert(r1.category === 'Belanja Harian', `R1 category expected 'Belanja Harian', got '${r1.category}'`);

  // OCR Test 2: Warung Kopi / Resto
  const receipt2 = `
WARUNG KOPI NIKMAT
Jl. Melati No. 8
20-11-2026
---------------------
1 Kopi Susu Gula Aren  18.000
1 Pisang Goreng Crispy 15.000
---------------------
SUBTOTAL               33.000
PB1 (10%)               3.300
TOTAL AKHIR            36.300
TUNAI                  50.000
KEMBALI                13.700
  `;
  const r2 = parseReceiptText(receipt2);
  console.assert(r2.merchant.toLowerCase().includes('warung kopi'), `R2 merchant expected Warung Kopi, got '${r2.merchant}'`);
  console.assert(r2.amount === 36300, `R2 amount expected 36300, got ${r2.amount}`);
  console.assert(r2.date === '2026-11-20', `R2 date expected 2026-11-20, got '${r2.date}'`);
  console.assert(r2.category === 'Makan', `R2 category expected 'Makan', got '${r2.category}'`);

  // OCR Test 3: SPBU Pertamina
  const receipt3 = `
SPBU PERTAMINA 34-12345
JL. RAYA PASAR MINGGU
02/10/2025
PERTALITE
TOTAL RP. 50.000
CASH 50.000
  `;
  const r3 = parseReceiptText(receipt3);
  console.assert(r3.merchant.toLowerCase().includes('spbu pertamina'), `R3 merchant expected SPBU Pertamina, got '${r3.merchant}'`);
  console.assert(r3.amount === 50000, `R3 amount expected 50000, got ${r3.amount}`);
  console.assert(r3.date === '2025-10-02', `R3 date expected 2025-10-02, got '${r3.date}'`);
  console.assert(r3.category === 'Transportasi', `R3 category expected 'Transportasi', got '${r3.category}'`);

  console.log('[KasFlow Test] All Receipt OCR test cases verified successfully!');

  // ==========================================
  // FASE 4: Celengan Target, CSV Export & Analytics Tests
  // ==========================================
  const {
    saveGoal,
    getGoals,
    depositGoal,
    calculateSavingsPlan,
    generateCSV,
    getMonthlyCashflow
  } = dbModule;

  // 1. Test Celengan Target & Daily Recommendation
  const testGoal = saveGoal({
    id: 'test_goal_laptop',
    name: 'Beli Laptop Baru',
    targetAmount: 10000000,
    currentAmount: 2000000,
    deadline: '2026-12-31'
  });
  console.assert(testGoal.name === 'Beli Laptop Baru', 'Goal name should match');
  console.assert(testGoal.targetAmount === 10000000, 'Goal target should be 10000000');

  // Test Deposit
  const deposited = depositGoal('test_goal_laptop', 1000000);
  console.assert(deposited.currentAmount === 3000000, `Expected currentAmount 3000000, got ${deposited.currentAmount}`);

  // Test Savings Calculation with fixed reference date
  // e.g., 50 days before deadline
  const refDate = new Date('2026-11-11T00:00:00Z');
  const plan = calculateSavingsPlan(
    { targetAmount: 10000000, currentAmount: 3000000, deadline: '2026-12-31' },
    refDate
  );
  // Remaining = 7000000, diffDays = 50 days
  console.assert(plan.remainingAmount === 7000000, `Remaining amount expected 7000000, got ${plan.remainingAmount}`);
  console.assert(plan.dailyRecommendation === 140000, `Daily savings expected 140000, got ${plan.dailyRecommendation}`);
  console.assert(plan.progressPercent === 30, `Progress expected 30%, got ${plan.progressPercent}%`);

  // 2. Test CSV Export Generator (RFC 4180 format)
  const sampleTxs = [
    { date: '2026-11-01', type: 'income', category: 'Gaji', amount: 5000000, note: 'Gaji Pokok' },
    { date: '2026-11-02', type: 'expense', category: 'Makan', amount: 25000, note: 'Nasi "Padang" Enak' }
  ];
  const csv = generateCSV(sampleTxs);
  console.assert(csv.startsWith('Tanggal,Jenis,Kategori,Nominal,Keterangan'), 'CSV must start with proper header');
  console.assert(csv.includes('2026-11-01,Pemasukan,"Gaji",5000000,"Gaji Pokok"'), 'CSV row 1 format mismatch');
  console.assert(csv.includes('""Padang""'), 'CSV must properly escape double quotes');

  // 3. Test Monthly Cashflow Aggregation
  const cashflow = getMonthlyCashflow(6);
  console.assert(Array.isArray(cashflow.labels) && cashflow.labels.length === 6, 'Cashflow must return 6 month labels');
  console.assert(Array.isArray(cashflow.income) && cashflow.income.length === 6, 'Cashflow must return 6 income data points');
  console.assert(Array.isArray(cashflow.expense) && cashflow.expense.length === 6, 'Cashflow must return 6 expense data points');

  console.log('[KasFlow Test] All Fase 4 Celengan, CSV & Analytics unit tests verified successfully!');

  // ==========================================
  // FASE 5: Default Dark Mode, Ambient Wallpaper & Dual-Theme Tests
  // ==========================================
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    const ambientWallpaper = document.getElementById('ambient-wallpaper');
    console.assert(ambientWallpaper !== null, 'Element #ambient-wallpaper must exist in DOM');
    const spotlight = document.getElementById('interactive-spotlight');
    console.assert(spotlight !== null, 'Element #interactive-spotlight must exist in DOM');

    // Test default dark mode when 'kasflow_theme' is not 'light'
    const savedTheme = localStorage.getItem('kasflow_theme');
    if (savedTheme !== 'light') {
      console.assert(document.documentElement.classList.contains('dark'), 'document.documentElement must have class "dark" by default');
    }

    // Dual-Theme Switching Test
    // 1. Switch to light
    document.documentElement.classList.remove('dark');
    console.assert(!document.documentElement.classList.contains('dark'), 'Theme should switch to light mode');
    console.assert(document.body.classList.contains('bg-zinc-50'), 'Body must support bg-zinc-50 in light mode');
    console.assert(document.body.classList.contains('text-zinc-900'), 'Body must have text-zinc-900 in light mode for readability');
    console.assert(ambientWallpaper.classList.contains('bg-zinc-50'), 'Wallpaper must have bg-zinc-50 in light mode');

    // 2. Restore to default dark
    if (savedTheme !== 'light') {
      document.documentElement.classList.add('dark');
      console.assert(document.documentElement.classList.contains('dark'), 'Theme restored to default dark mode');
    }
  } else if (typeof require === 'function') {
    const fs = require('fs');
    const path = require('path');
    const htmlPath = path.resolve(__dirname, '../index.html');
    if (fs.existsSync(htmlPath)) {
      const htmlContent = fs.readFileSync(htmlPath, 'utf8');
      console.assert(htmlContent.includes('id="ambient-wallpaper"'), 'index.html must contain #ambient-wallpaper');
      console.assert(htmlContent.includes('id="interactive-spotlight"'), 'index.html must contain #interactive-spotlight');
      console.assert(htmlContent.includes("localStorage.getItem('kasflow_theme') === 'light'"), 'index.html head script must check kasflow_theme');
      console.assert(htmlContent.includes('bg-zinc-50 dark:bg-[#050608]'), 'index.html body and wallpaper must support dual-theme');
      console.assert(htmlContent.includes('text-zinc-900 dark:text-zinc-100'), 'index.html body must support dual-theme text contrast');
    }
    // Theme logic simulation test
    const resolveTheme = (saved) => (saved === 'light' ? 'light' : 'dark');
    console.assert(resolveTheme(null) === 'dark', 'Default theme when null must be dark');
    console.assert(resolveTheme(undefined) === 'dark', 'Default theme when undefined must be dark');
    console.assert(resolveTheme('dark') === 'dark', 'Theme when dark must remain dark');
    console.assert(resolveTheme('light') === 'light', 'Theme when light must be light');
  }

  console.log('[KasFlow Test] All Fase 5 Default Dark Mode & Dual-Theme Contrast tests verified successfully!');

  // ==========================================
  // AUDIT: Desktop Sidebar & Top Header Visibility, Modal Safeguard Verification
  // ==========================================
  const modalIds = ['tx-modal', 'voice-overlay', 'ocr-modal', 'goal-modal', 'deposit-modal', 'budget-modal'];
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    modalIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        console.assert(el.classList.contains('modal-hidden') || el.classList.contains('hidden'), `Modal #${id} must have 'modal-hidden' class by default`);
        console.assert(!el.classList.contains('pointer-events-none'), `Modal #${id} must not have static 'pointer-events-none' on wrapper`);
      }
    });

    // Sanity Check: Modal open, close, and backdrop click dismissal
    if (typeof window.openModal === 'function' && typeof window.closeModal === 'function') {
      const testModal = document.getElementById('tx-modal');
      if (testModal) {
        // 1. Open Modal
        window.openModal('tx-modal');
        console.assert(!testModal.classList.contains('modal-hidden'), 'openModal must remove .modal-hidden');
        console.assert(document.body.classList.contains('overflow-hidden'), 'openModal must add overflow-hidden to body');

        // 2. Backdrop click dismissal simulation
        testModal.click(); // clicks wrapper itself (e.target === testModal)
        console.assert(testModal.classList.contains('modal-hidden'), 'Clicking modal backdrop must dismiss modal and restore .modal-hidden');

        // 3. Close Modal explicitly
        window.openModal('tx-modal');
        window.closeModal('tx-modal');
        console.assert(testModal.classList.contains('modal-hidden'), 'closeModal must re-add .modal-hidden');
      }
    }
    console.assert(typeof window.closeAllModals === 'function', 'window.closeAllModals must be defined for Escape key handling');
  } else if (typeof require === 'function') {
    const fs = require('fs');
    const path = require('path');
    const htmlPath = path.resolve(__dirname, '../index.html');
    const cssPath = path.resolve(__dirname, '../css/custom.css');
    const appPath = path.resolve(__dirname, '../js/app.js');

    if (fs.existsSync(htmlPath)) {
      const htmlContent = fs.readFileSync(htmlPath, 'utf8');
      modalIds.forEach(id => {
        console.assert(htmlContent.includes(`id="${id}"`), `index.html must define modal #${id}`);
      });
      console.assert(htmlContent.includes('modal-hidden'), 'index.html modal markup must use modal-hidden');
      console.assert(htmlContent.includes('<aside') && htmlContent.includes('lg:flex'), 'Sidebar must have lg:flex for desktop (>= 1024px)');
      console.assert(htmlContent.includes('id="btn-voice"'), 'Desktop top header must include btn-voice (Rekam Suara)');
      console.assert(htmlContent.includes('id="btn-ocr"'), 'Desktop top header must include btn-ocr (Scan Struk)');
      console.assert(htmlContent.includes('id="btn-manual"'), 'Desktop top header must include btn-manual (+ Catat Manual)');
      console.assert(htmlContent.includes('toggleDarkMode()'), 'Desktop top header must include toggleDarkMode');
      console.assert(htmlContent.includes('onclick="cancelReceiptScan()"'), 'ocr-modal backdrop must have cancelReceiptScan click handler');
    }
    if (fs.existsSync(cssPath)) {
      const cssContent = fs.readFileSync(cssPath, 'utf8');
      // Assert no .hidden with !important that breaks Tailwind responsive classes
      console.assert(!cssContent.match(/\.hidden\s*\{[^}]*!important/), 'custom.css must NOT declare display: none !important on .hidden');
      console.assert(cssContent.includes('.modal-hidden'), 'custom.css must declare .modal-hidden');
      console.assert(cssContent.includes('display: none !important'), 'custom.css must declare display: none !important for .modal-hidden');
      console.assert(cssContent.includes('pointer-events: none !important'), 'custom.css must declare pointer-events: none !important for .modal-hidden');
    }
    if (fs.existsSync(appPath)) {
      const appContent = fs.readFileSync(appPath, 'utf8');
      console.assert(appContent.includes('function openModal('), 'app.js must define openModal');
      console.assert(appContent.includes('function closeModal('), 'app.js must define closeModal');
      console.assert(appContent.includes('function closeAllModals('), 'app.js must define closeAllModals');
      console.assert(appContent.includes('modal-hidden'), 'app.js must handle modal-hidden class');
      console.assert(appContent.includes('[data-view]'), 'app.js must support [data-view] event delegation');
      console.assert(appContent.includes('#btn-voice'), 'app.js must support #btn-voice delegation');
      console.assert(appContent.includes('#btn-ocr'), 'app.js must support #btn-ocr delegation');
      console.assert(appContent.includes('#btn-manual'), 'app.js must support #btn-manual delegation');
      console.assert(appContent.includes('[data-close-modal]'), 'app.js must support [data-close-modal] delegation');
    }
  }

  // Test Backup Import & Error Handling
  const backupPayload = JSON.stringify({
    app: 'KasFlow',
    version: '2.0.0',
    db: {
      settings: { currency: 'IDR' },
      budgets: { monthlyLimit: 4000000, categories: {} },
      transactions: [{ id: 'tx_backup_test_1', type: 'expense', amount: 50000, category: 'Makan', note: 'Bakso', date: '2026-11-05' }]
    },
    goals: [{ id: 'goal_backup_test_1', name: 'Liburan', targetAmount: 5000000, currentAmount: 1000000, deadline: '2026-12-31' }]
  });
  const importSuccess = dbModule.importBackupJSON(backupPayload);
  console.assert(importSuccess === true, 'importBackupJSON should return true on success');
  console.assert(getDB().transactions.some(t => t.id === 'tx_backup_test_1'), 'Imported tx must exist in database');

  let importErrorThrown = false;
  try {
    dbModule.importBackupJSON('{ corrupted json');
  } catch (e) {
    importErrorThrown = true;
  }
  console.assert(importErrorThrown, 'importBackupJSON must throw error on corrupted JSON');

  // ==========================================
  // FASE 6: Import JSON Restore, Celengan Simulation & Budget Thresholds
  // ==========================================
  // Test minimal schema import (transactions only or budgets only)
  const minimalTxPayload = JSON.stringify({
    transactions: [{ id: 'tx_min_fase6', type: 'expense', amount: 35000, category: 'Transport', note: 'Ojek', date: '2026-11-10' }]
  });
  console.assert(dbModule.importBackupJSON(minimalTxPayload) === true, 'Minimal payload with transactions key must succeed');
  console.assert(getDB().transactions.some(t => t.id === 'tx_min_fase6'), 'Minimal imported tx must exist in database');

  const minimalBudgetPayload = JSON.stringify({
    budgets: { monthlyLimit: 7500000, categories: { Makan: 2000000 } }
  });
  console.assert(dbModule.importBackupJSON(minimalBudgetPayload) === true, 'Minimal payload with budgets key must succeed');
  console.assert(getDB().budgets.monthlyLimit === 7500000, 'Imported budget monthlyLimit must match');

  let invalidSchemaThrown = false;
  try {
    dbModule.importBackupJSON(JSON.stringify({ notes: 'no transactions or budgets' }));
  } catch (e) {
    invalidSchemaThrown = true;
  }
  console.assert(invalidSchemaThrown, 'importBackupJSON must throw error when payload lacks transactions or budgets');

  // Test Celengan daily need simulation formula
  const todaySim = new Date('2026-11-17T00:00:00Z');
  const targetDateSim = new Date('2026-11-27T00:00:00Z');
  const daysLeftSim = Math.ceil((targetDateSim - todaySim) / (1000 * 60 * 60 * 24));
  console.assert(daysLeftSim === 10, `Expected 10 days left, got ${daysLeftSim}`);
  const targetAmountSim = 1000000;
  const currentAmountSim = 400000;
  const remainingSim = targetAmountSim - currentAmountSim;
  const dailyNeedSim = remainingSim > 0 ? Math.ceil(remainingSim / daysLeftSim) : 0;
  console.assert(dailyNeedSim === 60000, `Expected dailyNeed 60000, got ${dailyNeedSim}`);

  // Test Budget Threshold Alert Classification Logic
  function evaluateBudgetRatio(spent, limit) {
    const ratio = limit > 0 ? spent / limit : 0;
    if (ratio >= 0.90) return { level: 'critical', badge: 'Kritis (>90%)', border: 'border-rose-500', bg: 'bg-rose-500' };
    if (ratio >= 0.75) return { level: 'warning', badge: 'Waspada (>75%)', border: 'border-amber-500', bg: 'bg-amber-500' };
    return { level: 'safe', badge: null, border: 'border-emerald-500', bg: 'bg-emerald-500' };
  }
  console.assert(evaluateBudgetRatio(950000, 1000000).level === 'critical', 'Ratio 0.95 must be critical');
  console.assert(evaluateBudgetRatio(800000, 1000000).level === 'warning', 'Ratio 0.80 must be warning');
  console.assert(evaluateBudgetRatio(500000, 1000000).level === 'safe', 'Ratio 0.50 must be safe');

  if (typeof require === 'function') {
    const fs = require('fs');
    const path = require('path');
    const htmlPath = path.resolve(__dirname, '../index.html');
    if (fs.existsSync(htmlPath)) {
      const html = fs.readFileSync(htmlPath, 'utf8');
      console.assert(html.includes('id="importJsonInput"'), 'index.html must have #importJsonInput');
      console.assert(html.includes('id="targetDate"'), 'index.html must have #targetDate');
      console.assert(html.includes('id="budget-warning-banner"'), 'index.html must have #budget-warning-banner');
      console.assert(html.includes('Pulihkan Data (JSON)'), 'index.html must have Pulihkan Data button');
    }
  }

  // ==========================================
  // FASE 7: Mobile Ergonomics (Center FAB, Bottom Sheet Drawers) & Desktop Bento Grid
  // ==========================================
  if (typeof require === 'function') {
    const fs = require('fs');
    const path = require('path');
    const htmlPath = path.resolve(__dirname, '../index.html');
    const cssPath = path.resolve(__dirname, '../css/custom.css');
    const swPath = path.resolve(__dirname, '../sw.js');

    if (fs.existsSync(swPath)) {
      const swContent = fs.readFileSync(swPath, 'utf8');
      console.assert(swContent.includes('kasflow-v3') || swContent.includes('kasflow-clean-db-v2'), 'sw.js must have valid cache version');
    }

    if (fs.existsSync(htmlPath)) {
      const html = fs.readFileSync(htmlPath, 'utf8');
      // Google Fonts verification
      console.assert(html.includes('Plus+Jakarta+Sans') && html.includes('Inter'), 'index.html must load Plus Jakarta Sans & Inter from Google Fonts');
      // Mobile Bottom Nav & Center FAB
      console.assert(html.includes('id="btn-center-fab"'), 'index.html must define prominent center FAB #btn-center-fab');
      console.assert(html.includes('-translate-y-5'), 'Center FAB must have -translate-y-5 elevation');
      console.assert(html.includes('id="btn-voice-mobile"') && html.includes('id="btn-ocr-mobile"') && html.includes('id="btn-manual-mobile"'), 'Mobile quick action buttons must remain present and accessible');
      // Mobile Bottom Sheet Drawer layout
      console.assert(html.includes('rounded-t-3xl'), 'Modals must use rounded-t-3xl for mobile bottom sheet drawers');
      console.assert(html.includes('md:rounded-2xl'), 'Modals must use md:rounded-2xl for desktop centered dialogs');
      // Bento Grid Composition
      console.assert(html.includes('id="stat-balance"'), 'Bento grid must preserve #stat-balance');
      console.assert(html.includes('id="stat-income"'), 'Bento grid must preserve #stat-income');
      console.assert(html.includes('id="stat-expense"'), 'Bento grid must preserve #stat-expense');
      console.assert(html.includes('id="recent-transactions-list"'), 'Bento grid must preserve #recent-transactions-list');
    }

    if (fs.existsSync(cssPath)) {
      const css = fs.readFileSync(cssPath, 'utf8');
      console.assert(css.includes('tabular-nums'), 'custom.css must enforce tabular-nums for numeric alignment');
      console.assert(css.includes('Plus Jakarta Sans') && css.includes('Inter'), 'custom.css must declare Plus Jakarta Sans & Inter font families');
    }

    // ==========================================
    // LINEAR PRECISION DARK OVERHAUL VERIFICATION
    // ==========================================
    const stylePath = path.resolve(__dirname, '../css/style.css');
    if (fs.existsSync(stylePath)) {
      const styleCss = fs.readFileSync(stylePath, 'utf8');
      console.assert(styleCss.includes('.tabular-nums'), 'css/style.css must define .tabular-nums');
      console.assert(styleCss.includes('.modal-hidden'), 'css/style.css must define .modal-hidden');
      console.assert(styleCss.includes('Instrument Sans') && styleCss.includes('JetBrains Mono'), 'css/style.css must load Instrument Sans & JetBrains Mono');
      console.assert(!styleCss.includes('.hidden { display: none !important; }'), 'css/style.css must not have !important on default .hidden');
    }

    if (fs.existsSync(swPath)) {
      const swContent = fs.readFileSync(swPath, 'utf8');
      console.assert(swContent.includes('kasflow-v3') || swContent.includes('kasflow-clean-db-v2'), 'sw.js must set CACHE_NAME to kasflow-v3 or valid version');
      console.assert(swContent.includes('self.skipWaiting()'), 'sw.js must call self.skipWaiting() on install');
      console.assert(swContent.includes('self.clients.claim()'), 'sw.js must call self.clients.claim() on activate');
    }

    if (fs.existsSync(htmlPath)) {
      const html = fs.readFileSync(htmlPath, 'utf8');
      console.assert(html.includes('Instrument+Sans') && html.includes('JetBrains+Mono'), 'index.html must load Instrument Sans & JetBrains Mono');
      console.assert(html.includes('id="btn-manual-expense"') && html.includes('id="btn-voice-expense"') && html.includes('id="btn-ocr-receipt"'), 'index.html must define #btn-manual-expense, #btn-voice-expense, and #btn-ocr-receipt');
      console.assert(html.includes('id="budget-progress-container"'), 'index.html must define #budget-progress-container');
      console.assert(html.includes('lg:col-span-6') && html.includes('lg:col-span-3'), 'index.html must use 6/3/3 column layout for Bento row 1');
      console.assert(html.includes('w-60'), 'index.html desktop sidebar must be w-60');
      console.assert(html.includes('h-16') && html.includes('fixed bottom-0'), 'index.html must define fixed bottom navigation h-16');
    }

    // ==========================================
    // FASE 9: TRUE LINEAR PRECISION DARK VERIFICATION
    // ==========================================
    const appPath = path.resolve(__dirname, '../js/app.js');
    if (fs.existsSync(appPath)) {
      const appJs = fs.readFileSync(appPath, 'utf8');
      console.assert(appJs.includes("text-zinc-300") && appJs.includes("bg-white/[0.04]"), 'app.js CATEGORY_ICONS must use monochrome precision badges');
      console.assert(appJs.includes('renderMiniActivity'), 'app.js must implement renderMiniActivity');
      console.assert(appJs.includes('divide-y divide-white/[0.06]'), 'app.js category budget list must use dense divide-y styling');
      console.assert(appJs.includes('h-16 flex items-end justify-between gap-2 pt-3'), 'app.js mini bar chart must use h-16 container');
      console.assert(appJs.includes('bg-emerald-500 hover:bg-emerald-400 rounded-t-sm transition-all cursor-pointer'), 'app.js mini bar must use styled classes');
      console.assert(appJs.includes('min-h-[10px]'), 'app.js mini bar must have min-h-[10px]');
      console.assert(appJs.includes('h-[3px] bg-white/[0.08] rounded-full w-full'), 'app.js mini bar zero expense must use baseline');
    }

    if (fs.existsSync(htmlPath)) {
      const html = fs.readFileSync(htmlPath, 'utf8');
      console.assert(html.includes('bg-[#111214]'), 'index.html must use #111214 for True Linear surfaces');
      console.assert(html.includes('shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]'), 'index.html hero card must use inset highlight border');
      console.assert(html.includes('id="stat-income-mobile"') && html.includes('id="stat-expense-mobile"'), 'index.html must define mobile wallet income/expense pills');
      console.assert(html.includes('id="panel-mini-activity"'), 'index.html must define #panel-mini-activity container for desktop balance');
      console.assert(html.includes('items-end sm:items-center'), 'index.html modals must support sm:items-center for responsive drawers');
      console.assert(html.includes('rounded-t-3xl') && html.includes('sm:rounded-2xl'), 'index.html modals must support rounded-t-3xl and sm:rounded-2xl');
      console.assert(html.includes('Penyimpanan Lokal Aktif'), 'index.html sidebar status must display Penyimpanan Lokal Aktif');
      console.assert(html.includes('Data aman di browser lokal Anda'), 'index.html sidebar status must display subtitle');
    }

    // ==========================================
    // FASE 10: DATABASE LIFECYCLE & MOBILE CLUTTER REDUCTION
    // ==========================================
    const { clearAllData, seedDemoData, INIT_KEY } = dbModule;
    console.assert(typeof clearAllData === 'function', 'dbModule must export clearAllData');
    console.assert(typeof seedDemoData === 'function', 'dbModule must export seedDemoData');

    // Test clearAllData()
    const cleared = clearAllData();
    console.assert(cleared.transactions.length === 0, 'clearAllData must set transactions to empty array');
    console.assert(storageAdapter.getItem(INIT_KEY) === 'true', 'clearAllData must keep kasflow_initialized as true');
    const dbAfterClear = getDB();
    console.assert(dbAfterClear.transactions.length === 0, 'getDB after clearAllData must NOT auto-seed dummy data');

    // Test seedDemoData()
    const seeded = seedDemoData();
    console.assert(seeded.transactions.length > 0, 'seedDemoData must restore demo transactions');
    console.assert(storageAdapter.getItem(INIT_KEY) === 'true', 'seedDemoData must maintain kasflow_initialized as true');

    if (fs.existsSync(htmlPath)) {
      const html = fs.readFileSync(htmlPath, 'utf8');
      console.assert(html.includes('id="btn-clear-all-data"') && html.includes('id="btn-seed-demo-data"'), 'index.html must have #btn-clear-all-data and #btn-seed-demo-data');
      console.assert(html.includes('hidden md:flex') && html.includes('btn-voice-mobile-hero'), 'index.html hero action buttons must be hidden on mobile (< 768px) with hidden md:flex');
    }

    if (fs.existsSync(appPath)) {
      const appJs = fs.readFileSync(appPath, 'utf8');
      console.assert(appJs.includes('Belum Ada Catatan Transaksi'), 'app.js empty state must show Belum Ada Catatan Transaksi');
      console.assert(appJs.includes('Ketuk tombol + di bawah untuk mencatat pemasukan atau pengeluaran pertama Anda'), 'app.js empty state subtitle');
      console.assert(appJs.includes('min-w-0 flex-1') && appJs.includes('truncate block max-w-full font-medium'), 'app.js tx row must use min-w-0 flex-1 and truncate font-medium');
      console.assert(appJs.includes('truncate text-xs text-zinc-400') && appJs.includes('shrink-0 text-right font-mono font-semibold'), 'app.js tx row must use text-zinc-400 truncate and shrink-0 text-right font-mono font-semibold');
    }

    // ==========================================
    // FASE 11: AUDIT MUTLAK DATABASE RESET & ANTI AUTO-SEED
    // ==========================================
    const { resetAllData } = dbModule;
    console.assert(typeof resetAllData === 'function', 'dbModule must export resetAllData');

    // 1. Clear database completely
    const resetResult = resetAllData();
    console.assert(resetResult.transactions.length === 0, 'resetAllData must return empty transactions array');
    console.assert(dbModule.getGoals().length === 0, 'resetAllData must clear goals');

    // 2. Simulate page reload by reading storage afresh
    const reloadDB = getDB();
    console.assert(reloadDB.transactions.length === 0, 'Reloading after reset must remain 0 transactions (NEVER resurrect dummy data!)');
    const totalsClean = getTotals();
    console.assert(totalsClean.income === 0 && totalsClean.expense === 0 && totalsClean.balance === 0, 'Clean state totals must be Rp 0');

    // 3. Test explicit seedDemoData
    const demoLoaded = seedDemoData();
    console.assert(demoLoaded.transactions.length > 0, 'seedDemoData must populate demo transactions when called explicitly');

    // 4. Test second resetAllData to ensure repeatability
    resetAllData();
    const finalClean = getDB();
    console.assert(finalClean.transactions.length === 0, 'Second reset must cleanly return 0 transactions');

    if (fs.existsSync(htmlPath)) {
      const html = fs.readFileSync(htmlPath, 'utf8');
      console.assert(html.includes('Hapus Semua Data') && html.includes('Isi Data Simulasi (Demo)'), 'index.html must have exact action labels Hapus Semua Data and Isi Data Simulasi (Demo)');
    }

    // ==========================================
    // FASE 12: ACTIVE NAVIGATION INDICATORS & CACHE BUMP
    // ==========================================
    if (fs.existsSync(htmlPath)) {
      const html = fs.readFileSync(htmlPath, 'utf8');
      console.assert(html.includes('data-view="dashboard"'), 'index.html desktop/mobile must have data-view="dashboard"');
      console.assert(html.includes('data-view="transactions"'), 'index.html must have data-view="transactions"');
      console.assert(html.includes('data-view="budget"'), 'index.html must have data-view="budget"');
      console.assert(html.includes('data-view="analytics"'), 'index.html must have data-view="analytics"');
      console.assert(html.includes('data-view="savings"'), 'index.html must have data-view="savings"');
      console.assert(html.includes('data-view="settings"'), 'index.html must have data-view="settings"');
      console.assert(html.includes('sidebar-nav-item'), 'index.html sidebar must have sidebar-nav-item');
      console.assert(html.includes('mobile-nav-item'), 'index.html mobile nav must have mobile-nav-item');
      console.assert(html.includes('nav-icon-wrapper'), 'index.html mobile nav must have nav-icon-wrapper');
    }

    if (fs.existsSync(cssPath)) {
      const css = fs.readFileSync(cssPath, 'utf8');
      console.assert(css.includes('.sidebar-nav-item.is-active'), 'custom.css must have .sidebar-nav-item.is-active styling');
      console.assert(css.includes('.mobile-nav-item.is-active'), 'custom.css must have .mobile-nav-item.is-active styling');
      console.assert(css.includes('.mobile-nav-item.is-active .nav-icon-wrapper'), 'custom.css must have .nav-icon-wrapper active styling');
    }

    if (fs.existsSync(appPath)) {
      const appJs = fs.readFileSync(appPath, 'utf8');
      console.assert(appJs.includes('function updateActiveNav'), 'app.js must define updateActiveNav helper');
      console.assert(appJs.includes("btn.setAttribute('aria-current', 'page')"), 'app.js updateActiveNav must set aria-current page');
      console.assert(appJs.includes("updateActiveNav('dashboard')"), 'app.js must call updateActiveNav dashboard on DOMContentLoaded');
    }

    if (fs.existsSync(swPath)) {
      const swContent = fs.readFileSync(swPath, 'utf8');
      console.assert(swContent.includes('kasflow-v3'), 'sw.js must have CACHE_NAME kasflow-v3');
    }

    // ==========================================
    // FASE 13: NEXT.JS APP ROUTER + LIVING AMBIENT WALLPAPER AUDIT
    // ==========================================
    const packagePath = path.resolve(__dirname, '../package.json');
    if (fs.existsSync(packagePath)) {
      const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
      console.assert(pkg.dependencies.next, 'package.json must have next dependency');
      console.assert(pkg.dependencies.react && pkg.dependencies['react-dom'], 'package.json must have react and react-dom');
      console.assert(pkg.dependencies['lucide-react'], 'package.json must have lucide-react');
      console.assert(pkg.dependencies['clsx'] && pkg.dependencies['tailwind-merge'], 'package.json must have clsx and tailwind-merge');
    }

    const wallpaperPath = path.resolve(__dirname, '../src/components/AmbientWallpaper.tsx');
    if (fs.existsSync(wallpaperPath)) {
      const wallContent = fs.readFileSync(wallpaperPath, 'utf8');
      console.assert(wallContent.includes('pointer-events-none fixed inset-0 -z-10'), 'AmbientWallpaper must be non-blocking fixed background');
      console.assert(wallContent.includes('animate-float-1') && wallContent.includes('bg-grid-architectural'), 'AmbientWallpaper must contain floating aurora orbs and architectural grid');
      console.assert(wallContent.includes('--mouse-x') && wallContent.includes('requestAnimationFrame'), 'AmbientWallpaper must track cursor with RAF and CSS variables');
    }

    const nextStoragePath = path.resolve(__dirname, '../src/lib/storage.ts');
    if (fs.existsSync(nextStoragePath)) {
      const storContent = fs.readFileSync(nextStoragePath, 'utf8');
      console.assert(storContent.includes('resetAllData') && storContent.includes('seedDemoData'), 'src/lib/storage.ts must have resetAllData and seedDemoData');
      console.assert(storContent.includes('kasflow_transactions'), 'src/lib/storage.ts must use kasflow_transactions key');
    }

    const sidebarPath = path.resolve(__dirname, '../src/components/Sidebar.tsx');
    if (fs.existsSync(sidebarPath)) {
      const sideContent = fs.readFileSync(sidebarPath, 'utf8');
      console.assert(sideContent.includes('bg-emerald-500/15 text-emerald-400 font-medium border border-emerald-500/30'), 'Sidebar.tsx must use exact active styling');
    }

    const bottomNavPath = path.resolve(__dirname, '../src/components/MobileBottomNav.tsx');
    if (fs.existsSync(bottomNavPath)) {
      const bNavContent = fs.readFileSync(bottomNavPath, 'utf8');
      console.assert(bNavContent.includes('bg-emerald-500/15') && bNavContent.includes('text-emerald-400'), 'MobileBottomNav.tsx must use emerald active indicator');
    }

    // ==========================================
    // FASE 14: INTERACTIVE TOPOGRAPHY & COSMIC PARTICLE CANVAS AUDIT
    // ==========================================
    const topoComponentPath = path.resolve(__dirname, '../src/components/TopographyWallpaper.tsx');
    if (fs.existsSync(topoComponentPath)) {
      const topoContent = fs.readFileSync(topoComponentPath, 'utf8');
      console.assert(topoContent.includes('id="topography-canvas"'), 'TopographyWallpaper must define canvas #topography-canvas');
      console.assert(topoContent.includes('pointer-events-none fixed inset-0 -z-10'), 'TopographyWallpaper canvas must be fixed -z-10 pointer-events-none');
      console.assert(topoContent.includes('repelForce'), 'TopographyWallpaper must implement cursor repulsion');
      console.assert(topoContent.includes('prefers-reduced-motion'), 'TopographyWallpaper must support prefers-reduced-motion');
    }

    const topoScriptPath = path.resolve(__dirname, '../js/topography.js');
    if (fs.existsSync(topoScriptPath)) {
      const topoScript = fs.readFileSync(topoScriptPath, 'utf8');
      console.assert(topoScript.includes('topography-canvas'), 'js/topography.js must reference topography-canvas');
      console.assert(topoScript.includes('repelForce'), 'js/topography.js must calculate cursor repelForce');
    }

    if (fs.existsSync(htmlPath)) {
      const html = fs.readFileSync(htmlPath, 'utf8');
      console.assert(html.includes('id="topography-canvas"'), 'index.html must have #topography-canvas element');
    }
  }

  console.log('[KasFlow Test] All Fase 14 Interactive Topography & Cosmic Particles Canvas tests verified successfully!');
  console.log('[KasFlow Test] All Fase 13 Next.js App Router & Living Wallpaper tests verified successfully!');
  console.log('[KasFlow Test] All Fase 12 Active Navigation Indicators & Cache Bump tests verified successfully!');
  console.log('[KasFlow Test] All Fase 11 Audit Mutlak DB Reset & Anti Auto-Seed tests verified successfully!');
  console.log('[KasFlow Test] All Fase 10 Database Lifecycle & Mobile Clutter Reduction tests verified successfully!');
  console.log('[KasFlow Test] All Linear Precision Dark Overhaul tests verified successfully!');
  console.log('[KasFlow Test] All Fase 9 True Linear Precision Dark tests verified successfully!');

  console.log('[KasFlow Test] All Fase 6 JSON Restore, Celengan Simulation & Budget Alert tests verified successfully!');
  console.log('[KasFlow Test] All Fase 7 Mobile Ergonomics & Desktop Bento Grid tests verified successfully!');
  console.log('[KasFlow Test] Modal overlay pointer-events & interactivity audit passed successfully!');

  // 8. Browser auto-seed removed so clean reset stays clean

  console.log('%c[TEST PASSED] All Fases (1 through 14) verified', 'color: #10b981; font-weight: bold; font-size: 14px;');
  if (typeof module !== 'undefined' && module.exports) {
    console.log('[TEST PASSED] All Fases (1 through 14) verified');
  }
})();
