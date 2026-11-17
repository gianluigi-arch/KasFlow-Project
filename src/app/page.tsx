"use client";

import React, { useState, useEffect, useCallback } from "react";
import Sidebar, { NavView } from "@/components/Sidebar";
import MobileBottomNav from "@/components/MobileBottomNav";
import DashboardView from "@/components/Views/DashboardView";
import TransactionsView from "@/components/Views/TransactionsView";
import BudgetsView from "@/components/Views/BudgetsView";
import AnalyticsView from "@/components/Views/AnalyticsView";
import GoalsView from "@/components/Views/GoalsView";
import SettingsView from "@/components/Views/SettingsView";
import TransactionModal from "@/components/TransactionModal";
import VoiceModal from "@/components/VoiceModal";
import OCRModal from "@/components/OCRModal";
import {
  getTransactions,
  getBudgets,
  getGoals,
  getTotals,
  getCategorySpending,
  Transaction,
  Goal,
} from "@/lib/storage";

export default function Home() {
  const [activeView, setActiveView] = useState<NavView>("dashboard");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Record<string, number>>({});
  const [goals, setGoals] = useState<Goal[]>([]);
  const [categorySpending, setCategorySpending] = useState<Record<string, number>>({});
  const [totals, setTotals] = useState({ income: 0, expense: 0, balance: 0 });

  // Modal States
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isOCRModalOpen, setIsOCRModalOpen] = useState(false);

  // Load from Storage (Client-only)
  const refreshData = useCallback(() => {
    if (typeof window === "undefined") return;
    const tx = getTransactions();
    const bg = getBudgets();
    const gl = getGoals();
    const tot = getTotals();
    const catSpend = getCategorySpending();

    setTransactions(tx);
    setBudgets(bg);
    setGoals(gl);
    setTotals(tot);
    setCategorySpending(catSpend);
  }, []);

  useEffect(() => {
    refreshData();

    const handleStorageUpdate = () => {
      refreshData();
    };

    window.addEventListener("kasflow_data_updated", handleStorageUpdate);
    window.addEventListener("storage", handleStorageUpdate);

    return () => {
      window.removeEventListener("kasflow_data_updated", handleStorageUpdate);
      window.removeEventListener("storage", handleStorageUpdate);
    };
  }, [refreshData]);

  return (
    <div className="flex min-h-screen">
      {/* Desktop Sidebar */}
      <Sidebar activeView={activeView} onSelectView={setActiveView} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Top Header */}
        <header className="lg:hidden flex items-center justify-between px-5 py-4 border-b border-zinc-800/80 bg-zinc-950/70 backdrop-blur-md sticky top-0 z-30">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center font-heading font-black text-zinc-950 text-sm shadow-md shadow-emerald-500/20">
              K
            </div>
            <div>
              <span className="font-heading font-bold text-base tracking-tight text-white">KasFlow</span>
              <span className="text-[10px] text-emerald-400 font-mono ml-1.5">v2.0</span>
            </div>
          </div>
          <button
            onClick={() => setIsTxModalOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-emerald-500 text-zinc-950 font-bold text-xs shadow-md shadow-emerald-500/20 active:scale-95 transition"
          >
            + Catat
          </button>
        </header>

        {/* View Router */}
        <main className="flex-1 max-w-6xl mx-auto px-4 md:px-8 py-6 md:py-8 w-full min-w-0">
          {activeView === "dashboard" && (
            <DashboardView
              income={totals.income}
              expense={totals.expense}
              balance={totals.balance}
              transactions={transactions}
              budgets={budgets}
              categorySpending={categorySpending}
              onOpenVoice={() => setIsVoiceModalOpen(true)}
              onOpenOCR={() => setIsOCRModalOpen(true)}
              onOpenManual={() => setIsTxModalOpen(true)}
              onNavigateTransactions={() => setActiveView("transactions")}
              onNavigateBudgets={() => setActiveView("budget")}
            />
          )}

          {activeView === "transactions" && (
            <TransactionsView
              transactions={transactions}
              onRefresh={refreshData}
              onOpenManual={() => setIsTxModalOpen(true)}
            />
          )}

          {activeView === "budget" && (
            <BudgetsView
              budgets={budgets}
              categorySpending={categorySpending}
              onRefresh={refreshData}
            />
          )}

          {activeView === "analytics" && (
            <AnalyticsView
              income={totals.income}
              expense={totals.expense}
              balance={totals.balance}
              transactions={transactions}
              categorySpending={categorySpending}
            />
          )}

          {activeView === "savings" && (
            <GoalsView goals={goals} onRefresh={refreshData} />
          )}

          {activeView === "settings" && <SettingsView onRefresh={refreshData} />}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <MobileBottomNav
        activeView={activeView}
        onSelectView={setActiveView}
        onOpenVoice={() => setIsVoiceModalOpen(true)}
        onOpenOCR={() => setIsOCRModalOpen(true)}
        onOpenManual={() => setIsTxModalOpen(true)}
      />

      {/* Global Modals */}
      <TransactionModal
        isOpen={isTxModalOpen}
        onClose={() => setIsTxModalOpen(false)}
        onSuccess={refreshData}
      />

      <VoiceModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        onSuccess={refreshData}
      />

      <OCRModal
        isOpen={isOCRModalOpen}
        onClose={() => setIsOCRModalOpen(false)}
        onSuccess={refreshData}
      />
    </div>
  );
}

