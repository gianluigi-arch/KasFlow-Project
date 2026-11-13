/**
 * KasFlow Analytics & Chart.js Engine
 */

(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    root.KasFlowAnalytics = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {

  let cashflowChart = null;
  let categoryChart = null;

  const CATEGORY_COLORS = [
    '#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', 
    '#ec4899', '#06b6d4', '#64748b', '#f43f5e'
  ];

  function isDarkMode() {
    return typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
  }

  /**
   * Render or update all analytics charts and KPIs
   */
  function renderAnalytics() {
    if (typeof Chart === 'undefined') {
      console.warn('[KasFlow Analytics] Chart.js not loaded');
      return;
    }

    renderKPICards();
    renderCashflowChart();
    renderCategoryDoughnut();
  }

  /**
   * Render Top KPI Cards (Savings Ratio & Largest Expense)
   */
  function renderKPICards() {
    const now = new Date();
    const monthStr = now.toISOString().slice(0, 7);
    const totals = window.KasFlowDB.getTotals(monthStr);
    const spending = window.KasFlowDB.getCategorySpending(monthStr);

    // Savings Ratio
    const ratioEl = document.getElementById('kpi-savings-ratio');
    if (ratioEl) {
      if (totals.income > 0) {
        const ratio = Math.max(0, Math.round(((totals.income - totals.expense) / totals.income) * 100));
        ratioEl.textContent = `${ratio}%`;
      } else {
        ratioEl.textContent = '0%';
      }
    }

    // Largest Expense Category
    const topCatEl = document.getElementById('kpi-top-category');
    const topCatAmtEl = document.getElementById('kpi-top-category-amount');
    if (topCatEl && topCatAmtEl) {
      let maxCat = 'Belum Ada';
      let maxAmt = 0;

      Object.keys(spending.categories).forEach(cat => {
        const spent = spending.categories[cat].spent;
        if (spent > maxAmt) {
          maxAmt = spent;
          maxCat = cat;
        }
      });

      topCatEl.textContent = maxCat;
      topCatAmtEl.textContent = window.KasFlowDB.formatRupiah(maxAmt);
    }
  }

  /**
   * Render Monthly Cashflow Trend (Bar Chart)
   */
  function renderCashflowChart() {
    const canvas = document.getElementById('chart-cashflow');
    if (!canvas) return;

    if (cashflowChart) {
      cashflowChart.destroy();
      cashflowChart = null;
    }

    const data = window.KasFlowDB.getMonthlyCashflow(6);
    const dark = isDarkMode();
    const textColor = dark ? '#94a3b8' : '#64748b';
    const gridColor = dark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.05)';

    cashflowChart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: data.labels,
        datasets: [
          {
            label: 'Pemasukan',
            data: data.income,
            backgroundColor: '#10b981',
            borderRadius: 6,
            maxBarThickness: 28
          },
          {
            label: 'Pengeluaran',
            data: data.expense,
            backgroundColor: '#f43f5e',
            borderRadius: 6,
            maxBarThickness: 28
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: {
              color: textColor,
              font: { family: 'Plus Jakarta Sans', size: 12, weight: '600' }
            }
          },
          tooltip: {
            callbacks: {
              label: (ctx) => `${ctx.dataset.label}: ${window.KasFlowDB.formatRupiah(ctx.parsed.y)}`
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: textColor, font: { family: 'Plus Jakarta Sans', size: 11 } }
          },
          y: {
            grid: { color: gridColor },
            ticks: {
              color: textColor,
              font: { family: 'Plus Jakarta Sans', size: 11 },
              callback: (val) => {
                if (val >= 1000000) return (val / 1000000) + ' jt';
                if (val >= 1000) return (val / 1000) + ' rb';
                return val;
              }
            }
          }
        }
      }
    });
  }

  /**
   * Render Category Spending Breakdown (Doughnut Chart)
   */
  function renderCategoryDoughnut() {
    const canvas = document.getElementById('chart-categories');
    if (!canvas) return;

    if (categoryChart) {
      categoryChart.destroy();
      categoryChart = null;
    }

    const now = new Date();
    const monthStr = now.toISOString().slice(0, 7);
    const breakdown = window.KasFlowDB.getCategoryBreakdown(monthStr);
    const dark = isDarkMode();
    const textColor = dark ? '#94a3b8' : '#64748b';

    // If no expense yet, show placeholder slice
    const labels = breakdown.total > 0 ? breakdown.categories : ['Belum ada pengeluaran'];
    const data = breakdown.total > 0 ? breakdown.amounts : [1];
    const colors = breakdown.total > 0 ? CATEGORY_COLORS : ['#e2e8f0'];

    categoryChart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [
          {
            data,
            backgroundColor: colors,
            borderWidth: dark ? 2 : 1,
            borderColor: dark ? '#1e293b' : '#ffffff'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right',
            labels: {
              color: textColor,
              boxWidth: 12,
              font: { family: 'Plus Jakarta Sans', size: 11, weight: '500' }
            }
          },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                if (breakdown.total <= 0) return 'Belum ada data';
                const pct = Math.round((ctx.parsed / breakdown.total) * 100);
                return `${ctx.label}: ${window.KasFlowDB.formatRupiah(ctx.parsed)} (${pct}%)`;
              }
            }
          }
        },
        cutout: '68%'
      }
    });
  }

  return {
    renderAnalytics,
    renderCashflowChart,
    renderCategoryDoughnut,
    renderKPICards
  };
});

