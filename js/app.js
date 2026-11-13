/**
 * KasFlow Main Application Controller (Fase 1)
 */

// Application State
let currentTab = 'home';
let currentFilter = 'all';
let currentTxType = 'expense'; // 'expense' | 'income'

// Category Icons Mapping
const CATEGORY_ICONS = {
  'Makan': { icon: 'ph-fork-knife', bg: 'bg-amber-100', text: 'text-amber-700' },
  'Belanja Harian': { icon: 'ph-shopping-cart', bg: 'bg-blue-100', text: 'text-blue-700' },
  'Tagihan & Kuota': { icon: 'ph-lightning', bg: 'bg-purple-100', text: 'text-purple-700' },
  'Transportasi': { icon: 'ph-bus', bg: 'bg-emerald-100', text: 'text-emerald-700' },
  'Pendidikan/Anak': { icon: 'ph-graduation-cap', bg: 'bg-indigo-100', text: 'text-indigo-700' },
  'Lainnya': { icon: 'ph-dots-three-circle', bg: 'bg-slate-100', text: 'text-slate-700' },
  'Pemasukan': { icon: 'ph-trend-up', bg: 'bg-emerald-100', text: 'text-emerald-700' },
  'Gaji': { icon: 'ph-money', bg: 'bg-emerald-100', text: 'text-emerald-700' }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  initApp();
  registerServiceWorker();
});

function initApp() {
  setupEventListeners();
  renderAll();
}

/**
 * Register Service Worker for PWA
 */
function registerServiceWorker() {
  const swLabel = document.getElementById('sw-status-label');
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js')
      .then((reg) => {
        console.log('[KasFlow PWA] Service Worker registered with scope:', reg.scope);
        if (swLabel) {
          swLabel.textContent = 'Aktif (Offline Ready)';
          swLabel.className = 'font-semibold text-emerald-600';
        }
      })
      .catch((err) => {
        console.warn('[KasFlow PWA] Service Worker registration failed:', err);
        if (swLabel) {
          swLabel.textContent = 'Tidak aktif (Dev mode)';
          swLabel.className = 'font-semibold text-slate-500';
        }
      });
  } else {
    if (swLabel) {
      swLabel.textContent = 'Browser tidak mendukung';
      swLabel.className = 'font-semibold text-amber-600';
    }
  }
}

/**
 * Setup Event Listeners
 */
function setupEventListeners() {
  // Amount input auto-formatter with thousands separators
  const amountInput = document.getElementById('tx-input-amount');
  if (amountInput) {
    amountInput.addEventListener('input', (e) => {
      const rawVal = e.target.value.replace(/[^\d]/g, '');
      if (!rawVal) {
        e.target.value = '';
        return;
      }
      const num = parseInt(rawVal, 10);
      e.target.value = new Intl.NumberFormat('id-ID').format(num);
    });
  }

  // Monthly limit form
  const monthlyForm = document.getElementById('form-monthly-limit');
  if (monthlyForm) {
    monthlyForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = window.KasFlowDB.parseRupiah(document.getElementById('input-monthly-limit').value);
      if (val >= 0) {
        window.KasFlowDB.updateMonthlyLimit(val);
        renderAll();
        alert('Pagu anggaran total berhasil diperbarui!');
      }
    });
  }

  // Set default date to today
  const dateInput = document.getElementById('tx-input-date');
  if (dateInput) {
    dateInput.value = new Date().toISOString().split('T')[0];
  }
}

/**
 * Tab Navigation Switcher (Home, Transactions, Budgets, Settings)
 */
function switchTab(tabId) {
  currentTab = tabId;

  // Toggle View Panels
  const views = ['home', 'transactions', 'budgets', 'settings'];
  views.forEach(v => {
    const el = document.getElementById(`view-${v}`);
    if (el) {
      if (v === tabId) {
        el.classList.remove('hidden');
      } else {
        el.classList.add('hidden');
      }
    }
  });

  // Update Desktop Nav Active States
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.className = 'nav-btn px-3.5 py-2 rounded-lg text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 flex items-center space-x-1.5 transition';
  });
  const activeDesktopBtn = document.querySelector(`.nav-btn.nav-${tabId}`);
  if (activeDesktopBtn) {
    activeDesktopBtn.className = 'nav-btn px-3.5 py-2 rounded-lg text-sm font-semibold text-brand-700 bg-brand-50 flex items-center space-x-1.5 transition';
  }

  // Update Mobile Nav Active States
  document.querySelectorAll('.mobile-nav-btn').forEach(btn => {
    btn.className = 'mobile-nav-btn flex-1 flex flex-col items-center justify-center text-slate-400 font-medium py-1';
  });
  const activeMobileBtn = document.querySelector(`.mobile-nav-btn.nav-${tabId}`);
  if (activeMobileBtn) {
    activeMobileBtn.className = 'mobile-nav-btn flex-1 flex flex-col items-center justify-center text-brand-600 font-semibold py-1';
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Filter Transactions (All, Expense, Income)
 */
function filterTx(type) {
  currentFilter = type;
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.className = 'filter-btn px-3 py-1.5 rounded-lg text-slate-600 hover:text-slate-900 transition';
  });
  const activeBtn = document.getElementById(`filter-btn-${type}`);
  if (activeBtn) {
    activeBtn.className = 'filter-btn px-3 py-1.5 rounded-lg bg-white text-slate-800 font-semibold shadow-sm transition';
  }
  renderTransactionsList();
}

/**
 * Modal Management: Catat Transaksi
 */
function openTxModal(prefill = {}) {
  const modal = document.getElementById('tx-modal');
  modal.classList.remove('hidden');

  setTxType(prefill.type || 'expense');

  const amountInput = document.getElementById('tx-input-amount');
  const catInput = document.getElementById('tx-input-category');
  const dateInput = document.getElementById('tx-input-date');
  const noteInput = document.getElementById('tx-input-note');
  const voiceBanner = document.getElementById('voice-review-banner');
  const voiceRawText = document.getElementById('voice-raw-transcript');
  const receiptBanner = document.getElementById('receipt-review-banner');
  const receiptSummary = document.getElementById('receipt-raw-summary');
  const modalTitle = document.getElementById('tx-modal-title');

  // Handle Voice Review Banner
  if (prefill.voiceText && voiceBanner && voiceRawText) {
    voiceBanner.classList.remove('hidden');
    voiceRawText.textContent = `"${prefill.voiceText}"`;
    if (modalTitle) modalTitle.textContent = 'Review Transaksi Suara';
  } else {
    if (voiceBanner) voiceBanner.classList.add('hidden');
  }

  // Handle Receipt Review Banner
  if (prefill.receiptText && receiptBanner && receiptSummary) {
    receiptBanner.classList.remove('hidden');
    receiptSummary.textContent = prefill.receiptText;
    if (modalTitle) modalTitle.textContent = 'Review Transaksi Struk OCR';
  } else {
    if (receiptBanner) receiptBanner.classList.add('hidden');
  }

  if (!prefill.voiceText && !prefill.receiptText && modalTitle) {
    modalTitle.textContent = 'Catat Transaksi';
  }

  amountInput.value = prefill.amount ? new Intl.NumberFormat('id-ID').format(prefill.amount) : '';
  if (prefill.category && catInput) {
    catInput.value = prefill.category;
  }
  dateInput.value = prefill.date || new Date().toISOString().split('T')[0];
  noteInput.value = prefill.note || '';

  setTimeout(() => amountInput.focus(), 100);
}

function closeTxModal() {
  const modal = document.getElementById('tx-modal');
  modal.classList.add('hidden');
  const voiceBanner = document.getElementById('voice-review-banner');
  if (voiceBanner) voiceBanner.classList.add('hidden');
  const receiptBanner = document.getElementById('receipt-review-banner');
  if (receiptBanner) receiptBanner.classList.add('hidden');
}

/**
 * Receipt OCR Scanner Handlers
 */
let ocrAbortController = null;

function triggerScanReceipt() {
  const fileInput = document.getElementById('ocr-file-input');
  if (fileInput) {
    fileInput.value = ''; // reset so onchange triggers even for same file
    fileInput.click();
  }
}

async function handleReceiptFileSelected(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  const ocrModal = document.getElementById('ocr-modal');
  const previewImg = document.getElementById('ocr-preview-img');
  const progressBar = document.getElementById('ocr-progress-bar');
  const progressText = document.getElementById('ocr-progress-text');
  const statusText = document.getElementById('ocr-status-text');

  // Preview thumbnail
  if (previewImg) {
    previewImg.src = URL.createObjectURL(file);
  }

  // Show modal
  if (ocrModal) ocrModal.classList.remove('hidden');
  if (progressBar) progressBar.style.width = '10%';
  if (progressText) progressText.textContent = '10%';
  if (statusText) statusText.textContent = 'Mempersiapkan gambar...';

  try {
    const parsed = await window.KasFlowOCR.processReceiptImage(file, (info) => {
      const pct = Math.round((info.progress || 0.1) * 100);
      if (progressBar) progressBar.style.width = `${pct}%`;
      if (progressText) progressText.textContent = `${pct}%`;

      if (statusText) {
        if (info.status === 'preprocessing') statusText.textContent = 'Meningkatkan kontras gambar...';
        else if (info.status === 'recognizing') statusText.textContent = 'Membaca teks struk (Tesseract)...';
        else if (info.status === 'parsing') statusText.textContent = 'Mengekstrak total & toko...';
        else if (info.status === 'completed') statusText.textContent = 'Selesai!';
      }
    });

    // Close loading modal
    cancelReceiptScan();

    // Open review modal
    const summary = `${parsed.merchant} | ${parsed.date || ''} | ${window.KasFlowDB.formatRupiah(parsed.amount)}`;
    openTxModal({
      type: 'expense',
      amount: parsed.amount,
      category: parsed.category,
      date: parsed.date,
      note: parsed.merchant,
      receiptText: summary
    });

    showNotificationToast('Struk berhasil dipindai! Silakan periksa data.', 'success');
  } catch (err) {
    console.error('[KasFlow OCR] Error processing receipt:', err);
    cancelReceiptScan();
    showNotificationToast('Gagal memindai struk: ' + (err.message || 'Terjadi kesalahan.'), 'error');
  }
}

function cancelReceiptScan() {
  const ocrModal = document.getElementById('ocr-modal');
  if (ocrModal) ocrModal.classList.add('hidden');
  const previewImg = document.getElementById('ocr-preview-img');
  if (previewImg && previewImg.src.startsWith('blob:')) {
    URL.revokeObjectURL(previewImg.src);
    previewImg.src = '';
  }
}

/**
 * Toast Notification System
 */
function showNotificationToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) {
    alert(message);
    return;
  }

  const toast = document.createElement('div');
  const bg = type === 'error' ? 'bg-rose-600 text-white' : (type === 'success' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-white');
  const icon = type === 'error' ? 'ph-warning-circle' : (type === 'success' ? 'ph-check-circle' : 'ph-info');

  toast.className = `${bg} px-4 py-2.5 rounded-xl text-xs font-semibold shadow-lg flex items-center space-x-2 pointer-events-auto transform transition-all duration-300 translate-y-2 opacity-0`;
  toast.innerHTML = `<i class="ph-bold ${icon} text-base"></i><span>${escapeHtml(message)}</span>`;

  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.remove('translate-y-2', 'opacity-0');
  }, 10);

  setTimeout(() => {
    toast.classList.add('opacity-0', '-translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// Global Exposure for Cross-Module Access
if (typeof window !== 'undefined') {
  window.openTxModal = openTxModal;
  window.closeTxModal = closeTxModal;
  window.showNotificationToast = showNotificationToast;
  window.switchTab = switchTab;
  window.filterTx = filterTx;
  window.setTxType = setTxType;
  window.handleSaveTx = handleSaveTx;
  window.handleDeleteTx = handleDeleteTx;
  window.handleResetData = handleResetData;
  window.triggerScanReceipt = triggerScanReceipt;
  window.handleReceiptFileSelected = handleReceiptFileSelected;
  window.cancelReceiptScan = cancelReceiptScan;
}

/**
 * Switch transaction type inside modal
 */
function setTxType(type) {
  currentTxType = type;
  const btnExpense = document.getElementById('btn-type-expense');
  const btnIncome = document.getElementById('btn-type-income');
  const catGroup = document.getElementById('tx-category-group');

  if (type === 'expense') {
    btnExpense.className = 'py-2 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 bg-rose-500 text-white shadow-sm';
    btnIncome.className = 'py-2 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 text-slate-600 hover:text-slate-900';
    catGroup.classList.remove('hidden');
  } else {
    btnExpense.className = 'py-2 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 text-slate-600 hover:text-slate-900';
    btnIncome.className = 'py-2 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 bg-emerald-600 text-white shadow-sm';
    catGroup.classList.add('hidden');
  }
}

/**
 * Handle Save Transaction
 */
function handleSaveTx(event) {
  event.preventDefault();
  const rawAmount = document.getElementById('tx-input-amount').value;
  const amount = window.KasFlowDB.parseRupiah(rawAmount);

  if (amount <= 0) {
    alert('Mohon masukkan nominal yang valid (lebih dari 0).');
    return;
  }

  const category = currentTxType === 'income' 
    ? 'Pemasukan' 
    : document.getElementById('tx-input-category').value;
  const date = document.getElementById('tx-input-date').value || new Date().toISOString().split('T')[0];
  const note = document.getElementById('tx-input-note').value.trim();

  try {
    window.KasFlowDB.addTx({
      type: currentTxType,
      amount,
      category,
      date,
      note
    });

    closeTxModal();
    renderAll();
  } catch (err) {
    alert('Gagal menyimpan transaksi: ' + err.message);
  }
}

/**
 * Delete Transaction with Confirmation
 */
function handleDeleteTx(id) {
  if (confirm('Apakah Anda yakin ingin menghapus transaksi ini?')) {
    window.KasFlowDB.deleteTx(id);
    renderAll();
  }
}

/**
 * Category Budget Editor Handler
 */
function handleUpdateCategoryBudget(cat, inputEl) {
  const val = window.KasFlowDB.parseRupiah(inputEl.value);
  window.KasFlowDB.updateBudget(cat, val);
  renderAll();
}

/**
 * Reset Data to Default
 */
function handleResetData() {
  if (confirm('PERINGATAN: Semua data transaksi akan direset ke setelan awal. Lanjutkan?')) {
    window.KasFlowDB.saveDB(window.KasFlowDB.DEFAULT_DB);
    renderAll();
    alert('Database berhasil direset.');
  }
}

/**
 * Render All Reactive Elements
 */
function renderAll() {
  renderSummaryStats();
  renderRecentTransactions();
  renderTransactionsList();
  renderBudgetIndicators();
  renderBudgetEditor();
}

/**
 * Render Top Summary Stats
 */
function renderSummaryStats() {
  const now = new Date();
  const monthStr = now.toISOString().slice(0, 7); // 'YYYY-MM'
  const monthName = now.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  
  const monthLabel = document.getElementById('current-month-label');
  if (monthLabel) monthLabel.textContent = monthName;

  const totals = window.KasFlowDB.getTotals(monthStr);
  const spending = window.KasFlowDB.getCategorySpending(monthStr);

  const statBalance = document.getElementById('stat-balance');
  const statIncome = document.getElementById('stat-income');
  const statExpense = document.getElementById('stat-expense');
  const statBudgetUsage = document.getElementById('stat-budget-usage');

  if (statBalance) statBalance.textContent = window.KasFlowDB.formatRupiah(totals.balance);
  if (statIncome) statIncome.textContent = window.KasFlowDB.formatRupiah(totals.income);
  if (statExpense) statExpense.textContent = window.KasFlowDB.formatRupiah(totals.expense);
  if (statBudgetUsage) {
    statBudgetUsage.textContent = `${spending.overallPercentage}% dari total pagu bulanan`;
  }

  // Input monthly limit on budget panel
  const monthlyInput = document.getElementById('input-monthly-limit');
  if (monthlyInput && !monthlyInput.matches(':focus')) {
    monthlyInput.value = new Intl.NumberFormat('id-ID').format(spending.monthlyLimit);
  }
}

/**
 * Render Recent Transactions on Dashboard
 */
function renderRecentTransactions() {
  const container = document.getElementById('recent-transactions-list');
  if (!container) return;

  const db = window.KasFlowDB.getDB();
  const txs = db.transactions.slice(0, 5); // top 5

  if (txs.length === 0) {
    container.innerHTML = `
      <div class="py-8 text-center text-slate-400">
        <i class="ph-bold ph-receipt text-3xl mb-2 inline-block"></i>
        <p class="text-sm">Belum ada transaksi.</p>
        <button onclick="openTxModal()" class="mt-2 text-xs font-semibold text-brand-600 hover:underline">Tambah Sekarang</button>
      </div>
    `;
    return;
  }

  container.innerHTML = txs.map(tx => renderTxRow(tx)).join('');
}

/**
 * Render Full Transactions List with Filters
 */
function renderTransactionsList() {
  const container = document.getElementById('all-transactions-list');
  if (!container) return;

  const db = window.KasFlowDB.getDB();
  let txs = db.transactions;

  if (currentFilter !== 'all') {
    txs = txs.filter(t => t.type === currentFilter);
  }

  if (txs.length === 0) {
    container.innerHTML = `
      <div class="py-12 text-center text-slate-400">
        <i class="ph-bold ph-receipt text-4xl mb-2 inline-block"></i>
        <p class="text-sm">Tidak ada transaksi ditemukan.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = txs.map(tx => renderTxRow(tx)).join('');
}

/**
 * Helper to render single transaction row
 */
function renderTxRow(tx) {
  const isIncome = tx.type === 'income';
  const meta = CATEGORY_ICONS[tx.category] || CATEGORY_ICONS['Lainnya'];
  const formattedAmount = window.KasFlowDB.formatRupiah(tx.amount);
  const sign = isIncome ? '+' : '-';
  const amountColor = isIncome ? 'text-emerald-600' : 'text-slate-800';

  return `
    <div class="py-3 flex items-center justify-between group hover:bg-slate-50/80 rounded-xl px-2 -mx-2 transition">
      <div class="flex items-center space-x-3 min-w-0">
        <div class="w-10 h-10 rounded-xl ${meta.bg} ${meta.text} flex items-center justify-center shrink-0">
          <i class="ph-bold ${meta.icon} text-lg"></i>
        </div>
        <div class="min-w-0">
          <div class="text-sm font-semibold text-slate-800 truncate">${escapeHtml(tx.note || tx.category)}</div>
          <div class="flex items-center space-x-2 text-xs text-slate-400">
            <span>${escapeHtml(tx.category)}</span>
            <span>•</span>
            <span>${tx.date || '-'}</span>
          </div>
        </div>
      </div>
      <div class="flex items-center space-x-3 shrink-0 ml-3">
        <div class="text-right">
          <div class="text-sm font-bold ${amountColor}">${sign} ${formattedAmount}</div>
          <div class="text-[10px] uppercase font-bold text-slate-400">${tx.type}</div>
        </div>
        <button onclick="handleDeleteTx('${tx.id}')" class="p-1.5 text-slate-300 hover:text-rose-500 rounded-lg hover:bg-rose-50 transition" title="Hapus">
          <i class="ph-bold ph-trash text-base"></i>
        </button>
      </div>
    </div>
  `;
}

/**
 * Render Budget Indicators with 3-tier colors (<75% green, 75-90% warning, >90% danger)
 */
function renderBudgetIndicators() {
  const now = new Date();
  const monthStr = now.toISOString().slice(0, 7);
  const spending = window.KasFlowDB.getCategorySpending(monthStr);

  // Overall Bar
  const overallBar = document.getElementById('overall-progress-bar');
  const overallBadge = document.getElementById('overall-percentage-badge');
  const overallSpent = document.getElementById('overall-spent-text');
  const overallLimit = document.getElementById('overall-limit-text');

  if (overallBar && overallBadge && overallSpent && overallLimit) {
    const pct = Math.min(100, spending.overallPercentage);
    overallBar.style.width = `${pct}%`;
    overallBadge.textContent = `${spending.overallPercentage}%`;
    overallSpent.textContent = `${window.KasFlowDB.formatRupiah(spending.totalExpense)} terpakai`;
    overallLimit.textContent = `Pagu: ${window.KasFlowDB.formatRupiah(spending.monthlyLimit)}`;

    // Set Overall bar color
    overallBar.className = 'h-3 rounded-full transition-all duration-500';
    if (spending.overallPercentage > 90) {
      overallBar.classList.add('bg-rose-500');
      overallBadge.className = 'font-bold text-rose-600 animate-budget-alert';
    } else if (spending.overallPercentage >= 75) {
      overallBar.classList.add('bg-amber-500');
      overallBadge.className = 'font-bold text-amber-600';
    } else {
      overallBar.classList.add('bg-brand-500');
      overallBadge.className = 'font-bold text-slate-800';
    }
  }

  // Category List
  const catContainer = document.getElementById('category-budget-list');
  if (!catContainer) return;

  const catKeys = Object.keys(spending.categories);
  catContainer.innerHTML = catKeys.map(cat => {
    const item = spending.categories[cat];
    const pct = Math.min(100, item.percentage);
    
    // Status badges
    let badgeHtml = '';
    if (item.status === 'danger') {
      badgeHtml = `<span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold animate-budget-alert">Peringatan >90%</span>`;
    } else if (item.status === 'warning') {
      badgeHtml = `<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[10px] font-bold">Waspada 75-90%</span>`;
    }

    return `
      <div class="p-3 rounded-xl border border-slate-100 hover:border-slate-200 transition bg-white">
        <div class="flex items-center justify-between text-xs mb-1.5">
          <div class="flex items-center space-x-1.5">
            <span class="font-semibold text-slate-800">${escapeHtml(cat)}</span>
            ${badgeHtml}
          </div>
          <span class="font-bold ${item.textClass}">${item.percentage}%</span>
        </div>
        <div class="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
          <div class="${item.colorClass} h-2 rounded-full transition-all duration-500" style="width: ${pct}%"></div>
        </div>
        <div class="flex justify-between items-center text-[11px] text-slate-500 mt-1.5">
          <span>${window.KasFlowDB.formatRupiah(item.spent)}</span>
          <span>Batas: ${window.KasFlowDB.formatRupiah(item.limit)}</span>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Render Budget Editor Table
 */
function renderBudgetEditor() {
  const container = document.getElementById('budget-editor-list');
  if (!container) return;

  const db = window.KasFlowDB.getDB();
  const categories = db.budgets.categories;

  container.innerHTML = Object.keys(categories).map(cat => {
    const limit = categories[cat];
    const formatted = new Intl.NumberFormat('id-ID').format(limit);

    return `
      <div class="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 font-bold text-xs">
            ${cat.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div class="text-sm font-semibold text-slate-800">${escapeHtml(cat)}</div>
            <div class="text-xs text-slate-500">Batas saat ini: ${window.KasFlowDB.formatRupiah(limit)}</div>
          </div>
        </div>
        <div class="flex items-center space-x-2">
          <div class="relative">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">Rp</span>
            <input type="text" 
                   value="${formatted}" 
                   id="input-budget-${encodeURIComponent(cat)}"
                   class="pl-8 pr-3 py-1.5 bg-white border border-slate-300 rounded-lg text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 w-36"
                   oninput="formatInputRupiah(this)"
                   onchange="handleUpdateCategoryBudget('${escapeHtml(cat)}', this)">
          </div>
          <button type="button" 
                  onclick="handleUpdateCategoryBudget('${escapeHtml(cat)}', document.getElementById('input-budget-${encodeURIComponent(cat)}'))"
                  class="px-3 py-1.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold rounded-lg transition">
            Perbarui
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function formatInputRupiah(input) {
  const raw = input.value.replace(/[^\d]/g, '');
  if (!raw) {
    input.value = '0';
    return;
  }
  input.value = new Intl.NumberFormat('id-ID').format(parseInt(raw, 10));
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
