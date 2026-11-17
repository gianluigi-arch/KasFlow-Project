/**
 * KasFlow Main Application Controller (Fase 1-4)
 */

// Application State
let currentTab = 'home';
let currentFilter = 'all';
let currentTxType = 'expense'; // 'expense' | 'income'

// Category Icons Mapping (True Linear Precision Monochrome)
const CATEGORY_ICONS = {
  'Makan': { icon: 'ph-fork-knife', bg: 'bg-white/[0.04] border border-white/[0.08]', text: 'text-zinc-300' },
  'Belanja Harian': { icon: 'ph-shopping-cart', bg: 'bg-white/[0.04] border border-white/[0.08]', text: 'text-zinc-300' },
  'Tagihan & Kuota': { icon: 'ph-lightning', bg: 'bg-white/[0.04] border border-white/[0.08]', text: 'text-zinc-300' },
  'Transportasi': { icon: 'ph-bus', bg: 'bg-white/[0.04] border border-white/[0.08]', text: 'text-zinc-300' },
  'Pendidikan/Anak': { icon: 'ph-graduation-cap', bg: 'bg-white/[0.04] border border-white/[0.08]', text: 'text-zinc-300' },
  'Hiburan': { icon: 'ph-film-strip', bg: 'bg-white/[0.04] border border-white/[0.08]', text: 'text-zinc-300' },
  'Lainnya': { icon: 'ph-dots-three-circle', bg: 'bg-white/[0.04] border border-white/[0.08]', text: 'text-zinc-300' },
  'Pemasukan': { icon: 'ph-trend-up', bg: 'bg-white/[0.04] border border-white/[0.08]', text: 'text-zinc-300' },
  'Gaji': { icon: 'ph-money', bg: 'bg-white/[0.04] border border-white/[0.08]', text: 'text-zinc-300' }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initApp();
  registerServiceWorker();
  updateActiveNav('dashboard');
});

function initTheme() {
  const savedTheme = localStorage.getItem('kasflow_theme');
  if (savedTheme === 'light') {
    document.documentElement.classList.remove('dark');
  } else {
    document.documentElement.classList.add('dark');
  }
}

function toggleDarkMode() {
  const isDark = document.documentElement.classList.toggle('dark');
  localStorage.setItem('kasflow_theme', isDark ? 'dark' : 'light');

  // Re-render charts to adjust text & grid theme
  if (typeof window.KasFlowAnalytics !== 'undefined') {
    window.KasFlowAnalytics.renderAnalytics();
  }
}

function initApp() {
  // Alias query compatibility for #transaction-modal, #modalVoice, etc.
  if (typeof document !== 'undefined') {
    const origGetElementById = document.getElementById.bind(document);
    document.getElementById = function (id) {
      if (id === 'transaction-modal' || id === 'modal-manual' || id === 'modalTransaction') return origGetElementById('tx-modal') || origGetElementById('modalTransaction');
      if (id === 'voice-modal' || id === 'modal-voice' || id === 'modalVoice') return origGetElementById('voice-overlay') || origGetElementById('modalVoice');
      if (id === 'modal-ocr' || id === 'modalOCR') return origGetElementById('ocr-modal') || origGetElementById('modalOCR');
      if (id === 'modal-budget' || id === 'modalBudgetSettings') return origGetElementById('budget-modal') || origGetElementById('modalBudgetSettings');
      if (id === 'modalTargetPiggy') return origGetElementById('goal-modal') || origGetElementById('modalTargetPiggy');
      if (id === 'modalExport') return origGetElementById('modalExport') || origGetElementById('export-modal');
      if (id === 'targetDate' || id === 'goal-deadline-input') return origGetElementById('targetDate') || origGetElementById('goal-deadline-input');
      if (id === 'importJsonInput' || id === 'import-json-input') return origGetElementById('importJsonInput') || origGetElementById('import-json-input');
      if (id === 'wallpaper-layer') return origGetElementById('wallpaper-layer') || origGetElementById('ambient-wallpaper');
      if (id === 'cursor-spotlight') return origGetElementById('cursor-spotlight') || origGetElementById('interactive-spotlight');
      return origGetElementById(id);
    };
  }

  // Ensure all modals are closed initially & default view is dashboard
  closeAllModals();
  switchTab('home');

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
          swLabel.className = 'font-semibold text-emerald-600 dark:text-emerald-400';
        }
      })
      .catch((err) => {
        console.warn('[KasFlow PWA] Service Worker registration failed:', err);
        if (swLabel) {
          swLabel.textContent = 'Tidak aktif (Dev mode)';
          swLabel.className = 'font-semibold text-zinc-500';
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
  // Document-wide Event Delegation
  document.addEventListener('click', (e) => {
    // 1. Navigation clicks: [data-view]
    const viewBtn = e.target.closest('[data-view]');
    if (viewBtn) {
      const targetView = viewBtn.getAttribute('data-view');
      if (targetView && typeof switchTab === 'function') {
        switchTab(targetView);
      }
      return;
    }

    // 2. Open Modal triggers: #btn-voice, #btn-ocr, #btn-manual, or trigger attributes
    const voiceBtn = e.target.closest('#btn-voice, #btn-voice-mobile, #btn-voice-expense, [data-open-modal="modal-voice"], [data-open-modal="voice-overlay"]');
    if (voiceBtn) {
      e.preventDefault();
      if (window.KasFlowVoice && typeof window.KasFlowVoice.startListening === 'function') {
        window.KasFlowVoice.startListening();
      } else {
        openModal('voice-overlay');
      }
      return;
    }

    const ocrBtn = e.target.closest('#btn-ocr, #btn-ocr-mobile, #btn-ocr-receipt, [data-open-modal="modal-ocr"], [data-open-modal="ocr-modal"]');
    if (ocrBtn) {
      e.preventDefault();
      if (typeof triggerScanReceipt === 'function') {
        triggerScanReceipt();
      } else {
        openModal('ocr-modal');
      }
      return;
    }

    const manualBtn = e.target.closest('#btn-manual, #btn-manual-mobile, #btn-manual-expense, [data-open-modal="modal-manual"], [data-open-modal="tx-modal"]');
    if (manualBtn) {
      e.preventDefault();
      if (typeof openTxModal === 'function') {
        openTxModal();
      } else {
        openModal('tx-modal');
      }
      return;
    }

    const genericOpen = e.target.closest('[data-open-modal]');
    if (genericOpen) {
      e.preventDefault();
      const targetModal = genericOpen.getAttribute('data-open-modal');
      openModal(targetModal);
      return;
    }

    // 3. Close Modal triggers: [data-close-modal]
    const closeBtn = e.target.closest('[data-close-modal]');
    if (closeBtn) {
      e.preventDefault();
      const specificModal = closeBtn.getAttribute('data-close-modal');
      if (specificModal) {
        closeModal(specificModal);
      } else {
        const parentModal = closeBtn.closest('.fixed.inset-0.z-50, [id$="-modal"], [id$="-overlay"], [id^="modal-"]');
        if (parentModal) {
          closeModal(parentModal.id);
        } else {
          closeAllModals();
        }
      }
      return;
    }

    // 4. Click outside / backdrop: if e.target is modal wrapper (.fixed.inset-0.z-50)
    if (e.target && e.target.classList && e.target.classList.contains('fixed') && e.target.classList.contains('inset-0') && e.target.classList.contains('z-50')) {
      closeModal(e.target.id || e.target);
      return;
    }
  });

  // Amount input auto-formatter with thousands separators
  const amountInput = document.getElementById('tx-input-amount');
  if (amountInput) {
    amountInput.addEventListener('input', (e) => {
      formatInputRupiah(e.target);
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
        showNotificationToast('Pagu anggaran total berhasil diperbarui!', 'success');
      }
    });
  }

  // Set default date to today
  const dateInput = document.getElementById('tx-input-date');
  if (dateInput) {
    dateInput.value = new Date().toISOString().split('T')[0];
  }

  // Interactive Spotlight Glow
  const spotlight = document.getElementById('interactive-spotlight');
  if (spotlight) {
    let rafId = null;
    const moveGlow = (x, y) => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        spotlight.style.opacity = '1';
        spotlight.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });
    };
    window.addEventListener('mousemove', (e) => moveGlow(e.clientX, e.clientY), { passive: true });
    window.addEventListener('touchmove', (e) => {
      if (e.touches && e.touches[0]) {
        moveGlow(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
  }

  // Global Escape key listener to close any active modal
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || e.key === 'Esc') {
      closeAllModals();
    }
  });

  // Window drag & drop image handler for Receipt OCR
  window.addEventListener('dragover', (e) => {
    e.preventDefault();
  });
  window.addEventListener('drop', (e) => {
    e.preventDefault();
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type && file.type.startsWith('image/')) {
        handleReceiptFileSelected({ target: { files: [file] } });
      }
    }
  });
}

/**
 * Helper to update active navigation state
 * Applies .is-active and aria-current="page" to active buttons on desktop sidebar and mobile bottom bar
 */
function updateActiveNav(activeViewId) {
  // Normalize alias (dashboard <-> home, budget <-> budgets, savings <-> goals)
  const normalized = (activeViewId === 'home' || activeViewId === 'dashboard') ? ['home', 'dashboard']
    : (activeViewId === 'budgets' || activeViewId === 'budget') ? ['budgets', 'budget']
    : (activeViewId === 'goals' || activeViewId === 'savings') ? ['goals', 'savings']
    : [activeViewId];

  const navButtons = document.querySelectorAll('[data-view]');
  navButtons.forEach(btn => {
    const view = btn.getAttribute('data-view');
    const isTarget = normalized.includes(view);
    btn.classList.toggle('is-active', isTarget);
    if (isTarget) {
      btn.setAttribute('aria-current', 'page');
    } else {
      btn.removeAttribute('aria-current');
    }
  });
}

/**
 * Tab Navigation Switcher
 */
function switchTab(tabId) {
  const panelId = (tabId === 'dashboard') ? 'home'
    : (tabId === 'budget') ? 'budgets'
    : (tabId === 'savings') ? 'goals'
    : tabId;

  currentTab = panelId;

  // Toggle View Panels
  const views = ['home', 'transactions', 'budgets', 'analytics', 'goals', 'settings'];
  views.forEach(v => {
    const el = document.getElementById(`view-${v}`);
    if (el) {
      if (v === panelId) {
        el.classList.remove('hidden');
      } else {
        el.classList.add('hidden');
      }
    }
  });

  // Update Navigation Active Highlights
  updateActiveNav(tabId);

  // Specific triggers
  if (panelId === 'analytics' && typeof window.KasFlowAnalytics !== 'undefined') {
    window.KasFlowAnalytics.renderAnalytics();
  }
  if (panelId === 'goals') {
    renderGoals();
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

const switchView = switchTab;

/**
 * Modal Visibility & Pointer Event Helpers
 */
function resolveModal(modalId) {
  if (!modalId) return null;
  if (typeof modalId !== 'string') return modalId;
  let el = document.getElementById(modalId);
  if (!el) {
    const map = {
      'modal-voice': 'voice-overlay',
      'voice-modal': 'voice-overlay',
      'modalVoice': 'voice-overlay',
      'modal-ocr': 'ocr-modal',
      'modalOCR': 'ocr-modal',
      'modal-manual': 'tx-modal',
      'modal-expense': 'tx-modal',
      'transaction-modal': 'tx-modal',
      'modalTransaction': 'tx-modal',
      'modal-budget': 'budget-modal',
      'budget-modal': 'budget-modal',
      'modalBudgetSettings': 'budget-modal',
      'modalTargetPiggy': 'goal-modal',
      'modal-savings': 'goal-modal',
      'goal-modal': 'goal-modal',
      'deposit-modal': 'deposit-modal',
      'modalExport': 'modalExport',
      'export-modal': 'modalExport'
    };
    if (map[modalId]) {
      el = document.getElementById(map[modalId]);
    }
  }
  if (el && el.classList && el.classList.contains('contents')) {
    return el.closest('.fixed.inset-0.z-50') || el.parentElement || el;
  }
  return el;
}

function openModal(modalId) {
  const el = resolveModal(modalId);
  if (!el) return;
  el.classList.remove('modal-hidden');
  el.classList.remove('hidden');
  if (typeof document !== 'undefined' && document.body) {
    document.body.classList.add('overflow-hidden');
  }
}

function closeModal(modalId) {
  const el = resolveModal(modalId);
  if (!el) return;
  el.classList.add('modal-hidden');
  el.classList.add('hidden');
  if (typeof document !== 'undefined' && document.body) {
    if (!document.querySelector('.fixed.inset-0.z-50:not(.modal-hidden):not(.hidden)')) {
      document.body.classList.remove('overflow-hidden');
    }
  }
}

function showModal(modal) {
  openModal(modal);
}

function hideModal(modal) {
  closeModal(modal);
}

function closeAllModals() {
  if (typeof document !== 'undefined') {
    document.querySelectorAll('.fixed.inset-0.z-50, [id$="-modal"], [id$="-overlay"], [id^="modal-"], [id^="modal"]').forEach(m => {
      m.classList.add('modal-hidden');
      m.classList.add('hidden');
    });
    if (document.body) {
      document.body.classList.remove('overflow-hidden');
    }
  }
  if (typeof cancelReceiptScan === 'function') {
    const previewImg = document.getElementById('ocr-preview-img');
    if (previewImg && previewImg.src && previewImg.src.startsWith('blob:')) {
      URL.revokeObjectURL(previewImg.src);
      previewImg.src = '';
    }
  }
  if (typeof window !== 'undefined' && window.KasFlowVoice && typeof window.KasFlowVoice.stopListening === 'function') {
    window.KasFlowVoice.stopListening();
  }
}

/**
 * Toggle Mobile Quick Actions FAB Sheet
 */
function toggleMobileQuickActions(show) {
  const el = document.getElementById('mobile-quick-actions');
  if (!el) return;
  if (typeof show === 'boolean') {
    if (show) el.classList.remove('hidden');
    else el.classList.add('hidden');
  } else {
    el.classList.toggle('hidden');
  }
}
if (typeof window !== 'undefined') {
  window.toggleMobileQuickActions = toggleMobileQuickActions;
}

/**
 * Filter Transactions (All, Expense, Income)
 */
function filterTx(type) {
  currentFilter = type;
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.className = 'filter-btn px-3 py-1.5 rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition';
  });
  const activeBtn = document.getElementById(`filter-btn-${type}`);
  if (activeBtn) {
    activeBtn.className = 'filter-btn px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white font-semibold shadow-xs transition';
  }
  renderTransactionsList();
}

/**
 * Modal Management: Catat Transaksi
 */
function openTxModal(prefill = {}) {
  const modal = document.getElementById('tx-modal');
  showModal(modal);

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

  if (prefill.voiceText && voiceBanner && voiceRawText) {
    voiceBanner.classList.remove('hidden');
    voiceRawText.textContent = `"${prefill.voiceText}"`;
    if (modalTitle) modalTitle.textContent = 'Review Transaksi Suara';
  } else {
    if (voiceBanner) voiceBanner.classList.add('hidden');
  }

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
  hideModal(modal);
  const voiceBanner = document.getElementById('voice-review-banner');
  if (voiceBanner) voiceBanner.classList.add('hidden');
  const receiptBanner = document.getElementById('receipt-review-banner');
  if (receiptBanner) receiptBanner.classList.add('hidden');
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
    btnIncome.className = 'py-2 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white';
    catGroup.classList.remove('hidden');
  } else {
    btnExpense.className = 'py-2 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white';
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
    showNotificationToast('Mohon masukkan nominal yang valid (lebih dari 0).', 'error');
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
    showNotificationToast('Transaksi berhasil disimpan!', 'success');
  } catch (err) {
    showNotificationToast('Gagal menyimpan transaksi: ' + err.message, 'error');
  }
}

/**
 * Delete Transaction with Confirmation
 */
function handleDeleteTx(id) {
  if (confirm('Apakah Anda yakin ingin menghapus transaksi ini?')) {
    window.KasFlowDB.deleteTx(id);
    renderAll();
    showNotificationToast('Transaksi berhasil dihapus.', 'info');
  }
}

/**
 * Category Budget Editor Handler
 */
function handleUpdateCategoryBudget(cat, inputEl) {
  const val = window.KasFlowDB.parseRupiah(inputEl.value);
  window.KasFlowDB.updateBudget(cat, val);
  renderAll();
  showNotificationToast(`Pagu ${cat} diperbarui: ${window.KasFlowDB.formatRupiah(val)}`, 'success');
}

/**
 * Receipt OCR Scanner Handlers
 */
function triggerScanReceipt() {
  const fileInput = document.getElementById('ocr-file-input');
  if (fileInput) {
    fileInput.value = '';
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

  if (previewImg) previewImg.src = URL.createObjectURL(file);
  showModal(ocrModal);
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

    cancelReceiptScan();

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
  hideModal(ocrModal);
  const previewImg = document.getElementById('ocr-preview-img');
  if (previewImg && previewImg.src.startsWith('blob:')) {
    URL.revokeObjectURL(previewImg.src);
    previewImg.src = '';
  }
}

/**
 * Celengan Target (Savings Goals) Modals & Handlers
 */
function openGoalModal() {
  const modal = document.getElementById('goal-modal');
  if (!modal) return;
  showModal(modal);
  document.getElementById('goal-name-input').value = '';
  document.getElementById('goal-target-input').value = '';
  document.getElementById('goal-current-input').value = '';
  const dateInput = document.getElementById('targetDate') || document.getElementById('goal-deadline-input');
  if (dateInput) {
    dateInput.value = new Date(Date.now() + 60 * 86400000).toISOString().split('T')[0];
  }
}

function closeGoalModal() {
  const modal = document.getElementById('goal-modal');
  hideModal(modal);
}

function handleSaveGoal(event) {
  event.preventDefault();
  const name = document.getElementById('goal-name-input').value.trim();
  const target = window.KasFlowDB.parseRupiah(document.getElementById('goal-target-input').value);
  const current = window.KasFlowDB.parseRupiah(document.getElementById('goal-current-input').value);
  const dateEl = document.getElementById('targetDate') || document.getElementById('goal-deadline-input');
  const targetDate = dateEl ? dateEl.value : '';

  if (!name || target <= 0) {
    showNotificationToast('Nama dan target nominal celengan wajib diisi!', 'error');
    return;
  }

  window.KasFlowDB.saveGoal({
    name,
    targetAmount: target,
    currentAmount: current,
    targetDate,
    deadline: targetDate
  });

  closeGoalModal();
  renderGoals();
  showNotificationToast('Target celengan berhasil disimpan!', 'success');
}

function openDepositModal(id, name) {
  const modal = document.getElementById('deposit-modal');
  if (!modal) return;
  showModal(modal);
  document.getElementById('deposit-goal-id').value = id;
  document.getElementById('deposit-goal-name').textContent = name;
  const inputAmt = document.getElementById('deposit-amount-input');
  inputAmt.value = '';
  setTimeout(() => inputAmt.focus(), 100);
}

function closeDepositModal() {
  const modal = document.getElementById('deposit-modal');
  hideModal(modal);
}

function handleSaveDeposit(event) {
  event.preventDefault();
  const id = document.getElementById('deposit-goal-id').value;
  const amt = window.KasFlowDB.parseRupiah(document.getElementById('deposit-amount-input').value);

  if (amt <= 0) {
    showNotificationToast('Nominal setoran harus lebih dari 0.', 'error');
    return;
  }

  try {
    const updated = window.KasFlowDB.depositGoal(id, amt);
    closeDepositModal();
    renderGoals();
    showNotificationToast(`Berhasil setor ${window.KasFlowDB.formatRupiah(amt)} ke ${updated.name}!`, 'success');
  } catch (err) {
    showNotificationToast('Gagal setor tabungan: ' + err.message, 'error');
  }
}

function handleDeleteGoal(id) {
  if (confirm('Apakah Anda yakin ingin menghapus target celengan ini?')) {
    window.KasFlowDB.deleteGoal(id);
    renderGoals();
    showNotificationToast('Target celengan dihapus.', 'info');
  }
}

/**
 * Render Goals List Cards (with Daily Savings Simulation & Days Left Chip)
 */
function renderGoals() {
  const container = document.getElementById('goals-list-container');
  if (!container) return;

  const goals = window.KasFlowDB.getGoals();
  if (goals.length === 0) {
    container.innerHTML = `
      <div class="col-span-full py-12 text-center text-zinc-400 dark:text-zinc-500">
        <i class="ph-bold ph-piggy-bank text-4xl mb-2 inline-block"></i>
        <p class="text-sm">Belum ada target celengan.</p>
        <button onclick="openGoalModal()" class="mt-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline">
          Buat Target Pertama
        </button>
      </div>
    `;
    return;
  }

  container.innerHTML = goals.map(g => {
    const isCompleted = (g.currentAmount || 0) >= (g.targetAmount || 0);
    const targetDateVal = g.targetDate || g.deadline;
    const targetDate = targetDateVal ? new Date(targetDateVal) : null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let daysLeft = 0;
    let dailyNeed = 0;
    const remaining = Math.max(0, (g.targetAmount || 0) - (g.currentAmount || 0));

    if (targetDate && targetDate > today) {
      daysLeft = Math.ceil((targetDate - today) / (1000 * 60 * 60 * 24));
      dailyNeed = (daysLeft > 0 && remaining > 0) ? Math.ceil(remaining / daysLeft) : 0;
    } else if (targetDate) {
      daysLeft = 0;
      dailyNeed = remaining;
    }

    const progressPercent = g.targetAmount > 0 
      ? Math.min(100, Math.round(((g.currentAmount || 0) / g.targetAmount) * 100)) 
      : 0;

    return `
      <div class="p-5 bg-white dark:bg-[#121215] rounded-2xl border border-zinc-200/80 dark:border-zinc-800 shadow-xs flex flex-col justify-between transition-all duration-300 hover:border-emerald-500/30 hover:bg-zinc-900/90">
        <div>
          <div class="flex items-start justify-between">
            <div>
              <h3 class="text-base font-bold text-zinc-900 dark:text-white">${escapeHtml(g.name)}</h3>
              <div class="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Tenggat: <span class="font-medium text-zinc-700 dark:text-zinc-300">${targetDateVal || '-'}</span>
              </div>
            </div>
            <button onclick="handleDeleteGoal('${g.id}')" class="text-zinc-400 hover:text-rose-500 p-1 transition" title="Hapus Target">
              <i class="ph-bold ph-trash text-base"></i>
            </button>
          </div>

          <div class="mt-4 flex items-baseline justify-between text-xs">
            <span class="text-zinc-500 dark:text-zinc-400">Terkumpul</span>
            <div class="text-right">
              <span class="text-sm font-bold text-emerald-600 dark:text-emerald-400">${window.KasFlowDB.formatRupiah(g.currentAmount || 0)}</span>
              <span class="text-zinc-400 text-[11px]">/ ${window.KasFlowDB.formatRupiah(g.targetAmount)}</span>
            </div>
          </div>

          <!-- Progress Bar -->
          <div class="w-full bg-zinc-200 dark:bg-zinc-800 rounded-full h-2 mt-2 overflow-hidden">
            <div class="bg-emerald-500 h-2 rounded-full transition-all duration-500" style="width: ${progressPercent}%"></div>
          </div>
          <div class="flex justify-between items-center text-[11px] text-zinc-400 mt-1">
            <span>${progressPercent}% Tercapai</span>
            <span>Sisa: ${window.KasFlowDB.formatRupiah(remaining)}</span>
          </div>

          <!-- Chip Simulasi Harian Celengan Target (jika belum lunas) -->
          ${!isCompleted ? `
            <div class="mt-3">
              <span class="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                Sisa ${daysLeft} hari • Butuh ${window.KasFlowDB.formatRupiah(dailyNeed)} / hari
              </span>
            </div>
          ` : ''}
        </div>

        <!-- Recommendation Banner & Action -->
        <div class="mt-5 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-2">
          ${isCompleted ? `
            <span class="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 rounded-lg text-xs font-bold flex items-center space-x-1">
              <i class="ph-bold ph-check-circle"></i>
              <span>Target Tercapai! 🎉</span>
            </span>
          ` : `
            <div class="text-xs">
              <div class="text-[10px] uppercase font-semibold text-zinc-400">Kebutuhan Nabung</div>
              <div class="font-bold text-zinc-900 dark:text-white">${window.KasFlowDB.formatRupiah(dailyNeed)} <span class="font-normal text-[10px] text-zinc-400">/ hari</span></div>
            </div>
          `}
          <button onclick="openDepositModal('${g.id}', '${escapeHtml(g.name)}')" class="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs transition active:scale-95 shrink-0 flex items-center space-x-1">
            <i class="ph-bold ph-hand-coins"></i>
            <span>Setor</span>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Backup Import JSON Handler
 */
function triggerImportJSON() {
  const input = document.getElementById('importJsonInput') || document.getElementById('import-json-input');
  if (input) {
    input.value = '';
    input.click();
  }
}

function handleImportJSONFile(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const jsonContent = e.target.result;
      const parsed = JSON.parse(jsonContent);

      if (!parsed || typeof parsed !== 'object') {
        throw new Error('File bukan format JSON yang valid');
      }

      const dbCandidate = parsed.db || parsed;
      // Validasi data JSON: wajib punya key minimal transactions atau budgets
      if (!dbCandidate.transactions && !dbCandidate.budgets) {
        throw new Error('Skema JSON tidak valid: wajib memiliki minimal key "transactions" atau "budgets"');
      }

      if (confirm('PERINGATAN: Memulihkan backup akan menimpa data transaksi dan anggaran yang ada saat ini. Lanjutkan?')) {
        window.KasFlowDB.importBackupJSON(jsonContent);
        renderAll();
        showNotificationToast('Data cadangan JSON berhasil dipulihkan!', 'success');
      }
    } catch (err) {
      console.error('[KasFlow Import Error]', err);
      showNotificationToast('Gagal memulihkan backup: ' + (err.message || 'Error skema'), 'error');
    }
  };
  reader.readAsText(file);
}

/**
 * Clear All Data to Clean Zero (Hapus Semua Data)
 */
function handleClearAllData() {
  if (confirm('PERINGATAN: Semua data transaksi dan celengan akan dihapus bersih (saldo Rp 0). Lanjutkan?')) {
    if (window.KasFlowDB && window.KasFlowDB.resetAllData) {
      window.KasFlowDB.resetAllData();
    } else if (window.KasFlowDB && window.KasFlowDB.clearAllData) {
      window.KasFlowDB.clearAllData();
    }
    renderAll();
    closeAllModals();
    showNotificationToast('Semua data berhasil dihapus bersih', 'info');
  }
}

/**
 * Seed Demo Data Package (Isi Data Simulasi)
 */
function handleSeedDemoData() {
  if (confirm('Timpa data saat ini dengan paket transaksi demo KasFlow?')) {
    if (window.KasFlowDB && window.KasFlowDB.seedDemoData) {
      window.KasFlowDB.seedDemoData();
    }
    renderAll();
    closeAllModals();
    showNotificationToast('Data demo dimuat', 'success');
  }
}

/**
 * Reset Data to Default / Clean
 */
function handleResetData() {
  handleClearAllData();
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
  renderGoals();
  renderMiniActivity();
  if (typeof window.KasFlowAnalytics !== 'undefined') {
    window.KasFlowAnalytics.renderAnalytics();
  }
}

/**
 * Render Top Summary Stats
 */
function renderSummaryStats() {
  const now = new Date();
  const monthStr = now.toISOString().slice(0, 7);
  const monthName = now.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  
  const monthLabel = document.getElementById('current-month-label');
  if (monthLabel) monthLabel.textContent = monthName;

  const greetingMonth = document.getElementById('topbar-month-subtitle');
  if (greetingMonth) greetingMonth.textContent = `Ringkasan arus kas & anggaran Anda bulan ${monthName}`;

  const totals = window.KasFlowDB.getTotals(monthStr);
  const spending = window.KasFlowDB.getCategorySpending(monthStr);

  const statBalance = document.getElementById('stat-balance');
  const statIncome = document.getElementById('stat-income');
  const statExpense = document.getElementById('stat-expense');
  const statIncomeMobile = document.getElementById('stat-income-mobile');
  const statExpenseMobile = document.getElementById('stat-expense-mobile');
  const statBudgetUsage = document.getElementById('stat-budget-usage');
  const cashHealthBadge = document.getElementById('cash-health-pill');

  if (statBalance) statBalance.textContent = window.KasFlowDB.formatRupiah(totals.balance);
  if (statIncome) statIncome.textContent = window.KasFlowDB.formatRupiah(totals.income);
  if (statExpense) statExpense.textContent = window.KasFlowDB.formatRupiah(totals.expense);
  if (statIncomeMobile) statIncomeMobile.textContent = `+ ${window.KasFlowDB.formatRupiah(totals.income)}`;
  if (statExpenseMobile) statExpenseMobile.textContent = `- ${window.KasFlowDB.formatRupiah(totals.expense)}`;
  if (statBudgetUsage) {
    statBudgetUsage.textContent = `${spending.overallPercentage}% dari pagu bulanan`;
  }

  // Update Health Pill
  if (cashHealthBadge) {
    if (spending.overallPercentage > 90) {
      cashHealthBadge.className = 'inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20';
      cashHealthBadge.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping"></span><span>Pagu Kritis (>90%)</span>';
    } else if (spending.overallPercentage >= 75) {
      cashHealthBadge.className = 'inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20';
      cashHealthBadge.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-amber-400"></span><span>Waspada (75-90%)</span>';
    } else {
      cashHealthBadge.className = 'inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      cashHealthBadge.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span><span>Kondisi Kas Sehat</span>';
    }
  }

  const monthlyInput = document.getElementById('input-monthly-limit');
  if (monthlyInput && !monthlyInput.matches(':focus')) {
    monthlyInput.value = new Intl.NumberFormat('id-ID').format(spending.monthlyLimit);
  }
}

/**
 * Render Mini Aktivitas 7 Hari & Rasio Harian (Desktop Left Column Balance)
 */
function renderMiniActivity() {
  const container = document.getElementById('panel-mini-activity');
  if (!container) return;

  const db = window.KasFlowDB.getDB();
  const txs = db.transactions || [];
  const now = new Date();
  const todayDateStr = now.toISOString().slice(0, 10);
  const currentDay = now.getDate();
  const currentMonthStr = now.toISOString().slice(0, 7);

  // 1. Calculate 7-day spending (D-6 to D-0)
  const dayLabels = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  let maxDayExpense = 1;
  const dayData = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    const label = dayLabels[d.getDay()];

    const dayExpense = txs
      .filter(t => t.type === 'expense' && t.date === dateStr)
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    if (dayExpense > maxDayExpense) maxDayExpense = dayExpense;
    dayData.push({ date: dateStr, label, amount: dayExpense });
  }

  // 2. Calculate Daily Average in current month
  const monthExpenses = txs
    .filter(t => t.type === 'expense' && t.date && t.date.startsWith(currentMonthStr))
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const dailyAvg = currentDay > 0 ? Math.round(monthExpenses / currentDay) : 0;

  // 3. Calculate Days to Payday (assumed 25th or month end)
  const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  let daysToPayday = 25 - currentDay;
  let paydayLabel = 'tgl 25';
  if (daysToPayday <= 0) {
    daysToPayday = (lastDayOfMonth - currentDay) + 25;
    paydayLabel = 'bln depan';
  } else {
    paydayLabel = 'menuju tgl 25';
  }

  const barsHtml = dayData.map(d => {
    const isToday = d.date === todayDateStr;
    const nominalFormatted = window.KasFlowDB.formatRupiah(d.amount);
    const heightPercent = maxDayExpense > 0 ? Math.max(10, Math.round((d.amount / maxDayExpense) * 100)) : 10;

    const barEl = d.amount > 0
      ? `<div class="w-full max-w-[20px] min-h-[10px] bg-emerald-500 hover:bg-emerald-400 rounded-t-sm transition-all cursor-pointer" style="height: ${heightPercent}%;"></div>`
      : `<div class="h-[3px] bg-white/[0.08] rounded-full w-full max-w-[20px]"></div>`;

    return `
      <div class="flex-1 flex flex-col items-center justify-end h-full group" title="${d.label}: ${nominalFormatted}">
        <div class="w-full flex-1 flex items-end justify-center">
          ${barEl}
        </div>
        <span class="text-[10px] ${isToday ? 'text-emerald-400 font-bold' : 'text-zinc-500'} text-center mt-1.5 font-mono">${d.label}</span>
      </div>
    `;
  }).join('');

  container.innerHTML = `
    <div class="p-4 bg-[#111214] rounded-2xl border border-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] space-y-3">
      <div class="flex items-center justify-between pb-2 border-b border-white/[0.06]">
        <div class="flex items-center space-x-2">
          <i class="ph-bold ph-chart-bar text-zinc-400 text-sm"></i>
          <span class="text-xs font-bold text-white">Mini Aktivitas 7 Hari & Rasio Harian</span>
        </div>
        <span class="text-[10px] text-zinc-500 font-mono">Real-time</span>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
        <!-- Mini 7-Day Bar Chart -->
        <div class="sm:col-span-7 bg-white/[0.02] p-2.5 rounded-xl border border-white/[0.04]">
          <div class="flex justify-between items-center text-[10px] text-zinc-400 font-mono mb-1">
            <span>Tren Pengeluaran</span>
            <span>Puncak: ${window.KasFlowDB.formatRupiah(maxDayExpense)}</span>
          </div>
          <div class="h-16 flex items-end justify-between gap-2 pt-3">
            ${barsHtml}
          </div>
        </div>

        <!-- 2 Metrik Ringkas -->
        <div class="sm:col-span-5 grid grid-cols-2 sm:grid-cols-1 gap-2">
          <div class="p-2 bg-white/[0.02] rounded-xl border border-white/[0.04]">
            <span class="text-[10px] text-zinc-400 block font-mono">Rata-rata/Hari</span>
            <span id="metric-daily-average" class="text-xs sm:text-sm font-bold text-white font-mono tabular-nums">
              ${window.KasFlowDB.formatRupiah(dailyAvg)}
            </span>
          </div>
          <div class="p-2 bg-white/[0.02] rounded-xl border border-white/[0.04]">
            <span class="text-[10px] text-zinc-400 block font-mono">Sisa Hari Gajian</span>
            <div class="flex items-baseline space-x-1">
              <span id="metric-days-to-payday" class="text-xs sm:text-sm font-bold text-emerald-400 font-mono tabular-nums">${daysToPayday} hari</span>
              <span class="text-[9px] text-zinc-500 font-mono">(${paydayLabel})</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

/**
 * Render standard empty state element for transactions
 */
function renderEmptyTransactions() {
  return `
    <div class="py-10 px-4 text-center">
      <div class="w-12 h-12 mx-auto mb-3 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-center text-zinc-400">
        <i class="ph-bold ph-wallet text-2xl"></i>
      </div>
      <h4 class="text-sm font-semibold text-zinc-200">Belum Ada Catatan Transaksi</h4>
      <p class="text-xs text-zinc-400 mt-1 max-w-xs mx-auto">Ketuk tombol + di bawah untuk mencatat pemasukan atau pengeluaran pertama Anda.</p>
    </div>
  `;
}

/**
 * Render Recent Transactions on Dashboard
 */
function renderRecentTransactions() {
  const container = document.getElementById('recent-transactions-list');
  if (!container) return;

  const db = window.KasFlowDB.getDB();
  const txs = db.transactions ? db.transactions.slice(0, 5) : [];

  if (txs.length === 0) {
    container.innerHTML = renderEmptyTransactions();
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
  let txs = db.transactions || [];

  if (currentFilter !== 'all') {
    txs = txs.filter(t => t.type === currentFilter);
  }

  if (txs.length === 0) {
    container.innerHTML = renderEmptyTransactions();
    return;
  }

  container.innerHTML = txs.map(tx => renderTxRow(tx)).join('');
}

/**
 * Render single transaction row (Linear Precision Dense Table List)
 */
function renderTxRow(tx) {
  const isIncome = tx.type === 'income';
  const meta = CATEGORY_ICONS[tx.category] || CATEGORY_ICONS['Lainnya'];
  const formattedAmount = window.KasFlowDB.formatRupiah(tx.amount);
  const sign = isIncome ? '+' : '-';
  const amountColor = isIncome 
    ? 'text-emerald-400' 
    : 'text-rose-400';

  return `
    <div class="py-2.5 flex items-center justify-between group hover:bg-white/[0.03] rounded-xl px-2 -mx-2 transition">
      <div class="flex items-center space-x-3 min-w-0 flex-1">
        <div class="w-8 h-8 rounded-lg ${meta.bg} ${meta.text} flex items-center justify-center shrink-0 border border-white/[0.08] shadow-xs">
          <i class="ph-bold ${meta.icon} text-base"></i>
        </div>
        <div class="min-w-0 flex-1">
          <div class="truncate block max-w-full font-medium text-xs sm:text-sm text-zinc-100">${escapeHtml(tx.note || tx.category)}</div>
          <div class="truncate text-xs text-zinc-400 flex items-center space-x-1.5 mt-0.5">
            <span class="inline-block truncate">${escapeHtml(tx.category)}</span>
            <span class="text-zinc-600 shrink-0">•</span>
            <span class="font-mono text-zinc-500 tabular-nums shrink-0">${tx.date || '-'}</span>
          </div>
        </div>
      </div>
      <div class="flex items-center space-x-2.5 shrink-0 ml-3 text-right">
        <div class="shrink-0 text-right font-mono font-semibold">
          <div class="text-xs sm:text-sm tabular-nums ${amountColor}">${sign} ${formattedAmount}</div>
        </div>
        <button onclick="handleDeleteTx('${tx.id}')" class="p-1 text-zinc-500 hover:text-rose-400 rounded-lg hover:bg-rose-950/40 transition opacity-0 group-hover:opacity-100 focus:opacity-100 shrink-0" title="Hapus">
          <i class="ph-bold ph-trash text-sm"></i>
        </button>
      </div>
    </div>
  `;
}

/**
 * Render Budget Indicators with Horizontal Mobile Swipe & Linear Desktop 1-Row Grid
 */
function renderBudgetIndicators() {
  const now = new Date();
  const monthStr = now.toISOString().slice(0, 7);
  const spending = window.KasFlowDB.getCategorySpending(monthStr);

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

    overallBar.className = 'h-1.5 rounded-full transition-all duration-500';
    if (spending.overallPercentage >= 90) {
      overallBar.classList.add('bg-rose-500');
      overallBadge.className = 'font-bold font-mono tabular-nums text-rose-400 animate-budget-alert';
    } else if (spending.overallPercentage >= 75) {
      overallBar.classList.add('bg-amber-500');
      overallBadge.className = 'font-bold font-mono tabular-nums text-amber-400';
    } else {
      overallBar.classList.add('bg-emerald-500');
      overallBadge.className = 'font-bold font-mono tabular-nums text-zinc-200';
    }
  }

  const catContainer = document.getElementById('category-budget-list');
  if (!catContainer) return;

  const catKeys = Object.keys(spending.categories);

  // Render ringkas banner peringatan jika ada minimal 1 kategori tembus >= 75%
  const warningBanner = document.getElementById('budget-warning-banner');
  const alertCategories = catKeys.filter(cat => {
    const item = spending.categories[cat];
    const ratio = item.limit > 0 ? (item.spent / item.limit) : 0;
    return ratio >= 0.75;
  });

  if (warningBanner) {
    if (alertCategories.length > 0) {
      const hasCritical = alertCategories.some(cat => {
        const item = spending.categories[cat];
        return (item.limit > 0 ? (item.spent / item.limit) : 0) >= 0.90;
      });

      warningBanner.classList.remove('hidden');
      warningBanner.innerHTML = `
        <div class="p-2.5 rounded-xl border ${hasCritical ? 'bg-rose-950/40 border-rose-900/60 text-rose-300' : 'bg-amber-950/40 border-amber-900/60 text-amber-300'} flex items-center space-x-2 text-xs">
          <i class="ph-bold ${hasCritical ? 'ph-warning-circle text-rose-400' : 'ph-warning text-amber-400'} text-base shrink-0"></i>
          <div class="min-w-0 font-mono text-[11px]">
            <span class="font-bold font-sans">${hasCritical ? 'Peringatan Kritis (>90%):' : 'Waspada (>75%):'}</span>
            Kategori <b>${alertCategories.map(c => escapeHtml(c)).join(', ')}</b> mendekati batas pagu.
          </div>
        </div>
      `;
    } else {
      warningBanner.classList.add('hidden');
      warningBanner.innerHTML = '';
    }
  }

  // Dense list presisi (divide-y divide-white/[0.06] py-2.5), progress bar tipis h-1.5 bg-white/[0.06]
  catContainer.className = 'divide-y divide-white/[0.06]';
  catContainer.innerHTML = catKeys.map(cat => {
    const item = spending.categories[cat];
    const pct = Math.min(100, item.percentage);
    const meta = CATEGORY_ICONS[cat] || CATEGORY_ICONS['Lainnya'];
    const ratio = item.limit > 0 ? (item.spent / item.limit) : 0;

    let badgeClass = 'text-zinc-400 bg-white/[0.04] border-white/[0.08]';
    let badgeLabel = `${item.percentage}%`;
    let barColor = 'bg-emerald-500';

    if (ratio >= 0.90) {
      badgeClass = 'text-rose-400 bg-rose-500/10 border-rose-500/30 animate-budget-alert';
      badgeLabel = 'Kritis (>90%)';
      barColor = 'bg-rose-500';
    } else if (ratio >= 0.75) {
      badgeClass = 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      badgeLabel = 'Waspada (>75%)';
      barColor = 'bg-amber-500';
    }

    return `
      <div class="py-2.5 flex items-center justify-between group">
        <div class="flex items-center space-x-2.5 min-w-0 flex-1 pr-3">
          <div class="w-7 h-7 rounded-lg ${meta.bg} ${meta.text} flex items-center justify-center text-xs shrink-0">
            <i class="ph-bold ${meta.icon}"></i>
          </div>
          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between mb-1">
              <span class="font-semibold text-xs text-zinc-100 truncate">${escapeHtml(cat)}</span>
              <span class="px-1.5 py-0.5 rounded text-[10px] font-bold border ${badgeClass} tabular-nums font-mono shrink-0 ml-1.5">
                ${badgeLabel}
              </span>
            </div>
            <div class="w-full bg-white/[0.06] rounded-full h-1.5 overflow-hidden">
              <div class="${barColor} h-1.5 rounded-full transition-all duration-500" style="width: ${pct}%"></div>
            </div>
          </div>
        </div>

        <div class="text-right shrink-0 font-mono tabular-nums">
          <div class="text-xs font-bold text-white">${window.KasFlowDB.formatRupiah(item.remaining)}</div>
          <div class="text-[10px] text-zinc-500">${window.KasFlowDB.formatRupiah(item.spent)} / ${window.KasFlowDB.formatRupiah(item.limit)}</div>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Render Budget Editor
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
      <div class="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 flex items-center justify-center text-slate-700 dark:text-slate-200 font-bold text-xs">
            ${cat.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div class="text-sm font-semibold text-slate-800 dark:text-white">${escapeHtml(cat)}</div>
            <div class="text-xs text-slate-500 dark:text-slate-400">Batas saat ini: ${window.KasFlowDB.formatRupiah(limit)}</div>
          </div>
        </div>
        <div class="flex items-center space-x-2">
          <div class="relative">
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">Rp</span>
            <input type="text" 
                   value="${formatted}" 
                   id="input-budget-${encodeURIComponent(cat)}"
                   class="pl-8 pr-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-sm font-semibold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500 w-36"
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
    input.value = '';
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
  window.switchView = switchView;
  window.updateActiveNav = updateActiveNav;
  window.filterTx = filterTx;
  window.setTxType = setTxType;
  window.handleSaveTx = handleSaveTx;
  window.handleDeleteTx = handleDeleteTx;
  window.handleResetData = handleResetData;
  window.handleClearAllData = handleClearAllData;
  window.handleSeedDemoData = handleSeedDemoData;
  window.triggerScanReceipt = triggerScanReceipt;
  window.handleReceiptFileSelected = handleReceiptFileSelected;
  window.cancelReceiptScan = cancelReceiptScan;
  window.toggleDarkMode = toggleDarkMode;
  window.openGoalModal = openGoalModal;
  window.closeGoalModal = closeGoalModal;
  window.handleSaveGoal = handleSaveGoal;
  window.openDepositModal = openDepositModal;
  window.closeDepositModal = closeDepositModal;
  window.handleSaveDeposit = handleSaveDeposit;
  window.handleDeleteGoal = handleDeleteGoal;
  window.triggerImportJSON = triggerImportJSON;
  window.handleImportJSONFile = handleImportJSONFile;
  window.formatInputRupiah = formatInputRupiah;
  window.openModal = openModal;
  window.closeModal = closeModal;
  window.showModal = showModal;
  window.hideModal = hideModal;
  window.closeAllModals = closeAllModals;
}
