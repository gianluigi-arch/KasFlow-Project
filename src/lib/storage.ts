// KasFlow Offline Storage Module (Next.js TypeScript)
// Strict Rule: NEVER auto-seed dummy data on empty storage!

export interface Transaction {
  id: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  description: string;
  date: string;
  source?: "manual" | "voice" | "ocr";
}

export interface Budget {
  category: string;
  limit: number;
}

export interface Goal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
}

export interface UserProfile {
  name: string;
  currency: string;
}

export const STORAGE_KEYS = {
  TRANSACTIONS: "kasflow_transactions",
  BUDGETS: "kasflow_budgets",
  GOALS: "kasflow_goals",
  USER: "kasflow_user_profile",
  THEME: "kasflow_theme",
};

// Safe localStorage accessor
function safeGetItem(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetItem(key: string, value: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, value);
    window.dispatchEvent(new CustomEvent("kasflow_data_updated", { detail: { key } }));
  } catch (err) {
    console.error("Storage error:", err);
  }
}

// ==========================================
// TRANSACTIONS CRUD
// ==========================================
export function getTransactions(): Transaction[] {
  const raw = safeGetItem(STORAGE_KEYS.TRANSACTIONS);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTransaction(tx: Omit<Transaction, "id"> & { id?: string }): Transaction {
  const transactions = getTransactions();
  const newTx: Transaction = {
    ...tx,
    id: tx.id || `tx_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    date: tx.date || new Date().toISOString().split("T")[0],
  };

  const existingIndex = transactions.findIndex((t) => t.id === newTx.id);
  if (existingIndex >= 0) {
    transactions[existingIndex] = newTx;
  } else {
    // Newest first
    transactions.unshift(newTx);
  }

  safeSetItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  return newTx;
}

export function deleteTransaction(id: string): void {
  const transactions = getTransactions().filter((t) => t.id !== id);
  safeSetItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
}

// ==========================================
// BUDGETS CRUD
// ==========================================
export function getBudgets(): Record<string, number> {
  const raw = safeGetItem(STORAGE_KEYS.BUDGETS);
  if (!raw) {
    return {
      "Makan & Minum": 1500000,
      "Transportasi": 500000,
      "Belanja Harian": 1000000,
      "Tagihan & Hiburan": 800000,
      "Lainnya": 500000,
    };
  }
  try {
    const parsed = JSON.parse(raw);
    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

export function saveBudget(category: string, limit: number): void {
  const budgets = getBudgets();
  budgets[category] = limit;
  safeSetItem(STORAGE_KEYS.BUDGETS, JSON.stringify(budgets));
}

// ==========================================
// GOALS (CELENGAN) CRUD
// ==========================================
export function getGoals(): Goal[] {
  const raw = safeGetItem(STORAGE_KEYS.GOALS);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveGoal(goal: Omit<Goal, "id"> & { id?: string }): Goal {
  const goals = getGoals();
  const newGoal: Goal = {
    ...goal,
    id: goal.id || `goal_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
  };

  const idx = goals.findIndex((g) => g.id === newGoal.id);
  if (idx >= 0) {
    goals[idx] = newGoal;
  } else {
    goals.push(newGoal);
  }

  safeSetItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
  return newGoal;
}

export function addSavingsToGoals(goalId: string, amount: number): Goal | null {
  const goals = getGoals();
  const idx = goals.findIndex((g) => g.id === goalId);
  if (idx === -1) return null;

  goals[idx].currentAmount = Math.max(0, (goals[idx].currentAmount || 0) + amount);
  safeSetItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
  return goals[idx];
}

export function deleteGoal(id: string): void {
  const goals = getGoals().filter((g) => g.id !== id);
  safeSetItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
}

// ==========================================
// FINANCIAL CALCULATIONS & STATS
// ==========================================
export function getTotals(): { income: number; expense: number; balance: number } {
  const transactions = getTransactions();
  let income = 0;
  let expense = 0;

  for (const tx of transactions) {
    if (tx.type === "income") {
      income += Number(tx.amount) || 0;
    } else {
      expense += Number(tx.amount) || 0;
    }
  }

  return {
    income,
    expense,
    balance: income - expense,
  };
}

export function getCategorySpending(): Record<string, number> {
  const transactions = getTransactions();
  const spending: Record<string, number> = {};

  for (const tx of transactions) {
    if (tx.type === "expense") {
      const cat = tx.category || "Lainnya";
      spending[cat] = (spending[cat] || 0) + (Number(tx.amount) || 0);
    }
  }

  return spending;
}

export function getDailyTrends(days: number = 7): { date: string; label: string; income: number; expense: number }[] {
  const transactions = getTransactions();
  const result: { date: string; label: string; income: number; expense: number }[] = [];
  const now = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateKey = d.toISOString().split("T")[0];
    const label = new Intl.DateTimeFormat("id-ID", { weekday: "short", day: "numeric" }).format(d);

    let dayIncome = 0;
    let dayExpense = 0;

    for (const tx of transactions) {
      if (tx.date === dateKey) {
        if (tx.type === "income") dayIncome += Number(tx.amount) || 0;
        else dayExpense += Number(tx.amount) || 0;
      }
    }

    result.push({
      date: dateKey,
      label,
      income: dayIncome,
      expense: dayExpense,
    });
  }

  return result;
}

// ==========================================
// RESET & DEMO SEED
// ==========================================
export function resetAllData(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(STORAGE_KEYS.TRANSACTIONS);
    localStorage.removeItem(STORAGE_KEYS.GOALS);
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify([]));
    window.dispatchEvent(new CustomEvent("kasflow_data_updated", { detail: { action: "reset" } }));
  } catch (err) {
    console.error("Failed to reset storage:", err);
  }
}

export function seedDemoData(): void {
  if (typeof window === "undefined") return;

  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
  const twoDaysAgo = new Date(Date.now() - 172800000).toISOString().split("T")[0];

  const demoTransactions: Transaction[] = [
    {
      id: "demo_1",
      type: "income",
      amount: 6500000,
      category: "Gaji & Pendapatan",
      description: "Gaji Bulanan & Bonus Project",
      date: twoDaysAgo,
      source: "manual",
    },
    {
      id: "demo_2",
      type: "expense",
      amount: 45000,
      category: "Makan & Minum",
      description: "Makan Siang Nasi Padang + Es Teh",
      date: yesterday,
      source: "voice",
    },
    {
      id: "demo_3",
      type: "expense",
      amount: 125000,
      category: "Belanja Harian",
      description: "Supermarket kebutuhan pokok mingguan",
      date: yesterday,
      source: "ocr",
    },
    {
      id: "demo_4",
      type: "expense",
      amount: 25000,
      category: "Transportasi",
      description: "Ojek Online ke Stasiun",
      date: today,
      source: "voice",
    },
    {
      id: "demo_5",
      type: "expense",
      amount: 150000,
      category: "Tagihan & Hiburan",
      description: "Paket Data Internet 50GB",
      date: today,
      source: "manual",
    },
  ];

  const demoBudgets: Record<string, number> = {
    "Makan & Minum": 1200000,
    "Transportasi": 400000,
    "Belanja Harian": 1500000,
    "Tagihan & Hiburan": 600000,
    "Lainnya": 300000,
  };

  const demoGoals: Goal[] = [
    {
      id: "demo_goal_1",
      title: "Dana Darurat 6 Bulan",
      targetAmount: 15000000,
      currentAmount: 4500000,
      targetDate: "2027-06-30",
    },
  ];

  safeSetItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(demoTransactions));
  safeSetItem(STORAGE_KEYS.BUDGETS, JSON.stringify(demoBudgets));
  safeSetItem(STORAGE_KEYS.GOALS, JSON.stringify(demoGoals));
  window.dispatchEvent(new CustomEvent("kasflow_data_updated", { detail: { action: "seed" } }));
}

