"use client";

import React from "react";
import {
  Mic,
  ScanLine,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  PieChart,
  AlertTriangle,
  ReceiptText,
  Clock,
  Sparkles,
} from "lucide-react";
import HeroBalanceCard from "@/components/HeroBalanceCard";
import { Transaction, getDailyTrends } from "@/lib/storage";
import { formatRupiah, formatDateIndo } from "@/lib/utils";

interface DashboardViewProps {
  income: number;
  expense: number;
  balance: number;
  transactions: Transaction[];
  budgets: Record<string, number>;
  categorySpending: Record<string, number>;
  onOpenVoice: () => void;
  onOpenOCR: () => void;
  onOpenManual: () => void;
  onNavigateTransactions: () => void;
  onNavigateBudgets: () => void;
}

export default function DashboardView({
  income,
  expense,
  balance,
  transactions,
  budgets,
  categorySpending,
  onOpenVoice,
  onOpenOCR,
  onOpenManual,
  onNavigateTransactions,
  onNavigateBudgets,
}: DashboardViewProps) {
  const dailyTrends = getDailyTrends(7);
  const maxTrendExpense = Math.max(...dailyTrends.map((d) => d.expense), 1);

  // Budget warnings (>= 75% or >= 90%)
  const budgetAlerts = Object.entries(budgets)
    .map(([cat, limit]) => {
      const spent = categorySpending[cat] || 0;
      const pct = limit > 0 ? (spent / limit) * 100 : 0;
      return { category: cat, limit, spent, pct };
    })
    .filter((b) => b.pct >= 75)
    .sort((a, b) => b.pct - a.pct);

  const recentTx = transactions.slice(0, 5);

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Top Header Desktop (Greeting + 3 Action Buttons) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-white/[0.08]">
        <div>
          <h1 className="font-heading font-bold text-2xl md:text-3xl text-white tracking-tight">
            Dashboard Keuangan
          </h1>
          <p className="text-xs md:text-sm text-zinc-400 mt-0.5">
            Ringkasan arus kas presisi & monitoring pagu anggaran offline
          </p>
        </div>

        {/* 3 Action Buttons: Visible on desktop (hidden on mobile, handled by FAB) */}
        <div className="hidden md:flex items-center gap-2.5">
          <button
            onClick={onOpenVoice}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200 hover:text-emerald-400 hover:border-emerald-500/40 text-xs font-semibold transition"
          >
            <Mic className="w-4 h-4 text-emerald-400" />
            <span>Rekam Suara</span>
          </button>

          <button
            onClick={onOpenOCR}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200 hover:text-teal-400 hover:border-teal-500/40 text-xs font-semibold transition"
          >
            <ScanLine className="w-4 h-4 text-teal-400" />
            <span>Scan Struk</span>
          </button>

          <button
            onClick={onOpenManual}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold transition shadow-lg shadow-emerald-500/20 active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>+ Catat Manual</span>
          </button>
        </div>
      </div>

      {/* Hero Balance Card */}
      <HeroBalanceCard income={income} expense={expense} balance={balance} />

      {/* Budget warning banner if any category >= 75% */}
      {budgetAlerts.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <h4 className="text-xs md:text-sm font-semibold text-amber-300">
              Peringatan Ambang Pagu Anggaran
            </h4>
            <div className="mt-1 flex flex-wrap gap-2 text-xs">
              {budgetAlerts.map((alert) => (
                <span
                  key={alert.category}
                  className={`px-2 py-0.5 rounded-md font-medium font-mono ${
                    alert.pct >= 90
                      ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                      : "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                  }`}
                >
                  {alert.category}: {Math.round(alert.pct)}% ({formatRupiah(alert.spent)} / {formatRupiah(alert.limit)})
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bento Grid: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Bento: 7-Day Expense Bar Chart */}
        <div className="p-5 md:p-6 rounded-3xl bg-zinc-950/75 backdrop-blur-md border border-white/[0.08] shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-semibold text-zinc-100">Tren Pengeluaran 7 Hari</h3>
            </div>
            <span className="text-xs font-mono text-zinc-500">Harian</span>
          </div>

          {/* Mini Bar Chart */}
          <div className="h-40 flex items-end justify-between gap-2 pt-4 px-2">
            {dailyTrends.map((d) => {
              const heightPct = Math.max(10, Math.round((d.expense / maxTrendExpense) * 100));
              return (
                <div key={d.date} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                  <div className="w-full max-w-[28px] relative flex items-end justify-center h-full">
                    {/* Tooltip on hover */}
                    <div className="absolute -top-7 opacity-0 group-hover:opacity-100 pointer-events-none transition bg-zinc-800 text-[10px] text-zinc-200 px-1.5 py-0.5 rounded shadow whitespace-nowrap font-mono z-20">
                      {formatRupiah(d.expense)}
                    </div>
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-t-lg transition-all duration-300 ${
                        d.expense > 0
                          ? "bg-gradient-to-t from-emerald-600 to-emerald-400 group-hover:brightness-110"
                          : "bg-zinc-800/60"
                      }`}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-zinc-500 truncate w-full text-center">
                    {d.label.split(" ")[0]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Bento: Pagu Anggaran Overview */}
        <div className="p-5 md:p-6 rounded-3xl bg-zinc-950/75 backdrop-blur-md border border-white/[0.08] shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <PieChart className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-semibold text-zinc-100">Alokasi Pagu Anggaran</h3>
            </div>
            <button
              onClick={onNavigateBudgets}
              className="text-xs text-emerald-400 hover:underline font-medium"
            >
              Lihat Semua
            </button>
          </div>

          <div className="space-y-3.5">
            {Object.entries(budgets)
              .slice(0, 3)
              .map(([category, limit]) => {
                const spent = categorySpending[category] || 0;
                const pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
                const isOver = pct >= 90;
                const isWarning = pct >= 75 && pct < 90;

                return (
                  <div key={category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-300 font-medium">{category}</span>
                      <span className="font-mono text-zinc-400">
                        {formatRupiah(spent)} /{" "}
                        <span className="text-zinc-500">{formatRupiah(limit)}</span>
                      </span>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                      <div
                        style={{ width: `${pct}%` }}
                        className={`h-full rounded-full transition-all duration-500 ${
                          isOver
                            ? "bg-rose-500"
                            : isWarning
                            ? "bg-amber-400"
                            : "bg-emerald-500"
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>

      {/* Bottom Bento: Recent Transactions */}
      <div className="p-5 md:p-6 rounded-3xl bg-zinc-950/75 backdrop-blur-md border border-white/[0.08] shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <ReceiptText className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-zinc-100">Transaksi Terakhir</h3>
          </div>
          {transactions.length > 0 && (
            <button
              onClick={onNavigateTransactions}
              className="text-xs text-emerald-400 hover:underline font-medium"
            >
              Lihat Riwayat Lengkap
            </button>
          )}
        </div>

        {/* Clean Empty State */}
        {recentTx.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <div className="w-12 h-12 rounded-2xl bg-zinc-800/50 flex items-center justify-center text-zinc-500 mb-3">
              <ReceiptText className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-zinc-300">Belum Ada Catatan Transaksi</p>
            <p className="text-xs text-zinc-500 mt-1 max-w-sm">
              Ketuk tombol + di bawah untuk mencatat pemasukan atau pengeluaran pertama Anda.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-800/60">
            {recentTx.map((tx) => (
              <div
                key={tx.id}
                className="py-3 flex items-center justify-between gap-3 hover:bg-zinc-800/20 px-2 rounded-xl transition"
              >
                {/* Icon */}
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    tx.type === "income"
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                      : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                  }`}
                >
                  {tx.type === "income" ? (
                    <ArrowDownLeft className="w-4 h-4" />
                  ) : (
                    <ArrowUpRight className="w-4 h-4" />
                  )}
                </div>

                {/* Info (2 structured lines with truncate) */}
                <div className="min-w-0 flex-1">
                  <span className="truncate block max-w-full font-medium text-xs md:text-sm text-zinc-200">
                    {tx.description}
                  </span>
                  <span className="truncate text-xs text-zinc-400 block mt-0.5">
                    {tx.category} • {formatDateIndo(tx.date)}
                  </span>
                </div>

                {/* Amount */}
                <div className="shrink-0 text-right font-mono font-semibold text-xs md:text-sm">
                  <span className={tx.type === "income" ? "text-emerald-400" : "text-rose-400"}>
                    {tx.type === "income" ? "+ " : "- "}
                    {formatRupiah(tx.amount)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

