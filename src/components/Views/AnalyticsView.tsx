"use client";

import React from "react";
import {
  TrendingUp,
  PieChart as PieIcon,
  BarChart3,
  DollarSign,
  ArrowDownLeft,
  ArrowUpRight,
} from "lucide-react";
import { Transaction, getDailyTrends } from "@/lib/storage";
import { formatRupiah } from "@/lib/utils";

interface AnalyticsViewProps {
  income: number;
  expense: number;
  balance: number;
  transactions: Transaction[];
  categorySpending: Record<string, number>;
}

export default function AnalyticsView({
  income,
  expense,
  balance,
  transactions,
  categorySpending,
}: AnalyticsViewProps) {
  const dailyTrends = getDailyTrends(7);
  const maxTrendExpense = Math.max(...dailyTrends.map((d) => d.expense), 1);

  const savingsRate = income > 0 ? Math.max(0, Math.round((balance / income) * 100)) : 0;

  const totalExpense = Object.values(categorySpending).reduce((a, b) => a + b, 0);

  const sortedCategories = Object.entries(categorySpending).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Top Header */}
      <div className="pb-2 border-b border-white/[0.08]">
        <h1 className="font-heading font-bold text-2xl md:text-3xl text-white tracking-tight">
          Analitik Arus Kas & Tren
        </h1>
        <p className="text-xs md:text-sm text-zinc-400 mt-0.5">
          Visualisasi mendalam rasio tabungan, alokasi kategori, dan riwayat harian
        </p>
      </div>

      {/* KPI 3 Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Rasio Tabungan */}
        <div className="p-5 rounded-3xl bg-zinc-950/75 backdrop-blur-md border border-white/[0.08] shadow-sm">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-xs font-medium">Rasio Tabungan</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="font-heading text-2xl font-bold text-emerald-400 font-mono">
            {savingsRate}%
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">Persentase pemasukan yang tersimpan</p>
        </div>

        {/* Total Pemasukan */}
        <div className="p-5 rounded-3xl bg-zinc-950/75 backdrop-blur-md border border-white/[0.08] shadow-sm">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-xs font-medium">Total Pemasukan</span>
            <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="font-heading text-2xl font-bold text-zinc-100 font-mono tabular-nums">
            {formatRupiah(income)}
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">Akumulasi uang masuk</p>
        </div>

        {/* Total Pengeluaran */}
        <div className="p-5 rounded-3xl bg-zinc-950/75 backdrop-blur-md border border-white/[0.08] shadow-sm">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-xs font-medium">Total Pengeluaran</span>
            <ArrowUpRight className="w-4 h-4 text-rose-400" />
          </div>
          <div className="font-heading text-2xl font-bold text-zinc-100 font-mono tabular-nums">
            {formatRupiah(expense)}
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">Akumulasi uang keluar</p>
        </div>
      </div>

      {/* 2-Columns: Category Distribution & 7-Day Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown */}
        <div className="p-5 md:p-6 rounded-3xl bg-zinc-950/75 backdrop-blur-md border border-white/[0.08] shadow-sm space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <PieIcon className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-zinc-100">Alokasi Berdasarkan Kategori</h3>
          </div>

          {sortedCategories.length === 0 ? (
            <p className="text-xs text-zinc-500 py-6 text-center">Belum ada data pengeluaran.</p>
          ) : (
            <div className="space-y-3">
              {sortedCategories.map(([cat, amount]) => {
                const pct = totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0;
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-300 font-medium">{cat}</span>
                      <span className="font-mono text-zinc-400">
                        {formatRupiah(amount)}{" "}
                        <span className="text-emerald-400 font-semibold">({pct}%)</span>
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                      <div
                        style={{ width: `${pct}%` }}
                        className="h-full rounded-full bg-emerald-500"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 7-Day Chart */}
        <div className="p-5 md:p-6 rounded-3xl bg-zinc-950/75 backdrop-blur-md border border-white/[0.08] shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-semibold text-zinc-100">Dinamika Arus Kas 7 Hari</h3>
            </div>
            <span className="text-xs font-mono text-zinc-500">Harian</span>
          </div>

          <div className="h-52 flex items-end justify-between gap-3 pt-6 px-2">
            {dailyTrends.map((d) => {
              const heightPct = Math.max(10, Math.round((d.expense / maxTrendExpense) * 100));
              return (
                <div key={d.date} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                  <div className="w-full max-w-[32px] relative flex items-end justify-center h-full">
                    <div className="absolute -top-7 opacity-0 group-hover:opacity-100 pointer-events-none transition bg-zinc-800 text-[10px] text-zinc-200 px-1.5 py-0.5 rounded shadow whitespace-nowrap font-mono z-20">
                      {formatRupiah(d.expense)}
                    </div>
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-t-xl transition-all duration-300 ${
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
      </div>
    </div>
  );
}

